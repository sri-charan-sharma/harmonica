import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import {
  clampToPassage,
  formatTimeSec,
  getActiveChordIndexAtTime,
} from '../utils/passageTiming';

export { clampToPassage, formatTimeSec, getActiveChordIndexAtTime };

export function buildPassageId(lessonId, songId) {
  return `${lessonId}::${songId}`;
}

export function normalizePassage(raw, lessonId) {
  const start = Number(raw.startTime ?? raw.startSeconds ?? 0);
  const end = Number(raw.endTime ?? raw.endSeconds ?? 0);
  return {
    id: raw.id && String(raw.id).includes('::') ? raw.id : buildPassageId(lessonId, raw.songId || raw.id),
    lessonId,
    songId: raw.songId || raw.id,
    song: raw.song || raw.song_title || '',
    artist: raw.artist || '',
    recordingVersion: raw.recordingVersion || raw.recording_version || '',
    youtubeId: raw.youtubeId || raw.youtube_id || '',
    timestampLabel: raw.timestampLabel || raw.passage_label || '',
    startTime: Number.isFinite(start) && start >= 0 ? start : 0,
    endTime: Number.isFinite(end) && end > start ? end : 0,
    theoryTitle: raw.theoryTitle || raw.theory_title || '',
    theoryExplanation: raw.theoryExplanation || raw.theory_explanation || '',
    verificationStatus: raw.verificationStatus || raw.verification_status || 'UNVERIFIED',
    chords: (raw.chords || []).map((ch, idx) => ({
      id: ch.id || `ch-${idx}`,
      label: ch.label || '',
      notes: Array.isArray(ch.notes) ? ch.notes : [],
      startTime: Number.isFinite(Number(ch.startTime)) ? Number(ch.startTime) : 0,
      endTime: Number.isFinite(Number(ch.endTime)) ? Number(ch.endTime) : 0,
      verified: Boolean(ch.verified),
    })),
  };
}

export async function fetchIsAdmin(userId) {
  if (!isSupabaseConfigured || !supabase || !userId) return false;
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('is_admin')
      .eq('id', userId)
      .maybeSingle();
    if (error || !data) return false;
    return Boolean(data.is_admin);
  } catch {
    return false;
  }
}

export async function fetchPassagesForLesson(lessonId, fallbackSongs = []) {
  const normalizedFallbacks = fallbackSongs.map((s) => normalizePassage(s, lessonId));
  if (!isSupabaseConfigured || !supabase || !lessonId) {
    return normalizedFallbacks;
  }

  try {
    const { data, error } = await supabase
      .from('song_passages')
      .select('*')
      .eq('lesson_id', lessonId);

    if (error || !Array.isArray(data) || !data.length) {
      return normalizedFallbacks;
    }

    const remoteMap = new Map(data.map((row) => [row.id, row]));
    return normalizedFallbacks.map((fb) => {
      const remote = remoteMap.get(fb.id);
      if (!remote) return fb;
      return normalizePassage(
        {
          ...fb,
          ...remote,
          songId: remote.song_id || fb.songId,
          song: remote.song_title || fb.song,
          youtubeId: remote.youtube_id || fb.youtubeId,
          timestampLabel: remote.passage_label || fb.timestampLabel,
          startTime: remote.start_time,
          endTime: remote.end_time,
          recordingVersion: remote.recording_version || fb.recordingVersion,
          theoryTitle: remote.theory_title || fb.theoryTitle,
          theoryExplanation: remote.theory_explanation || fb.theoryExplanation,
          verificationStatus: remote.verification_status || fb.verificationStatus,
          chords: Array.isArray(remote.chords) && remote.chords.length ? remote.chords : fb.chords,
        },
        lessonId
      );
    });
  } catch {
    return normalizedFallbacks;
  }
}

export async function saveSongPassageTiming(passage) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: 'Supabase is not configured.' };
  }

  const payload = {
    id: passage.id,
    lesson_id: passage.lessonId,
    song_id: passage.songId,
    song_title: passage.song,
    artist: passage.artist,
    recording_version: passage.recordingVersion || '',
    video_source: 'youtube',
    youtube_id: passage.youtubeId,
    passage_label: passage.timestampLabel,
    start_time: Number(passage.startTime) || 0,
    end_time: Number(passage.endTime) || 0,
    theory_title: passage.theoryTitle || '',
    theory_explanation: passage.theoryExplanation || '',
    verification_status: passage.verificationStatus || 'UNVERIFIED',
    chords: (passage.chords || []).map((ch) => ({
      id: ch.id,
      label: ch.label,
      notes: ch.notes,
      startTime: Number(ch.startTime) || 0,
      endTime: Number(ch.endTime) || 0,
      verified: Boolean(ch.verified),
    })),
    updated_at: new Date().toISOString(),
  };

  try {
    const { error } = await supabase
      .from('song_passages')
      .upsert(payload, { onConflict: 'id' });
    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: 'Network error while saving passage timing.' };
  }
}
