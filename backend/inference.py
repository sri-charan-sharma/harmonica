from __future__ import annotations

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

_model_lock = threading.Lock()
_model: Any = None
_device: str = "cpu"
_dtype: str = "fp32"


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


def load_model() -> tuple[Any, str, str]:
    """Load SheetSage2 once and reuse it across requests."""
    global _model, _device, _dtype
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
            # Keep first/primary values; avoid overwriting voice/header metadata carelessly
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


def predict_chords_from_file(audio_path: str) -> dict[str, Any]:
    """Run SheetSage2 transcription on a local audio file and return structured chords."""
    ensure_ffmpeg_on_path()
    model, device, dtype = load_model()

    with tempfile.TemporaryDirectory(prefix="harmonica_sheetsage_") as out_dir:
        try:
            result = model.transcribe(
                audio_path,
                output_dir=out_dir,
                dtype=dtype,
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
                )
                device = "cpu"
                dtype = "fp32"
            else:
                raise

    abc_text = result.get("abc") or ""
    parsed = parse_abc_output(abc_text)

    return {
        "model": MODEL_ID,
        "device": device,
        "dtype": dtype,
        "duration_seconds": result.get("duration_seconds"),
        "elapsed_seconds": result.get("elapsed_seconds"),
        "warnings": result.get("warnings") or [],
        "key": parsed["key"],
        "meter": parsed["meter"],
        "tempo": parsed["tempo"],
        "sections": parsed["sections"],
        "chords": parsed["chords"],
        "unique_chords": parsed["unique_chords"],
        "abc": abc_text,
    }
