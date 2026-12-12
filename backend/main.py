import os
import shutil
import tempfile
from pathlib import Path

from fastapi import FastAPI, File, Form, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from inference import (
    DEFAULT_MAX_SECONDS,
    IDLE_UNLOAD_SECONDS,
    MODEL_ID,
    get_device_and_dtype,
    is_model_loaded,
    predict_chords_from_file,
    unload_model,
)
from preview_lookup import download_preview_to_temp, find_preview_track
from youtube_search import (
    YouTubeApiError,
    YouTubeConfigError,
    search_youtube_videos,
)

ALLOWED_EXTENSIONS = {".wav", ".mp3", ".flac", ".ogg", ".m4a", ".aac"}

app = FastAPI(
    title="Harmonica AI Backend",
    description="Local Python service for Harmonica audio and chord analysis using SheetSage2.",
    version="0.3.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check():
    """Confirm the local FastAPI service is running and report model status."""
    device, dtype = get_device_and_dtype()
    return {
        "status": "ok",
        "service": "harmonica-ai-backend",
        "model": MODEL_ID,
        "model_loaded": is_model_loaded(),
        "device": device,
        "dtype": dtype,
        "idle_unload_seconds": IDLE_UNLOAD_SECONDS,
        "default_max_seconds": DEFAULT_MAX_SECONDS,
    }


@app.post("/unload")
def unload_model_endpoint():
    """Immediately free SheetSage2 weights from RAM/VRAM."""
    unloaded = unload_model()
    return {
        "status": "ok",
        "unloaded": unloaded,
        "model_loaded": is_model_loaded(),
    }


@app.post("/predict-chords")
async def predict_chords(
    file: UploadFile = File(...),
    max_seconds: int = Form(DEFAULT_MAX_SECONDS),
):
    """Accept an uploaded audio file and return predicted chords and ABC notation."""
    if not file.filename:
        raise HTTPException(status_code=400, detail="Missing audio filename.")

    suffix = Path(file.filename).suffix.lower() or ".wav"
    if suffix not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported audio format '{suffix}'. Allowed: {', '.join(sorted(ALLOWED_EXTENSIONS))}",
        )

    tmp_path = None
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            tmp_path = tmp.name
            shutil.copyfileobj(file.file, tmp)

        prediction = predict_chords_from_file(tmp_path, max_seconds=max_seconds)
        return {
            "filename": file.filename,
            **prediction,
        }
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Chord prediction failed: {exc}") from exc
    finally:
        if tmp_path and os.path.exists(tmp_path):
            try:
                os.remove(tmp_path)
            except OSError:
                pass


class TrackAnalyzeRequest(BaseModel):
    title: str
    channel: str | None = None
    max_seconds: int = 30


@app.post("/predict-chords/from-track")
def predict_chords_from_track(payload: TrackAnalyzeRequest):
    """Resolve a 30s authorized preview (Deezer/iTunes) for a track and run SheetSage2."""
    match = find_preview_track(payload.title, payload.channel)
    if not match:
        raise HTTPException(
            status_code=404,
            detail="No 30s preview found for this track on Deezer or iTunes. Please upload a local audio file instead.",
        )

    tmp_path = None
    try:
        tmp_path = download_preview_to_temp(match["preview_url"], suffix=match["suffix"])
        prediction = predict_chords_from_file(tmp_path, max_seconds=payload.max_seconds)
        return {
            "filename": f"{match['matched_title']} (30s {match['source']} preview)",
            "preview_source": match["source"],
            "preview_url": match["preview_url"],
            "matched_title": match["matched_title"],
            "matched_artist": match["matched_artist"],
            "track_view_url": match["track_view_url"],
            **prediction,
        }
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Preview analysis failed: {exc}") from exc
    finally:
        if tmp_path and os.path.exists(tmp_path):
            try:
                os.remove(tmp_path)
            except OSError:
                pass


@app.get("/youtube/search")
def youtube_search(
    q: str = Query(..., min_length=1, max_length=120, description="Song title and artist"),
    max_results: int = Query(6, ge=1, le=10),
):
    """Search YouTube Data API v3 for matching song videos (no audio downloading)."""
    try:
        return search_youtube_videos(q, max_results=max_results)
    except YouTubeConfigError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except YouTubeApiError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"YouTube search failed: {exc}") from exc
