import os
import shutil
import tempfile
from pathlib import Path

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from inference import (
    MODEL_ID,
    get_device_and_dtype,
    is_model_loaded,
    predict_chords_from_file,
)

ALLOWED_EXTENSIONS = {".wav", ".mp3", ".flac", ".ogg", ".m4a", ".aac"}

app = FastAPI(
    title="Harmonica AI Backend",
    description="Local Python service for Harmonica audio and chord analysis using SheetSage2.",
    version="0.2.0",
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
    }


@app.post("/predict-chords")
async def predict_chords(file: UploadFile = File(...)):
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

        prediction = predict_chords_from_file(tmp_path)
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
