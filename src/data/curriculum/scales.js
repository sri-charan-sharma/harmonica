export const SCALES_LESSON = {
  id: 'scales',
  title: 'Scales & Modes',
  subtitle: 'Modes, color notes & chords',
  submodules: [
    {
      id: 'scales-1-major-minor',
      lessonId: 'scales',
      title: 'Major vs. Natural Minor',
      objective: 'Hear how lowering the 3rd, 6th, and 7th turns Major into Minor.',
      prerequisites: ['intervals-2-quality'],
      concept: {
        summary: 'A scale is a curated set of 7 notes. Major uses W-W-H-W-W-W-H; lowering degrees 3, 6, and 7 gives Natural Minor.',
        whyItMatters: 'Knowing which 3 notes change lets you shift any melody from bright to reflective immediately.',
        keyPoints: [
          'Major: 1 – 2 – 3 – 4 – 5 – 6 – 7.',
          'Natural Minor: 1 – 2 – b3 – 4 – 5 – b6 – b7.',
        ],
      },
      demo: {
        mode: 'sequence',
        presets: [
          { label: 'Major Scale', notes: [60, 62, 64, 65, 67, 69, 71], explanation: 'Bright, resolved, classic major sound.' },
          { label: 'Natural Minor', notes: [60, 62, 63, 65, 67, 68, 70], explanation: 'b3, b6, and b7 create emotional depth.' },
        ],
      },
      exercises: [
        {
          id: 'sc-1-ex1',
          type: 'mcq',
          prompt: 'Which degrees are lowered to turn a Major scale into Natural Minor?',
          options: [
            { id: '367', label: '3rd, 6th, and 7th (b3, b6, b7)' },
            { id: '24', label: '2nd and 4th', mistakeKey: 'wrongDegrees' },
            { id: '5', label: 'Only the 5th', mistakeKey: 'wrongFifth' },
          ],
          correctOptionId: '367',
          hint: 'The root, 2nd, 4th, and 5th stay the same in both scales.',
          explanation: 'Lowering 3, 6, and 7 transforms Major into Natural Minor (Aeolian).',
          commonMistakes: {
            wrongDegrees: 'The 2nd and 4th stay natural in Natural Minor.',
            wrongFifth: 'Lowering the 5th creates a diminished sound, not Natural Minor.',
          },
        },
        {
          id: 'sc-1-ex2',
          type: 'audio_id',
          audioNotes: [60, 62, 63, 65, 67, 68, 70],
          audioMode: 'sequence',
          prompt: 'Listen to the scale. Is it Major or Natural Minor?',
          options: [
            { id: 'maj', label: 'Major Scale', mistakeKey: 'majMistake' },
            { id: 'min', label: 'Natural Minor Scale' },
          ],
          correctOptionId: 'min',
          hint: 'Listen to the 3rd note — is it bright (E) or dark (Eb)?',
          explanation: 'The flat 3rd (Eb), flat 6th (Ab), and flat 7th (Bb) give this scale its minor color.',
          commonMistakes: {
            majMistake: 'Listen to the 3rd and 6th notes — they sit lower and darker than Major.',
          },
        },
      ],
      completionCriteria: { requireDemoInteraction: true, minPassPercent: 70, masteryPercent: 100 },
    },
    {
      id: 'scales-2-modes',
      lessonId: 'scales',
      title: 'Color Modes: Dorian & Lydian',
      objective: 'Identify the single characteristic note that defines Dorian (#6 over minor) and Lydian (#4 over major).',
      prerequisites: ['scales-1-major-minor'],
      concept: {
        summary: 'Modes are scales with one signature "color note" that shifts the mood without losing stability.',
        whyItMatters: 'Lydian’s #4 gives film scores their floating wonder; Dorian’s natural 6 gives funk and jazz-soul their groove.',
        keyPoints: [
          'Lydian = Major scale with a raised #4.',
          'Dorian = Natural Minor with a raised natural 6.',
        ],
      },
      demo: {
        mode: 'sequence',
        presets: [
          { label: 'Lydian (#4)', notes: [60, 62, 64, 66, 67, 69, 71], explanation: 'F# (#4) removes the 3-to-4 tension for a floating feel.' },
          { label: 'Dorian (♮6)', notes: [60, 62, 63, 65, 67, 69, 70], explanation: 'Natural A (6) lifts minor out of sadness into groove.' },
        ],
      },
      exercises: [
        {
          id: 'sc-2-ex1',
          type: 'mcq',
          prompt: 'What single note changes a Major scale into Lydian?',
          options: [
            { id: 's4', label: 'Raising the 4th (#4)' },
            { id: 'b7', label: 'Lowering the 7th (b7)', mistakeKey: 'mixo' },
            { id: 'b2', label: 'Lowering the 2nd (b2)', mistakeKey: 'phryg' },
          ],
          correctOptionId: 's4',
          hint: 'Think of the bright, floating film-score note.',
          explanation: 'Raising the 4th (#4) creates Lydian’s weightless, wondrous character.',
          commonMistakes: {
            mixo: 'Lowering the 7th creates Mixolydian (bluesy major), not Lydian.',
            phryg: 'Lowering the 2nd creates Phrygian (dark flamenco color).',
          },
        },
      ],
      completionCriteria: { requireDemoInteraction: true, minPassPercent: 70, masteryPercent: 100 },
    },
  ],
};

