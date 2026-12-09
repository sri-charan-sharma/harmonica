export const EXTENDED_LESSON = {
  id: 'extended',
  title: 'Extended Chords',
  subtitle: '9ths, 11ths, 13ths & voicings',
  submodules: [
    {
      id: 'extended-1-colors',
      lessonId: 'extended',
      title: '9th, 11th & 13th Color Tones',
      objective: 'Add 9ths and 13ths above 7th chords to create rich neo-soul and jazz harmony.',
      prerequisites: ['triads-2-sevenths'],
      concept: {
        summary: 'Extensions are scale notes stacked an octave above the root: 9th (= 2nd), 11th (= 4th), and 13th (= 6th).',
        whyItMatters: 'Extensions add emotional color and shimmer without changing the chord’s core major/minor/dominant role.',
        keyPoints: [
          'Cmaj9 = C – E – G – B – D (adding the 9th = D).',
          'Adding the 9th softens tension and adds glassy sparkle.',
        ],
      },
      demo: {
        mode: 'chord',
        presets: [
          { label: 'Cmaj9 (C–E–G–B–D)', notes: [48, 52, 55, 59, 62], roles: ['root', 'guide', 'fifth', 'seventh', 'extension'], explanation: 'D on top opens up Cmaj7 with radiant sparkle.' },
          { label: 'Cm9 (C–Eb–G–Bb–D)', notes: [48, 51, 55, 58, 62], roles: ['root', 'guide', 'fifth', 'seventh', 'extension'], explanation: 'Velvety lo-fi & neo-soul minor color.' },
        ],
      },
      exercises: [
        {
          id: 'ext-1-ex1',
          type: 'mcq',
          prompt: 'Which note is the 9th of a C chord?',
          options: [
            { id: 'D', label: 'D (the 2nd, an octave higher)' },
            { id: 'F', label: 'F (the 4th)', mistakeKey: 'eleventh' },
            { id: 'A', label: 'A (the 6th)', mistakeKey: 'thirteenth' },
          ],
          correctOptionId: 'D',
          hint: 'Count past 7: 8 is C (octave), so 9 is the next scale note.',
          explanation: 'Since C is 8, D is 9 — the 9th is always a Major 2nd above the octave.',
          commonMistakes: {
            eleventh: 'F is the 11th (4th an octave up), not the 9th.',
            thirteenth: 'A is the 13th (6th an octave up), not the 9th.',
          },
        },
        {
          id: 'ext-1-ex2',
          type: 'chord_build',
          prompt: 'Build a Cmaj9 chord on the piano (C3, E3, G3, B3, D4).',
          target: { rootMidi: 48, requiredIntervals: [0, 4, 7, 11, 14] },
          hint: 'Select C3, E3, G3, B3, and add D4 on top.',
          explanation: 'C – E – G – B – D creates a lush Cmaj9 chord.',
          commonMistakes: {
            hasFlat7: 'Use B (Maj7) rather than Bb to keep it Cmaj9 instead of C9.',
            default: 'Include C, E, G, B, and D (the 9th).',
          },
        },
      ],
      completionCriteria: { requireDemoInteraction: true, minPassPercent: 70, masteryPercent: 100 },
    },
  ],
};

