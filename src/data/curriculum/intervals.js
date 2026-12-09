export const INTERVALS_LESSON = {
  id: 'intervals',
  title: 'Notes & Intervals',
  subtitle: 'Distance, tension & ear training',
  submodules: [
    {
      id: 'intervals-1-steps',
      lessonId: 'intervals',
      title: 'Half Steps & Whole Steps',
      objective: 'Distinguish 1-semitone vs. 2-semitone steps by sight and ear.',
      prerequisites: [],
      concept: {
        summary: 'Every melody and chord is built from two basic distances: a half step (1 key away, including black keys) and a whole step (2 keys away).',
        whyItMatters: 'Half steps create sharp tension and magnetic pull; whole steps create smooth, open motion.',
        keyPoints: [
          'E to F and B to C are natural half steps with no black key in between.',
          'A Minor 2nd (1 semitone) sounds tense; a Major 2nd (2 semitones) sounds open.',
        ],
      },
      demo: {
        mode: 'sequence',
        presets: [
          {
            label: 'Half Step (C → C# / Db)',
            notes: [60, 61],
            roles: ['root', 'tension'],
            explanation: '1 semitone apart — tight, suspenseful friction.',
          },
          {
            label: 'Whole Step (C → D)',
            notes: [60, 62],
            roles: ['root', 'extension'],
            explanation: '2 semitones apart — clean, forward melodic step.',
          },
        ],
      },
      exercises: [
        {
          id: 'int-1-ex1',
          type: 'mcq',
          prompt: 'How many semitones are in a Whole Step (Major 2nd)?',
          options: [
            { id: '1', label: '1 semitone', mistakeKey: 'halfStep' },
            { id: '2', label: '2 semitones' },
            { id: '3', label: '3 semitones', mistakeKey: 'minorThird' },
          ],
          correctOptionId: '2',
          hint: 'Count both white and black keys between C and D.',
          explanation: 'C → C# is 1 semitone, and C# → D is the 2nd semitone, making 2 semitones total.',
          commonMistakes: {
            halfStep: '1 semitone is a Half Step (Minor 2nd), not a Whole Step.',
            minorThird: '3 semitones is a Minor 3rd (skipping 2 keys in between).',
          },
        },
        {
          id: 'int-1-ex2',
          type: 'interval_id',
          interactivePiano: true,
          rootMidi: 60,
          anchorMidis: [60],
          targetMidi: 62,
          prompt: 'Click the note that is a Whole Step (Major 2nd) above C4.',
          hint: 'Skip C#4 and land two semitones above C4.',
          explanation: 'D4 is 2 semitones above C4, forming a Major 2nd.',
          commonMistakes: {
            default: 'Count two keys up from C4 (including black keys): C#4 is 1, D4 is 2.',
          },
        },
        {
          id: 'int-1-ex3',
          type: 'audio_id',
          audioNotes: [60, 61],
          audioMode: 'sequence',
          prompt: 'Listen to the audio prompt. Which step do you hear?',
          options: [
            { id: 'm2', label: 'Half Step (Minor 2nd)' },
            { id: 'M2', label: 'Whole Step (Major 2nd)', mistakeKey: 'wholeStep' },
            { id: 'P5', label: 'Perfect 5th', mistakeKey: 'fifth' },
          ],
          correctOptionId: 'm2',
          hint: 'Listen for tight, Jaws-like tension between two adjacent keys.',
          explanation: 'C4 to C#4 is 1 semitone (Minor 2nd), creating immediate half-step friction.',
          commonMistakes: {
            wholeStep: 'A Whole Step sounds open and stepwise; this example has tight half-step tension.',
            fifth: 'A Perfect 5th is a wide 7-semitone leap, not an adjacent step.',
          },
        },
      ],
      completionCriteria: { requireDemoInteraction: true, minPassPercent: 70, masteryPercent: 100 },
    },
    {
      id: 'intervals-2-quality',
      lessonId: 'intervals',
      title: '3rds, 5ths & the Tritone',
      objective: 'Hear and build Major 3rds, Minor 3rds, Perfect 5ths, and Tritones.',
      prerequisites: ['intervals-1-steps'],
      concept: {
        summary: '3rds decide whether a sound feels bright or dark, 5ths anchor it, and the Tritone (6 semitones) creates magnetic tension.',
        whyItMatters: 'Almost every chord in modern music is built from combinations of 3rds, 5ths, and tritones.',
        keyPoints: [
          'Minor 3rd = 3 semitones (dark/soulful); Major 3rd = 4 semitones (bright/warm).',
          'Perfect 5th = 7 semitones (stable anchor).',
          'Tritone = 6 semitones (restless tension that wants to resolve).',
        ],
      },
      demo: {
        mode: 'chord',
        presets: [
          { label: 'Major 3rd (C + E)', notes: [60, 64], roles: ['root', 'guide'], explanation: '4 semitones — bright and open.' },
          { label: 'Minor 3rd (C + Eb)', notes: [60, 63], roles: ['root', 'guide'], explanation: '3 semitones — warm melancholy.' },
          { label: 'Tritone (C + F#)', notes: [60, 66], roles: ['root', 'tension'], explanation: '6 semitones — maximum harmonic pull.' },
        ],
      },
      exercises: [
        {
          id: 'int-2-ex1',
          type: 'interval_id',
          interactivePiano: true,
          rootMidi: 60,
          anchorMidis: [60],
          targetMidi: 64,
          prompt: 'Click the Major 3rd above C4 on the piano.',
          hint: 'Count 4 semitones up from C4.',
          explanation: 'E4 is 4 semitones above C4, giving the Major 3rd its bright resonance.',
          commonMistakes: {
            default: 'Count 4 half-steps above C4: C# (1), D (2), Eb (3), E (4).',
          },
        },
        {
          id: 'int-2-ex2',
          type: 'audio_id',
          audioNotes: [60, 66],
          audioMode: 'chord',
          prompt: 'Listen to these two notes played together. What interval is this?',
          options: [
            { id: 'P5', label: 'Perfect 5th', mistakeKey: 'fifth' },
            { id: 'TT', label: 'Tritone (6 semitones)' },
            { id: 'M3', label: 'Major 3rd', mistakeKey: 'maj3' },
          ],
          correctOptionId: 'TT',
          hint: 'Does it sound stable like a power chord, or restless and unresolved?',
          explanation: 'C + F# is 6 semitones apart — the Tritone splits the octave in half and pulls for resolution.',
          commonMistakes: {
            fifth: 'A Perfect 5th sounds hollow and rock-solid; this interval is edgy and unstable.',
            maj3: 'A Major 3rd sounds warm and sweet, whereas this interval creates sharp tension.',
          },
        },
      ],
      completionCriteria: { requireDemoInteraction: true, minPassPercent: 70, masteryPercent: 100 },
    },
  ],
};

