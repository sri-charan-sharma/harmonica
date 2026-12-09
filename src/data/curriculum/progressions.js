export const PROGRESSIONS_LESSON = {
  id: 'progressions',
  title: 'Harmonic Progressions',
  subtitle: 'Tension/release & cadences',
  submodules: [
    {
      id: 'progressions-1-cadences',
      lessonId: 'progressions',
      title: 'Tension & Release (ii – V – I)',
      objective: 'Recognize how ii7, V7, and Imaj7 create departure, tension, and resolution.',
      prerequisites: ['inversions-1-bass'],
      concept: {
        summary: 'Chord progressions tell a story by moving away from home (ii7), building tension (V7), and resolving back home (Imaj7).',
        whyItMatters: 'Understanding harmonic function lets you write progressions intentionally instead of guessing chords.',
        keyPoints: [
          'ii7 (Dm7) sets up smooth motion.',
          'V7 (G7) contains a tritone (B and F) that pulls strongly to C.',
          'Imaj7 (Cmaj7) resolves that tension into home.',
        ],
      },
      demo: {
        mode: 'progression',
        presets: [
          {
            label: 'ii7 – V7 – Imaj7 (Dm7 → G7 → Cmaj7)',
            notes: [62, 65, 69, 72],
            chords: [
              [62, 65, 69, 72],
              [55, 59, 62, 65],
              [60, 64, 67, 71],
            ],
            explanation: 'Departure (Dm7) → Tension (G7) → Home (Cmaj7).',
          },
        ],
      },
      exercises: [
        {
          id: 'prog-1-ex1',
          type: 'mcq',
          prompt: 'In a ii – V – I progression in C Major, which chord provides the strongest tension pulling back to C?',
          options: [
            { id: 'Dm7', label: 'Dm7 (ii7)', mistakeKey: 'subdominant' },
            { id: 'G7', label: 'G7 (V7)' },
            { id: 'Cmaj7', label: 'Cmaj7 (Imaj7)', mistakeKey: 'tonic' },
          ],
          correctOptionId: 'G7',
          hint: 'Look for the Dominant 7th chord containing the tritone B–F.',
          explanation: 'G7 (V7) creates dominant tension that resolves cleanly into Cmaj7 (Imaj7).',
          commonMistakes: {
            subdominant: 'Dm7 (ii7) sets up the motion, while G7 (V7) creates the strongest pull.',
            tonic: 'Cmaj7 (Imaj7) is home/resolution, not tension.',
          },
        },
        {
          id: 'prog-1-ex2',
          type: 'practical_challenge',
          prompt: 'Resolve the progression! Build the V7 chord (G7: G3, B3, D4, F4) on the piano.',
          target: { rootMidi: 55, requiredIntervals: [0, 4, 7, 10] },
          hint: 'Start on G3, add B3 (Major 3rd), D4 (5th), and F4 (b7).',
          explanation: 'G – B – D – F is G7, the Dominant 7th chord that resolves into Cmaj7.',
          commonMistakes: {
            hasMaj7: 'Use F natural (b7) instead of F# — G7 is a Dominant 7th, not Gmaj7.',
            default: 'Select G3, B3, D4, and F4 on the piano.',
          },
        },
      ],
      completionCriteria: { requireDemoInteraction: true, minPassPercent: 70, masteryPercent: 100 },
    },
  ],
};

