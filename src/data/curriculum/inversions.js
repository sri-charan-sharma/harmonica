export const INVERSIONS_LESSON = {
  id: 'inversions',
  title: 'Chord Inversions',
  subtitle: 'Bass rotation & voice leading',
  submodules: [
    {
      id: 'inversions-1-bass',
      lessonId: 'inversions',
      title: 'Root, 1st & 2nd Inversions',
      objective: 'Re-voice a chord with its 3rd or 5th in the bass to create smooth basslines.',
      prerequisites: ['extended-1-colors'],
      concept: {
        summary: 'An inversion keeps the same chord notes but places a different chord tone at the bottom (the bass).',
        whyItMatters: 'Inversions let chords connect smoothly without big hand jumps and create lyrical, stepwise basslines.',
        keyPoints: [
          'Root position: C is lowest (C–E–G).',
          '1st inversion (C/E): E is lowest (E–G–C).',
          '2nd inversion (C/G): G is lowest (G–C–E).',
        ],
      },
      demo: {
        mode: 'chord',
        presets: [
          { label: 'Root Position (C–E–G)', notes: [60, 64, 67], roles: ['root', 'guide', 'fifth'], explanation: 'C in the bass — grounded and stable.' },
          { label: '1st Inversion (C/E)', notes: [64, 67, 72], roles: ['bass', 'fifth', 'root'], explanation: 'E in the bass — lighter and lyrical.' },
          { label: '2nd Inversion (C/G)', notes: [55, 60, 64], roles: ['bass', 'root', 'guide'], explanation: 'G in the bass — suspended, dramatic feel.' },
        ],
      },
      exercises: [
        {
          id: 'inv-1-ex1',
          type: 'practical_challenge',
          prompt: 'Build C Major in 1st Inversion (C/E): E4 must be your lowest note, with G4 and C5 above it.',
          target: { rootMidi: 60, requiredIntervals: [0, 4, 7], requiredBassPc: 4 },
          hint: 'Click E4, G4, and C5 on the piano (do not click C4 below E4).',
          explanation: 'Putting E4 at the bottom gives C/E — same C Major chord, smoother bass connection.',
          commonMistakes: {
            wrongBass: 'Your lowest note is not E! Make sure E is the lowest key selected.',
            default: 'Select only C, E, and G, with E as the lowest pitch.',
          },
        },
        {
          id: 'inv-1-ex2',
          type: 'mcq',
          prompt: 'In C/G (2nd Inversion), which note is in the bass?',
          options: [
            { id: 'C', label: 'C', mistakeKey: 'root' },
            { id: 'E', label: 'E', mistakeKey: 'first' },
            { id: 'G', label: 'G (the 5th)' },
          ],
          correctOptionId: 'G',
          hint: 'The note after the slash (/) always tells you the bass note.',
          explanation: 'In slash-chord notation C/G, C is the chord and G is the bass note.',
          commonMistakes: {
            root: 'C in the bass is Root Position (just C).',
            first: 'E in the bass is 1st Inversion (C/E).',
          },
        },
      ],
      completionCriteria: { requireDemoInteraction: true, minPassPercent: 70, masteryPercent: 100 },
    },
  ],
};

