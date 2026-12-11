// Real-world song references mapped to Harmonica's Theory Library modules with section timestamps and playable harmonies.

export const SONG_REFERENCES_BY_LESSON = {
  intervals: [
    {
      id: 'autumn-leaves',
      song: 'Autumn Leaves',
      artist: 'Cannonball Adderley',
      youtubeId: 'CpB7-8SGlJ0',
      startSeconds: 50,
      timestampLabel: '0:50 — Head / Theme',
      theoryTitle: 'Tritones & Dominant Tension',
      theoryExplanation:
        'Listen to how the guide-tone 3rd and 7th inside each dominant 7th chord (B and F inside G7, or F# and C inside D7) form a tritone that pulls forward into the next chord.',
      chords: [
        { label: 'Cm7', notes: [60, 63, 67, 70] },
        { label: 'F7', notes: [53, 57, 60, 63] },
        { label: 'Bbmaj7', notes: [58, 62, 65, 69] },
        { label: 'Ebmaj7', notes: [51, 55, 58, 62] },
      ],
    },
    {
      id: 'cantaloupe-island',
      song: 'Cantaloupe Island',
      artist: 'Herbie Hancock',
      youtubeId: '8B1oIXGX0Io',
      startSeconds: 0,
      timestampLabel: '0:00 — Head / Modal Vamp',
      theoryTitle: 'Semitone Voice Leading & Common Tones',
      theoryExplanation:
        'Notice how the bass moves between F, Db, and D while upper chord tones stay close—moving only by half steps and whole steps to connect Fm7, Db7, and Dm11.',
      chords: [
        { label: 'Fm7', notes: [53, 56, 60, 63] },
        { label: 'Db7', notes: [49, 53, 56, 59] },
        { label: 'Dm11', notes: [50, 53, 57, 60, 67] },
        { label: 'Fm7', notes: [53, 56, 60, 63] },
      ],
    },
    {
      id: 'breathe',
      song: 'Breathe (In the Air)',
      artist: 'Pink Floyd',
      youtubeId: 'jcz0YxYl6Ac',
      startSeconds: 38,
      timestampLabel: '0:38 — Verse 1',
      theoryTitle: 'Major 6th vs. Minor 6th Color',
      theoryExplanation:
        'In the Em7–A7 shuttle, the C# inside A7 supplies a raised 6th (Dorian brightness) above E, contrasting with the darker minor 6th you would hear in natural minor.',
      chords: [
        { label: 'Em7', notes: [52, 55, 59, 62] },
        { label: 'A7', notes: [57, 61, 64, 67] },
      ],
    },
    {
      id: 'dogs',
      song: 'Dogs',
      artist: 'Pink Floyd',
      youtubeId: 'tq3bYPLBcA4',
      startSeconds: 0,
      timestampLabel: '0:00 — Acoustic Intro',
      theoryTitle: 'Extended & Sus4 Tension (D-Standard Tuning)',
      theoryExplanation:
        'Recorded tuned one whole step down (D Standard); at concert pitch, Dm9 moves through Bbadd4 and A9sus4 voicings that refuse conventional resolution.',
      chords: [
        { label: 'Dm9', notes: [50, 53, 57, 60, 64] },
        { label: 'Bbadd4', notes: [46, 53, 58, 63] },
        { label: 'A9sus4', notes: [45, 50, 55, 59, 64] },
        { label: 'Bb7', notes: [46, 53, 56, 62] },
      ],
    },
    {
      id: 'wesleys-theory',
      song: "Wesley's Theory",
      artist: 'Kendrick Lamar',
      youtubeId: 'l9fN-8NjrvI',
      startSeconds: 34,
      timestampLabel: '0:34 — Chorus / Hook',
      theoryTitle: 'Modal & Harmonic-Minor Intervals',
      theoryExplanation:
        'The bass and synth lines weave around tight half-step and augmented-2nd pulls from harmonic minor / Phrygian-dominant harmony, giving the groove its tense edge.',
      chords: [
        { label: 'Fm7', notes: [53, 56, 60, 63] },
        { label: 'C7b9', notes: [48, 52, 55, 58, 61] },
      ],
    },
    {
      id: 'sweet-child',
      song: "Sweet Child O' Mine",
      artist: "Guns N' Roses",
      youtubeId: '1w7OgIMMRc4',
      startSeconds: 0,
      timestampLabel: '0:00 — Opening Riff',
      theoryTitle: 'Melodic Intervals Outlining Chords (Concert Db)',
      theoryExplanation:
        'Guitars are tuned half-step down (Eb standard), so fingered D–C–G shapes sound at concert pitch as Db–B–Gb—outlining 5ths, octaves, and 3rds.',
      chords: [
        { label: 'Db5', notes: [49, 56, 61] },
        { label: 'Badd9', notes: [47, 54, 61, 63] },
        { label: 'Gb', notes: [54, 58, 61, 66] },
      ],
    },
    {
      id: 'earfquake',
      song: 'EARFQUAKE',
      artist: 'Tyler, The Creator',
      youtubeId: 'HmAsUQEFYGI',
      startSeconds: 45,
      timestampLabel: '0:45 — Song Start (after intro skit)',
      theoryTitle: 'Smooth Descending 7th-Chord Voice Leading',
      theoryExplanation:
        'Built on an intentionally detuned piano near A major, the main loop descends smoothly through Amaj7 → G#m7 → F#m7 → G#m7.',
      chords: [
        { label: 'Amaj7', notes: [57, 61, 64, 68] },
        { label: 'G#m7', notes: [56, 59, 63, 66] },
        { label: 'F#m7', notes: [54, 57, 61, 64] },
        { label: 'G#m7', notes: [56, 59, 63, 66] },
      ],
    },
  ],

  scales: [
    {
      id: 'breathe',
      song: 'Breathe (In the Air)',
      artist: 'Pink Floyd',
      youtubeId: 'jcz0YxYl6Ac',
      startSeconds: 38,
      timestampLabel: '0:38 — Verse 1',
      theoryTitle: 'Dorian Mode (Minor + Natural 6th)',
      theoryExplanation:
        'Moving between Em7 and A7 keeps E as home while using C# (the raised 6th), giving the progression a floating Dorian color instead of dark natural minor.',
      chords: [
        { label: 'Em7', notes: [52, 55, 59, 62] },
        { label: 'A7', notes: [57, 61, 64, 67] },
      ],
    },
    {
      id: 'cantaloupe-island',
      song: 'Cantaloupe Island',
      artist: 'Herbie Hancock',
      youtubeId: '8B1oIXGX0Io',
      startSeconds: 0,
      timestampLabel: '0:00 — Head / Vamp',
      theoryTitle: 'Dorian & Lydian-Dominant Colors',
      theoryExplanation:
        'F Dorian anchors the opening minor vamp, then shifts onto Db7 (#11 / Lydian-dominant) and D minor—showing how changing mode shifts the whole emotional light.',
      chords: [
        { label: 'Fm7 (Dorian)', notes: [53, 56, 60, 63] },
        { label: 'Db7#11', notes: [49, 53, 56, 59, 67] },
        { label: 'Dm7', notes: [50, 53, 57, 60] },
      ],
    },
    {
      id: 'sweet-child',
      song: "Sweet Child O' Mine",
      artist: "Guns N' Roses",
      youtubeId: '1w7OgIMMRc4',
      startSeconds: 45,
      timestampLabel: '0:45 — Verse 1',
      theoryTitle: 'Mixolydian Mode (Concert Db: I – bVII – IV)',
      theoryExplanation:
        'Recorded half-step down: fingered D–C–G shapes sound as Db–B–Gb, using the flattened 7th (B natural) for the classic Mixolydian rock groove.',
      chords: [
        { label: 'Db (I)', notes: [49, 53, 56] },
        { label: 'B (bVII)', notes: [47, 51, 54] },
        { label: 'Gb (IV)', notes: [54, 58, 61] },
      ],
    },
    {
      id: 'autumn-leaves',
      song: 'Autumn Leaves',
      artist: 'Cannonball Adderley',
      youtubeId: 'CpB7-8SGlJ0',
      startSeconds: 50,
      timestampLabel: '0:50 — Head / Theme',
      theoryTitle: 'Relative Major & Minor Scales',
      theoryExplanation:
        'The A section begins with a major ii–V–I into Bb major, then pivots smoothly into its relative minor (G minor) using the same key signature.',
      chords: [
        { label: 'Cm7', notes: [60, 63, 67, 70] },
        { label: 'F7', notes: [53, 57, 60, 63] },
        { label: 'Bbmaj7', notes: [58, 62, 65, 69] },
        { label: 'Gm7', notes: [55, 58, 62, 65] },
      ],
    },
    {
      id: 'wesleys-theory',
      song: "Wesley's Theory",
      artist: 'Kendrick Lamar',
      youtubeId: 'l9fN-8NjrvI',
      startSeconds: 78,
      timestampLabel: '1:18 — Verse 1',
      theoryTitle: 'Phrygian-Dominant & Harmonic Minor',
      theoryExplanation:
        'Hear how the minor tonic pulls against a major-3rd dominant chord (C7b9 resolving to Fm), a signature sound of harmonic minor and Phrygian dominant.',
      chords: [
        { label: 'Fm7', notes: [53, 56, 60, 63] },
        { label: 'C7b9', notes: [48, 52, 55, 58, 61] },
      ],
    },
    {
      id: 'dogs',
      song: 'Dogs',
      artist: 'Pink Floyd',
      youtubeId: 'tq3bYPLBcA4',
      startSeconds: 360,
      timestampLabel: '6:00 — First Guitar Solo',
      theoryTitle: 'Modal Shifts Across Sections',
      theoryExplanation:
        'As the arrangement moves into the solo and synth sections, the scale center pivots across minor and modal collections rather than staying in one diatonic key.',
      chords: [
        { label: 'Dm9', notes: [50, 53, 57, 60, 64] },
        { label: 'Cmaj7', notes: [48, 52, 55, 59] },
        { label: 'Am7', notes: [57, 60, 64, 67] },
      ],
    },
  ],

  triads: [
    {
      id: 'autumn-leaves',
      song: 'Autumn Leaves',
      artist: 'Cannonball Adderley',
      youtubeId: 'CpB7-8SGlJ0',
      startSeconds: 50,
      timestampLabel: '0:50 — Head / Theme',
      theoryTitle: 'All Four Core 7th Chord Qualities',
      theoryExplanation:
        'One chorus walks through Minor 7th (Cm7), Dominant 7th (F7), Major 7th (Bbmaj7), and Half-Diminished 7th (Am7b5)—letting you compare all four colors back to back.',
      chords: [
        { label: 'Cm7', notes: [60, 63, 67, 70] },
        { label: 'F7', notes: [53, 57, 60, 63] },
        { label: 'Bbmaj7', notes: [58, 62, 65, 69] },
        { label: 'Am7b5', notes: [57, 60, 63, 67] },
      ],
    },
    {
      id: 'september',
      song: 'September',
      artist: 'Earth, Wind & Fire',
      youtubeId: 'Gs069dndIYk',
      startSeconds: 33,
      timestampLabel: '0:33 — Pre-Chorus / Chorus',
      theoryTitle: 'Maj7 & Min7 Groove in A Major / F# Minor',
      theoryExplanation:
        'Bright major 7th and minor 7th voicings alternate cleanly through Dmaj7 → C#m7 → Bm7 → F#m7 under the groove.',
      chords: [
        { label: 'Dmaj7', notes: [50, 54, 57, 61] },
        { label: 'C#m7', notes: [49, 52, 56, 59] },
        { label: 'Bm7', notes: [47, 50, 54, 57] },
        { label: 'F#m7', notes: [54, 57, 61, 64] },
      ],
    },
    {
      id: 'sweet-child',
      song: "Sweet Child O' Mine",
      artist: "Guns N' Roses",
      youtubeId: '1w7OgIMMRc4',
      startSeconds: 45,
      timestampLabel: '0:45 — Verse 1',
      theoryTitle: 'Major & Minor Triads vs. Power Chords',
      theoryExplanation:
        'Compare open triad voicings in the guitars with fifth-only power chords underneath—hearing how removing or keeping the 3rd changes the weight.',
      chords: [
        { label: 'D', notes: [50, 54, 57] },
        { label: 'C', notes: [48, 52, 55] },
        { label: 'G', notes: [55, 59, 62] },
      ],
    },
    {
      id: 'find-your-wings',
      song: 'FIND YOUR WINGS',
      artist: 'Tyler, The Creator',
      youtubeId: '4ku-s98PCx0',
      startSeconds: 170,
      timestampLabel: '2:50 — FIND YOUR WINGS (after BUFFALO)',
      theoryTitle: 'Neo-Soul Maj7 & Min7 Shifts',
      theoryExplanation:
        'Starting at 2:50 in the video, jazz-inspired Amaj7 → Dm7 → E7 and Dm7 → G7 → C9 voicings showcase warm 7th/9th colors.',
      chords: [
        { label: 'Amaj7', notes: [57, 61, 64, 68] },
        { label: 'Dm7', notes: [50, 53, 57, 60] },
        { label: 'E7', notes: [52, 56, 59, 62] },
        { label: 'C9', notes: [48, 52, 55, 58, 62] },
      ],
    },
  ],

  extended: [
    {
      id: 'september',
      song: 'September',
      artist: 'Earth, Wind & Fire',
      youtubeId: 'Gs069dndIYk',
      startSeconds: 33,
      timestampLabel: '0:33 — Chorus Groove',
      theoryTitle: '9ths & E11 Suspended Color Tones',
      theoryExplanation:
        'In the chorus (Bm7 → E11 → C#m7 → F#m7), stacking the 11th over E creates the bright, buoyant funk shimmer before resolving to F#m7.',
      chords: [
        { label: 'Bm7', notes: [47, 50, 54, 57] },
        { label: 'E11', notes: [52, 57, 59, 62, 66] },
        { label: 'C#m7', notes: [49, 52, 56, 59] },
        { label: 'F#m7', notes: [54, 57, 61, 64] },
      ],
    },
    {
      id: 'cantaloupe-island',
      song: 'Cantaloupe Island',
      artist: 'Herbie Hancock',
      youtubeId: '8B1oIXGX0Io',
      startSeconds: 92,
      timestampLabel: '1:32 — Piano Solo & Comping',
      theoryTitle: 'Adding #11 & 9th Tensions',
      theoryExplanation:
        'Listen to how Herbie Hancock colors the Db7 and Fm7 vamp with 9ths and #11 extensions, stretching far beyond plain triads.',
      chords: [
        { label: 'Fm9', notes: [53, 56, 60, 63, 67] },
        { label: 'Db9#11', notes: [49, 53, 56, 59, 67] },
        { label: 'Dm11', notes: [50, 53, 57, 60, 67] },
      ],
    },
    {
      id: 'earfquake',
      song: 'EARFQUAKE',
      artist: 'Tyler, The Creator',
      youtubeId: 'HmAsUQEFYGI',
      startSeconds: 45,
      timestampLabel: '0:45 — Main Chorus',
      theoryTitle: '9ths & Altered Synth Extensions',
      theoryExplanation:
        'Right after the 45-second intro skit, the synth progression stacks 9ths and lush suspended voicings for a nostalgic, slightly bittersweet glow.',
      chords: [
        { label: 'Fmaj9', notes: [53, 57, 60, 64, 67] },
        { label: 'G13sus4', notes: [55, 60, 62, 65, 69] },
        { label: 'Em9', notes: [52, 55, 59, 62, 66] },
      ],
    },
    {
      id: 'never-catch-me',
      song: 'Never Catch Me',
      artist: 'Flying Lotus ft. Kendrick Lamar',
      youtubeId: '2lXD0vv-ds8',
      startSeconds: 30,
      timestampLabel: '0:30 — Beat Drop',
      theoryTitle: 'Dense Extended Jazz-Fusion Voicings',
      theoryExplanation:
        'Rapid-fire 9th, 11th, and 13th chord stacks blur the line between rhythm and harmony, showing how extensions sound in high-energy fusion.',
      chords: [
        { label: 'Cm9', notes: [48, 51, 55, 58, 62] },
        { label: 'Abmaj9#11', notes: [44, 48, 51, 55, 62] },
        { label: 'G7alt', notes: [43, 47, 53, 56, 63] },
      ],
    },
  ],

  inversions: [
    {
      id: 'earfquake',
      song: 'EARFQUAKE',
      artist: 'Tyler, The Creator',
      youtubeId: 'HmAsUQEFYGI',
      startSeconds: 45,
      timestampLabel: '0:45 — Main Chorus',
      theoryTitle: 'Smooth Bass & Slash-Chord Voice Leading',
      theoryExplanation:
        'Notice how keeping common chord tones on top while shifting the lowest bass note creates smooth, connected movement from chord to chord.',
      chords: [
        { label: 'Fmaj7', notes: [53, 57, 60, 64] },
        { label: 'C/E (1st Inv.)', notes: [52, 55, 60, 64] },
        { label: 'Dm7', notes: [50, 53, 57, 60] },
        { label: 'G/B (1st Inv.)', notes: [47, 55, 59, 62] },
      ],
    },
  ],

  progressions: [
    {
      id: 'autumn-leaves',
      song: 'Autumn Leaves',
      artist: 'Cannonball Adderley',
      youtubeId: 'CpB7-8SGlJ0',
      startSeconds: 50,
      timestampLabel: '0:50 — Head / Theme',
      theoryTitle: 'Major ii–V–I & Minor ii–V–i Cadences',
      theoryExplanation:
        'The textbook jazz progression: Cm7 → F7 → Bbmaj7 (major ii–V–I) immediately followed by Am7b5 → D7 → Gm7 (minor ii–V–i).',
      chords: [
        { label: 'Cm7 (ii7)', notes: [60, 63, 67, 70] },
        { label: 'F7 (V7)', notes: [53, 57, 60, 63] },
        { label: 'Bbmaj7 (Imaj7)', notes: [58, 62, 65, 69] },
        { label: 'Gm7 (vi)', notes: [55, 58, 62, 65] },
      ],
    },
    {
      id: 'september',
      song: 'September',
      artist: 'Earth, Wind & Fire',
      youtubeId: 'Gs069dndIYk',
      startSeconds: 33,
      timestampLabel: '0:33 — Chorus',
      theoryTitle: 'Circular Diatonic Movement (Chorus)',
      theoryExplanation:
        'Bm7 → E11 → C#m7 → F#m7 loops cleanly around A major / F# minor so the groove stays airborne without a heavy stop.',
      chords: [
        { label: 'Bm7', notes: [47, 50, 54, 57] },
        { label: 'E11', notes: [52, 57, 59, 62, 66] },
        { label: 'C#m7', notes: [49, 52, 56, 59] },
        { label: 'F#m7', notes: [54, 57, 61, 64] },
      ],
    },
    {
      id: 'breathe',
      song: 'Breathe (In the Air)',
      artist: 'Pink Floyd',
      youtubeId: 'jcz0YxYl6Ac',
      startSeconds: 38,
      timestampLabel: '0:38 — Verse 1',
      theoryTitle: 'Two-Chord Modal Shuttle',
      theoryExplanation:
        'Rather than a functional V→I cadence, Em7 and A7 rock back and forth hypnotically, proving you can build an entire verse from two contrasting chords.',
      chords: [
        { label: 'Em7', notes: [52, 55, 59, 62] },
        { label: 'A7', notes: [57, 61, 64, 67] },
        { label: 'Em7', notes: [52, 55, 59, 62] },
        { label: 'A7', notes: [57, 61, 64, 67] },
      ],
    },
    {
      id: 'sweet-child',
      song: "Sweet Child O' Mine",
      artist: "Guns N' Roses",
      youtubeId: '1w7OgIMMRc4',
      startSeconds: 45,
      timestampLabel: '0:45 — Verse 1',
      theoryTitle: 'I – bVII – IV Rock Cadence (Concert Db)',
      theoryExplanation:
        'Sounding at concert pitch as Db – B – Gb – Db (tuned half-step down), using bVII instead of a leading-tone V7 gives the verse its anthem lift.',
      chords: [
        { label: 'Db (I)', notes: [49, 53, 56] },
        { label: 'B (bVII)', notes: [47, 51, 54] },
        { label: 'Gb (IV)', notes: [54, 58, 61] },
        { label: 'Db (I)', notes: [49, 53, 56] },
      ],
    },
    {
      id: 'find-your-wings',
      song: 'FIND YOUR WINGS',
      artist: 'Tyler, The Creator',
      youtubeId: '4ku-s98PCx0',
      startSeconds: 170,
      timestampLabel: '2:50 — FIND YOUR WINGS (after BUFFALO)',
      theoryTitle: 'Neo-Soul ii–V–I Movement',
      theoryExplanation:
        'At 2:50 in the video, Dm7 → G7 → C9 demonstrates a smooth neo-soul ii–V–I cadence with an extended 9th color.',
      chords: [
        { label: 'Dm7 (ii7)', notes: [50, 53, 57, 60] },
        { label: 'G7 (V7)', notes: [55, 59, 62, 65] },
        { label: 'C9 (I9)', notes: [48, 52, 55, 58, 62] },
      ],
    },
  ],
};
