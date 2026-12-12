export const EAR_NOTATION_STRUCTURE_COMP_SUBMODULES = [
  // DOMAIN 5: EAR TRAINING
  {
    id: 'ear-solfege',
    lessonId: 'intervals',
    title: 'Tonal Center, Solfege & Scale-Degree Hearing',
    objective: 'Anchor a tonal center by ear and identify diatonic scale degrees (1–7) by their tendency pull.',
    prerequisites: [],
    concept: {
      summary: 'Relative pitch starts by establishing a tonal anchor (Do / 1). Once your ear locks onto home, every other scale degree carries a distinct emotional gravity: 7 (Ti) pulls up a half step to 1, 4 (Fa) leans down to 3 (Mi), and 5 (Sol) feels open and poised.',
      whyItMatters: 'Hearing scale degrees relative to a key center lets you figure out melodies on any instrument without guessing randomly.',
      keyPoints: [
        'Anchor tonic first (1–3–5–1), then judge mystery pitches against Do.',
        '7 → 1 (half-step leading tone) and 4 → 3 are the strongest tendency resolutions in Major.',
        '6 (La) sounds wistful/relative-minor; 2 (Re) suspends above 1.',
      ],
    },
    demo: {
      mode: 'sequence',
      presets: [
        {
          label: 'Tonic Anchor + Leading Tone Pull (C–E–G–B → C)',
          notes: [60, 64, 67, 71, 72],
          roles: ['root', 'guide', 'fifth', 'seventh', 'root'],
          explanation: 'Hearing C–E–G sets home; B4 (7) magnetically pulls upward to C5 (1).',
        },
        {
          label: '4 → 3 Tendency Pull (C–E–G–F → E)',
          notes: [60, 64, 67, 65, 64],
          roles: ['root', 'guide', 'fifth', 'tension', 'guide'],
          explanation: 'F4 (4) wants to relax down a half step to E4 (3).',
        },
      ],
    },
    exercises: [
      {
        id: 'esol-ex1',
        type: 'audio_id',
        audioNotes: [60, 64, 67, 71],
        audioMode: 'sequence',
        prompt: 'After the C major anchor (C–E–G), listen to the final note. Which scale degree is it?',
        options: [
          { id: '7', label: '7th (Ti / B) — intense upward pull to 1' },
          { id: '5', label: '5th (Sol / G)', mistakeKey: 'five' },
          { id: '3', label: '3rd (Mi / E)', mistakeKey: 'three' },
        ],
        correctOptionId: '7',
        hint: 'Notice how unresolved and urgent the final note sounds just below the octave C5.',
        explanation: 'B4 (7th degree) creates half-step leading-tone tension pulling straight to C5.',
        commonMistakes: {
          five: 'The 5th (G) was already heard as the 3rd note and sounds stable, not half-step tense.',
          three: 'The 3rd (E) is a settled chord tone inside the tonic triad.',
        },
      },
      {
        id: 'esol-ex2',
        type: 'audio_id',
        audioNotes: [60, 67, 65, 64],
        audioMode: 'sequence',
        prompt: 'Listen to C–G followed by F → E. Which tendency motion did you just hear?',
        options: [
          { id: '4to3', label: '4 → 3 (Fa resolving down a half step to Mi)' },
          { id: '7to1', label: '7 → 1 (Ti resolving up to Do)', mistakeKey: 'up' },
          { id: '1to5', label: '1 → 5 leap', mistakeKey: 'leap' },
        ],
        correctOptionId: '4to3',
        hint: 'The tension note relaxes DOWNWARD by a half step.',
        explanation: 'F4 (4) resolves down a half step to E4 (3), defining major-key warmth.',
        commonMistakes: {
          up: '7→1 resolves upward; here the tension note steps downward.',
          leap: 'F→E is a half-step resolution, not a wide 5th leap.',
        },
      },
      {
        id: 'esol-ex3',
        type: 'mcq',
        prompt: 'In movable-Do solfege, why do musicians play or sing a quick 1–3–5–1 reference before identifying a mystery note?',
        options: [
          { id: 'anchor', label: 'It locks the tonal center in working memory so pitch function can be judged relatively' },
          { id: 'volume', label: 'To make the speaker louder', mistakeKey: 'vol' },
          { id: 'tempo', label: 'To set the BPM', mistakeKey: 'bpm' },
        ],
        correctOptionId: 'anchor',
        hint: 'Relative pitch depends on comparing a note against an active home key.',
        explanation: 'Establishing tonic lets your ear hear tension vs stability instantly.',
        commonMistakes: {
          vol: 'Reference triads orient pitch center, not loudness.',
          bpm: 'Tonal anchoring establishes key, not tempo.',
        },
      },
    ],
  },
  {
    id: 'ear-intervals-chords',
    lessonId: 'intervals',
    title: 'Blind Interval & Chord Quality Recognition',
    objective: 'Recognize harmonic/melodic intervals and triad/7th/extension qualities by ear without visual cues.',
    prerequisites: [],
    concept: {
      summary: 'Context-free ear training tests whether you can distinguish intervals (melodic vs simultaneous harmonic) and chord qualities (major, minor, diminished, maj7, dominant 7, m7) purely by sound—no keyboard or staff hints.',
      whyItMatters: 'Blind recognition builds fast real-world reflexes for transcribing songs, jamming, and spotting wrong notes in a mix.',
      keyPoints: [
        'Melodic intervals play sequentially; harmonic intervals sound simultaneously.',
        'Listen for the 3rd (warm M3 vs dark m3) first, then the 7th (bright maj7 vs bluesy/tense b7).',
        'Pair with Practice Room’s non-repeating streak drills for daily speed training.',
      ],
    },
    demo: {
      mode: 'chord',
      presets: [
        {
          label: 'Blind Contrast 1: Cmaj7 (Open, Calm)',
          notes: [60, 64, 67, 71],
          roles: ['root', 'guide', 'fifth', 'seventh'],
          explanation: 'Major 3rd (E) + Major 7th (B) = serene, resolved shimmer.',
        },
        {
          label: 'Blind Contrast 2: C7 (Tritone Drive)',
          notes: [60, 64, 67, 70],
          roles: ['root', 'guide', 'fifth', 'seventh'],
          explanation: 'Major 3rd (E) + Minor 7th (Bb) = E–Bb tritone urgency.',
        },
        {
          label: 'Blind Contrast 3: Cm7 (Smooth, Warm Minor)',
          notes: [60, 63, 67, 70],
          roles: ['root', 'guide', 'fifth', 'seventh'],
          explanation: 'Minor 3rd (Eb) + Minor 7th (Bb) = mellow, stable minor color.',
        },
      ],
    },
    exercises: [
      {
        id: 'eic-ex1',
        type: 'audio_id',
        audioNotes: [60, 64, 67, 70],
        audioMode: 'chord',
        prompt: 'Listen carefully to this 4-note chord. Which 7th-chord quality do you hear?',
        options: [
          { id: 'dom7', label: 'Dominant 7th (C7)' },
          { id: 'maj7', label: 'Major 7th (Cmaj7)', mistakeKey: 'maj7' },
          { id: 'm7', label: 'Minor 7th (Cm7)', mistakeKey: 'm7' },
        ],
        correctOptionId: 'dom7',
        hint: 'Hear the bright Major 3rd paired with the gritty b7 tritone tension.',
        explanation: 'C–E–G–Bb is a Dominant 7th chord, driven by the E–Bb tritone.',
        commonMistakes: {
          maj7: 'Cmaj7 has a Major 7th (B), which sounds serene rather than bluesy/tense.',
          m7: 'Cm7 has a Minor 3rd (Eb), lacking the bright Major 3rd.',
        },
      },
      {
        id: 'eic-ex2',
        type: 'audio_id',
        audioNotes: [60, 67],
        audioMode: 'chord',
        prompt: 'Listen to these two notes played together. Which harmonic interval is it?',
        options: [
          { id: 'p5', label: 'Perfect 5th (7 semitones)' },
          { id: 'tt', label: 'Tritone (6 semitones)', mistakeKey: 'tt' },
          { id: 'm3', label: 'Minor 3rd (3 semitones)', mistakeKey: 'm3' },
        ],
        correctOptionId: 'p5',
        hint: 'Notice the hollow, completely stable blend.',
        explanation: 'C4 + G4 forms a pure Perfect 5th.',
        commonMistakes: {
          tt: 'A tritone sounds restless and unstable; this interval is rock-solid.',
          m3: 'A Minor 3rd is tighter and distinctly minor-colored.',
        },
      },
      {
        id: 'eic-ex3',
        type: 'audio_id',
        audioNotes: [60, 63, 66],
        audioMode: 'chord',
        prompt: 'Listen to this 3-note chord. Which triad quality is it?',
        options: [
          { id: 'dim', label: 'Diminished triad (1–b3–b5)' },
          { id: 'maj', label: 'Major triad', mistakeKey: 'maj' },
          { id: 'min', label: 'Minor triad', mistakeKey: 'min' },
        ],
        correctOptionId: 'dim',
        hint: 'Hear the tight, suspenseful tritone between root and b5.',
        explanation: 'C–Eb–Gb stacks two minor 3rds, creating a Diminished triad.',
        commonMistakes: {
          maj: 'Major triads are bright and stable.',
          min: 'Minor triads have a stable Perfect 5th (G), whereas this chord has a tense b5 (Gb).',
        },
      },
    ],
  },
  {
    id: 'ear-melodic-dictation',
    lessonId: 'intervals',
    title: 'Melodic & Rhythmic Transcription',
    objective: 'Transcribe short melodies and isolate bass lines/inversions by ear using chunked listening.',
    prerequisites: [],
    concept: {
      summary: 'Professional transcription works in passes, not note-by-note panic: Pass 1 captures the rhythm and phrase shape; Pass 2 locks onto key target pitches (beat 1, peak, ending); Pass 3 fills stepwise connections. For harmony, train your ear to focus downward on the bass register to hear root motion vs inversions.',
      whyItMatters: 'Chunked dictation lets you learn songs straight off recordings without needing sheet music.',
      keyPoints: [
        'Pass 1: Rhythm + contour (up, down, repeat).',
        'Pass 2: Anchor scale degrees on strong beats.',
        'Bass isolation: focus on the lowest frequency to distinguish C/E (stepwise bass) from C (root position).',
      ],
    },
    demo: {
      mode: 'sequence',
      presets: [
        {
          label: 'Stepwise Bass Line Dictation (C3 → B2 → A2 → G2)',
          notes: [48, 47, 45, 43],
          roles: ['bass', 'bass', 'bass', 'bass'],
          explanation: 'Descending stepwise bass line (often under C – G/B – Am – C/G).',
        },
        {
          label: '2-Bar Melody Dictation (C4–E4–G4–F4–E4–D4–C4)',
          notes: [60, 64, 67, 65, 64, 62, 60],
          roles: ['root', 'guide', 'fifth', 'tension', 'guide', 'guide', 'root'],
          explanation: 'Arpeggiates up 1–3–5, then steps smoothly back down 4–3–2–1.',
        },
      ],
    },
    exercises: [
      {
        id: 'emd-ex1',
        type: 'audio_id',
        audioNotes: [60, 64, 67, 65, 64],
        audioMode: 'sequence',
        prompt: 'Listen to this 5-note phrase (starts on C4). Which pitch sequence matches what you heard?',
        options: [
          { id: 'upStep', label: 'C – E – G – F – E (arpeggio up 1–3–5, step down 4–3)' },
          { id: 'scale', label: 'C – D – E – F – G (pure stepwise scale)', mistakeKey: 'scale' },
          { id: 'down', label: 'C – B – A – G – F (descending)', mistakeKey: 'down' },
        ],
        correctOptionId: 'upStep',
        hint: 'Notice the three wide chord-tone leaps up at the start before stepping down.',
        explanation: 'It leaps up the C major triad (C–E–G) and steps down F–E.',
        commonMistakes: {
          scale: 'A stepwise scale has no gaps; the opening three notes leap through C–E–G.',
          down: 'The phrase rises in pitch at the beginning before turning downward.',
        },
      },
      {
        id: 'emd-ex2',
        type: 'audio_id',
        audioNotes: [48, 47, 45],
        audioMode: 'sequence',
        prompt: 'Isolate the bass line: C3 moves down a half step to B2, then down a whole step to which note?',
        options: [
          { id: 'a2', label: 'A2' },
          { id: 'g2', label: 'G2', mistakeKey: 'g2' },
          { id: 'd3', label: 'D3', mistakeKey: 'd3' },
        ],
        correctOptionId: 'a2',
        hint: '1 whole step (2 semitones) below B2.',
        explanation: 'C3 → B2 → A2 is the classic descending bass line under C – G/B – Am.',
        commonMistakes: {
          g2: 'G2 is 4 semitones (Major 3rd) below B2, not a whole step.',
          d3: 'D3 would step upward above C3.',
        },
      },
      {
        id: 'emd-ex3',
        type: 'mcq',
        prompt: 'In chunked dictation, what should you capture on your FIRST listen of an unfamiliar 2-bar melody?',
        options: [
          { id: 'contour', label: 'Overall rhythm and melodic contour (up/down shape) before pinpointing exact notes' },
          { id: 'names', label: 'Every exact sharp/flat name simultaneously without rhythm', mistakeKey: 'names' },
          { id: 'ignore', label: 'Skip listening and guess on the staff', mistakeKey: 'guess' },
        ],
        correctOptionId: 'contour',
        hint: 'Structure first, details second.',
        explanation: 'Locking in rhythm and contour gives a framework where individual pitches slot in naturally.',
        commonMistakes: {
          names: 'Trying to decode every pitch name at once overloads working memory.',
          guess: 'Ear transcription relies on focused, multi-pass listening.',
        },
      },
    ],
  },

  // DOMAIN 6: MUSICAL NOTATION & READING
  {
    id: 'notation-clefs',
    lessonId: 'intervals',
    title: 'Treble, Bass & Grand Staff Fluency',
    objective: 'Read treble and bass clefs across Middle C and decode sharp/flat key signatures.',
    prerequisites: [],
    concept: {
      summary: 'The Grand Staff joins the Treble Clef (centered on G4, right hand / higher instruments) and Bass Clef (centered on F3, left hand / bass) with Middle C (C4) sitting on the ledger line between them. Key signatures place sharps (F C G D A E B) or flats (B E A D G C F) at the start of every line so accidentals don’t need repeating.',
      whyItMatters: 'Staff fluency lets you read piano scores, lead sheets, and Harmonica’s live notation display at a glance.',
      keyPoints: [
        'Treble Clef curls around G4 (line 2); spaces spell F–A–C–E.',
        'Bass Clef dots straddle F3 (line 4); spaces spell A–C–E–G.',
        'Sharps order: F–C–G–D–A–E–B; Flats order: B–E–A–D–G–C–F (exact reverse).',
      ],
    },
    demo: {
      mode: 'sequence',
      presets: [
        {
          label: 'Middle C Bridge (F3 → C4 → G4)',
          notes: [53, 60, 67],
          roles: ['bass', 'root', 'fifth'],
          explanation: 'F3 (Bass Clef reference), C4 (Middle C ledger line), and G4 (Treble Clef reference).',
        },
        {
          label: 'Treble Spaces (F4–A4–C5–E5)',
          notes: [65, 69, 72, 76],
          roles: ['root', 'guide', 'fifth', 'seventh'],
          explanation: 'The four spaces of the Treble Staff spell F–A–C–E.',
        },
      ],
    },
    exercises: [
      {
        id: 'not-1-ex1',
        type: 'mcq',
        prompt: 'Which note sits on the single ledger line directly between the Treble and Bass staves?',
        options: [
          { id: 'c4', label: 'Middle C (C4)' },
          { id: 'g4', label: 'G4', mistakeKey: 'g4' },
          { id: 'f3', label: 'F3', mistakeKey: 'f3' },
        ],
        correctOptionId: 'c4',
        hint: 'It is MIDI 60, the exact midpoint of the Grand Staff.',
        explanation: 'Middle C (C4) bridges the Treble Clef above and Bass Clef below.',
        commonMistakes: {
          g4: 'G4 sits on the second line inside the Treble Staff.',
          f3: 'F3 sits on the fourth line inside the Bass Staff.',
        },
      },
      {
        id: 'not-1-ex2',
        type: 'mcq',
        prompt: 'What is the standard order in which sharps appear in a key signature?',
        options: [
          { id: 'fcgdaeb', label: 'F – C – G – D – A – E – B' },
          { id: 'beadgcf', label: 'B – E – A – D – G – C – F', mistakeKey: 'flats' },
          { id: 'abcdefg', label: 'A – B – C – D – E – F – G', mistakeKey: 'alpha' },
        ],
        correctOptionId: 'fcgdaeb',
        hint: '"Father Charles Goes Down And Ends Battle."',
        explanation: 'Sharps accumulate in ascending 5ths: F#, C#, G#, D#, A#, E#, B#.',
        commonMistakes: {
          flats: 'B–E–A–D–G–C–F is the order of FLATS (the reverse).',
          alpha: 'Key signatures follow the Circle of Fifths, not alphabetical order.',
        },
      },
      {
        id: 'not-1-ex3',
        type: 'mcq',
        prompt: 'If a measure has an F# accidental on beat 1, how does another F in the same measure on beat 3 behave (with no natural sign)?',
        options: [
          { id: 'stays', label: 'It remains F# until the barline cancels it' },
          { id: 'cancels', label: 'It immediately reverts to F natural on beat 2', mistakeKey: 'beat' },
          { id: 'forever', label: 'It stays F# for the rest of the entire song', mistakeKey: 'song' },
        ],
        correctOptionId: 'stays',
        hint: 'Barlines reset temporary accidentals.',
        explanation: 'An accidental applies for the remainder of that measure (in that octave) and resets at the barline.',
        commonMistakes: {
          beat: 'Accidentals persist across the whole measure, not just one beat.',
          song: 'Only the key signature persists across barlines; accidentals reset each bar.',
        },
      },
    ],
  },
  {
    id: 'notation-charts',
    lessonId: 'intervals',
    title: 'Lead Sheets, Chord Symbols & Roman Numeral Charts',
    objective: 'Decode standard chord symbol shorthand, slash-bass notation, and lead-sheet roadmap jumps.',
    prerequisites: [],
    concept: {
      summary: 'A Lead Sheet condenses an entire song onto 1–2 pages: a single melody staff, chord symbols above each bar, and structural roadmaps (repeat signs, 1st/2nd endings, D.S. al Coda). Knowing both chord symbols (Cmaj7, Dm7, G7/B) and Roman numerals (Imaj7, ii7, V7/3rd) lets you read and transpose any chart.',
      whyItMatters: 'Session players, songwriters, and producers use lead sheets daily to communicate harmony quickly without full multi-staff scores.',
      keyPoints: [
        'Shorthand equivalents: Δ7 = maj7, -7 = m7, ø7 = m7b5, o7 = dim7.',
        'Slash chord G7/B means play G7 with B in the bass.',
        'D.S. al Coda = jump back to the Segno sign, play to "To Coda," then leap to the Coda ending.',
      ],
    },
    demo: {
      mode: 'sequence',
      presets: [
        {
          label: 'Lead Sheet Realization: Dm7 → G7/B → Cmaj7',
          notes: [50, 53, 57, 60, 47, 53, 55, 59, 48, 52, 55, 59],
          roles: ['root', 'guide', 'fifth', 'seventh', 'bass', 'seventh', 'root', 'guide', 'root', 'guide', 'fifth', 'seventh'],
          explanation: 'Reading chord symbols with smooth bass voice leading (D → B → C).',
        },
      ],
    },
    exercises: [
      {
        id: 'not-2-ex1',
        type: 'mcq',
        prompt: 'On a jazz or pop lead sheet, what does the symbol "Bø7" (or "Bm7b5") stand for?',
        options: [
          { id: 'halfdim', label: 'B Half-Diminished 7th (B–D–F–A)' },
          { id: 'fullDim', label: 'B Fully Diminished 7th (B–D–F–Ab)', mistakeKey: 'full' },
          { id: 'maj7', label: 'B Major 7th', mistakeKey: 'maj7' },
        ],
        correctOptionId: 'halfdim',
        hint: 'A circle with a slash through it means half-diminished.',
        explanation: 'ø7 denotes half-diminished (m7b5): diminished triad + minor 7th.',
        commonMistakes: {
          full: 'Fully diminished uses an unslashed circle (Bo7 or Bdim7) with a diminished 7th (Ab).',
          maj7: 'Major 7th uses Δ7 or maj7.',
        },
      },
      {
        id: 'not-2-ex2',
        type: 'mcq',
        prompt: 'In the chord symbol "G7/B", what note must be played as the lowest bass note?',
        options: [
          { id: 'B', label: 'B (1st inversion)' },
          { id: 'G', label: 'G', mistakeKey: 'root' },
          { id: 'F', label: 'F', mistakeKey: 'sev' },
        ],
        correctOptionId: 'B',
        hint: 'The note after the slash always specifies the bass.',
        explanation: 'G7/B places B (the 3rd of G7) in the bass.',
        commonMistakes: {
          root: 'G is the chord root, but /B overrides the bass note.',
          sev: 'G7/F would put the 7th (F) in the bass.',
        },
      },
      {
        id: 'not-2-ex3',
        type: 'mcq',
        prompt: 'What does the roadmap instruction "D.S. al Coda" tell a performer to do?',
        options: [
          { id: 'ds', label: 'Jump back to the Segno symbol, play until "To Coda," then jump to the Coda section' },
          { id: 'top', label: 'Jump back to bar 1 and stop immediately', mistakeKey: 'dc' },
          { id: 'double', label: 'Play the song twice as fast', mistakeKey: 'tempo' },
        ],
        correctOptionId: 'ds',
        hint: '"Dal Segno" means "from the sign."',
        explanation: 'D.S. al Coda navigates back to the Segno marker and later exits via To Coda → Coda.',
        commonMistakes: {
          dc: 'Jumping back to the very beginning (bar 1) is D.C. (Da Capo), not D.S.',
          tempo: 'D.S. is a navigation roadmap, not a tempo marking.',
        },
      },
    ],
  },

  // DOMAIN 7: MUSICAL STRUCTURE & ANALYSIS
  {
    id: 'structure-phrases',
    lessonId: 'progressions',
    title: 'Motifs, Phrases, Periods & Sentences',
    objective: 'Segment melodies into motifs and phrases, distinguish Periods vs Sentences, and analyze harmonic rhythm.',
    prerequisites: [],
    concept: {
      summary: 'A Motif is a short 2–5 note musical seed. Phrases (often 4 bars) combine into larger architectures: a Period pairs a questioning Antecedent phrase (ending on a Half Cadence) with an answering Consequent phrase (ending on an Authentic Cadence). A Sentence uses a 1+1+2 proportion (statement, repetition/variation, double-length continuation). Harmonic Rhythm measures how fast chords change.',
      whyItMatters: 'Understanding phrase architecture explains why an 8-bar melody feels complete and how speeding up chord changes drives a chorus hook.',
      keyPoints: [
        'Period (4 + 4): Antecedent (ends on V, open question) + Consequent (ends on I, closed answer).',
        'Sentence (2 + 2 + 4): Presentation (basic idea + repeat) + Continuation (fragmentation + cadence).',
        'Harmonic rhythm acceleration (e.g., 1 chord/bar → 2 chords/bar before the cadence) creates excitement.',
      ],
    },
    demo: {
      mode: 'sequence',
      presets: [
        {
          label: 'Antecedent (Ends on V: G) → Consequent (Ends on I: C)',
          notes: [60, 64, 67, 62, 60, 64, 62, 60],
          roles: ['root', 'guide', 'fifth', 'tension', 'root', 'guide', 'tension', 'root'],
          explanation: 'First half pauses openly on D (over V); second half resolves home to C (over I).',
        },
      ],
    },
    exercises: [
      {
        id: 'stp-ex1',
        type: 'mcq',
        prompt: 'In a classic 8-bar Period, how do the Antecedent (bars 1–4) and Consequent (bars 5–8) phrases typically end?',
        options: [
          { id: 'hcAc', label: 'Antecedent ends on a weaker Half Cadence (V); Consequent answers with a conclusive Authentic Cadence (V→I)' },
          { id: 'bothI', label: 'Both end identically on I with no tension', mistakeKey: 'both' },
          { id: 'rev', label: 'Antecedent ends on V→I and Consequent ends unresolved', mistakeKey: 'rev' },
        ],
        correctOptionId: 'hcAc',
        hint: 'Think of Question (open) followed by Answer (closed).',
        explanation: 'The Half Cadence creates an open musical question that the Consequent resolves.',
        commonMistakes: {
          both: 'Ending conclusively at bar 4 leaves no forward need for bars 5–8.',
          rev: 'Closing first and leaving bar 8 unresolved breaks question-answer symmetry.',
        },
      },
      {
        id: 'stp-ex2',
        type: 'mcq',
        prompt: 'Which bar-proportion pattern defines a musical "Sentence" (e.g., 2 + 2 + 4)?',
        options: [
          { id: 'sent', label: 'Short basic idea + its repetition/variation + a double-length continuation to cadence' },
          { id: 'rondo', label: 'A–B–A–C–A full song form', mistakeKey: 'rondo' },
          { id: 'drone', label: 'One single held note for 8 bars', mistakeKey: 'drone' },
        ],
        correctOptionId: 'sent',
        hint: 'Think "1 + 1 + 2" proportions.',
        explanation: 'A Sentence states a motif twice, then accelerates/fragments into a cadential continuation.',
        commonMistakes: {
          rondo: 'A–B–A–C–A is a large-scale multi-section Rondo form, not an 8-bar phrase sentence.',
          drone: 'A static drone lacks motivic presentation and cadential continuation.',
        },
      },
      {
        id: 'stp-ex3',
        type: 'mcq',
        prompt: 'If a song changes chords once every 2 bars in the verse, then changes chords twice per bar right before the chorus, what just changed?',
        options: [
          { id: 'hr', label: 'Harmonic rhythm accelerated' },
          { id: 'key', label: 'The key signature changed', mistakeKey: 'key' },
          { id: 'clef', label: 'The clef switched from treble to bass', mistakeKey: 'clef' },
        ],
        correctOptionId: 'hr',
        hint: 'Rate of chord changes over time.',
        explanation: 'Speeding up the harmonic rhythm injects momentum heading into a chorus or cadence.',
        commonMistakes: {
          key: 'Changing chord frequency doesn’t necessarily alter the key signature.',
          clef: 'Clef changes affect notation display, not chord-change pace.',
        },
      },
    ],
  },
  {
    id: 'structure-song-forms',
    lessonId: 'progressions',
    title: 'Song Forms & Classical/Contemporary Architectures',
    objective: 'Map Verse–Chorus, AABA, 12-Bar Blues, Binary/Ternary, Rondo, and Sonata contrast-and-return principles.',
    prerequisites: [],
    concept: {
      summary: 'Full pieces organize tension and memory through repetition and contrast. Popular songs rely on Verse–Chorus (narrative vs central hook), Pre-Chorus (harmonic lift), Bridge (contrast in key/harmony/register), 32-bar AABA, and 12-Bar Blues (I–IV–I–V–IV–I). Classical forms scale the same contrast/return idea into Binary (AB), Ternary (ABA), Rondo (ABACA), and Sonata (Exposition–Development–Recapitulation).',
      whyItMatters: 'Form turns a great 4-bar loop into a complete 3-minute song that keeps listeners engaged from intro to final hook.',
      keyPoints: [
        'Verse–Pre-Chorus–Chorus–Bridge: Pre-Chorus builds dominant/predominant tension; Bridge resets ear fatigue.',
        '12-Bar Blues in C: 4 bars C7 (I7) | 2 bars F7 (IV7) | 2 bars C7 | G7–F7–C7–G7.',
        'Ternary (ABA) & Rondo (ABACA) alternate a memorable home theme (A) with contrasting episodes (B, C).',
      ],
    },
    demo: {
      mode: 'sequence',
      presets: [
        {
          label: '12-Bar Blues Turnaround Core (I7 → IV7 → V7 → I7)',
          notes: [48, 52, 58, 53, 57, 63, 55, 59, 65, 48, 52, 58],
          roles: ['root', 'guide', 'seventh', 'root', 'guide', 'seventh', 'root', 'guide', 'seventh', 'root', 'guide', 'seventh'],
          explanation: 'C7 (I7) → F7 (IV7) → G7 (V7) → C7 outlines the 12-bar blues pillars.',
        },
      ],
    },
    exercises: [
      {
        id: 'ssf-ex1',
        type: 'mcq',
        prompt: 'In a modern pop/rock song, what is the primary musical job of a Bridge?',
        options: [
          { id: 'contrast', label: 'Provide harmonic, melodic, or textural contrast before the final chorus returns' },
          { id: 'repeat', label: 'Repeat the exact same verse melody and chords quietly', mistakeKey: 'verse' },
          { id: 'end', label: 'Always end the song immediately without returning to the chorus', mistakeKey: 'end' },
        ],
        correctOptionId: 'contrast',
        hint: 'After two verses and two choruses, the listener needs a fresh perspective.',
        explanation: 'A Bridge breaks repetition (often starting on IV, vi, or a borrowed key) so the final chorus hits harder.',
        commonMistakes: {
          verse: 'Repeating the verse verbatim does not relieve harmonic fatigue.',
          end: 'A Bridge sets up the final chorus/hook; an Outro ends the track.',
        },
      },
      {
        id: 'ssf-ex2',
        type: 'mcq',
        prompt: 'In a standard 12-Bar Blues in C, which chord arrives in bar 5 (the start of the second 4-bar phrase)?',
        options: [
          { id: 'iv', label: 'F7 (IV7)' },
          { id: 'v', label: 'G7 (V7)', mistakeKey: 'v' },
          { id: 'ii', label: 'Dm7 (ii7)', mistakeKey: 'ii' },
        ],
        correctOptionId: 'iv',
        hint: 'Bars 1–4 are I7; bars 5–6 shift to the subdominant.',
        explanation: 'Bar 5 moves to IV7 (F7) for two bars before returning to I7 (C7) in bars 7–8.',
        commonMistakes: {
          v: 'V7 (G7) arrives in bar 9 to kick off the final 4-bar turnaround.',
          ii: 'Jazz blues variants sometimes add ii–V in bars 9–10, but bar 5 is IV7.',
        },
      },
      {
        id: 'ssf-ex3',
        type: 'mcq',
        prompt: 'Which classical form follows the pattern A – B – A – C – A (a recurring refrain alternating with contrasting episodes)?',
        options: [
          { id: 'rondo', label: 'Rondo form' },
          { id: 'binary', label: 'Binary form (AB)', mistakeKey: 'bin' },
          { id: 'blues', label: '12-Bar Blues', mistakeKey: 'blues' },
        ],
        correctOptionId: 'rondo',
        hint: 'Theme A keeps coming "round" again.',
        explanation: 'Rondo form alternates a main refrain (A) with contrasting episodes (B, C, etc.).',
        commonMistakes: {
          bin: 'Binary form has only two sections (A and B).',
          blues: '12-Bar Blues is a fixed 12-bar strophic chord cycle.',
        },
      },
    ],
  },

  // DOMAIN 8: COMPOSITION, ARRANGEMENT & APPLICATION
  {
    id: 'composition-texture',
    lessonId: 'progressions',
    title: 'Voice Leading, Texture & Register Separation',
    objective: 'Arrange bass, inner guide tones, and melody across clean frequency registers while respecting low-interval limits.',
    prerequisites: [],
    concept: {
      summary: 'Good chords sound muddy if stacked too low. Respecting Low-Interval Limits (avoiding close 3rds/2nds below C3), separating Bass (C2–C3), Inner Shell/Pad (C3–G4), and Melody (C4–C6), and threading 3rds and 7ths by step creates studio-ready clarity.',
      whyItMatters: 'Register separation is the difference between a cloudy mix and an open, balanced arrangement.',
      keyPoints: [
        'Low-Interval Limit: keep bass intervals open (octaves, 5ths, or single roots) below C3.',
        'Guide-tone threading: connect the 7th of ii7 smoothly down by half step to the 3rd of V7.',
        'Leave frequency room between pad voicings and lead melody.',
      ],
    },
    demo: {
      mode: 'sequence',
      presets: [
        {
          label: 'Clean Register Separation (Bass C2 + Shell E3/B3 + Melody G4)',
          notes: [36, 52, 59, 67],
          roles: ['bass', 'guide', 'seventh', 'fifth'],
          explanation: 'Open low end (C2) + clear mid shell (E3–B3) + singing top note (G4).',
        },
      ],
    },
    exercises: [
      {
        id: 'ctex-ex1',
        type: 'mcq',
        prompt: 'Why do arrangers avoid playing close-position Major/Minor 3rds or triads in the C2–G2 octave?',
        options: [
          { id: 'muddy', label: 'Low-frequency overtones clash within critical bandwidths, sounding muddy and indistinct' },
          { id: 'quiet', label: 'Low notes are completely silent', mistakeKey: 'quiet' },
          { id: 'illegal', label: 'MIDI keyboards cannot output notes below C3', mistakeKey: 'midi' },
        ],
        correctOptionId: 'muddy',
        hint: 'Think about acoustic Low-Interval Limits in orchestration and mixing.',
        explanation: 'Close intervals in the bass register blur fundamentals and muddy the mix; keep low voicings open (octaves/5ths).',
        commonMistakes: {
          quiet: 'Low intervals are audible—their problem is harmonic muddiness, not silence.',
          midi: 'MIDI spans down to C-1, so arrangers enforce register discipline intentionally.',
        },
      },
      {
        id: 'ctex-ex2',
        type: 'mcq',
        prompt: 'In Dm7 → G7 → Cmaj7, how do the guide tones (3rd and 7th) connect most smoothly?',
        options: [
          { id: 'step', label: 'Dm7’s 7th (C) steps down a half step to G7’s 3rd (B), while F stays common then steps to E' },
          { id: 'leap', label: 'Every voice leaps an octave up on every chord', mistakeKey: 'leap' },
          { id: 'drop', label: 'Remove all 3rds and 7ths', mistakeKey: 'drop' },
        ],
        correctOptionId: 'step',
        hint: 'Follow C→B and F→E.',
        explanation: '7th → 3rd half-step resolution creates effortless voice leading across ii–V–I.',
        commonMistakes: {
          leap: 'Wide parallel leaps break voice-leading continuity.',
          drop: '3rds and 7ths define chord quality and harmonic pull.',
        },
      },
      {
        id: 'ctex-ex3',
        type: 'mcq',
        prompt: 'When arranging a 3-part texture (bass, chord pad, lead melody), which register split works best?',
        options: [
          { id: 'split', label: 'Bass below C3, chord shell around C3–G4, melody above C4' },
          { id: 'collide', label: 'Stack all three inside C3–G3', mistakeKey: 'collide' },
          { id: 'invert', label: 'Put the bass above the melody', mistakeKey: 'inv' },
        ],
        correctOptionId: 'split',
        hint: 'Give each musical role its own vertical lane.',
        explanation: 'Distinct register lanes let bass, harmony, and melody breathe without masking each other.',
        commonMistakes: {
          collide: 'Crowding all parts into one narrow octave causes severe frequency masking.',
          inv: 'Putting bass above melody removes harmonic grounding.',
        },
      },
    ],
  },
  {
    id: 'composition-improvisation',
    lessonId: 'progressions',
    title: 'Practical Improvisation & Chord-Tone Soloing',
    objective: 'Connect scales to moving chord changes by targeting 3rds and 7ths on strong beats.',
    prerequisites: [],
    concept: {
      summary: 'Great improvisation isn’t running scales randomly—it’s targeting chord tones (especially the 3rd and 7th) on downbeats as chords change, then connecting those targets with pentatonic, diatonic, or chromatic passing tones.',
      whyItMatters: 'Targeting 3rds and 7ths makes your solo line outline the harmony even with zero backing chords playing.',
      keyPoints: [
        'On Dm7 → G7 → Cmaj7, aim for F→F (or C→B) as the chord changes.',
        'Enclosure: surround a target chord tone from a half/whole step above and below before landing on it.',
        'Leave rhythmic space (rests) between 2-bar phrases just like a vocalist breathing.',
      ],
    },
    demo: {
      mode: 'sequence',
      presets: [
        {
          label: 'Guide-Tone Solo Line over Dm7 → G7 → Cmaj7',
          notes: [65, 64, 62, 59, 60, 64],
          roles: ['guide', 'extension', 'root', 'guide', 'root', 'guide'],
          explanation: 'Lands on F (3rd of Dm7), steps to B (3rd of G7), and resolves up to C/E on Cmaj7.',
        },
      ],
    },
    exercises: [
      {
        id: 'cimp-ex1',
        type: 'mcq',
        prompt: 'Why are the 3rd and 7th the strongest target notes when improvising over chord changes?',
        options: [
          { id: 'define', label: 'They define Major vs Minor vs Dominant quality and outline the harmonic movement' },
          { id: 'loud', label: 'They are always louder than roots', mistakeKey: 'loud' },
          { id: 'only', label: 'They are the only notes allowed in any bar', mistakeKey: 'only' },
        ],
        correctOptionId: 'define',
        hint: 'Root and 5th are shared across many chords; 3rd and 7th reveal the chord’s identity.',
        explanation: 'Targeting 3rds and 7ths on strong beats makes the listener hear every chord change inside your melody.',
        commonMistakes: {
          loud: 'It’s harmonic definition, not volume, that makes guide tones powerful.',
          only: 'Passing tones and extensions decorate between guide-tone targets.',
        },
      },
      {
        id: 'cimp-ex2',
        type: 'interval_id',
        interactivePiano: true,
        rootMidi: 55,
        anchorMidis: [55, 65],
        targetMidi: 59,
        prompt: 'Over G7 (G and F shown), click the Major 3rd of G7—the strongest guide-tone target resolving to C.',
        hint: 'Count 4 semitones above G3 (MIDI 55) to find B3.',
        explanation: 'B3 (MIDI 59) is the 3rd of G7 and sits a half step below C4.',
        commonMistakes: {
          default: 'Find B3, 4 semitones above G3.',
        },
      },
      {
        id: 'cimp-ex3',
        type: 'mcq',
        prompt: 'In melodic improvisation, what is an "enclosure" around target note E4?',
        options: [
          { id: 'enc', label: 'Playing notes just above and below E4 (e.g., F4 → D#4) before resolving onto E4' },
          { id: 'loop', label: 'Playing E4 sixteen times in a row', mistakeKey: 'repeat' },
          { id: 'mute', label: 'Muting the melody track', mistakeKey: 'mute' },
        ],
        correctOptionId: 'enc',
        hint: 'Think of boxing in a target note from both sides.',
        explanation: 'Enclosures frame a target chord tone from above and below for classic jazz/bebop motion.',
        commonMistakes: {
          repeat: 'Repeating one note doesn’t surround it from adjacent steps.',
          mute: 'Enclosure is an active melodic ornament.',
        },
      },
    ],
  },
  {
    id: 'composition-reharm',
    lessonId: 'progressions',
    title: 'Reharmonisation & Harmonic Substitution',
    objective: 'Reharmonize a fixed melody using relative substitutions, modal interchange, tritone subs, and pedal points.',
    prerequisites: [],
    concept: {
      summary: 'Reharmonisation keeps a melody intact while transforming the emotional color underneath it. You can swap I for vi or iii (common-tone substitution), insert secondary ii–Vs, borrow parallel-minor chords (modal interchange), substitute Db7 for G7 (tritone sub), or anchor shifting chords over a sustained Pedal Point.',
      whyItMatters: 'Reharmonisation is how arrangers turn a simple folk tune or chorus repeat into a fresh, unforgettable climax.',
      keyPoints: [
        'Start from the melody note: check which new chords contain that pitch as a 3rd, 5th, 7th, or lush 9th/13th.',
        'Relative sub: melody note E over Cmaj7 also shines as the 5th of Am7 or 7th of Fmaj7.',
        'Pedal point: hold C in the bass while moving F/C → G/C → Fm/C → C above it.',
      ],
    },
    demo: {
      mode: 'sequence',
      presets: [
        {
          label: 'Reharm Contrast: E Melody Note over C → Am7 → Fmaj7 → Fm6',
          notes: [48, 64, 57, 64, 53, 64, 53, 62],
          roles: ['root', 'guide', 'root', 'fifth', 'root', 'seventh', 'root', 'extension'],
          explanation: 'One melody pitch (E4) shifts emotional meaning from 3rd of C, to 5th of Am7, to lush 7th of Fmaj7.',
        },
      ],
    },
    exercises: [
      {
        id: 'creh-ex1',
        type: 'mcq',
        prompt: 'If a melody holds the note E4 on beat 1, which reharmonisation turns E4 into a lush Major 7th?',
        options: [
          { id: 'fmaj7', label: 'Fmaj7 (F–A–C–E)' },
          { id: 'c', label: 'C major triad', mistakeKey: 'c' },
          { id: 'g', label: 'G major triad', mistakeKey: 'g' },
        ],
        correctOptionId: 'fmaj7',
        hint: 'Find the root whose Major 7th is E.',
        explanation: 'E is the Major 7th above F, giving E4 a warm Fmaj7 backdrop instead of plain C major.',
        commonMistakes: {
          c: 'Over C major, E4 is the 3rd, not the Major 7th.',
          g: 'Over G major, E4 would be a 13th/6th, not a Major 7th (F#).',
        },
      },
      {
        id: 'creh-ex2',
        type: 'mcq',
        prompt: 'What is a "Tonic Pedal Point" in arrangement and reharmonisation?',
        options: [
          { id: 'pedal', label: 'Sustaining the tonic note (e.g., C) in the bass while upper chords change (F/C, G/C, Ab/C)' },
          { id: 'sub', label: 'Replacing every chord with G7', mistakeKey: 'dom' },
          { id: 'solo', label: 'Playing drums with no harmony', mistakeKey: 'drums' },
        ],
        correctOptionId: 'pedal',
        hint: 'Named after organ pedal keys held with the foot.',
        explanation: 'A tonic pedal anchors the key while upper harmonies build and release tension against it.',
        commonMistakes: {
          dom: 'Repeating G7 is a dominant vamp, not a tonic pedal beneath shifting chords.',
          drums: 'Pedal point is a harmonic bass technique.',
        },
      },
      {
        id: 'creh-ex3',
        type: 'mcq',
        prompt: 'Reharmonizing G7 → Cmaj7 as Db7 → Cmaj7 works under a melody note F because:',
        options: [
          { id: 'shared', label: 'F is the 7th of G7 and becomes the 3rd of Db7, keeping the melody consonant' },
          { id: 'clash', label: 'F clashes intentionally on every beat', mistakeKey: 'clash' },
          { id: 'same', label: 'Db7 and G7 have the same root', mistakeKey: 'root' },
        ],
        correctOptionId: 'shared',
        hint: 'Check what chord tone F is inside Db7 (Db–F–Ab–Cb).',
        explanation: 'F is a core guide tone in both G7 and Db7, making the tritone sub seamless for the melody.',
        commonMistakes: {
          clash: 'F is actually the bright Major 3rd of Db7—completely consonant.',
          root: 'Their roots are a tritone apart (G vs Db).',
        },
      },
    ],
  },
  {
    id: 'composition-capstone',
    lessonId: 'progressions',
    title: 'Capstone: Complete Arrangement & Ear-to-DAW Workflow',
    objective: 'Integrate form, rhythmic groove, harmonic contrast, modulation, and voice leading into a cohesive multi-section piece.',
    prerequisites: [],
    concept: {
      summary: 'Real composition brings every domain together: a clear structural arc (e.g., AABA or Verse–Chorus–Bridge), rhythmic groove and syncopation, clean register separation, functional cadences, and at least one intentional color shift (borrowed chord, secondary dominant, or bridge modulation).',
      whyItMatters: 'Connecting Foundations, Rhythm, Scales, Harmony, Ear, Notation, and Structure turns isolated exercises into finished music in Progression Studio or any DAW.',
      keyPoints: [
        '1. Establish a memorable 2–4 bar motif and chord groove (Section A).',
        '2. Vary harmonic rhythm or inversions on repeat (Section A’).',
        '3. Contrast key, register, or borrowed harmony in the Bridge (Section B), then return cleanly.',
      ],
    },
    demo: {
      mode: 'sequence',
      presets: [
        {
          label: 'Complete Cadential Arc: C → G/B → Am7 → Fmaj7 → Fm6 → C',
          notes: [48, 64, 47, 62, 45, 60, 53, 64, 53, 62, 48, 60],
          roles: ['root', 'guide', 'bass', 'fifth', 'root', 'guide', 'root', 'seventh', 'root', 'extension', 'root', 'root'],
          explanation: 'Stepwise bass (C→B→A→F), modal interchange (Fmaj7→Fm6), and smooth top-voice resolution (E→D→C).',
        },
      ],
    },
    exercises: [
      {
        id: 'ccap-ex1',
        type: 'mcq',
        prompt: 'In an end-to-end 16–32 bar arrangement, how do you prevent Section A’s repeat from feeling static?',
        options: [
          { id: 'vary', label: 'Vary register, bass inversions, rhythmic groove, or reharmonize the turnaround into Section B' },
          { id: 'copy', label: 'Copy-paste identical MIDI blocks with zero variation', mistakeKey: 'copy' },
          { id: 'random', label: 'Change tempo and key randomly every bar', mistakeKey: 'rand' },
        ],
        correctOptionId: 'vary',
        hint: 'Keep the core identity while evolving texture or harmony.',
        explanation: 'Subtle evolution in inversion, texture, or turnaround momentum keeps listeners hooked.',
        commonMistakes: {
          copy: 'Exact repetition without textural or harmonic growth causes ear fatigue.',
          rand: 'Random bar-by-bar shifts destroy structural coherence.',
        },
      },
      {
        id: 'ccap-ex2',
        type: 'mcq',
        prompt: 'Which combination best demonstrates full-curriculum integration across a multi-section piece?',
        options: [
          { id: 'full', label: 'Cohesive form + syncopated groove + voice-led inversions + borrowed/secondary contrast + clean register separation' },
          { id: 'oneChord', label: 'A single root-position triad held for 32 bars', mistakeKey: 'one' },
          { id: 'noBass', label: 'Stacking all chords below C3 with no melody', mistakeKey: 'mud' },
        ],
        correctOptionId: 'full',
        hint: 'Combine Rhythm, Scales/Melody, Harmony, Structure, and Arrangement.',
        explanation: 'Integrating groove, form, harmonic color, and register balance is the hallmark of complete musicianship.',
        commonMistakes: {
          one: 'A static 32-bar triad lacks harmonic arc and structural contrast.',
          mud: 'Stacking chords below C3 violates Low-Interval Limits and lacks melodic focus.',
        },
      },
      {
        id: 'ccap-ex3',
        type: 'mcq',
        prompt: 'Before exporting or finalizing an arrangement in Progression Studio or a DAW, what is the best final ear check?',
        options: [
          { id: 'earCheck', label: 'Listen straight through for muddy low-register clashes, abrupt transitions, and melodic balance' },
          { id: 'muteAll', label: 'Export without listening', mistakeKey: 'mute' },
          { id: 'quant128', label: 'Force every note to identical velocity and duration', mistakeKey: 'flat' },
        ],
        correctOptionId: 'earCheck',
        hint: 'Your ear is the final judge.',
        explanation: 'Theory guides choices, but critical listening confirms emotional flow, groove, and clarity.',
        commonMistakes: {
          mute: 'Never finalize music without listening end-to-end.',
          flat: 'Flattening dynamics strips away musical phrasing.',
        },
      },
    ],
  },
];
