const DEFAULT_AI_URL = 'http://127.0.0.1:8000';

export function getAudioAiBaseUrl() {
  return (import.meta.env.VITE_AUDIO_AI_URL || DEFAULT_AI_URL).replace(/\/+$/, '');
}

export async function checkAudioAiHealth() {
  const res = await fetch(`${getAudioAiBaseUrl()}/health`);
  if (!res.ok) {
    throw new Error(`Health check failed (${res.status})`);
  }
  return res.json();
}

export async function unloadAudioAiModel() {
  const res = await fetch(`${getAudioAiBaseUrl()}/unload`, {
    method: 'POST',
  });
  if (!res.ok) {
    throw new Error(`Unload failed (${res.status})`);
  }
  return res.json();
}

export async function predictChordsFromAudio(file, maxSeconds = 45) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('max_seconds', String(maxSeconds));

  const res = await fetch(`${getAudioAiBaseUrl()}/predict-chords`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    let message = `Prediction failed (${res.status})`;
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

export async function predictChordsFromTrack({ title, channel, maxSeconds = 30 }) {
  const res = await fetch(`${getAudioAiBaseUrl()}/predict-chords/from-track`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title,
      channel: channel || null,
      max_seconds: maxSeconds,
    }),
  });

  if (!res.ok) {
    let message = `Track preview analysis failed (${res.status})`;
    try {
      const errData = await res.json();
      if (errData?.detail) message = errData.detail;
    } catch {
      // ignore non-JSON error body
    }
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }

  return res.json();
}

const NOTE_TO_PC = {
  C: 0,
  'B#': 0,
  'C#': 1,
  Db: 1,
  D: 2,
  'D#': 3,
  Eb: 3,
  E: 4,
  Fb: 4,
  F: 5,
  'E#': 5,
  'F#': 6,
  Gb: 6,
  G: 7,
  'G#': 8,
  Ab: 8,
  A: 9,
  'A#': 10,
  Bb: 10,
  B: 11,
  Cb: 11,
};

/**
 * Map a SheetSage2 ABC chord symbol (e.g. "Dm7", "Abmaj7", "C7", "F#m7b5", "C/E")
 * to ChordLabModule control state ({ rootPc, qualityId, extIds }).
 */
export function parseChordSymbolToLab(rawSymbol) {
  if (!rawSymbol || typeof rawSymbol !== 'string') return null;
  const cleaned = rawSymbol.trim().split('/')[0]; // ignore slash bass for ChordLab root
  const match = cleaned.match(/^([A-G](?:#|b)?)(.*)$/);
  if (!match) return null;

  const [, rootName, restRaw] = match;
  const rootPc = NOTE_TO_PC[rootName];
  if (typeof rootPc !== 'number') return null;

  const rest = restRaw.trim();
  const extIds = [];
  let qualityId = 'maj';

  if (!rest || rest === 'maj' || rest === 'M') {
    qualityId = 'maj';
  } else if (rest === 'm' || rest === 'min' || rest === '-') {
    qualityId = 'min';
  } else if (rest === 'dim' || rest === 'o') {
    qualityId = 'dim';
  } else if (rest === 'aug' || rest === '+') {
    qualityId = 'aug';
  } else if (rest === 'sus2') {
    qualityId = 'sus2';
  } else if (rest === 'sus4' || rest === 'sus') {
    qualityId = 'sus4';
  } else if (rest.startsWith('m7b5') || rest.startsWith('ø')) {
    qualityId = 'm7b5';
  } else if (rest.startsWith('dim7') || rest.startsWith('o7')) {
    qualityId = 'dim7';
  } else if (rest.startsWith('m(maj7)') || rest.startsWith('mmaj7') || rest.startsWith('mM7')) {
    qualityId = 'mmaj7';
  } else if (rest.startsWith('maj7') || rest.startsWith('M7') || rest.startsWith('Δ7')) {
    qualityId = 'maj7';
  } else if (rest.startsWith('m7') || rest.startsWith('min7') || rest.startsWith('-7')) {
    qualityId = 'min7';
  } else if (rest.startsWith('7')) {
    qualityId = 'dom7';
  } else if (rest.includes('maj9')) {
    qualityId = 'maj7';
    extIds.push('9');
  } else if (rest.includes('m9') || rest.includes('min9')) {
    qualityId = 'min7';
    extIds.push('9');
  } else if (rest.includes('9')) {
    qualityId = 'dom7';
    extIds.push('9');
  } else if (rest.includes('11')) {
    qualityId = rest.startsWith('m') ? 'min7' : 'dom7';
    extIds.push('11');
  } else if (rest.includes('13')) {
    qualityId = rest.startsWith('m') ? 'min7' : 'dom7';
    extIds.push('13');
  } else if (rest.startsWith('m')) {
    qualityId = 'min';
  }

  return {
    symbol: rawSymbol,
    rootPc,
    qualityId,
    extIds,
  };
}
