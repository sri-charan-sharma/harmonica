from __future__ import annotations

import gc
import os
import re
import shutil
import sys
import tempfile
import threading
from pathlib import Path
from typing import Any

import torch
from transformers import AutoModel

MODEL_ID = "m-a-p/SheetSage2"
DEFAULT_MAX_SECONDS = 45
IDLE_UNLOAD_SECONDS = 300  # Auto-free model from RAM after 5 minutes of inactivity

_model_lock = threading.Lock()
_model: Any = None
_device: str = "cpu"
_dtype: str = "fp32"
_unload_timer: threading.Timer | None = None


def ensure_ffmpeg_on_path() -> None:
    """Ensure `ffmpeg` is discoverable on PATH using bundled imageio-ffmpeg if needed."""
    if shutil.which("ffmpeg"):
        return

    try:
        import imageio_ffmpeg

        src_exe = Path(imageio_ffmpeg.get_ffmpeg_exe())
        scripts_dir = Path(sys.executable).parent
        target_name = "ffmpeg.exe" if os.name == "nt" else "ffmpeg"
        target_exe = scripts_dir / target_name

        if not target_exe.exists():
            shutil.copy2(src_exe, target_exe)

        scripts_str = str(scripts_dir)
        current_path = os.environ.get("PATH", "")
        if scripts_str not in current_path.split(os.pathsep):
            os.environ["PATH"] = scripts_str + os.pathsep + current_path
    except Exception:
        pass


def get_device_and_dtype() -> tuple[str, str]:
    if torch.cuda.is_available():
        return "cuda", "bf16"
    return "cpu", "fp32"


def _cancel_unload_timer() -> None:
    global _unload_timer
    if _unload_timer is not None:
        _unload_timer.cancel()
        _unload_timer = None


def _schedule_idle_unload() -> None:
    global _unload_timer
    _cancel_unload_timer()
    timer = threading.Timer(IDLE_UNLOAD_SECONDS, unload_model)
    timer.daemon = True
    timer.start()
    _unload_timer = timer


def unload_model() -> bool:
    """Unload SheetSage2 from RAM/VRAM to free system resources."""
    global _model
    with _model_lock:
        _cancel_unload_timer()
        was_loaded = _model is not None
        _model = None
        gc.collect()
        if torch.cuda.is_available():
            torch.cuda.empty_cache()
        return was_loaded


def load_model() -> tuple[Any, str, str]:
    """Load SheetSage2 once and reuse it across requests until idle unload."""
    global _model, _device, _dtype
    _cancel_unload_timer()
    if _model is not None:
        return _model, _device, _dtype

    with _model_lock:
        if _model is None:
            _device, _dtype = get_device_and_dtype()
            _model = (
                AutoModel.from_pretrained(
                    MODEL_ID,
                    trust_remote_code=True,
                )
                .eval()
                .to(_device)
            )
    return _model, _device, _dtype


def is_model_loaded() -> bool:
    return _model is not None


def parse_chord_lab(chord_lab_text: str) -> list[dict[str, Any]]:
    """Parse SheetSage2's native labs['chord'] TSV ('start\\tend\\tlabel') preserving timestamps."""
    events: list[dict[str, Any]] = []
    for raw_line in (chord_lab_text or "").splitlines():
        line = raw_line.strip()
        if not line:
            continue
        parts = line.split("\t")
        if len(parts) < 3:
            continue
        try:
            start = round(float(parts[0]), 3)
            end = round(float(parts[1]), 3)
        except ValueError:
            continue
        label = parts[2].strip()
        if not label or end <= start:
            continue
        events.append({"label": label, "start": start, "end": end})
    return events


def parse_abc_output(abc_text: str) -> dict[str, Any]:
    """Extract metadata, sections, and chord symbols from SheetSage2 ABC notation."""
    meta: dict[str, str] = {}
    sections: list[str] = []
    chords: list[str] = []

    for raw_line in (abc_text or "").splitlines():
        line = raw_line.strip()
        if not line:
            continue

        # Header lines like K:Gm, M:2/4, Q:1/4=82, V: Vocal name="Vocal Melody"
        if re.match(r"^[A-Za-z]:", line):
            key, val = line.split(":", 1)
            if key not in ("V",):
                meta[key] = val.strip()
            continue

        # Section comments like "% chorus"
        if line.startswith("%"):
            section = line.lstrip("%").strip()
            if section:
                sections.append(section)
            continue

        # Music lines: quoted tokens like "Dm7"z8|"C7"z8|"Abmaj7"z8|
        line_chords = re.findall(r'"([^"]+)"', line)
        chords.extend(c.strip() for c in line_chords if c.strip())

    unique_chords = list(dict.fromkeys(chords))
    return {
        "key": meta.get("K"),
        "meter": meta.get("M"),
        "tempo": meta.get("Q"),
        "metadata": meta,
        "sections": sections,
        "chords": chords,
        "unique_chords": unique_chords,
    }


def predict_chords_from_file(
    audio_path: str,
    max_seconds: int = DEFAULT_MAX_SECONDS,
) -> dict[str, Any]:
    """Run SheetSage2 transcription on an audio clip (chunked by max_seconds) and schedule idle unload."""
    ensure_ffmpeg_on_path()
    model, device, dtype = load_model()
    clamped_seconds = max(5, min(int(max_seconds), 120))

    try:
        with tempfile.TemporaryDirectory(prefix="harmonica_sheetsage_") as out_dir:
            try:
                result = model.transcribe(
                    audio_path,
                    output_dir=out_dir,
                    dtype=dtype,
                    max_seconds=clamped_seconds,
                )
            except RuntimeError as exc:
                # If a 4GB laptop GPU runs out of memory, automatically retry on CPU.
                if device == "cuda" and "out of memory" in str(exc).lower():
                    torch.cuda.empty_cache()
                    model = model.to("cpu")
                    result = model.transcribe(
                        audio_path,
                        output_dir=out_dir,
                        dtype="fp32",
                        max_seconds=clamped_seconds,
                    )
                    device = "cpu"
                    dtype = "fp32"
                else:
                    raise
    finally:
        _schedule_idle_unload()

    abc_text = result.get("abc") or ""
    parsed = parse_abc_output(abc_text)
    labs = result.get("labs") or {}
    timestamped_chords = parse_chord_lab(labs.get("chord") or "")
    if not timestamped_chords and parsed["chords"]:
        timestamped_chords = [
            {"label": c, "start": None, "end": None} for c in parsed["chords"]
        ]
    unique_chords = list(dict.fromkeys(c["label"] for c in timestamped_chords))

    return {
        "model": MODEL_ID,
        "device": device,
        "dtype": dtype,
        "max_seconds": clamped_seconds,
        "duration_seconds": result.get("duration_seconds"),
        "elapsed_seconds": result.get("elapsed_seconds"),
        "warnings": result.get("warnings") or [],
        "key": parsed["key"],
        "meter": parsed["meter"],
        "tempo": parsed["tempo"],
        "sections": parsed["sections"],
        "chords": timestamped_chords,
        "unique_chords": unique_chords,
        "abc": abc_text,
    }
