import { getAudioAiBaseUrl } from './audioChordService';

export async function searchYouTubeSongs(query, { maxResults = 6, signal } = {}) {
  const clean = (query || '').trim();
  if (!clean) {
    return { query: '', items: [] };
  }

  const params = new URLSearchParams({
    q: clean,
    max_results: String(maxResults),
  });

  const res = await fetch(`${getAudioAiBaseUrl()}/youtube/search?${params.toString()}`, {
    signal,
  });

  if (!res.ok) {
    let message = `YouTube search failed (${res.status})`;
    try {
      const errData = await res.json();
      if (errData?.detail) message = errData.detail;
    } catch {
      // ignore non-JSON error body
    }
    throw new Error(message);
  }

  return res.json();
}
