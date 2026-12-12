from __future__ import annotations

import json
import re
import tempfile
import urllib.error
import urllib.parse
import urllib.request
from typing import Any

DEEZER_SEARCH_URL = "https://api.deezer.com/search"
ITUNES_SEARCH_URL = "https://itunes.apple.com/search"

NOISE_BRACKETS_RE = re.compile(
    r"(\(|\[)[^)\]]*(official|video|audio|lyric|lyrics|hd|4k|visualizer|remaster|live|mv|music video|explicit)[^)\]]*(\)|\])",
    re.IGNORECASE,
)
FEAT_RE = re.compile(r"\b(ft\.?|feat\.?|featuring)\b.*", re.IGNORECASE)


def clean_song_query(title: str, channel: str | None = None) -> str:
    """Strip common YouTube noise words to improve catalog matching."""
    cleaned = NOISE_BRACKETS_RE.sub(" ", title or "")
    cleaned = FEAT_RE.sub(" ", cleaned)
    cleaned = re.sub(r"[|•/]+", " ", cleaned)
    cleaned = re.sub(r"\s+", " ", cleaned).strip(" -")

    if channel and "-" not in (title or ""):
        ch = re.sub(r"(VEVO|Official|Topic|- Topic)$", "", channel, flags=re.IGNORECASE).strip()
        if ch and ch.lower() not in cleaned.lower():
            cleaned = f"{cleaned} {ch}".strip()
    return cleaned


def _get_json(url: str) -> dict[str, Any]:
    req = urllib.request.Request(
        url,
        headers={
            "Accept": "application/json",
            "User-Agent": "HarmonicaLocalLab/1.0",
        },
    )
    with urllib.request.urlopen(req, timeout=10) as resp:
        return json.loads(resp.read().decode("utf-8"))


def _search_deezer(query: str) -> dict[str, Any] | None:
    params = urllib.parse.urlencode({"q": query, "limit": 5})
    data = _get_json(f"{DEEZER_SEARCH_URL}?{params}")
    for item in data.get("data") or []:
        preview = item.get("preview")
        if preview:
            return {
                "source": "deezer",
                "preview_url": preview,
                "matched_title": item.get("title") or query,
                "matched_artist": (item.get("artist") or {}).get("name") or "",
                "track_view_url": item.get("link") or "",
                "suffix": ".mp3",
            }
    return None


def _search_itunes(query: str) -> dict[str, Any] | None:
    params = urllib.parse.urlencode(
        {"term": query, "entity": "song", "media": "music", "limit": 5}
    )
    data = _get_json(f"{ITUNES_SEARCH_URL}?{params}")
    for item in data.get("results") or []:
        preview = item.get("previewUrl")
        if preview:
            return {
                "source": "itunes",
                "preview_url": preview,
                "matched_title": item.get("trackName") or query,
                "matched_artist": item.get("artistName") or "",
                "track_view_url": item.get("trackViewUrl") or "",
                "suffix": ".m4a",
            }
    return None


def find_preview_track(title: str, channel: str | None = None) -> dict[str, Any] | None:
    """Resolve a song title/channel to an authorized 30-second preview URL (Deezer -> iTunes)."""
    query = clean_song_query(title, channel)
    if not query:
        return None

    for searcher in (_search_deezer, _search_itunes):
        try:
            hit = searcher(query)
            if hit:
                return hit
        except Exception:
            continue
    return None


def download_preview_to_temp(preview_url: str, suffix: str = ".mp3") -> str:
    """Download a 30-second preview stream to a temporary file for immediate analysis."""
    req = urllib.request.Request(
        preview_url,
        headers={"User-Agent": "HarmonicaLocalLab/1.0"},
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            tmp.write(resp.read())
            return tmp.name
