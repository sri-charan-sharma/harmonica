// Core music theory math, intervals, scales/modes, chords, inversions, and progressions.

export const NOTE_NAMES_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export const NOTE_NAMES_FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

export const ROOT_OPTIONS = [
  { label: 'C', pc: 0, preferFlat: false },
  { label: 'C# / Db', pc: 1, preferFlat: true },
  { label: 'D', pc: 2, preferFlat: false },
  { label: 'Eb', pc: 3, preferFlat: true },
  { label: 'E', pc: 4, preferFlat: false },
  { label: 'F', pc: 5, preferFlat: true },
  { label: 'F# / Gb', pc: 6, preferFlat: false },
  { label: 'G', pc: 7, preferFlat: false },
  { label: 'Ab', pc: 8, preferFlat: true },
  { label: 'A', pc: 9, preferFlat: false },
  { label: 'Bb', pc: 10, preferFlat: true },
  { label: 'B', pc: 11, preferFlat: false },
];

export function isBlackKey(midi) {
  const pc = ((midi % 12) + 12) % 12;
  return [1, 3, 6, 8, 10].includes(pc);
}

export function midiToNoteName(midi, preferFlat = false) {
  const pc = ((midi % 12) + 12) % 12;
  const octave = Math.floor(midi / 12) - 1;
  const names = preferFlat ? NOTE_NAMES_FLAT : NOTE_NAMES_SHARP;
  return `${names[pc]}${octave}`;
}

export function midiToPitchClass(midi, preferFlat = false) {
  const pc = ((midi % 12) + 12) % 12;
  const names = preferFlat ? NOTE_NAMES_FLAT : NOTE_NAMES_SHARP;
  return names[pc];
}

// VexFlow key format: e.g. "c/4", "eb/4", "f#/4"
export function midiToVexKey(midi, preferFlat = false) {
  const pc = ((midi % 12) + 12) % 12;
  const octave = Math.floor(midi / 12) - 1;
  const names = preferFlat ? NOTE_NAMES_FLAT : NOTE_NAMES_SHARP;
  const raw = names[pc].toLowerCase();
  return `${raw}/${octave}`;
}

export function getAccidentalFromVexKey(vexKey) {
  const pitch = vexKey.split('/')[0];
  if (pitch.endsWith('#')) return '#';
  if (pitch.endsWith('b') && pitch.length > 1) return 'b';
  return null;
}

export const INTERVALS = [
  { semitones: 0, short: 'P1', name: 'Unison', quality: 'Pure / Stable', color: 'root', why: 'Same pitch — zero harmonic tension, total stability.' },
  { semitones: 1, short: 'm2', name: 'Minor 2nd', quality: 'Sharp Tension', color: 'tension', why: 'One semitone apart creates strong beating/friction, pulling hard to resolve.' },
  { semitones: 2, short: 'M2', name: 'Major 2nd', quality: 'Open / Stepwise', color: 'extension', why: 'A whole step — bright, forward motion without harsh dissonance.' },
  { semitones: 3, short: 'm3', name: 'Minor 3rd', quality: 'Dark / Melancholic', color: 'guide', why: 'Defines the minor chord color; inward, expressive, and soulful.' },
  { semitones: 4, short: 'M3', name: 'Major 3rd', quality: 'Bright / Warm', color: 'guide', why: 'Defines the major chord color; open, resonant, and uplifting.' },
  { semitones: 5, short: 'P4', name: 'Perfect 4th', quality: 'Suspended / Floating', color: 'extension', why: 'Feels slightly unresolved over a bass root, wanting to fall to the 3rd.' },
  { semitones: 6, short: 'TT', name: 'Tritone', quality: 'Restless / Magnetic', color: 'tension', why: 'Splits the octave in half; creates maximum harmonic pull toward resolution.' },
  { semitones: 7, short: 'P5', name: 'Perfect 5th', quality: 'Grounded / Power', color: 'fifth', why: 'Strongest consonance after the octave; anchors chords without dictating mood.' },
  { semitones: 8, short: 'm6', name: 'Minor 6th', quality: 'Bittersweet / Cinematic', color: 'guide', why: 'Inversion of a major 3rd; poignant and expressive.' },
  { semitones: 9, short: 'M6', name: 'Major 6th', quality: 'Sweet / Nostalgic', color: 'extension', why: 'Warm, pastoral consonance often heard in folk and jazz.' },
  { semitones: 10, short: 'm7', name: 'Minor 7th', quality: 'Bluesy / Soulful', color: 'seventh', why: 'Adds warmth and gentle forward momentum (key to dominant & minor 7th chords).' },
  { semitones: 11, short: 'M7', name: 'Major 7th', quality: 'Dreamy / Lush', color: 'seventh', why: 'Just a half-step below the octave; creates shimmering, bittersweet beauty.' },
  { semitones: 12, short: 'P8', name: 'Octave', quality: 'Pure / Complete', color: 'root', why: 'Double the frequency; reinforces the root with fullness.' },
];

export const SCALES_AND_MODES = [
  {
    id: 'major',
    name: 'Major (Ionian)',
    category: 'Core Scale',
    intervals: [0, 2, 4, 5, 7, 9, 11],
    degrees: ['1', '2', '3', '4', '5', '6', '7'],
    characteristic: 'Natural 4 & Major 7',
    mood: 'Bright, resolved, joyful',
    why: 'Balanced whole/half steps give strong leading-tone pull (7 → 1) and clear tonic stability.',
    diatonicQualities: ['maj7', 'm7', 'm7', 'maj7', '7', 'm7', 'm7b5'],
  },
  {
    id: 'dorian',
    name: 'Dorian',
    category: 'Mode',
    intervals: [0, 2, 3, 5, 7, 9, 10],
    degrees: ['1', '2', 'b3', '4', '5', '6', 'b7'],
    characteristic: 'Raised 6th (♮6) over a minor 3rd',
    mood: 'Groovy, sophisticated, soulful',
    why: 'Like natural minor, but the raised 6th lifts the darkness — staple of jazz, funk, and neo-soul.',
    diatonicQualities: ['m7', 'm7', 'maj7', '7', 'm7', 'm7b5', 'maj7'],
  },
  {
    id: 'phrygian',
    name: 'Phrygian',
    category: 'Mode',
    intervals: [0, 1, 3, 5, 7, 8, 10],
    degrees: ['1', 'b2', 'b3', '4', '5', 'b6', 'b7'],
    characteristic: 'Flat 2nd (b2)',
    mood: 'Exotic, tense, flamenco / cinematic',
    why: 'The half-step right above the root (b2 → 1) creates immediate dark gravity.',
    diatonicQualities: ['m7', 'maj7', '7', 'm7', 'm7b5', 'maj7', 'm7'],
  },
  {
    id: 'lydian',
    name: 'Lydian',
    category: 'Mode',
    intervals: [0, 2, 4, 6, 7, 9, 11],
    degrees: ['1', '2', '3', '#4', '5', '6', '7'],
    characteristic: 'Sharp 4th (#4)',
    mood: 'Floating, wondrous, film-score',
    why: 'Raising the 4th removes the half-step clash against the 3rd, making the scale feel weightless.',
    diatonicQualities: ['maj7', '7', 'm7', 'm7b5', 'maj7', 'm7', 'm7'],
  },
  {
    id: 'mixolydian',
    name: 'Mixolydian',
    category: 'Mode',
    intervals: [0, 2, 4, 5, 7, 9, 10],
    degrees: ['1', '2', '3', '4', '5', '6', 'b7'],
    characteristic: 'Flat 7th (b7)',
    mood: 'Upbeat, bluesy, classic rock',
    why: 'Major scale with a relaxed b7 — loses the classical leading tone in favor of a bluesy groove.',
    diatonicQualities: ['7', 'm7', 'm7b5', 'maj7', 'm7', 'm7', 'maj7'],
  },
  {
    id: 'natural-minor',
    name: 'Natural Minor (Aeolian)',
    category: 'Core Scale',
    intervals: [0, 2, 3, 5, 7, 8, 10],
    degrees: ['1', '2', 'b3', '4', '5', 'b6', 'b7'],
    characteristic: 'b3, b6, and b7',
    mood: 'Reflective, emotional, dramatic',
    why: 'The b3 and b6 soften the brightness of major into introspective melancholy.',
    diatonicQualities: ['m7', 'm7b5', 'maj7', 'm7', 'm7', 'maj7', '7'],
  },
  {
    id: 'harmonic-minor',
    name: 'Harmonic Minor',
    category: 'Core Scale',
    intervals: [0, 2, 3, 5, 7, 8, 11],
    degrees: ['1', '2', 'b3', '4', '5', 'b6', '7'],
    characteristic: 'b6 + Natural 7th (leading tone)',
    mood: 'Dramatic, classical, urgent',
    why: 'Restoring the natural 7th gives minor keys a strong V7 → i cadence.',
    diatonicQualities: ['mMaj7', 'm7b5', 'maj7#5', 'm7', '7', 'maj7', 'dim7'],
  },
  {
    id: 'pentatonic-minor',
    name: 'Minor Pentatonic',
    category: 'Pentatonic',
    intervals: [0, 3, 5, 7, 10],
    degrees: ['1', 'b3', '4', '5', 'b7'],
    characteristic: '5 notes, no half-steps',
    mood: 'Open, vocal, effortless improvisation',
    why: 'Removing the 2nd and b6 eliminates harsh dissonances, so almost any note sounds good.',
    diatonicQualities: ['m7', 'maj7', 'm7', 'm7', '7'],
  },
];

export const CHORD_TYPES = {
  triads: [
    {
      id: 'maj',
      symbol: '',
      name: 'Major Triad',
      intervals: [0, 4, 7],
      roles: ['1', '3', '5'],
      mood: 'Bright, stable, resolved',
      why: 'Major 3rd (4 semitones) + Perfect 5th (7) aligns cleanly with the natural overtone series.',
    },
    {
      id: 'min',
      symbol: 'm',
      name: 'Minor Triad',
      intervals: [0, 3, 7],
      roles: ['1', 'b3', '5'],
      mood: 'Dark, introspective, emotional',
      why: 'Lowering the 3rd by one semitone shifts the balance toward a darker, inward resonance.',
    },
    {
      id: 'dim',
      symbol: '°',
      name: 'Diminished Triad',
      intervals: [0, 3, 6],
      roles: ['1', 'b3', 'b5'],
      mood: 'Tense, unstable, suspenseful',
      why: 'The tritone between root and b5 demands resolution inward or upward.',
    },
    {
      id: 'aug',
      symbol: '+',
      name: 'Augmented Triad',
      intervals: [0, 4, 8],
      roles: ['1', '3', '#5'],
      mood: 'Dreamy, unresolved, floating',
      why: 'Stacked major 3rds divide the octave symmetrically, erasing a clear tonal center.',
    },
    {
      id: 'sus2',
      symbol: 'sus2',
      name: 'Suspended 2nd',
      intervals: [0, 2, 7],
      roles: ['1', '2', '5'],
      mood: 'Open, airy, ambiguous',
      why: 'Replacing the 3rd with the 2nd removes major/minor bias and creates modern openness.',
    },
    {
      id: 'sus4',
      symbol: 'sus4',
      name: 'Suspended 4th',
      intervals: [0, 5, 7],
      roles: ['1', '4', '5'],
      mood: 'Anticipatory, yearning',
      why: 'The 4th creates gentle tension that feels great resolving down to the 3rd.',
    },
  ],
  sevenths: [
    {
      id: 'maj7',
      symbol: 'maj7',
      name: 'Major 7th',
      intervals: [0, 4, 7, 11],
      roles: ['1', '3', '5', '7'],
      mood: 'Lush, nostalgic, serene',
      why: 'The major 7th sits a half-step below the root, adding shimmering warmth without harshness.',
    },
    {
      id: 'min7',
      symbol: 'm7',
      name: 'Minor 7th',
      intervals: [0, 3, 7, 10],
      roles: ['1', 'b3', '5', 'b7'],
      mood: 'Smooth, soulful, relaxed',
      why: 'Combines a minor triad with a minor 7th — mellow, rich, and easy to groove on.',
    },
    {
      id: 'dom7',
      symbol: '7',
      name: 'Dominant 7th',
      intervals: [0, 4, 7, 10],
      roles: ['1', '3', '5', 'b7'],
      mood: 'Bluesy, energetic, pulling forward',
      why: 'Contains a hidden tritone between the 3rd and b7 that magnetically pulls toward a tonic.',
    },
    {
      id: 'm7b5',
      symbol: 'm7b5',
      name: 'Half-Diminished (ø7)',
      intervals: [0, 3, 6, 10],
      roles: ['1', 'b3', 'b5', 'b7'],
      mood: 'Poignant, tense, jazz-noir',
      why: 'Diminished triad softened by a b7 — the classic ii chord in minor ii–V–i progressions.',
    },
    {
      id: 'dim7',
      symbol: '°7',
      name: 'Diminished 7th',
      intervals: [0, 3, 6, 9],
      roles: ['1', 'b3', 'b5', 'bb7'],
      mood: 'Dramatic, symmetrical, urgent',
      why: 'Pure stack of minor 3rds; can pivot smoothly into four different keys.',
    },
  ],
  extended: [
    {
      id: 'maj9',
      symbol: 'maj9',
      name: 'Major 9th',
      intervals: [0, 4, 7, 11, 14],
      roles: ['1', '3', '5', '7', '9'],
      mood: 'Expansive, neo-soul, radiant',
      why: 'Adding the 9th (octave + major 2nd) opens up the top of a maj7 chord with glassy sparkle.',
    },
    {
      id: 'm9',
      symbol: 'm9',
      name: 'Minor 9th',
      intervals: [0, 3, 7, 10, 14],
      roles: ['1', 'b3', '5', 'b7', '9'],
      mood: 'Velvety, lo-fi, expressive',
      why: 'The 9th sits a major 7th above the b3, giving minor harmony a modern, lush sheen.',
    },
    {
      id: 'dom9',
      symbol: '9',
      name: 'Dominant 9th',
      intervals: [0, 4, 7, 10, 14],
      roles: ['1', '3', '5', 'b7', '9'],
      mood: 'Funky, warm, soulful',
      why: 'Softens the bite of a dominant 7th while keeping its forward harmonic pull.',
    },
    {
      id: 'm11',
      symbol: 'm11',
      name: 'Minor 11th',
      intervals: [0, 3, 7, 10, 14, 17],
      roles: ['1', 'b3', '5', 'b7', '9', '11'],
      mood: 'Quartal, spacious, modern jazz',
      why: 'Stacking up to the 11th creates open fourth-like spacing with zero harsh clash against b3.',
    },
    {
      id: 'maj13',
      symbol: 'maj13',
      name: 'Major 13th',
      intervals: [0, 4, 7, 11, 14, 21],
      roles: ['1', '3', '5', '7', '9', '13'],
      mood: 'Orchestral, panoramic, warm',
      why: 'Skips the clashing 11th and adds the sweet 13th (6th an octave up) for rich big-band color.',
    },
    {
      id: 'dom13',
      symbol: '13',
      name: 'Dominant 13th',
      intervals: [0, 4, 7, 10, 14, 21],
      roles: ['1', '3', '5', 'b7', '9', '13'],
      mood: 'Sophisticated, jazzy, resolved tension',
      why: 'A dominant 7th dressed in 9th and 13th color tones — classic jazz turnaround sound.',
    },
  ],
};

export function findChordTypeById(id) {
  for (const group of Object.values(CHORD_TYPES)) {
    const found = group.find((c) => c.id === id);
    if (found) return found;
  }
  return CHORD_TYPES.triads[0];
}

export function buildChordMidi(rootMidi, intervals) {
  return intervals.map((semi) => rootMidi + semi);
}

export function applyInversion(midiNotes, inversionIndex) {
  if (!midiNotes.length) return [];
  const count = midiNotes.length;
  const inv = ((inversionIndex % count) + count) % count;
  const result = midiNotes.map((n, idx) => (idx < inv ? n + 12 : n));
  return result.sort((a, b) => a - b);
}

export function getInversionLabel(invIndex) {
  const labels = ['Root Position', '1st Inversion', '2nd Inversion', '3rd Inversion'];
  return labels[invIndex] || `${invIndex}th Inversion`;
}

export function getSlashChordSymbol(rootPc, chordSymbol, bassMidi, preferFlat = false) {
  const rootName = midiToPitchClass(rootPc, preferFlat);
  const bassName = midiToPitchClass(bassMidi, preferFlat);
  if (rootName === bassName) return `${rootName}${chordSymbol}`;
  return `${rootName}${chordSymbol}/${bassName}`;
}

export const PROGRESSIONS = [
  {
    id: '251-major',
    name: 'ii – V – I (Jazz Turnaround)',
    roman: ['ii7', 'V7', 'Imaj7'],
    steps: [
      { offset: 2, chordId: 'min7', roman: 'ii7', role: 'Departure (Subdominant)' },
      { offset: 7, chordId: 'dom7', roman: 'V7', role: 'Tension (Dominant)' },
      { offset: 0, chordId: 'maj7', roman: 'Imaj7', role: 'Home (Tonic)' },
    ],
    why: 'The gold standard of tension and release: ii7 sets up motion, V7 introduces a tritone that pulls inward, and Imaj7 resolves it smoothly.',
  },
  {
    id: '1564-pop',
    name: 'I – V – vi – IV (Pop Anthem)',
    roman: ['I', 'V', 'vi', 'IV'],
    steps: [
      { offset: 0, chordId: 'maj', roman: 'I', role: 'Home' },
      { offset: 7, chordId: 'maj', roman: 'V', role: 'Lift / Tension' },
      { offset: 9, chordId: 'min', roman: 'vi', role: 'Emotional Turn' },
      { offset: 5, chordId: 'maj', roman: 'IV', role: 'Warm Return' },
    ],
    why: 'Balances bright major chords with the poignant vi chord, keeping a continuous emotional loop.',
  },
  {
    id: '1645-50s',
    name: 'I – vi – IV – V (Classic Doo-Wop)',
    roman: ['I', 'vi', 'IV', 'V'],
    steps: [
      { offset: 0, chordId: 'maj', roman: 'I', role: 'Home' },
      { offset: 9, chordId: 'min', roman: 'vi', role: 'Nostalgic Dip' },
      { offset: 5, chordId: 'maj', roman: 'IV', role: 'Lift' },
      { offset: 7, chordId: 'dom7', roman: 'V7', role: 'Strong Pull' },
    ],
    why: 'Gentle bass motion from I down to vi, then a classic IV–V7 cadence back to I.',
  },
  {
    id: '251-minor',
    name: 'ii°7 – V7 – i7 (Minor Cadence)',
    roman: ['iiø7', 'V7', 'im7'],
    steps: [
      { offset: 2, chordId: 'm7b5', roman: 'iiø7', role: 'Dark Prep' },
      { offset: 7, chordId: 'dom7', roman: 'V7', role: 'Urgent Tension' },
      { offset: 0, chordId: 'min7', roman: 'im7', role: 'Minor Home' },
    ],
    why: 'Half-diminished iiø7 creates moody tension before V7 resolves dramatically into minor.',
  },
  {
    id: 'andalusian',
    name: 'i – bVII – bVI – V (Andalusian)',
    roman: ['im', 'bVII', 'bVI', 'V7'],
    steps: [
      { offset: 0, chordId: 'min', roman: 'im', role: 'Minor Home' },
      { offset: 10, chordId: 'maj', roman: 'bVII', role: 'Step Down' },
      { offset: 8, chordId: 'maj', roman: 'bVI', role: 'Dramatic Fall' },
      { offset: 7, chordId: 'dom7', roman: 'V7', role: 'Phrygian Pull' },
    ],
    why: 'Descending bass line (1 → b7 → b6 → 5) creates unmistakable dramatic momentum.',
  },
];

// Simple greedy voice-leading: keeps each chord's notes close to the previous chord's center
export function voiceLeadChord(midiNotes, targetCenterMidi = 64) {
  return midiNotes
    .map((n) => {
      let shifted = n;
      while (shifted - targetCenterMidi > 6) shifted -= 12;
      while (targetCenterMidi - shifted > 6) shifted += 12;
      return shifted;
    })
    .sort((a, b) => a - b);
}



// Chord recognition & voicing helpers for Module 2 (Chord Lab)
const CHORD_FINGERPRINTS = [
  { intervals: [0, 4, 7], symbol: '', name: 'Major Triad', character: 'Bright, stable, and resolved' },
  { intervals: [0, 3, 7], symbol: 'm', name: 'Minor Triad', character: 'Dark, emotional, and inward' },
  { intervals: [0, 3, 6], symbol: '°', name: 'Diminished Triad', character: 'Tense and unstable' },
  { intervals: [0, 4, 8], symbol: '+', name: 'Augmented Triad', character: 'Floating and symmetrical' },
  { intervals: [0, 2, 7], symbol: 'sus2', name: 'Suspended 2nd', character: 'Open and airy' },
  { intervals: [0, 5, 7], symbol: 'sus4', name: 'Suspended 4th', character: 'Anticipatory, wants to resolve' },
  { intervals: [0, 4, 7, 11], symbol: 'maj7', name: 'Major 7th', character: 'Dreamy, lush, and serene' },
  { intervals: [0, 3, 7, 10], symbol: 'm7', name: 'Minor 7th', character: 'Smooth, soulful, and relaxed' },
  { intervals: [0, 4, 7, 10], symbol: '7', name: 'Dominant 7th', character: 'Bluesy, energetic, pulling forward' },
  { intervals: [0, 3, 7, 11], symbol: 'm(maj7)', name: 'Minor Major 7th', character: 'Mysterious, noir, dramatic' },
  { intervals: [0, 3, 6, 10], symbol: 'm7b5', name: 'Half-Diminished 7th', character: 'Poignant and jazz-noir' },
  { intervals: [0, 3, 6, 9], symbol: '°7', name: 'Diminished 7th', character: 'Dramatic and urgent' },
  { intervals: [0, 4, 7, 9], symbol: '6', name: 'Major 6th', character: 'Sweet, warm, and vintage' },
  { intervals: [0, 3, 7, 9], symbol: 'm6', name: 'Minor 6th', character: 'Bittersweet and smoky' },
  { intervals: [0, 4, 7, 11, 2], symbol: 'maj9', name: 'Major 9th', character: 'Expansive, radiant, neo-soul' },
  { intervals: [0, 3, 7, 10, 2], symbol: 'm9', name: 'Minor 9th', character: 'Velvety and expressive' },
  { intervals: [0, 4, 7, 10, 2], symbol: '9', name: 'Dominant 9th', character: 'Funky, warm, and soulful' },
  { intervals: [0, 3, 7, 10, 2, 5], symbol: 'm11', name: 'Minor 11th', character: 'Spacious and modern' },
  { intervals: [0, 4, 7, 11, 2, 6], symbol: 'maj7#11', name: 'Lydian Major 7th', character: 'Floating and cinematic' },
  { intervals: [0, 4, 7, 10, 2, 9], symbol: '13', name: 'Dominant 13th', character: 'Sophisticated jazz turnaround' },
  { intervals: [0, 4, 7, 11, 2, 9], symbol: 'maj13', name: 'Major 13th', character: 'Orchestral and panoramic' },
];

export function identifyChord(midiNotes, rootPcHint = null, preferFlat = false) {
  if (!midiNotes.length) {
    return { symbol: '—', name: 'No Notes Selected', character: 'Click keys or choose a quality', bassPc: 0 };
  }
  const sorted = [...midiNotes].sort((a, b) => a - b);
  const bassMidi = sorted[0];
  const bassPc = ((bassMidi % 12) + 12) % 12;
  const uniquePcs = Array.from(new Set(sorted.map((m) => ((m % 12) + 12) % 12)));

  // Try matching against rootPcHint first, then bassPc, then any pitch class
  const candidateRoots = [
    ...(rootPcHint !== null ? [rootPcHint] : []),
    bassPc,
    ...uniquePcs,
  ].filter((v, i, arr) => arr.indexOf(v) === i);

  for (const rPc of candidateRoots) {
    const relSet = new Set(uniquePcs.map((pc) => (pc - rPc + 12) % 12));
    // Find exact match (preferring more specific/larger matches)
    const exact = CHORD_FINGERPRINTS.find(
      (fp) => fp.intervals.length === relSet.size && fp.intervals.every((i) => relSet.has(i))
    );
    if (exact) {
      const rootName = midiToPitchClass(rPc, preferFlat);
      const bassName = midiToPitchClass(bassPc, preferFlat);
      const slash = rPc !== bassPc ? `/${bassName}` : '';
      return {
        symbol: `${rootName}${exact.symbol}${slash}`,
        name: `${rootName} ${exact.name}${rPc !== bassPc ? ` (${bassName} in bass)` : ''}`,
        character: exact.character,
        rootPc: rPc,
        bassPc,
      };
    }
  }

  // Fallback: describe relative to rootPcHint or bassPc
  const rPc = rootPcHint !== null ? rootPcHint : bassPc;
  const rootName = midiToPitchClass(rPc, preferFlat);
  const bassName = midiToPitchClass(bassPc, preferFlat);
  const relList = uniquePcs
    .map((pc) => (pc - rPc + 12) % 12)
    .sort((a, b) => a - b);
  const hasMaj3 = relList.includes(4);
  const hasMin3 = relList.includes(3);
  const hasMaj7 = relList.includes(11);
  const hasMin7 = relList.includes(10);
  const has9 = relList.includes(2);
  const has11 = relList.includes(5);
  const hasSharp11 = relList.includes(6) && hasMaj3;
  const has13 = relList.includes(9);

  let sym = rootName;
  if (hasMin3) sym += 'm';
  if (hasMaj7) sym += 'maj7';
  else if (hasMin7) sym += '7';
  const exts = [];
  if (has9) exts.push('9');
  if (has11) exts.push('11');
  if (hasSharp11) exts.push('#11');
  if (has13) exts.push('13');
  if (exts.length) sym += `(${exts.join(',')})`;
  if (rPc !== bassPc) sym += `/${bassName}`;

  return {
    symbol: sym,
    name: `${rootName} Custom Voicing`,
    character: 'Custom color combination — listen to how the voices interact',
    rootPc: rPc,
    bassPc,
  };
}

export function describeChordChange(prevMidis, nextMidis, prevInfo, nextInfo, preferFlat = false) {
  if (!prevMidis.length || !nextMidis.length) return null;
  const prevSorted = [...prevMidis].sort((a, b) => a - b);
  const nextSorted = [...nextMidis].sort((a, b) => a - b);

  // Detect single-note nudge (same length, 1 note moved)
  if (prevSorted.length === nextSorted.length) {
    const diffs = [];
    for (let i = 0; i < prevSorted.length; i += 1) {
      if (prevSorted[i] !== nextSorted[i]) {
        diffs.push({ from: prevSorted[i], to: nextSorted[i] });
      }
    }
    if (diffs.length === 1) {
      const { from, to } = diffs[0];
      const fromName = midiToPitchClass(from, preferFlat);
      const toName = midiToPitchClass(to, preferFlat);
      const dir = to > from ? 'up' : 'down';
      const semitones = Math.abs(to - from);
      const stepLabel = semitones === 1 ? 'one half-step' : `${semitones} semitones`;
      return {
        headline: `${fromName} → ${toName} (${prevInfo.symbol} → ${nextInfo.symbol})`,
        detail: `Moving ${fromName} ${dir} ${stepLabel} to ${toName} transformed ${prevInfo.name} into ${nextInfo.name} — shifting the mood from "${prevInfo.character.toLowerCase()}" to "${nextInfo.character.toLowerCase()}".`,
      };
    }
  }

  if (prevInfo.symbol !== nextInfo.symbol) {
    return {
      headline: `${prevInfo.symbol} → ${nextInfo.symbol}`,
      detail: `Changed from ${prevInfo.name} (${prevInfo.character.toLowerCase()}) to ${nextInfo.name} (${nextInfo.character.toLowerCase()}).`,
    };
  }

  return null;
}

export function applyVoicingStyle(midiNotes, style = 'close') {
  const sorted = [...midiNotes].sort((a, b) => a - b);
  if (sorted.length < 3 || style === 'close') return sorted;

  if (style === 'drop2' && sorted.length >= 4) {
    // Drop the 2nd highest note down an octave
    const copy = [...sorted];
    const targetIdx = copy.length - 2;
    copy[targetIdx] -= 12;
    return copy.sort((a, b) => a - b);
  }

  if (style === 'open') {
    // Lift the 2nd note (usually 3rd) up an octave for wide open spacing
    const copy = [...sorted];
    copy[1] += 12;
    return copy.sort((a, b) => a - b);
  }

  return sorted;
}
