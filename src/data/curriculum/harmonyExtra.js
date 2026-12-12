export const HARMONY_EXTRA_SUBMODULES = [
  {
    id: 'harmony-quartal',
    lessonId: 'progressions',
    title: 'Quartal & Non-Tertian Harmony',
    objective: 'Stack Perfect and Augmented 4ths to build open, ambiguous modal voicings (e.g., "So What" voicing).',
    prerequisites: [],
    concept: {
      summary: 'Traditional tertian chords stack 3rds (1–3–5–7). Quartal harmony stacks 4ths instead (e.g., D–G–C–F–A, the iconic Bill Evans "So What" voicing). Because stacked 4ths avoid strong major/minor 3rd polarity, they sound open, modern, and ideal for modal vamps.',
      whyItMatters: 'Quartal voicings give pianists, producers, and composers a spacious sound that glides smoothly up and down a mode without traditional V→I gravity.',
      keyPoints: [
        'Tertian stack: C–E–G–B (3rds); Quartal stack: C–F–Bb–Eb (4ths).',
        '"So What" voicing: three Perfect 4ths topped by one Major 3rd (D–G–C–F–A = Dm11).',
        'Planar voice leading: shifting the same 4th-stack shape stepwise along D Dorian.',
      ],
    },
    demo: {
      mode: 'chord',
      presets: [
        {
          label: 'D "So What" Quartal Voicing (D–G–C–F–A)',
          notes: [50, 55, 60, 65, 69],
          roles: ['root', 'extension', 'seventh', 'guide', 'fifth'],
          explanation: 'Three stacked Perfect 4ths (D–G–C–F) + Major 3rd (F–A) = open modal Dm11.',
        },
        {
          label: 'Pure 4ths Stack on C (C–F–Bb–Eb)',
          notes: [48, 53, 58, 63],
          roles: ['root', 'extension', 'seventh', 'guide'],
          explanation: 'Spacious, ambiguous quartal sonority.',
        },
      ],
    },
    exercises: [
      {
        id: 'hq-ex1',
        type: 'mcq',
        prompt: 'What interval is primarily stacked to build Quartal Harmony?',
        options: [
          { id: '3rds', label: '3rds (Major and Minor)', mistakeKey: 'tertian' },
          { id: '4ths', label: '4ths (mostly Perfect 4ths)' },
          { id: '2nds', label: 'Minor 2nds only', mistakeKey: 'cluster' },
        ],
        correctOptionId: '4ths',
        hint: '"Quartal" comes from the Latin root for four.',
        explanation: 'Quartal harmony stacks 4ths instead of traditional tertian 3rds.',
        commonMistakes: {
          tertian: 'Stacking 3rds creates tertian harmony (standard triads and 7ths).',
          cluster: 'Stacking 2nds creates secundal tone clusters.',
        },
      },
      {
        id: 'hq-ex2',
        type: 'chord_build',
        prompt: 'Build a 4-note pure Perfect 4ths stack starting on C (C, F, Bb, Eb).',
        target: { rootMidi: 48, requiredIntervals: [0, 5, 10, 3] },
        hint: 'Start on C, go up 5 semitones to F, 5 more to Bb, and 5 more to Eb.',
        explanation: 'C–F–Bb–Eb stacks three consecutive Perfect 4ths (5 semitones each).',
        commonMistakes: {
          default: 'Each note is 5 semitones higher than the previous: C → F → Bb → Eb.',
        },
      },
      {
        id: 'hq-ex3',
        type: 'mcq',
        prompt: 'Why do quartal voicings work especially well over modal vamps (like D Dorian)?',
        options: [
          { id: 'open', label: 'They avoid strong functional V→I tritone pull and preserve open modal color' },
          { id: 'noNotes', label: 'They only contain 2 notes', mistakeKey: 'two' },
          { id: 'alwaysDim', label: 'They always form diminished triads', mistakeKey: 'dim' },
        ],
        correctOptionId: 'open',
        hint: 'Modal music avoids functional cadence gravity in favor of color.',
        explanation: 'Quartal stacks spread out color tones evenly without forcing functional dominant tension.',
        commonMistakes: {
          two: 'Quartal voicings typically use 3 to 5 stacked notes.',
          dim: 'Quartal stacks avoid the stacked-minor-3rd diminished sound.',
        },
      },
    ],
  },
  {
    id: 'harmony-altered-polychords',
    lessonId: 'extended',
    title: 'Altered Dominants & Upper-Structure Polychords',
    objective: 'Build altered dominant tensions (b9, #9, #11, b13) and interpret upper-structure polychords and hybrid slash voicings.',
    prerequisites: [],
    concept: {
      summary: 'An Altered Dominant (V7alt) keeps the core 3rd and b7th tritone while altering the 5th and 9th (b9, #9, #11/b5, b13/#5) to maximize chromatic pull into I or i. Upper-structure polychords stack a clean major/minor triad on top of a 3–7 shell (e.g., D major over C7 = C13#11; F/G = G11sus4 hybrid slash).',
      whyItMatters: 'Upper-structure triads let you voice dense 6-note jazz and neo-soul chords effortlessly using simple triad shapes in the right hand.',
      keyPoints: [
        'Altered Scale = 7th mode of Melodic Minor (for G7alt, play Ab Melodic Minor).',
        'Upper Structure II (D/C7): D–F#–A over C–E–Bb delivers 9, #11, and 13 cleanly.',
        'Hybrid slash chords (like F/G) place a non-chord bass beneath a triad to create suspended/modal color.',
      ],
    },
    demo: {
      mode: 'chord',
      presets: [
        {
          label: 'G7alt (G–B–F + Ab b9 & Eb b13)',
          notes: [55, 59, 65, 68, 75],
          roles: ['root', 'guide', 'seventh', 'tension', 'extension'],
          explanation: 'Ab (b9) resolves down to G, Eb (b13) resolves to E or D on Cmaj7.',
        },
        {
          label: 'Upper Structure D / C7 (= C13#11)',
          notes: [48, 52, 58, 62, 66, 69],
          roles: ['root', 'guide', 'seventh', 'extension', 'tension', 'extension'],
          explanation: 'C7 shell (C–E–Bb) + D major triad (D–F#–A) = 9, #11, and 13.',
        },
      ],
    },
    exercises: [
      {
        id: 'hap-ex1',
        type: 'mcq',
        prompt: 'In C7 (shell C–E–Bb), playing a D major triad (D–F#–A) on top creates which chord extensions?',
        options: [
          { id: 'c13s11', label: '9 (D), #11 (F#), and 13 (A) — C13#11' },
          { id: 'cmaj7', label: 'Cmaj7 without a b7', mistakeKey: 'maj7' },
          { id: 'b9b13', label: 'b9 and b13', mistakeKey: 'alt' },
        ],
        correctOptionId: 'c13s11',
        hint: 'Compare D, F#, and A to a C root.',
        explanation: 'D is the 9th, F# is the #11th, and A is the 13th above C7.',
        commonMistakes: {
          maj7: 'The C–E–Bb shell keeps the dominant b7 (Bb).',
          alt: 'b9 (Db) and b13 (Ab) would come from an Ab or Db upper triad, not D major.',
        },
      },
      {
        id: 'hap-ex2',
        type: 'mcq',
        prompt: 'Which parent scale produces G Altered (G–Ab–Bb–B–Db–Eb–F)?',
        options: [
          { id: 'abMel', label: 'Ab Melodic Minor (starting on its 7th degree, G)' },
          { id: 'cMaj', label: 'C Major', mistakeKey: 'cmaj' },
          { id: 'gPent', label: 'G Major Pentatonic', mistakeKey: 'pent' },
        ],
        correctOptionId: 'abMel',
        hint: 'Go up 1 semitone from the dominant root G to find the Melodic Minor parent.',
        explanation: 'The 7th mode of Ab Melodic Minor is G Altered (1–b9–#9–3–#11–b13–b7).',
        commonMistakes: {
          cmaj: 'C Major starting on G gives G Mixolydian (natural 9, natural 5, natural 13).',
          pent: 'Pentatonic scales lack the 3–b7 tritone and altered extensions.',
        },
      },
      {
        id: 'hap-ex3',
        type: 'mcq',
        prompt: 'How does the hybrid slash chord F/G differ from an inversional slash chord like C/E?',
        options: [
          { id: 'hybrid', label: 'F/G puts a non-chord bass (G) under an F triad to form G11sus4; C/E puts the 3rd of C in the bass' },
          { id: 'same', label: 'Both are simple 1st inversions', mistakeKey: 'same' },
          { id: 'typo', label: 'F/G is invalid notation', mistakeKey: 'invalid' },
        ],
        correctOptionId: 'hybrid',
        hint: 'Check whether G is part of an F–A–C triad.',
        explanation: 'G is not in F–A–C, so F/G functions as a polychordal/suspended G9sus4 (or G11) voicing rather than an inversion.',
        commonMistakes: {
          same: 'Only C/E has its bass note inside the upper triad (C–E–G).',
          invalid: 'F/G is one of the most common gospel, pop, and jazz dominant-sus voicings.',
        },
      },
    ],
  },
  {
    id: 'harmony-minor-key',
    lessonId: 'progressions',
    title: 'Minor-Key Diatonic Harmony & Cadences (iiø7–V7–i)',
    objective: 'Harmonize natural/harmonic minor scales and execute half-diminished to altered-dominant minor cadences.',
    prerequisites: [],
    concept: {
      summary: 'In minor keys, diatonic harmony blends Natural Minor (i, III, iv, VI, VII) with Harmonic Minor’s raised 7th to turn v into a dominant V7 (or vii°7) for strong cadence resolution. The signature minor cadence is iiø7 – V7(b9) – i (e.g., Dm7b5 – G7b9 – Cm7).',
      whyItMatters: 'Knowing why V7 appears in minor keys explains why major-quality dominants live inside minor songs.',
      keyPoints: [
        'Natural minor triads: i – ii° – III – iv – v – VI – VII (e.g., Am–B°–C–Dm–Em–F–G).',
        'Harmonic minor adjustment: raises 7th so v becomes V7 (Em → E7 → Am).',
        'Minor ii–V–i in C minor: Dm7b5 (iiø7) → G7b9 (V7b9) → Cm7 (i7).',
      ],
    },
    demo: {
      mode: 'sequence',
      presets: [
        {
          label: 'C Minor iiø7 → V7 → i (Dm7b5 → G7 → Cm)',
          notes: [50, 53, 56, 60, 55, 59, 62, 65, 48, 55, 60, 63],
          roles: ['root', 'guide', 'tension', 'seventh', 'root', 'guide', 'fifth', 'seventh', 'root', 'fifth', 'root', 'guide'],
          explanation: 'Ab in Dm7b5 pulls down to G, while B natural in G7 pulls up a half step to C.',
        },
      ],
    },
    exercises: [
      {
        id: 'hmk-ex1',
        type: 'mcq',
        prompt: 'In A minor, which scale provides the G# needed to turn Em (v) into E7 (V7) for a strong cadence to Am?',
        options: [
          { id: 'harm', label: 'A Harmonic Minor' },
          { id: 'nat', label: 'A Natural Minor', mistakeKey: 'nat' },
          { id: 'maj', label: 'C Major', mistakeKey: 'cmaj' },
        ],
        correctOptionId: 'harm',
        hint: 'It raises the 7th degree specifically for harmonic cadence pull.',
        explanation: 'Raising G to G# in A Harmonic Minor creates the B–G# leading tone inside E7.',
        commonMistakes: {
          nat: 'A Natural Minor has G natural, giving a softer minor v chord (Em).',
          cmaj: 'C Major shares the same notes as A Natural Minor (no G#).',
        },
      },
      {
        id: 'hmk-ex2',
        type: 'chord_build',
        prompt: 'Build Dm7b5 (iiø7 in C minor): D, F, Ab, C.',
        target: { rootMidi: 50, requiredIntervals: [0, 3, 6, 10] },
        hint: 'D minor triad with a lowered 5th (Ab) and minor 7th (C).',
        explanation: 'D–F–Ab–C (0, 3, 6, 10) is half-diminished (m7b5), the predominant iiø7 in C minor.',
        commonMistakes: {
          default: 'Check the flat 5th (Ab instead of A) and flat 7th (C).',
        },
      },
      {
        id: 'hmk-ex3',
        type: 'mcq',
        prompt: 'In C minor, what is the standard Roman numeral sequence for a minor ii–V–i?',
        options: [
          { id: 'min', label: 'iiø7 – V7(b9) – i' },
          { id: 'maj', label: 'ii7 – V7 – Imaj7', mistakeKey: 'maj' },
          { id: 'plag', label: 'IV – I – V', mistakeKey: 'plag' },
        ],
        correctOptionId: 'min',
        hint: 'Notice the half-diminished iiø7 and minor tonic i.',
        explanation: 'Minor ii–V–i pairs half-diminished iiø7 with dominant V7(b9) resolving to minor i.',
        commonMistakes: {
          maj: 'ii7 – V7 – Imaj7 is the major-key cadence.',
          plag: 'IV–I is a plagal progression, not a minor ii–V–i.',
        },
      },
    ],
  },
  {
    id: 'harmony-sequences',
    lessonId: 'progressions',
    title: 'Harmonic Sequences & Turnarounds (I–vi–ii–V)',
    objective: 'Recognize and transpose circle-of-fifths sequences and I–vi–ii–V turnaround loops.',
    prerequisites: [],
    concept: {
      summary: 'A harmonic sequence repeats a chord pattern at shifting pitch levels—most famously the diatonic Circle-of-Fifths sequence (I–IV–vii°–iii–vi–ii–V–I). A turnaround (I–vi–ii–V) is a compact 4-chord loop that cycles back to I cleanly at the end of a phrase or chorus.',
      whyItMatters: 'Turnarounds and fifth sequences power thousands of jazz standards, doo-wop ballads, pop bridges, and classical progressions.',
      keyPoints: [
        'Diatonic turnaround in C: Cmaj7 (I) → Am7 (vi) → Dm7 (ii) → G7 (V) → Cmaj7.',
        'Every root movement in vi → ii → V → I drops by a Perfect 5th (A → D → G → C).',
        'Descending-thirds ("Pachelbel") sequence: I – V – vi – iii – IV – I – IV – V.',
      ],
    },
    demo: {
      mode: 'sequence',
      presets: [
        {
          label: 'Classic Turnaround (C → Am → Dm7 → G7)',
          notes: [48, 52, 55, 57, 60, 64, 50, 53, 60, 55, 59, 65],
          roles: ['root', 'guide', 'fifth', 'root', 'guide', 'fifth', 'root', 'guide', 'seventh', 'root', 'guide', 'seventh'],
          explanation: 'I → vi → ii7 → V7 cycles seamlessly back to I via descending fifths.',
        },
      ],
    },
    exercises: [
      {
        id: 'hsq-ex1',
        type: 'mcq',
        prompt: 'In C major, which chords make up the standard I – vi – ii – V turnaround?',
        options: [
          { id: 'cAmDmG', label: 'C – Am – Dm – G' },
          { id: 'cFGAm', label: 'C – F – G – Am', mistakeKey: 'pop' },
          { id: 'cEmFG', label: 'C – Em – F – G', mistakeKey: 'step' },
        ],
        correctOptionId: 'cAmDmG',
        hint: '1st, 6th, 2nd, and 5th degrees of C major.',
        explanation: 'I (C) – vi (Am) – ii (Dm) – V (G) is the foundational turnaround.',
        commonMistakes: {
          pop: 'C–F–G–Am is I–IV–V–vi, not I–vi–ii–V.',
          step: 'C–Em–F–G is I–iii–IV–V.',
        },
      },
      {
        id: 'hsq-ex2',
        type: 'mcq',
        prompt: 'What root interval connects each adjacent chord in vi → ii → V → I (Am → Dm → G → C)?',
        options: [
          { id: 'desc5', label: 'Descending Perfect 5th (or ascending Perfect 4th)' },
          { id: 'half', label: 'Chromatic half steps', mistakeKey: 'half' },
          { id: 'whole', label: 'Ascending whole steps', mistakeKey: 'whole' },
        ],
        correctOptionId: 'desc5',
        hint: 'Follow A → D → G → C around the Circle of Fifths.',
        explanation: 'A→D, D→G, and G→C each drop by a 5th (counter-clockwise on the Circle of Fifths).',
        commonMistakes: {
          half: 'Chromatic half-step roots occur in tritone substitutions (Db7 → C), not diatonic vi–ii–V–I.',
          whole: 'Whole-step roots appear in IV→V, not across vi–ii–V–I.',
        },
      },
      {
        id: 'hsq-ex3',
        type: 'mcq',
        prompt: 'In a full diatonic Circle-of-Fifths sequence (I–IV–vii°–iii–vi–ii–V–I) in C major, why is F→B° a diminished 5th instead of a Perfect 5th?',
        options: [
          { id: 'diatonic', label: 'Because staying strictly on the white keys (C major) places B rather than Bb a tritone below F' },
          { id: 'mistake', label: 'It is a mistake in the sequence', mistakeKey: 'err' },
          { id: 'minor', label: 'Because F is a minor chord', mistakeKey: 'min' },
        ],
        correctOptionId: 'diatonic',
        hint: 'Every pitch stays inside the C major scale.',
        explanation: 'Staying diatonic to C major keeps B natural (creating the F–B tritone / vii° chord) before resuming Perfect 5ths.',
        commonMistakes: {
          err: 'Diatonic sequences intentionally preserve the key signature, producing one diminished 5th root jump.',
          min: 'F major is a major IV chord in C major.',
        },
      },
    ],
  },
  {
    id: 'harmony-secondary-dominants',
    lessonId: 'progressions',
    title: 'Secondary Dominants & Tonicization',
    objective: 'Identify and resolve chromatic V7/x chords (V7/ii, V7/V, V7/vi) to intensify movement toward diatonic targets.',
    prerequisites: [],
    concept: {
      summary: 'A Secondary Dominant (written V7/x, "five-seven of x") temporarily borrows the dominant 7th chord of a non-tonic diatonic chord to pull strongly toward it. For example, in C major, turning Em7 into E7 (adding G#) creates V7/vi, pulling hard into Am.',
      whyItMatters: 'Secondary dominants add chromatic lift and emotional urgency to progressions without leaving the home key permanently.',
      keyPoints: [
        'In C major: A7 = V7/ii (→ Dm), D7 = V7/V (→ G), E7 = V7/vi (→ Am), C7 = V7/IV (→ F).',
        'A secondary dominant introduces a temporary leading tone that resolves up by half step to the target chord’s root.',
        'Can be preceded by its own related ii chord (e.g., Bm7b5 – E7 → Am).',
      ],
    },
    demo: {
      mode: 'sequence',
      presets: [
        {
          label: 'C → A7 (V7/ii) → Dm7 → G7 → Cmaj7',
          notes: [48, 52, 55, 57, 61, 67, 50, 53, 60, 55, 59, 65],
          roles: ['root', 'guide', 'fifth', 'root', 'tension', 'seventh', 'root', 'guide', 'seventh', 'root', 'guide', 'seventh'],
          explanation: 'C# inside A7 acts as a chromatic leading tone pulling directly into D minor.',
        },
        {
          label: 'C → E7 (V7/vi) → Am',
          notes: [48, 52, 55, 52, 56, 62, 57, 60, 64],
          roles: ['root', 'guide', 'fifth', 'root', 'tension', 'seventh', 'root', 'guide', 'fifth'],
          explanation: 'Raising G to G# turns iii (Em) into V7/vi (E7), pulling into Am.',
        },
      ],
    },
    exercises: [
      {
        id: 'hsd-ex1',
        type: 'mcq',
        prompt: 'In the key of C major, what is the Roman numeral for D7 resolving to G7?',
        options: [
          { id: 'vofv', label: 'V7/V (Secondary dominant of V)' },
          { id: 'vofii', label: 'V7/ii', mistakeKey: 'ii' },
          { id: 'ii', label: 'Diatonic ii7', mistakeKey: 'diat' },
        ],
        correctOptionId: 'vofv',
        hint: 'D is the 5th above G, and G is V in C major.',
        explanation: 'D7 contains F# (leading tone to G), making it V7/V.',
        commonMistakes: {
          ii: 'V7/ii in C major is A7 (resolving to Dm).',
          diat: 'Diatonic ii7 in C major is Dm7 (F natural, not F#).',
        },
      },
      {
        id: 'hsd-ex2',
        type: 'chord_build',
        prompt: 'Build A7 (V7/ii in C major): A, C#, E, G.',
        target: { rootMidi: 57, requiredIntervals: [0, 4, 7, 10] },
        hint: 'Turn Am7 into a dominant 7th by raising C to C#.',
        explanation: 'A–C#–E–G (0, 4, 7, 10) introduces C# to pull strongly into Dm7.',
        commonMistakes: {
          default: 'Make sure the 3rd is C# (major 3rd above A) and the 7th is G.',
        },
      },
      {
        id: 'hsd-ex3',
        type: 'mcq',
        prompt: 'Which single chromatic note transforms diatonic Cmaj7 into C7 (V7/IV) in C major?',
        options: [
          { id: 'bb', label: 'Lowering B to Bb' },
          { id: 'fs', label: 'Raising F to F#', mistakeKey: 'fs' },
          { id: 'eb', label: 'Lowering E to Eb', mistakeKey: 'eb' },
        ],
        correctOptionId: 'bb',
        hint: 'C7 needs a minor 7th to form the E–Bb tritone pointing to F.',
        explanation: 'Lowering B to Bb creates the E–Bb tritone that resolves inward to F–A.',
        commonMistakes: {
          fs: 'F# belongs to D7 (V7/V), not C7.',
          eb: 'Lowering E to Eb makes Cm7, removing the major 3rd needed for dominant pull.',
        },
      },
    ],
  },
  {
    id: 'harmony-interchange-tritone',
    lessonId: 'progressions',
    title: 'Modal Interchange & Tritone Substitution',
    objective: 'Borrow parallel-minor chords (iv, bVI, bVII) and replace V7 with bII7 via shared tritone voice leading.',
    prerequisites: [],
    concept: {
      summary: 'Modal Interchange borrows chords from a parallel mode (most often C Aeolian/Minor into C Major: Fm iv, Ab bVI, Bb bVII) for bittersweet contrast. Tritone Substitution replaces V7 (G7) with bII7 (Db7) because both chords share the exact same 3–7 tritone (B–F / Cb–F) while creating smooth chromatic bass motion (Dm7 → Db7 → Cmaj7).',
      whyItMatters: 'Modal interchange fuels cinematic and pop emotion (like IV → iv → I), while tritone substitution is a cornerstone of jazz reharmonisation.',
      keyPoints: [
        'Common borrowed chords in C Major: Fm7 (iv7), Abmaj7 (bVImaj7), Bb7 (bVII7).',
        'G7 (G–B–D–F) and Db7 (Db–F–Ab–Cb) share B/Cb and F—their 3rd and 7th swap roles.',
        'Tritone sub creates chromatic bass resolution: D → Db → C.',
      ],
    },
    demo: {
      mode: 'sequence',
      presets: [
        {
          label: 'Modal Interchange (C → F → Fm → C)',
          notes: [48, 52, 55, 53, 57, 60, 53, 56, 60, 48, 52, 55],
          roles: ['root', 'guide', 'fifth', 'root', 'guide', 'fifth', 'root', 'tension', 'fifth', 'root', 'guide', 'fifth'],
          explanation: 'IV (F) → iv (Fm) borrows Ab from C Minor, pulling gently back to G in C major.',
        },
        {
          label: 'Tritone Sub (Dm7 → Db7 → Cmaj7)',
          notes: [50, 53, 60, 49, 53, 59, 48, 52, 59],
          roles: ['root', 'guide', 'seventh', 'root', 'guide', 'seventh', 'root', 'guide', 'seventh'],
          explanation: 'Db7 keeps F and B (Cb) from G7 while sliding the bass chromatically D → Db → C.',
        },
      ],
    },
    exercises: [
      {
        id: 'hit-ex1',
        type: 'mcq',
        prompt: 'In C Major, which chord is an example of Modal Interchange borrowed from C Natural Minor?',
        options: [
          { id: 'fm', label: 'Fm (iv) or Abmaj7 (bVImaj7)' },
          { id: 'dm', label: 'Dm7 (ii7)', mistakeKey: 'diat' },
          { id: 'g7', label: 'G7 (V7)', mistakeKey: 'dom' },
        ],
        correctOptionId: 'fm',
        hint: 'Look for a chord containing Ab, Bb, or Eb from C parallel minor.',
        explanation: 'Fm (F–Ab–C) and Abmaj7 (Ab–C–Eb–G) are borrowed from C Aeolian.',
        commonMistakes: {
          diat: 'Dm7 is already diatonic to C Major.',
          dom: 'G7 is the primary diatonic dominant of C Major.',
        },
      },
      {
        id: 'hit-ex2',
        type: 'mcq',
        prompt: 'Why can Db7 substitute for G7 when resolving to Cmaj7?',
        options: [
          { id: 'sharedTT', label: 'Both chords share the exact same 3rd and 7th tritone (B/Cb and F)' },
          { id: 'sameRoot', label: 'They have the same root note', mistakeKey: 'root' },
          { id: 'no7th', label: 'Db7 has no 7th', mistakeKey: 'no7' },
        ],
        correctOptionId: 'sharedTT',
        hint: 'Compare G7 (G–B–D–F) and Db7 (Db–F–Ab–Cb).',
        explanation: 'G7’s 3rd (B) and 7th (F) become Db7’s 7th (Cb) and 3rd (F), preserving identical tritone resolution.',
        commonMistakes: {
          root: 'Their roots are a tritone (6 semitones) apart: G and Db.',
          no7: 'Db7 is a dominant 7th chord; the b7 (Cb) is essential for the shared tritone.',
        },
      },
      {
        id: 'hit-ex3',
        type: 'chord_build',
        prompt: 'Build Db7 (the tritone sub for G7 in C major): Db, F, Ab, B (Cb).',
        target: { rootMidi: 49, requiredIntervals: [0, 4, 7, 10] },
        hint: 'Dominant 7th chord starting on Db/C#.',
        explanation: 'Db–F–Ab–Cb (0, 4, 7, 10) retains F and B/Cb while resolving chromatically down to C.',
        commonMistakes: {
          default: 'Select Db, F, Ab, and B (Cb).',
        },
      },
    ],
  },
  {
    id: 'harmony-modulation',
    lessonId: 'progressions',
    title: 'Modulation & Key Transitions',
    objective: 'Distinguish temporary tonicization from true modulation and execute pivot-chord, common-tone, and direct key changes.',
    prerequisites: [],
    concept: {
      summary: 'Tonicization visits a new chord briefly (V7/x → x), whereas Modulation establishes a new tonal center with a cadence. Pivot-chord modulation reinterprets a shared chord in both keys (e.g., C: Am [vi] = G: Am [ii] → D7 → G). Direct modulation shifts abruptly (e.g., up a half/whole step in a final chorus), and common-tone modulation pivots on one sustained note.',
      whyItMatters: 'Modulation refreshes ear fatigue across long forms and creates dramatic lift in bridges and final choruses.',
      keyPoints: [
        'Pivot chord: one chord belonging to both old and new keys (e.g., Am = vi in C, ii in G).',
        'Direct ("truck-driver") modulation: abrupt shift without a shared pivot (e.g., C → Db).',
        'Common-tone / dim7 modulation: a single held pitch or symmetrical dim7 chord bridges distant keys.',
      ],
    },
    demo: {
      mode: 'sequence',
      presets: [
        {
          label: 'Pivot Modulation: C Major → G Major (via Am7 → D7 → G)',
          notes: [48, 52, 55, 57, 60, 64, 50, 54, 60, 55, 59, 62],
          roles: ['root', 'guide', 'fifth', 'root', 'guide', 'fifth', 'root', 'tension', 'seventh', 'root', 'guide', 'fifth'],
          explanation: 'Am7 acts as vi in C major and pivots into ii in G major, followed by D7 → G.',
        },
      ],
    },
    exercises: [
      {
        id: 'hm-ex1',
        type: 'mcq',
        prompt: 'In a modulation from C Major to G Major using C → Am7 → D7 → Gmaj7, which chord acts as the pivot chord?',
        options: [
          { id: 'am7', label: 'Am7 (vi in C major = ii in G major)' },
          { id: 'd7', label: 'D7', mistakeKey: 'd7' },
          { id: 'gmaj7', label: 'Gmaj7', mistakeKey: 'target' },
        ],
        correctOptionId: 'am7',
        hint: 'Find the chord that exists diatonically in BOTH C major and G major.',
        explanation: 'Am7 is diatonic to both keys (vi in C, ii in G), smoothing the entry into D7 → G.',
        commonMistakes: {
          d7: 'D7 has F#, which is not diatonic to C major; it signals the new key G.',
          target: 'Gmaj7 is the resolved tonic of the new key.',
        },
      },
      {
        id: 'hm-ex2',
        type: 'mcq',
        prompt: 'What separates a full Modulation from a brief Tonicization?',
        options: [
          { id: 'cadence', label: 'Modulation confirms the new tonal center with a cadence and sustains it' },
          { id: 'loud', label: 'Modulation is always louder', mistakeKey: 'loud' },
          { id: 'same', label: 'There is no difference', mistakeKey: 'same' },
        ],
        correctOptionId: 'cadence',
        hint: 'Think about how long the new key stays in charge.',
        explanation: 'Tonicization is a fleeting 1–2 chord inflection; modulation establishes a new tonic as home.',
        commonMistakes: {
          loud: 'Modulation is a harmonic key change, not a dynamic change.',
          same: 'Duration and cadential confirmation distinguish modulation from tonicization.',
        },
      },
      {
        id: 'hm-ex3',
        type: 'mcq',
        prompt: 'When a final pop chorus suddenly jumps from C major straight to Db major with no pivot chord, what is this called?',
        options: [
          { id: 'direct', label: 'Direct (phrase) modulation' },
          { id: 'pivot', label: 'Diatonic pivot modulation', mistakeKey: 'pivot' },
          { id: 'plagal', label: 'Plagal cadence', mistakeKey: 'plagal' },
        ],
        correctOptionId: 'direct',
        hint: 'No shared diatonic chord connects C major and Db major.',
        explanation: 'Direct modulation shifts straight into the new key at a phrase boundary for immediate energy lift.',
        commonMistakes: {
          pivot: 'C and Db share too few diatonic chords for a smooth diatonic pivot.',
          plagal: 'Plagal cadence is IV→I within a single key.',
        },
      },
    ],
  },
];
