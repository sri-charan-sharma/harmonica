# HARMONICA

**Theory without sound is just paperwork.**

Harmonica is an interactive music-theory learning laboratory built around a simple loop: **Learn → Manipulate → Use**. Instead of memorizing rules on paper, learners hear concepts immediately, alter individual notes on a live piano, connect theory to real songs, and compose their own progressions.

---

## What Harmonica Does

Harmonica is organized into an interactive landing experience and four connected studio modules:

### 1. Theory Library (Structured Curriculum)
Six prerequisite-gated lessons covering:
- **Notes & Intervals** (`Half Steps & Whole Steps`, `3rds, 5ths & the Tritone`)
- **Scales & Modes** (`Major vs. Natural Minor`, `Color Modes: Dorian & Lydian`)
- **Triads & 7th Chords** (`Major, Minor & Suspended Triads`, `Major 7th vs. Dominant 7th`)
- **Extended Chords** (`9th, 11th & 13th Color Tones`)
- **Chord Inversions** (`Root, 1st & 2nd Inversions`)
- **Harmonic Progressions** (`Tension & Release (ii–V–I)`)

Each unit moves through four steps:
1. **Concept** — Plain-English explanation paired with a transposable live `PianoKeyboard` and VexFlow `StaffNotation`.
2. **Interactive Demo** — Playable presets (chords, sequences, progressions) and clickable keys.
3. **In Real Songs** — Timestamp-controlled YouTube playback (`YT.Player` API) synchronized with chord highlighting on Harmonica's piano and staff, plus a module-specific theory breakdown. Learners must listen to each mapped song and explore its chord progression before unlocking the knowledge check.
4. **Practice & Check** — Interactive piano-building and multiple-choice exercises with immediate feedback, common-mistake diagnostics, hints, and mastery tracking (**Not Started** → **In Progress** → **Completed** ≥70% → **Mastered** 100% with ≤1 hint).

### 2. Chord Lab
A real-time harmony sandbox for experimenting with chord construction:
- Pick any root, chord quality, extension, inversion, and voicing style.
- Toggle keys directly on the piano or nudge any active note `±1` semitone (e.g., `B → Bb` to turn `Cmaj7` into `C7`) with a live explanation of what changed.
- Compare **A / B** voicings, audition block vs. arpeggiated playback, and save chords to your account.

### 3. Progression Studio
A DAW-style piano roll sequencer for composing and hearing chord progressions:
- Arrange chords across bars with Roman numeral labels, key transposition, BPM control, time signatures (`3/4`, `4/4`, custom), and a built-in metronome.
- Grid quantization (`1/2` through `1/128`), double-click note placement, edge-drag note resizing, marquee selection, `Ctrl+Z` / `Ctrl+Y` undo/redo, `Delete` key removal, and a draggable transport playhead.

### 4. Practice Room
Ear-training and practical keyboard application across intervals, chords, scales, and challenges:
- Non-repeating drills with blind audio playback, immediate feedback, accuracy tracking, and persistent streak memory.

### Profile, Ranks & Achievement Badges
- 5-tier progression ladder (**Initiate** → **Listener** → **Tonalist** → **Harmonist** → **Maestro**), inspectable achievement badges, per-unit curriculum mastery progress bars with weak-area flags, Dark/Light mode toggle, and a confirmation + farewell logout flow.

---

## Architecture & Implementation Details

### Tech Stack
- **Frontend**: React 19 + Vite 8 (`type: "module"`), linted with `oxlint`
- **Audio Synthesis**: Tone.js (`PolySynth` routed through `Tone.Reverb` + `Synth` metronome click)
- **Music Notation**: VexFlow 5 SVG rendering with responsive `viewBox` scaling and an in-memory theme-aware `SVG_CACHE`
- **Motion & Scroll**: `motion` (`motion/react`) with a centralized timing system (`src/utils/motionSystem.js`), `<MotionConfig reducedMotion="user">`, and a direction-aware sticky navbar (`src/hooks/useScrollDirection.js`)
- **Video Synchronization**: YouTube IFrame Player API (`src/hooks/useYouTubePassagePlayer.js`) enforcing `[startTime, endTime]` passage boundaries, pause/buffering freeze, playback speed (`0.75x / 1x / 1.25x`), and unequal-duration per-chord sync (`src/utils/passageTiming.js`)
- **Auth & Cloud Persistence**: Supabase Auth + Postgres with Row Level Security (RLS), backed by instant `localStorage` caching and debounced cloud sync (`src/services/supabaseSync.js`)

### Project Structure
```text
src/
├── App.jsx                        # Auth gate, lazy-loaded modules, global HUD, logout/farewell flow
├── index.css                      # Unified monochrome design system (Dark & Light modes)
├── components/
│   ├── LandingPage.jsx            # Editorial monochrome hero, playable octave piano, lab previews
│   ├── AuthModal.jsx              # Sign up / Login modal wired to Supabase Auth
│   ├── LogoutFlow.jsx             # Logout confirmation modal & personalized farewell screen
│   ├── WorkspaceLoader.jsx        # Contextual loading screen using the user's display name
│   ├── CurriculumDrawer.jsx       # Slide-out unit navigator & custom piano key color key
│   ├── ProfilePage.jsx            # Learner rank ladder, badges, mastery grid & session controls
│   ├── PianoKeyboard.jsx          # Reusable multi-octave interactive piano component
│   ├── StaffNotation.jsx          # Reusable VexFlow SVG staff notation renderer
│   └── learning/                  # SubmodulePlayer, RealSongsPanel, PassageTimingEditor, ExerciseRunner, FeedbackPanel, MasteryBadge
├── data/curriculum/               # 6 curriculum lessons + songReferences.js
├── engine/                        # audioEngine.js (Tone.js) & musicTheory.js
├── hooks/                         # useInView.js, useScrollDirection.js, useYouTubePassagePlayer.js
├── lib/                           # supabaseClient.js
├── modules/                       # theoryLibrary, chordLab, progressionStudio, practiceRoom
├── services/                      # achievementService.js, supabaseSync.js, songPassageService.js
└── utils/                         # auth.js, storage.js, motionSystem.js, passageTiming.js
supabase/migrations/               # 002_song_passages.sql (passage boundaries & admin timing RLS)
```

---

## Local Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Create `.env.local` in the project root:
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
   ```
   *(If Supabase env vars are omitted, Harmonica automatically falls back to `localStorage`-only auth and persistence for local testing.)*

3. **Set up Supabase tables**
   - Run the core schema (`profiles`, `submodule_progress`, `user_achievements`, `saved_chords`, `saved_progressions`, `practice_stats`) in your Supabase **SQL Editor**.
   - Run [supabase/migrations/002_song_passages.sql](supabase/migrations/002_song_passages.sql) to add `profiles.is_admin` and `public.song_passages` for verified YouTube passage timings and the admin-only timing editor.

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Lint & production build**
   ```bash
   npm run lint
   npm run build
   ```

---

## Sources & References

- **Audio & Notation Libraries**:
  - [Tone.js](https://tonejs.github.io/) — Web Audio synthesis and scheduling
  - [VexFlow](https://www.vexflow.com/) — Music notation engraving in SVG
  - [YouTube IFrame Player API](https://developers.google.com/youtube/iframe_api_reference) — Timestamp-bounded video playback & state synchronization
  - [Motion](https://motion.dev/) — Animation & scroll choreography
  - [Supabase](https://supabase.com/docs) — Authentication, Postgres, and Row Level Security
- **Musical Reference Material (In Real Songs)**:
  - Cannonball Adderley — *Autumn Leaves* (*Somethin' Else*, 1958)
  - Herbie Hancock — *Cantaloupe Island* (*Empyrean Isles*, 1964)
  - Pink Floyd — *Breathe (In the Air)* (*The Dark Side of the Moon*, 1973) & *Dogs* (*Animals*, 1977)
  - Earth, Wind & Fire — *September* (1978)
  - Guns N' Roses — *Sweet Child O' Mine* (*Appetite for Destruction*, 1987)
  - Flying Lotus feat. Kendrick Lamar — *Never Catch Me* (*You're Dead!*, 2014)
  - Kendrick Lamar — *Wesley's Theory* (*To Pimp a Butterfly*, 2015)
  - Tyler, The Creator — *FIND YOUR WINGS* (*Cherry Bomb*, 2015) & *EARFQUAKE* (*IGOR*, 2019)
