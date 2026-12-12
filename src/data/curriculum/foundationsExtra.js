export const FOUNDATIONS_EXTRA_SUBMODULES = [
  {
    id: 'foundations-interval-inversion',
    lessonId: 'intervals',
    title: 'Compound Intervals & Interval Inversion',
    objective: 'Invert simple intervals with the Rule of 9 and map compound intervals (9ths, 11ths, 13ths) back to simple equivalents.',
    prerequisites: [],
    concept: {
      summary: 'Inverting an interval flips the bottom note up an octave (or top note down). The two interval sizes always sum to 9, and qualities swap: Major ↔ Minor, Augmented ↔ Diminished, while Perfect stays Perfect. Intervals wider than an octave (9ths, 11ths, 13ths) are compound versions of 2nds, 4ths, and 6ths.',
      whyItMatters: 'Interval inversion lets you recognize upside-down voicings instantly, and compound intervals explain why a 9th sounds open and lush while a close 2nd rubs.',
      keyPoints: [
        'Rule of 9: C→E (Major 3rd) inverts to E→C (Minor 6th) because 3 + 6 = 9 and Major flips to Minor.',
        'Perfect 5th (C→G) inverts to Perfect 4th (G→C): 5 + 4 = 9 and Perfect stays Perfect.',
        'Compound equivalents: 2nd + 7 = 9th, 4th + 7 = 11th, 6th + 7 = 13th.',
      ],
    },
    demo: {
      mode: 'sequence',
      startMidi: 48,
      endMidi: 84,
      presets: [
        {
          label: 'Major 3rd → Minor 6th Inversion (C4–E4 → E4–C5)',
          notes: [60, 64, 64, 72],
          roles: ['root', 'guide', 'guide', 'root'],
          explanation: '3 + 6 = 9 and Major flips to Minor: C4→E4 (M3) inverts to E4→C5 (m6).',
        },
        {
          label: 'Perfect 5th → Perfect 4th (C4–G4 → G4–C5)',
          notes: [60, 67, 67, 72],
          roles: ['root', 'fifth', 'fifth', 'root'],
          explanation: '5 + 4 = 9 and Perfect remains Perfect.',
        },
        {
          label: 'Close 2nd vs Open 9th (C4–D4 vs C4–D5)',
          notes: [60, 62, 60, 74],
          roles: ['root', 'tension', 'root', 'extension'],
          explanation: 'Same pitch classes C and D, but shifting D up an octave turns a tight Major 2nd into an open Major 9th.',
        },
      ],
    },
    exercises: [
      {
        id: 'fii-ex1',
        type: 'mcq',
        prompt: 'By the Rule of 9, what does a Major 3rd invert into?',
        options: [
          { id: 'm6', label: 'Minor 6th' },
          { id: 'M6', label: 'Major 6th', mistakeKey: 'sameQuality' },
          { id: 'm3', label: 'Minor 3rd', mistakeKey: 'wrongNumber' },
          { id: 'P6', label: 'Perfect 6th', mistakeKey: 'invalidQuality' },
        ],
        correctOptionId: 'm6',
        hint: 'Subtract 3 from 9 for the number, and flip Major to Minor.',
        explanation: '9 − 3 = 6, and Major flips to Minor, giving a Minor 6th (8 semitones).',
        commonMistakes: {
          sameQuality: 'Inversion flips Major ↔ Minor; only Perfect intervals keep their quality.',
          wrongNumber: '3 + 3 = 6, not 9. The inverted size must sum to 9.',
          invalidQuality: '6ths are Major or Minor (not Perfect).',
        },
      },
      {
        id: 'fii-ex2',
        type: 'interval_id',
        interactivePiano: true,
        rootMidi: 60,
        anchorMidis: [60],
        targetMidi: 74,
        prompt: 'Click D5 on the keyboard to form a Major 9th (compound Major 2nd) above C4.',
        hint: 'Find D4 (2 semitones above C4), then go up one full octave to D5.',
        explanation: 'D5 (MIDI 74) is 14 semitones above C4—a Major 2nd plus an octave equals a Major 9th.',
        commonMistakes: {
          default: 'D4 is a simple Major 2nd; go one octave higher to D5 for a Major 9th.',
        },
      },
      {
        id: 'fii-ex3',
        type: 'mcq',
        prompt: 'Which simple interval corresponds to a 13th?',
        options: [
          { id: '4th', label: '4th', mistakeKey: 'eleven' },
          { id: '6th', label: '6th' },
          { id: '2nd', label: '2nd', mistakeKey: 'nine' },
        ],
        correctOptionId: '6th',
        hint: 'Subtract 7 from the compound interval number (13 − 7).',
        explanation: '13 − 7 = 6: a 13th is a 6th displaced up an octave (e.g., A5 over C4).',
        commonMistakes: {
          eleven: '11 − 7 = 4, so the 11th corresponds to a 4th.',
          nine: '9 − 7 = 2, so the 9th corresponds to a 2nd.',
        },
      },
    ],
  },
  {
    id: 'foundations-expression',
    lessonId: 'intervals',
    title: 'Dynamics, Articulation & Musical Phrasing',
    objective: 'Hear and apply velocity and note-length contrast to transform a flat line into an expressive musical phrase.',
    prerequisites: [],
    concept: {
      summary: 'Notes alone do not make music alive—dynamics (volume contour from pp to ff) and articulation (legato smoothness vs staccato separation vs accents) shape tension, breath, and forward motion.',
      whyItMatters: 'Whether programming MIDI in a DAW or playing piano, phrasing and velocity curves separate robotic playback from human musicianship.',
      keyPoints: [
        'Crescendo (<) builds energy into a phrase peak; diminuendo (>) releases it.',
        'Legato connects notes smoothly without gaps; staccato shortens notes for rhythmic punch.',
        'Tenuto leans into a note for full weight; accent highlights a specific beat or syncopation.',
      ],
    },
    demo: {
      mode: 'sequence',
      presets: [
        {
          label: 'Legato Arch Phrase (Connected C–D–E–G–E)',
          notes: [60, 62, 64, 67, 64],
          roles: ['root', 'guide', 'guide', 'fifth', 'guide'],
          explanation: 'Smoothly connected stepwise/arpeggio contour rising to G4 before relaxing back to E4.',
        },
        {
          label: 'Staccato & Accented Motif (C–C–G–E)',
          notes: [60, 60, 67, 64],
          roles: ['root', 'root', 'fifth', 'guide'],
          explanation: 'Short, detached rhythmic hits emphasize pulse and articulation contrast.',
        },
      ],
    },
    exercises: [
      {
        id: 'fexp-ex1',
        type: 'mcq',
        prompt: 'Which articulation instructs a performer to play notes short and detached?',
        options: [
          { id: 'legato', label: 'Legato', mistakeKey: 'legato' },
          { id: 'staccato', label: 'Staccato' },
          { id: 'tenuto', label: 'Tenuto', mistakeKey: 'tenuto' },
        ],
        correctOptionId: 'staccato',
        hint: 'Think of crisp, separated dots above or below noteheads.',
        explanation: 'Staccato shortens each note’s duration, leaving space before the next attack.',
        commonMistakes: {
          legato: 'Legato means smooth and connected with no silence between notes.',
          tenuto: 'Tenuto means holding a note for its full value (or giving it slight weight).',
        },
      },
      {
        id: 'fexp-ex2',
        type: 'mcq',
        prompt: 'In MIDI and live performance, a gradual increase in loudness toward a phrase climax is called:',
        options: [
          { id: 'dim', label: 'Diminuendo', mistakeKey: 'dim' },
          { id: 'cresc', label: 'Crescendo' },
          { id: 'stacc', label: 'Staccato', mistakeKey: 'stacc' },
        ],
        correctOptionId: 'cresc',
        hint: 'Italian for "growing" in volume.',
        explanation: 'Crescendo gradually raises dynamic intensity (or MIDI velocity) into a target peak.',
        commonMistakes: {
          dim: 'Diminuendo means gradually getting softer.',
          stacc: 'Staccato controls note length/separation, not dynamic swell.',
        },
      },
      {
        id: 'fexp-ex3',
        type: 'mcq',
        prompt: 'If a 4-bar melody sounds robotic in a piano roll despite having great pitches, what is usually missing?',
        options: [
          { id: 'dyn', label: 'Velocity variation, articulation contrast, and phrase taper' },
          { id: 'oct', label: 'Transposing everything up 3 octaves', mistakeKey: 'oct' },
          { id: 'flat', label: 'Setting every note to identical velocity and length', mistakeKey: 'flat' },
        ],
        correctOptionId: 'dyn',
        hint: 'Human performers breathe, lean into peak notes, and taper phrase endings.',
        explanation: 'Dynamic contour and varied note lengths create musical direction and human phrasing.',
        commonMistakes: {
          oct: 'Changing register alone does not add dynamic or rhythmic expression.',
          flat: 'Identical velocities and lengths are what make playback sound mechanical.',
        },
      },
    ],
  },
];
