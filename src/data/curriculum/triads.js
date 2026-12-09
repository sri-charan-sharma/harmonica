export const TRIADS_LESSON = {
  id: 'triads',
  title: 'Triads & 7th Chords',
  subtitle: 'Qualities & voice morphing',
  submodules: [
    {
      id: 'triads-1-triads',
      lessonId: 'triads',
      title: 'Major, Minor & Suspended Triads',
      objective: 'Build and distinguish Major, Minor, and Sus4 triads on the piano.',
      prerequisites: ['scales-2-modes'],
      concept: {
        summary: 'A triad stacks three notes: Root (1), 3rd (mood), and 5th (anchor).',
        whyItMatters: 'Changing just the middle note flips a chord from happy (3) to sad (b3) to open/suspended (4).',
        keyPoints: [
          'Major = 1 – 3 – 5 (0, 4, 7 semitones).',
          'Minor = 1 – b3 – 5 (0, 3, 7 semitones).',
          'Sus4 = 1 – 4 – 5 (0, 5, 7 semitones).',
        ],
      },
      demo: {
        mode: 'chord',
        presets: [
          { label: 'C Major (C–E–G)', notes: [60, 64, 67], roles: ['root', 'guide', 'fifth'], explanation: 'Bright, stable, resolved.' },
          { label: 'C Minor (C–Eb–G)', notes: [60, 63, 67], roles: ['root', 'guide', 'fifth'], explanation: 'Lowering E to Eb creates emotional depth.' },
          { label: 'Csus4 (C–F–G)', notes: [60, 65, 67], roles: ['root', 'extension', 'fifth'], explanation: 'Replacing E with F creates gentle anticipation.' },
        ],
      },
      exercises: [
        {
          id: 'tr-1-ex1',
          type: 'chord_build',
          prompt: 'Build a C Minor triad (C4, Eb4, G4) on the piano.',
          target: { rootMidi: 60, requiredIntervals: [0, 3, 7] },
          hint: 'Start on C4, add the Minor 3rd (Eb4), and the Perfect 5th (G4).',
          explanation: 'C – Eb – G (0, 3, 7 semitones) forms a C Minor triad.',
          commonMistakes: {
            hasMajor3rd: 'You used E (Major 3rd) instead of Eb — that builds C Major instead of C Minor.',
            missingThird: 'A triad needs a 3rd (Eb) to define its minor quality.',
          },
        },
        {
          id: 'tr-1-ex2',
          type: 'audio_id',
          audioNotes: [60, 65, 67],
          audioMode: 'chord',
          prompt: 'Listen to this triad. Which quality is it?',
          options: [
            { id: 'maj', label: 'Major Triad', mistakeKey: 'maj' },
            { id: 'sus4', label: 'Suspended 4th (sus4)' },
            { id: 'dim', label: 'Diminished Triad', mistakeKey: 'dim' },
          ],
          correctOptionId: 'sus4',
          hint: 'Notice how there is no major or minor 3rd — it feels like it wants to resolve down.',
          explanation: 'C – F – G replaces the 3rd with the 4th (F), creating the anticipatory sus4 sound.',
          commonMistakes: {
            maj: 'Major has a settled, bright 3rd; this chord feels suspended.',
            dim: 'Diminished has a harsh b5 tritone; sus4 sounds open and smooth.',
          },
        },
      ],
      completionCriteria: { requireDemoInteraction: true, minPassPercent: 70, masteryPercent: 100 },
    },
    {
      id: 'triads-2-sevenths',
      lessonId: 'triads',
      title: 'Major 7th vs. Dominant 7th',
      objective: 'Construct Cmaj7 and C7 and understand why changing B to Bb transforms the chord.',
      prerequisites: ['triads-1-triads'],
      concept: {
        summary: 'Adding a 7th on top of a triad adds harmonic color and direction.',
        whyItMatters: 'Major 7th (B) sounds dreamy and settled; Dominant 7th (Bb) creates a tritone with E that pulls forward.',
        keyPoints: [
          'Cmaj7 = C – E – G – B (0, 4, 7, 11).',
          'C7 = C – E – G – Bb (0, 4, 7, 10).',
        ],
      },
      demo: {
        mode: 'chord',
        presets: [
          { label: 'Cmaj7 (C–E–G–B)', notes: [60, 64, 67, 71], roles: ['root', 'guide', 'fifth', 'seventh'], explanation: 'Dreamy, lush, and settled.' },
          { label: 'C7 (C–E–G–Bb)', notes: [60, 64, 67, 70], roles: ['root', 'guide', 'fifth', 'seventh'], explanation: 'Lowering B to Bb creates bluesy forward pull.' },
        ],
      },
      exercises: [
        {
          id: 'tr-2-ex1',
          type: 'chord_build',
          prompt: 'Construct a Cmaj7 chord on the piano (C4, E4, G4, B4).',
          target: { rootMidi: 60, requiredIntervals: [0, 4, 7, 11] },
          hint: 'Build a C Major triad (C, E, G) and add B4 one half-step below C5.',
          explanation: 'C – E – G – B gives Cmaj7 its shimmering, warm sound.',
          commonMistakes: {
            hasFlat7: 'You used Bb instead of B — that creates C7 (Dominant 7th) instead of Cmaj7.',
            hasMinor3rd: 'Cmaj7 uses E (Major 3rd), not Eb.',
          },
        },
        {
          id: 'tr-2-ex2',
          type: 'chord_build',
          prompt: 'Now change B to Bb to turn Cmaj7 into C7 (Dominant 7th).',
          target: { rootMidi: 60, requiredIntervals: [0, 4, 7, 10] },
          hint: 'Keep C, E, G, and lower B4 by one semitone to Bb4.',
          explanation: 'Lowering B to Bb creates a tritone between E and Bb, giving C7 its forward pull.',
          commonMistakes: {
            hasMaj7: 'You kept B natural — lower it to Bb to make C7.',
            hasMinor3rd: 'Keep E natural (Major 3rd); C7 is major on the bottom with a b7 on top.',
          },
        },
      ],
      completionCriteria: { requireDemoInteraction: true, minPassPercent: 70, masteryPercent: 100 },
    },
  ],
};

