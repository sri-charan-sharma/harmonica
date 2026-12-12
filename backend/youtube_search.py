from __future__ import annotations

import html
import json
import os
import re
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any

from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parent
load_dotenv(BACKEND_DIR / ".env")

YOUTUBE_SEARCH_URL = "https://www.googleapis.com/youtube/v3/search"
YOUTUBE_VIDEOS_URL = "https://www.googleapis.com/youtube/v3/videos"


class YouTubeConfigError(RuntimeError):
    """Raised when YOUTUBE_API_KEY is missing."""


class YouTubeApiError(RuntimeError):
    """Raised when YouTube Data API v3 returns an error."""


def parse_iso_duration(iso_duration: str | None) -> str | None:
    """Convert ISO-8601 duration (e.g. 'PT3M42S') to '3:42' or '1:02:05'."""
    if not iso_duration:
        return None
    match = re.match(r"^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$", iso_duration)
    if not match:
        return None
    hours = int(match.group(1) or 0)
    minutes = int(match.group(2) or 0)
    seconds = int(match.group(3) or 0)
    if hours > 0:
        return f"{hours}:{minutes:02d}:{seconds:02d}"
    return f"{minutes}:{seconds:02d}"


def _fetch_json(url: str) -> dict[str, Any]:
    req = urllib.request.Request(url, headers={"Accept": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        detail = f"YouTube API HTTP {exc.code}"
        try:
            err_body = json.loads(exc.read().decode("utf-8"))
            api_msg = err_body.get("error", {}).get("message")
            if api_msg:
                detail = f"YouTube API error: {api_msg}"
        except Exception:
            pass
        raise YouTubeApiError(detail) from exc
    except urllib.error.URLError as exc:
        raise YouTubeApiError(f"Could not reach YouTube Data API: {exc.reason}") from exc


def search_youtube_videos(query: str, max_results: int = 6) -> dict[str, Any]:
    """Search YouTube Data API v3 for videos matching query and attach durations."""
    # Reload .env so adding a key doesn't even require restarting if edited
    load_dotenv(BACKEND_DIR / ".env", override=False)
    api_key = (os.getenv("YOUTUBE_API_KEY") or "").strip()
    if not api_key:
        raise YouTubeConfigError(
            "YOUTUBE_API_KEY is not set. Add your YouTube Data API v3 key to backend/.env."
        )

    clean_query = query.strip()
    if not clean_query:
        return {"query": "", "items": []}

    search_params = urllib.parse.urlencode(
        {
            "part": "snippet",
            "type": "video",
            "q": clean_query,
            "maxResults": max(1, min(int(max_results), 10)),
            "key": api_key,
        }
    )
    search_data = _fetch_json(f"{YOUTUBE_SEARCH_URL}?{search_params}")
    raw_items = search_data.get("items") or []

    video_ids = [
        item.get("id", {}).get("videoId")
        for item in raw_items
        if item.get("id", {}).get("videoId")
    ]

    durations_by_id: dict[str, str | None] = {}
    if video_ids:
        videos_params = urllib.parse.urlencode(
            {
                "part": "contentDetails",
                "id": ",".join(video_ids),
                "key": api_key,
            }
        )
        videos_data = _fetch_json(f"{YOUTUBE_VIDEOS_URL}?{videos_params}")
        for v in videos_data.get("items") or []:
            vid = v.get("id")
            iso = v.get("contentDetails", {}).get("duration")
            if vid:
                durations_by_id[vid] = parse_iso_duration(iso)

    results = []
    for item in raw_items:
        vid = item.get("id", {}).get("videoId")
        if not vid:
            continue
        snippet = item.get("snippet") or {}
        thumbs = snippet.get("thumbnails") or {}
        thumb_url = (
            (thumbs.get("medium") or {}).get("url")
            or (thumbs.get("high") or {}).get("url")
            or (thumbs.get("default") or {}).get("url")
            or ""
        )
        results.append(
            {
                "id": vid,
                "title": html.unescape(snippet.get("title") or "Untitled Video"),
                "channel": html.unescape(snippet.get("channelTitle") or "Unknown Channel"),
                "thumbnail": thumb_url,
                "duration": durations_by_id.get(vid),
                "url": f"https://www.youtube.com/watch?v={vid}",
            }
        )

    return {
        "query": clean_query,
        "items": results,
    }
