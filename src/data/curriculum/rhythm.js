export const RHYTHM_SUBMODULES = [
  {
    id: 'rhythm-meter',
    lessonId: 'intervals',
    title: 'Beat, Time Signatures & Simple vs Compound Meter',
    objective: 'Decode time signature numerators/denominators and distinguish simple (3/4) vs compound (6/8) meters by ear.',
    prerequisites: [],
    concept: {
      summary: 'A time signature organizes musical pulse into bars. The top number tells how many beats or subdivisions fill a bar; the bottom number identifies the note value (4 = quarter, 8 = eighth). Simple meters (2/4, 3/4, 4/4) divide each beat in 2; compound meters (6/8, 9/8, 12/8) group eighth notes in 3s so each main beat divides in 3.',
      whyItMatters: '3/4 and 6/8 both contain six eighth notes per bar, yet 3/4 feels like three duple beats (ONE-and TWO-and THREE-and) while 6/8 feels like two broad triplet swings (ONE-two-three FOUR-five-six).',
      keyPoints: [
        'Top number = count per bar; bottom number = note value (4 = quarter note, 8 = eighth note).',
        'Simple meter (2/4, 3/4, 4/4): beats divide naturally into 2 equal halves.',
        'Compound meter (6/8, 9/8, 12/8): beats divide into 3 (dotted-quarter pulse).',
      ],
    },
    demo: {
      mode: 'sequence',
      presets: [
        {
          label: '4/4 Simple Quadruple Pulse (Strong-weak-med-weak)',
          notes: [72, 60, 67, 60],
          roles: ['root', 'fifth', 'guide', 'fifth'],
          explanation: 'Beat 1 is strongest (C5), beat 3 has secondary weight (G4), beats 2 and 4 are lighter.',
        },
        {
          label: '3/4 Simple Triple Waltz (ONE-two-three)',
          notes: [72, 64, 67, 72, 64, 67],
          roles: ['root', 'guide', 'fifth', 'root', 'guide', 'fifth'],
          explanation: 'Three quarter-note beats per bar, each subdividing in 2.',
        },
        {
          label: '6/8 Compound Duple (ONE-two-three FOUR-five-six)',
          notes: [72, 60, 60, 67, 60, 60],
          roles: ['root', 'fifth', 'fifth', 'guide', 'fifth', 'fifth'],
          explanation: 'Six eighth notes grouped into TWO main dotted-quarter beats (accents on 1 and 4).',
        },
      ],
    },
    exercises: [
      {
        id: 'rhy-1-ex1',
        type: 'mcq',
        prompt: 'How do 3/4 and 6/8 differ when both contain six eighth notes per bar?',
        options: [
          { id: 'group', label: '3/4 has 3 beats (2 eighths each); 6/8 has 2 dotted-quarter beats (3 eighths each)' },
          { id: 'tempo', label: '6/8 is always twice as fast as 3/4', mistakeKey: 'tempo' },
          { id: 'same', label: 'They have identical accent patterns', mistakeKey: 'same' },
        ],
        correctOptionId: 'group',
        hint: 'Compare ONE-and TWO-and THREE-and (3/4) against ONE-two-three FOUR-five-six (6/8).',
        explanation: '3/4 is simple triple (3 groups of 2 eighths); 6/8 is compound duple (2 groups of 3 eighths).',
        commonMistakes: {
          tempo: 'Meter defines beat grouping, not absolute BPM speed.',
          same: 'Accenting beats 1-3-5 (3/4) feels completely different from 1-4 (6/8).',
        },
      },
      {
        id: 'rhy-1-ex2',
        type: 'mcq',
        prompt: 'In the time signature 5/8, what does the bottom number 8 indicate?',
        options: [
          { id: 'beats', label: 'There are 8 beats per bar', mistakeKey: 'topBottom' },
          { id: 'eighth', label: 'The eighth note receives 1 subdivision count' },
          { id: 'oct', label: 'The bar lasts 8 seconds', mistakeKey: 'seconds' },
        ],
        correctOptionId: 'eighth',
        hint: '4 = quarter note, 8 = eighth note, 16 = sixteenth note.',
        explanation: '5/8 means five eighth-note counts per measure.',
        commonMistakes: {
          topBottom: 'The TOP number tells how many counts; the bottom number names the note value.',
          seconds: 'Time signatures measure musical subdivisions, not clock seconds.',
        },
      },
      {
        id: 'rhy-1-ex3',
        type: 'audio_id',
        audioNotes: [72, 60, 60, 67, 60, 60],
        audioMode: 'sequence',
        prompt: 'Listen to the accent pattern (strong on 1, medium on 4 out of 6 pulses). Which meter is this?',
        options: [
          { id: '68', label: '6/8 (Compound Duple: 3 + 3)' },
          { id: '34', label: '3/4 (Simple Triple: 2 + 2 + 2)', mistakeKey: 'triple' },
          { id: '44', label: '4/4 (Simple Quadruple)', mistakeKey: 'quad' },
        ],
        correctOptionId: '68',
        hint: 'Count groups of 3: ONE-two-three, FOUR-five-six.',
        explanation: 'Accents on pulses 1 and 4 divide 6 eighths into two compound beats (6/8).',
        commonMistakes: {
          triple: '3/4 accents pulses 1, 3, and 5 (three groups of two).',
          quad: '4/4 groups into 4 or 8 binary pulses, not two 3-pulse groups.',
        },
      },
    ],
  },
  {
    id: 'rhythm-subdivisions',
    lessonId: 'intervals',
    title: 'Subdivisions, Rests, Ties & Anacrusis',
    objective: 'Read and distinguish binary subdivisions (1/4 to 1/16), triplets, rests, dotted/tied durations, and pickup bars.',
    prerequisites: [],
    concept: {
      summary: 'Within any beat, rhythm divides either evenly in powers of 2 (half, quarter, eighth, sixteenth) or into tuplets such as triplets (3 notes in the space of 2). Rests measure intentional silence, ties/dots extend durations across beats or barlines, and an anacrusis (pickup) starts a phrase before beat 1.',
      whyItMatters: 'Knowing how subdivisions, rests, and ties work lets you place notes cleanly in a piano-roll grid and hear why silence creates groove.',
      keyPoints: [
        '1 quarter note = 2 eighth notes = 4 sixteenth notes = 3 eighth-note triplets.',
        'A dot adds half of a note’s value (dotted quarter = 1.5 beats); a tie merges two adjacent notes into one sustained sound.',
        'An anacrusis (pickup) launches a melody on an upbeat leading into bar 1’s downbeat.',
      ],
    },
    demo: {
      mode: 'sequence',
      presets: [
        {
          label: 'Quarter → Eighth → Triplet Feel',
          notes: [60, 60, 64, 64, 67, 67, 67],
          roles: ['root', 'root', 'guide', 'guide', 'fifth', 'fifth', 'fifth'],
          explanation: 'Moving from steady roots to paired eighths and 3-against-2 triplet motion.',
        },
        {
          label: 'Anacrusis Pickup Into Downbeat (G4 → C5)',
          notes: [67, 72, 64, 67],
          roles: ['fifth', 'root', 'guide', 'fifth'],
          explanation: 'The opening G4 acts as an upbeat pickup launching directly onto the strong C5 downbeat.',
        },
      ],
    },
    exercises: [
      {
        id: 'rhy-2-ex1',
        type: 'mcq',
        prompt: 'In 4/4 time, how many sixteenth notes equal one dotted quarter note?',
        options: [
          { id: '4', label: '4 sixteenth notes', mistakeKey: 'quarter' },
          { id: '6', label: '6 sixteenth notes' },
          { id: '8', label: '8 sixteenth notes', mistakeKey: 'half' },
        ],
        correctOptionId: '6',
        hint: 'A quarter note = 4 sixteenths, and a dot adds half of that value (+2).',
        explanation: '1 quarter (4 sixteenths) + dot (+2 sixteenths) = 6 sixteenth notes (1.5 beats).',
        commonMistakes: {
          quarter: '4 sixteenths is an undotted quarter note.',
          half: '8 sixteenths equals a half note (2 full beats).',
        },
      },
      {
        id: 'rhy-2-ex2',
        type: 'mcq',
        prompt: 'What does a tie connecting a quarter note on beat 4 to a quarter note on beat 1 of the next bar do?',
        options: [
          { id: 'reattack', label: 'Plays both notes separately', mistakeKey: 'slur' },
          { id: 'sustain', label: 'Combines them into one continuous 2-beat sound across the barline' },
          { id: 'rest', label: 'Silences beat 1', mistakeKey: 'rest' },
        ],
        correctOptionId: 'sustain',
        hint: 'A tie connects two notes of the exact same pitch.',
        explanation: 'Unlike a slur, a tie merges two identical pitches into a single unbroken duration across beats or barlines.',
        commonMistakes: {
          slur: 'A slur connects different pitches smoothly; a tie sustains a single pitch without re-attacking.',
          rest: 'Rests represent silence, whereas ties extend sound.',
        },
      },
      {
        id: 'rhy-2-ex3',
        type: 'mcq',
        prompt: 'One eighth-note triplet places how many equal notes into the duration of a single quarter-note beat?',
        options: [
          { id: '2', label: '2 notes', mistakeKey: 'binary' },
          { id: '3', label: '3 notes' },
          { id: '4', label: '4 notes', mistakeKey: 'sixteenth' },
        ],
        correctOptionId: '3',
        hint: 'Triplet = 3-in-the-time-of-2.',
        explanation: 'An eighth-note triplet divides one beat into 3 equal subdivisions instead of 2.',
        commonMistakes: {
          binary: '2 equal notes per beat are normal straight eighth notes.',
          sixteenth: '4 equal notes per beat are sixteenth notes.',
        },
      },
    ],
  },
  {
    id: 'rhythm-syncopation',
    lessonId: 'intervals',
    title: 'Syncopation, Backbeat & Swing',
    objective: 'Identify off-beat anticipations, backbeat emphasis, and straight (50/50) vs swung (67/33) eighth-note ratios.',
    prerequisites: [],
    concept: {
      summary: 'Syncopation places accents or chord changes on weak beats or off-beat subdivisions ("and" of 2, "and" of 4) instead of strong downbeats. Swing shifts the second eighth note of each pair later (roughly a 67/33 triplet ratio instead of straight 50/50), creating jazz and shuffle bounce.',
      whyItMatters: 'Syncopation and swing transform stiff grid chords into living grooves across pop, funk, jazz, and electronic production.',
      keyPoints: [
        'Backbeat: stressing beats 2 and 4 in 4/4 (where the snare drum usually lands).',
        'Anticipation: striking a chord an eighth or sixteenth note early before beat 1 or beat 3.',
        'Straight feel = 50/50 even eighths; Triplet swing = ~67/33 long-short lilt.',
      ],
    },
    demo: {
      mode: 'sequence',
      presets: [
        {
          label: 'On-Beat vs Syncopated Anticipation',
          notes: [60, 64, 67, 65, 69, 72],
          roles: ['root', 'guide', 'fifth', 'tension', 'extension', 'root'],
          explanation: 'Stepping early onto F4/A4/C5 before the barline creates forward harmonic pull.',
        },
        {
          label: 'Backbeat Accent Pattern (2 & 4 Focus)',
          notes: [48, 67, 48, 67],
          roles: ['bass', 'fifth', 'bass', 'fifth'],
          explanation: 'Low root on 1 and 3 answered by crisp upper hits on beats 2 and 4.',
        },
      ],
    },
    exercises: [
      {
        id: 'rhy-3-ex1',
        type: 'mcq',
        prompt: 'In 4/4 pop, rock, and funk grooves, which beats form the standard "backbeat"?',
        options: [
          { id: '13', label: 'Beats 1 and 3', mistakeKey: 'downbeats' },
          { id: '24', label: 'Beats 2 and 4' },
          { id: '14', label: 'Beats 1 and 4', mistakeKey: 'outer' },
        ],
        correctOptionId: '24',
        hint: 'Clap along to almost any modern groove—you naturally clap on the weak beats.',
        explanation: 'Beats 2 and 4 are the backbeat, contrasting the kick-drum anchor on 1 and 3.',
        commonMistakes: {
          downbeats: 'Beats 1 and 3 are the primary downbeats/strong beats, not the backbeat.',
          outer: 'Beats 2 and 4 create balanced alternating bounce between 1 and 3.',
        },
      },
      {
        id: 'rhy-3-ex2',
        type: 'mcq',
        prompt: 'What happens to a pair of eighth notes when you increase Swing from 50% (straight) to 67% (triplet swing)?',
        options: [
          { id: 'longer', label: 'The first eighth becomes longer (~2/3 beat) and the off-beat shifts later (~1/3 beat)' },
          { id: 'shorter', label: 'The first eighth becomes shorter than the second', mistakeKey: 'scotch' },
          { id: 'bpm', label: 'The overall BPM doubles', mistakeKey: 'bpm' },
        ],
        correctOptionId: 'longer',
        hint: 'Think of a triplet where the first two parts are tied together: ONE-two-THREE.',
        explanation: '67% swing matches a quarter+eighth triplet feel, delaying the off-beat for a buoyant lilt.',
        commonMistakes: {
          scotch: 'Short-then-long is a reverse "Scotch snap," not standard swing.',
          bpm: 'Swing changes internal beat subdivision, not the tempo.',
        },
      },
      {
        id: 'rhy-3-ex3',
        type: 'mcq',
        prompt: 'Moving a chord hit from beat 1 back to the "and" of beat 4 (one eighth note earlier) is an example of:',
        options: [
          { id: 'antic', label: 'Syncopated anticipation' },
          { id: 'cad', label: 'Plagal cadence', mistakeKey: 'harmony' },
          { id: 'aug', label: 'Augmentation', mistakeKey: 'aug' },
        ],
        correctOptionId: 'antic',
        hint: 'The harmony arrives ahead of the barline.',
        explanation: 'Arriving on an off-beat before the expected downbeat creates syncopated anticipation.',
        commonMistakes: {
          harmony: 'Cadence describes harmonic chord function, not rhythmic off-beat placement.',
          aug: 'Augmentation doubles note durations rather than shifting an attack off-beat.',
        },
      },
    ],
  },
  {
    id: 'rhythm-polyrhythm',
    lessonId: 'intervals',
    title: 'Odd Meters, Polyrhythms & Polymeter',
    objective: 'Distinguish additive odd meters (5/4, 7/8), polyrhythms (3:2, 4:3), and polymetric phrasing (3/4 over 4/4).',
    prerequisites: [],
    concept: {
      summary: 'Odd/additive meters combine unequal groups of 2s and 3s (7/8 as 2+2+3 or 3+2+2). Polyrhythms divide the same time span into conflicting equal parts simultaneously (3 against 2, or 4 against 3). Polymeter runs two different bar lengths at the same pulse speed (a 3-beat loop against a 4-beat loop) so their accents phase and realign every 12 beats.',
      whyItMatters: 'Odd meters, polyrhythms, and polymeter unlock progressive rock, West African percussion, modern jazz, and hypnotic electronic layering.',
      keyPoints: [
        '7/8 is additive: either 2+2+3 ("SHORT-short-LONG") or 3+2+2 ("LONG-short-short").',
        '3:2 polyrhythm (hemiola): 3 equal notes against 2 equal notes inside one shared span (LCM = 6).',
        'Polymeter (3/4 vs 4/4): equal beat speed, different bar lengths that realign at beat 12.',
      ],
    },
    demo: {
      mode: 'sequence',
      presets: [
        {
          label: '7/8 Additive Grouping (2 + 2 + 3)',
          notes: [72, 60, 72, 60, 72, 60, 60],
          roles: ['root', 'fifth', 'root', 'fifth', 'root', 'fifth', 'fifth'],
          explanation: 'Count 1-2, 1-2, 1-2-3: two short pairs followed by a three-eighth tail.',
        },
        {
          label: '5/4 Groove Grouping (3 + 2)',
          notes: [72, 64, 67, 72, 67],
          roles: ['root', 'guide', 'fifth', 'root', 'fifth'],
          explanation: 'Five quarter beats split into 3 + 2 (classic Take Five feel).',
        },
      ],
    },
    exercises: [
      {
        id: 'rhy-4-ex1',
        type: 'mcq',
        prompt: 'What is the difference between a 3:2 polyrhythm and a 3/4-over-4/4 polymeter?',
        options: [
          { id: 'diff', label: 'Polyrhythm divides the same bar/span into 3 vs 2; polymeter keeps equal pulses with different bar lengths (3 beats vs 4 beats)' },
          { id: 'same', label: 'They are two names for the exact same thing', mistakeKey: 'same' },
          { id: 'tempo', label: 'Polymeter requires changing tempo every bar', mistakeKey: 'tempo' },
        ],
        correctOptionId: 'diff',
        hint: 'In polymeter, every beat stays the same length, so the two patterns drift apart and meet again every 12 beats.',
        explanation: 'Polyrhythm stretches/compresses subdivisions to fit the same boundary; polymeter shares a steady pulse while cycling different bar lengths.',
        commonMistakes: {
          same: 'They feel very different: polyrhythm is cross-subdivision within one span; polymeter is cyclic phasing.',
          tempo: 'Polymeter relies on a strictly shared, constant pulse.',
        },
      },
      {
        id: 'rhy-4-ex2',
        type: 'mcq',
        prompt: 'To map a 3:2 polyrhythm onto a single subdivision grid, what is the smallest grid size needed?',
        options: [
          { id: '5', label: '5 steps', mistakeKey: 'sum' },
          { id: '6', label: '6 steps' },
          { id: '12', label: '12 steps', mistakeKey: 'twelve' },
        ],
        correctOptionId: '6',
        hint: 'Find the Least Common Multiple (LCM) of 3 and 2.',
        explanation: 'LCM(3, 2) = 6: the 3-pulse hits steps 1, 3, 5 and the 2-pulse hits steps 1, 4.',
        commonMistakes: {
          sum: 'Adding 3 + 2 = 5 does not align equal subdivisions; use multiplication/LCM.',
          twelve: '12 steps is the smallest grid for 4:3 (LCM of 4 and 3), while 3:2 only needs 6.',
        },
      },
      {
        id: 'rhy-4-ex3',
        type: 'mcq',
        prompt: 'Which grouping represents 7/8 with accents on eighths 1, 3, and 5?',
        options: [
          { id: '223', label: '2 + 2 + 3' },
          { id: '322', label: '3 + 2 + 2', mistakeKey: 'frontLong' },
          { id: '232', label: '2 + 3 + 2', mistakeKey: 'midLong' },
        ],
        correctOptionId: '223',
        hint: 'Count distances between 1→3, 3→5, and 5→end (7).',
        explanation: '1-2 (2), 3-4 (2), 5-6-7 (3) creates the 2 + 2 + 3 additive pattern.',
        commonMistakes: {
          frontLong: '3 + 2 + 2 accents eighths 1, 4, and 6.',
          midLong: '2 + 3 + 2 accents eighths 1, 3, and 6.',
        },
      },
    ],
  },
];
