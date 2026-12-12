-- Harmonica: Comprehensive Curriculum Database Integration (from Harmonica_Comprehensive_Curriculum_v2.xlsx)
-- Non-destructive migration: preserves existing submodule_progress, song_progress, user_achievements, and profiles.

-- 1. Curriculum Catalog Tables
create table if not exists public.curriculum_domains (
  id text primary key,
  sort_order int not null,
  title text not null,
  description text not null
);

create table if not exists public.curriculum_modules (
  id text primary key,
  domain_id text not null references public.curriculum_domains(id) on delete cascade,
  sort_order int not null,
  title text not null,
  implementation_status text not null check (implementation_status in ('implemented', 'partial', 'proposed'))
);

create table if not exists public.curriculum_lessons (
  id text primary key,
  module_id text not null references public.curriculum_modules(id) on delete cascade,
  sort_order int not null,
  title text not null,
  difficulty text not null check (difficulty in ('Beginner', 'Intermediate', 'Advanced')),
  implementation_status text not null check (implementation_status in ('implemented', 'proposed')),
  existing_submodule_id text,
  interactive_demo text not null,
  assessment_criteria text not null
);

create table if not exists public.curriculum_concepts (
  id text primary key,
  lesson_id text not null references public.curriculum_lessons(id) on delete cascade,
  title text not null,
  summary text not null
);

create table if not exists public.concept_prerequisites (
  concept_id text not null references public.curriculum_concepts(id) on delete cascade,
  prerequisite_concept_id text not null references public.curriculum_concepts(id) on delete cascade,
  primary key (concept_id, prerequisite_concept_id),
  check (concept_id <> prerequisite_concept_id)
);

create table if not exists public.lesson_objectives (
  id text primary key,
  lesson_id text not null references public.curriculum_lessons(id) on delete cascade,
  sort_order int not null,
  learning_objective text not null
);

create table if not exists public.lesson_exercises (
  id text primary key,
  lesson_id text not null references public.curriculum_lessons(id) on delete cascade,
  sort_order int not null,
  exercise_idea text not null,
  interactive_demo text not null
);

create table if not exists public.lesson_resources (
  id text primary key,
  lesson_id text not null references public.curriculum_lessons(id) on delete cascade,
  title text not null,
  resource_type text not null default 'reference',
  url text,
  metadata jsonb not null default '{}'::jsonb
);

-- 2. Per-user Lesson Progress (linked to auth.uid())
create table if not exists public.lesson_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null references public.curriculum_lessons(id) on delete cascade,
  status text not null default 'not_started' check (status in ('not_started', 'in_progress', 'completed', 'mastered')),
  best_score int not null default 0,
  attempts int not null default 0,
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

-- 3. Row Level Security
alter table public.curriculum_domains enable row level security;
alter table public.curriculum_modules enable row level security;
alter table public.curriculum_lessons enable row level security;
alter table public.curriculum_concepts enable row level security;
alter table public.concept_prerequisites enable row level security;
alter table public.lesson_objectives enable row level security;
alter table public.lesson_exercises enable row level security;
alter table public.lesson_resources enable row level security;
alter table public.lesson_progress enable row level security;

drop policy if exists "curriculum_domains_read" on public.curriculum_domains;
create policy "curriculum_domains_read" on public.curriculum_domains for select using (true);
drop policy if exists "curriculum_modules_read" on public.curriculum_modules;
create policy "curriculum_modules_read" on public.curriculum_modules for select using (true);
drop policy if exists "curriculum_lessons_read" on public.curriculum_lessons;
create policy "curriculum_lessons_read" on public.curriculum_lessons for select using (true);
drop policy if exists "curriculum_concepts_read" on public.curriculum_concepts;
create policy "curriculum_concepts_read" on public.curriculum_concepts for select using (true);
drop policy if exists "concept_prerequisites_read" on public.concept_prerequisites;
create policy "concept_prerequisites_read" on public.concept_prerequisites for select using (true);
drop policy if exists "lesson_objectives_read" on public.lesson_objectives;
create policy "lesson_objectives_read" on public.lesson_objectives for select using (true);
drop policy if exists "lesson_exercises_read" on public.lesson_exercises;
create policy "lesson_exercises_read" on public.lesson_exercises for select using (true);
drop policy if exists "lesson_resources_read" on public.lesson_resources;
create policy "lesson_resources_read" on public.lesson_resources for select using (true);

drop policy if exists "lesson_progress_own" on public.lesson_progress;
create policy "lesson_progress_own" on public.lesson_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 4. Seed Approved Curriculum Data (Idempotent Upserts)
insert into public.curriculum_domains (id, sort_order, title, description) values
  ('dom-01-foundations', 1, 'Musical Foundations', 'Pitch, acoustic space, intervals, dynamics, and articulation.'),
  ('dom-02-rhythm', 2, 'Rhythm & Time', 'Pulse, simple/compound meters, subdivisions, swing, and polyrhythms.'),
  ('dom-03-scales', 3, 'Scales & Melody', 'Major/minor systems, modes, symmetric scales, melodic craft, and counterpoint.'),
  ('dom-04-harmony', 4, 'Harmony & Chords', 'Triads, 7ths, inversions, extensions, altered/quartal harmony, substitutions, and modulation.'),
  ('dom-05-ear', 5, 'Ear Training', 'Tonal anchoring, blind interval/chord recognition, and melodic/bass dictation.'),
  ('dom-06-notation', 6, 'Musical Notation & Reading', 'Grand staff clefs, key signatures, lead sheets, and rhythmic roadmaps.'),
  ('dom-07-structure', 7, 'Musical Structure & Analysis', 'Motifs, periods, harmonic rhythm, popular forms, and classical architectures.'),
  ('dom-08-composition', 8, 'Composition, Arrangement & Application', 'Voice leading, register orchestration, improvisation, reharmonisation, and full-piece composition.')
on conflict (id) do update set sort_order = excluded.sort_order, title = excluded.title, description = excluded.description;

insert into public.curriculum_modules (id, domain_id, sort_order, title, implementation_status) values
  ('mod-foundations-pitch', 'dom-01-foundations', 1, 'Pitch, Keyboard & Acoustic Space', 'implemented'),
  ('mod-foundations-expression', 'dom-01-foundations', 2, 'Dynamics, Articulation & Timbre', 'implemented'),
  ('mod-rhythm-pulse', 'dom-02-rhythm', 1, 'Pulse, Meter & Subdivisions', 'implemented'),
  ('mod-rhythm-advanced', 'dom-02-rhythm', 2, 'Groove, Syncopation & Complex Time', 'implemented'),
  ('mod-scales-diatonic', 'dom-03-scales', 1, 'Diatonic Scales & Key Centers', 'implemented'),
  ('mod-scales-modes', 'dom-03-scales', 2, 'Modes & Non-Diatonic Scales', 'implemented'),
  ('mod-scales-melody', 'dom-03-scales', 3, 'Melodic Craft & Counterpoint', 'implemented'),
  ('mod-harmony-foundations', 'dom-04-harmony', 1, 'Triads, 7th Chords & Inversions', 'implemented'),
  ('mod-harmony-extensions', 'dom-04-harmony', 2, 'Extensions, Alterations & Modern Voicings', 'implemented'),
  ('mod-harmony-progressions', 'dom-04-harmony', 3, 'Functional Harmony, Substitution & Modulation', 'implemented'),
  ('mod-ear-intervals', 'dom-05-ear', 1, 'Relative Pitch & Interval Hearing', 'implemented'),
  ('mod-ear-dictation', 'dom-05-ear', 2, 'Melodic, Rhythmic & Harmonic Dictation', 'implemented'),
  ('mod-notation-reading', 'dom-06-notation', 1, 'Staff, Clefs & Rhythmic Reading', 'implemented'),
  ('mod-structure-form', 'dom-07-structure', 1, 'Form, Phrasing & Harmonic Rhythm', 'implemented'),
  ('mod-composition-application', 'dom-08-composition', 1, 'Arranging, Reharmonisation & Production', 'implemented')
on conflict (id) do update set domain_id = excluded.domain_id, sort_order = excluded.sort_order, title = excluded.title, implementation_status = excluded.implementation_status;

insert into public.curriculum_lessons (id, module_id, sort_order, title, difficulty, implementation_status, existing_submodule_id, interactive_demo, assessment_criteria) values
  ('les-foundations-pitch-map', 'mod-foundations-pitch', 1, 'Pitch, Frequency & the 12-Tone Chromatic Map', 'Beginner', 'implemented', 'intervals-0-pitch-map', 'Interactive 2-octave PianoKeyboard showing live frequency (Hz) and MIDI number on key press.', '85%+ accuracy identifying pitch classes and octave registers across 10 prompts.'),
  ('les-foundations-steps', 'mod-foundations-pitch', 2, 'Half Steps & Whole Steps', 'Beginner', 'implemented', 'intervals-1-steps', 'Keyboard step-distance highlighter + staff interval playback.', '70%+ to complete; 100% with minimal hints to master.'),
  ('les-foundations-intervals', 'mod-foundations-pitch', 3, 'Diatonic Intervals: 3rds, 5ths & the Tritone', 'Beginner', 'implemented', 'intervals-2-quality', 'Interval comparison slider (3, 4, 6, 7 semitones) with live staff & piano highlighting.', '80%+ accuracy on blind interval construction and quality classification.'),
  ('les-foundations-interval-inversion', 'mod-foundations-pitch', 4, 'Compound Intervals & Interval Inversion', 'Intermediate', 'implemented', 'foundations-interval-inversion', 'Octave-folding keyboard showing 2nd <-> 9th, 4th <-> 11th, 6th <-> 13th and Rule-of-9 inversions.', '80%+ accuracy inverting intervals (M<->m, P<->P, A<->d) and mapping compound intervals.'),
  ('les-foundations-expression', 'mod-foundations-expression', 1, 'Dynamics, Articulation & Musical Phrasing', 'Beginner', 'implemented', 'foundations-expression', 'Side-by-side phrase playback toggling flat velocity vs dynamic/articulated phrasing.', 'Correctly distinguish articulated vs legato/accented examples in 4/5 listening trials.'),
  ('les-rhythm-meter', 'mod-rhythm-pulse', 1, 'Beat, Time Signatures & Simple vs Compound Meter', 'Beginner', 'implemented', 'rhythm-meter', 'Visual pendulum/metronome accenting strong vs weak beats in 4/4, 3/4, 3/8, and 6/8 with numerator/denominator readout.', '85%+ meter classification and steady beat-tap within +/-45ms tolerance.'),
  ('les-rhythm-subdivisions', 'mod-rhythm-pulse', 2, 'Subdivisions, Rests, Ties & Anacrusis', 'Beginner', 'implemented', 'rhythm-subdivisions', 'Interactive step-grid (linked to Progression Studio grid subdivisions) playing back subdivisions and pickup bars against a click.', '80%+ rhythmic transcription accuracy across 6 1-bar patterns.'),
  ('les-rhythm-syncopation', 'mod-rhythm-advanced', 1, 'Syncopation, Backbeat & Swing', 'Intermediate', 'implemented', 'rhythm-syncopation', 'Swing-ratio slider (50% -> 67%) over a live 2-bar hi-hat and chord stab groove.', 'Distinguish straight vs swung vs syncopated patterns in 5/6 listening checks.'),
  ('les-rhythm-polyrhythm', 'mod-rhythm-advanced', 2, 'Odd Meters, Polyrhythms & Polymeter', 'Advanced', 'implemented', 'rhythm-polyrhythm', 'Dual-track circular/grid polyrhythm visualizer (3 vs 4 pulses) with solo/mute toggles.', '80%+ accuracy identifying 5/8 and 7/8 groupings and constructing 3:2 / 4:3 ratios.'),
  ('les-scales-major-minor', 'mod-scales-diatonic', 1, 'Major & Natural Minor Scales', 'Beginner', 'implemented', 'scales-1-major-minor', 'Live degree-toggle keyboard + staff showing parallel Major vs Natural Minor.', '80%+ accuracy constructing scales and identifying major vs minor by ear.'),
  ('les-scales-circle-of-fifths', 'mod-scales-diatonic', 2, 'The Circle of Fifths & Key Relationships', 'Beginner', 'implemented', 'scales-circle-of-fifths', 'Interactive Circle of Fifths wheel highlighting sharp/flat accumulation, relative minors, and adjacent key distance.', '85%+ accuracy ordering keys around the circle and predicting closely related keys.'),
  ('les-scales-minor-variants', 'mod-scales-diatonic', 3, 'Harmonic & Melodic Minor', 'Intermediate', 'implemented', 'scales-minor-variants', 'Toggle b7 -> natural 7 and b6 -> natural 6 on A minor while hearing a V -> i cadence.', '80%+ ear and keyboard accuracy across all three minor forms.'),
  ('les-scales-modes', 'mod-scales-modes', 1, 'Church Modes & Characteristic Color Notes', 'Intermediate', 'implemented', 'scales-2-modes', 'Drone-pedal modal switcher comparing Dorian (natural 6), Lydian (#4), Mixolydian (b7), and Phrygian (b2).', '80%+ accuracy identifying modes by characteristic note.'),
  ('les-scales-pentatonic-symmetric', 'mod-scales-modes', 2, 'Pentatonic & Blues Scales', 'Beginner', 'implemented', 'scales-pentatonic-blues', 'Keyboard highlight showing tritone-free major/minor pentatonics and the b5 blue note over a I-IV-V loop.', 'Build major/minor pentatonic and blues scales from any root (80%+).'),
  ('les-scales-symmetric', 'mod-scales-modes', 3, 'Symmetric & Synthetic Scales (Whole-Tone & Diminished)', 'Advanced', 'implemented', 'scales-symmetric', 'Symmetry visualizer showing whole-tone (W-W-W-W-W-W) and octatonic (H-W / W-H) root transposition.', 'Identify whole-tone vs octatonic scales by ear and map them to V7alt / dim7 chords (80%+).'),
  ('les-scales-melodic-craft', 'mod-scales-melody', 1, 'Melodic Contour, Motifs & Non-Chord Tones', 'Intermediate', 'implemented', 'scales-melodic-craft', 'Melody overlay highlighting chord tones (solid) vs passing/neighbor/suspension tones (outlined).', 'Correctly classify 80%+ of non-chord tones in short 4-bar melodies.'),
  ('les-scales-counterpoint', 'mod-scales-melody', 2, 'Two-Voice Counterpoint & Voice Independence', 'Advanced', 'implemented', 'scales-counterpoint', '2-voice piano roll flagging parallel 5ths/8ves vs contrary motion in real time.', 'Zero forbidden parallel perfect intervals and >=50% contrary/oblique motion.'),
  ('les-harmony-triads', 'mod-harmony-foundations', 1, 'Major, Minor, Diminished, Augmented & Suspended Triads', 'Beginner', 'implemented', 'triads-1-triads', 'Chord Lab +/-1 semitone voice-morphing keyboard.', '80%+ accuracy on triad construction and ear identification.'),
  ('les-harmony-sevenths', 'mod-harmony-foundations', 2, 'Seventh Chords (maj7, 7, m7, m7b5, dim7)', 'Intermediate', 'implemented', 'triads-2-sevenths', 'Compare Cmaj7 (B) vs C7 (Bb) vs Cm7 (Eb, Bb) with guide-tone highlighting.', '80%+ accuracy constructing and hearing all 5 core 7th-chord qualities.'),
  ('les-harmony-inversions', 'mod-harmony-foundations', 3, 'Chord Inversions & Bass Voice Leading', 'Intermediate', 'implemented', 'inversions-1-bass', 'Bass-rotation toggle keeping upper voices stationary while cycling the lowest note.', 'Correctly identify bass inversion and construct requested inversions (80%+).'),
  ('les-harmony-extensions', 'mod-harmony-extensions', 1, 'Extended Chords (9th, 11th, 13th) & Upper Structures', 'Intermediate', 'implemented', 'extended-1-colors', 'Toggle 9, #11, and 13 extensions on a Cmaj7 shell voicing.', '80%+ accuracy constructing extended chords and distinguishing add9 vs 9.'),
  ('les-harmony-quartal', 'mod-harmony-extensions', 2, 'Quartal & Non-Tertian Harmony', 'Intermediate', 'implemented', 'harmony-quartal', 'Tertian (1-3-5-7) vs Quartal (1-4-b7-b3-5) voicing comparator over modal vamps.', 'Construct 4-note and 5-note quartal voicings across Dorian and Aeolian roots (80%+).'),
  ('les-harmony-altered-quartal', 'mod-harmony-extensions', 3, 'Altered Dominants & Upper-Structure Polychords', 'Advanced', 'implemented', 'harmony-altered-polychords', 'Upper-structure triad overlay (e.g., D/C7 = C13#11, Ab/C7 = C7#9b13) with tension/resolution playback.', 'Build requested altered dominants and upper-structure polychords with 80%+ pitch accuracy.'),
  ('les-harmony-cadences', 'mod-harmony-progressions', 1, 'Diatonic Harmony, Functions & Cadences (ii-V-I)', 'Intermediate', 'implemented', 'progressions-1-cadences', 'Synchronized ii7 - V7 - Imaj7 piano roll showing 7th -> 3rd guide-tone resolution.', '80%+ accuracy on cadence classification and guide-tone resolution.'),
  ('les-harmony-minor-key', 'mod-harmony-progressions', 2, 'Minor-Key Diatonic Harmony & Cadences (iiø7-V7-i)', 'Intermediate', 'implemented', 'harmony-minor-key', 'Interactive minor-key Roman numeral grid toggling natural minor v7 vs harmonic minor V7 -> i.', '80%+ accuracy harmonizing minor scales and building iiø7 - V7(b9) - i cadences.'),
  ('les-harmony-sequences', 'mod-harmony-progressions', 3, 'Harmonic Sequences & Turnarounds (I-vi-ii-V)', 'Intermediate', 'implemented', 'harmony-sequences', 'Progression Studio turnaround builder looping I-vi-ii-V and descending-fifths sequences.', 'Identify and transpose diatonic turnarounds and circle-of-fifths sequences across 3 keys.'),
  ('les-harmony-secondary-dominants', 'mod-harmony-progressions', 4, 'Secondary Dominants & Tonicization', 'Intermediate', 'implemented', 'harmony-secondary-dominants', 'Progression Studio loop toggling I - vi - ii - V vs I - V7/ii - ii - V7/V - V.', '80%+ accuracy identifying and resolving V7/ii, V7/IV, V7/V, and V7/vi.'),
  ('les-harmony-interchange-tritone', 'mod-harmony-progressions', 5, 'Modal Interchange & Tritone Substitution', 'Advanced', 'implemented', 'harmony-interchange-tritone', 'Side-by-side Dm7 - G7 - Cmaj7 vs Dm7 - Db7 - Cmaj7 showing shared B/F tritone keys.', '80%+ accuracy computing tritone substitutes and identifying borrowed chords.'),
  ('les-harmony-modulation', 'mod-harmony-progressions', 6, 'Modulation & Key Transitions', 'Advanced', 'implemented', 'harmony-modulation', 'Dual Roman-numeral analyzer showing a pivot chord''s dual function in old and new keys.', 'Correctly identify modulation type and pivot chord in 4/5 musical excerpts.'),
  ('les-ear-solfege', 'mod-ear-intervals', 1, 'Tonal Center, Solfege & Scale-Degree Hearing', 'Beginner', 'implemented', 'ear-solfege', 'Drone-backed Practice Room drill playing tonic cadence + mystery degree.', '85%+ accuracy across 12 blind degree prompts.'),
  ('les-ear-intervals-chords', 'mod-ear-intervals', 2, 'Blind Interval & Chord Quality Recognition', 'Intermediate', 'implemented', 'ear-intervals-chords', 'Practice Room blind ear drills with streak tracking and replayable reference root.', 'Streak of 8+ or 85%+ accuracy on mixed interval and chord drills.'),
  ('les-ear-melodic-dictation', 'mod-ear-dictation', 1, 'Melodic & Rhythmic Transcription', 'Intermediate', 'implemented', 'ear-melodic-dictation', '3-listen dictation player with speed control (0.75x, 1x) and solo-bass filter.', '80%+ pitch and rhythm match on 2-bar dictations.'),
  ('les-notation-clefs', 'mod-notation-reading', 1, 'Treble, Bass & Grand Staff Fluency (Recommended Early Track)', 'Beginner', 'implemented', 'notation-clefs', 'Interactive StaffNotation linked bidirectionally to PianoKeyboard across C2-C6.', '90%+ accuracy reading grand-staff pitches and identifying key signatures.'),
  ('les-notation-charts', 'mod-notation-reading', 2, 'Lead Sheets, Chord Symbols & Roman Numeral Charts', 'Intermediate', 'implemented', 'notation-charts', 'Annotated lead-sheet viewer highlighting active bar, chord voicing, and melody simultaneously.', 'Accurately realize 85%+ of chord symbols and roadmap jumps in a short lead sheet.'),
  ('les-structure-phrases', 'mod-structure-form', 1, 'Motifs, Phrases, Periods & Sentences', 'Intermediate', 'implemented', 'structure-phrases', 'Phrase-bracket overlay on a piano roll marking cadences and chord-change density.', '80%+ accuracy classifying phrase structures and cadential goals.'),
  ('les-structure-song-forms', 'mod-structure-form', 2, 'Song Forms & Classical/Contemporary Architectures', 'Intermediate', 'implemented', 'structure-song-forms', 'Interactive song-timeline map using Harmonica''s real-song references to jump between Verse, Chorus, and Bridge.', 'Accurately map sections and harmonic contrast across 2 real-song case studies.'),
  ('les-composition-texture', 'mod-composition-application', 1, 'Voice Leading, Texture & Register Separation', 'Intermediate', 'implemented', 'composition-texture', 'Progression Studio multi-register view showing bass (C2-C3), shell (C3-G4), and melody (C4-C6).', 'Total voice-leading movement reduced by >=40% with zero muddy low-register 3rds.'),
  ('les-composition-improvisation', 'mod-composition-application', 2, 'Practical Improvisation & Chord-Tone Soloing', 'Intermediate', 'implemented', 'composition-improvisation', 'Live backing-track looper highlighting target 3rds and 7ths on the keyboard as chords change.', 'Target 3rds/7ths on >=80% of chord downbeats over a 4-bar ii-V-I loop.'),
  ('les-composition-reharm', 'mod-composition-application', 3, 'Reharmonisation & Harmonic Substitution', 'Advanced', 'implemented', 'composition-reharm', 'Fixed-melody reharmonisation workbench swapping chord blocks underneath a locked top line.', 'All melody notes remain consonant or properly resolved non-chord tones across 3 contrasting versions.'),
  ('les-composition-capstone', 'mod-composition-application', 4, 'Capstone: Complete Arrangement & Ear-to-DAW Workflow', 'Advanced', 'implemented', 'composition-capstone', 'Multi-section Progression Studio template (Intro -> A -> A'' -> Bridge -> Final A).', 'Complete structural arc, coherent harmonic rhythm, and verified voice leading across sections.')
on conflict (id) do update set module_id = excluded.module_id, sort_order = excluded.sort_order, title = excluded.title, difficulty = excluded.difficulty, implementation_status = excluded.implementation_status, existing_submodule_id = excluded.existing_submodule_id, interactive_demo = excluded.interactive_demo, assessment_criteria = excluded.assessment_criteria;

insert into public.curriculum_concepts (id, lesson_id, title, summary) values
  ('con-pitch-frequency', 'les-foundations-pitch-map', 'Pitch & Frequency', 'Pitch as frequency (Hz) and high/low register perception.'),
  ('con-octave-equivalence', 'les-foundations-pitch-map', 'Octave Equivalence & Pitch Classes', 'Octave equivalence (2:1 frequency ratio) and pitch-class naming (C-B).'),
  ('con-enharmonic-spelling', 'les-foundations-pitch-map', 'Enharmonic Spelling', 'Enharmonic equivalence (C# vs Db) and context-driven spelling.'),
  ('con-half-step', 'les-foundations-steps', 'Half Step (1 Semitone)', 'Half step (1 semitone) as smallest 12-TET distance, including natural E-F and B-C.'),
  ('con-whole-step', 'les-foundations-steps', 'Whole Step (2 Semitones)', 'Whole step (2 semitones / 2 half steps).'),
  ('con-interval-size-quality', 'les-foundations-intervals', 'Interval Size & Quality', 'Generic interval number vs specific semitone quality (m3, M3, P4, P5, TT, m6, M6, m7, M7).'),
  ('con-consonance-dissonance', 'les-foundations-intervals', 'Consonance, Dissonance & Tritone Tension', 'Stability (P5, P8), color (M3, m3), and maximum tension (TT = 6 semitones).'),
  ('con-interval-inversion', 'les-foundations-interval-inversion', 'Interval Inversion (Rule of 9)', 'Interval inversion rule (size_a + size_b = 9, M <-> m, P <-> P, A <-> d).'),
  ('con-compound-intervals', 'les-foundations-interval-inversion', 'Compound Intervals (9ths, 11ths, 13ths)', 'Octave-plus interval equivalence (2nd <-> 9th, 4th <-> 11th, 6th <-> 13th) and spacing clarity.'),
  ('con-dynamics-contour', 'les-foundations-expression', 'Dynamics & Velocity Contour', 'Dynamic levels (pp-ff), crescendo/diminuendo, and velocity control.'),
  ('con-articulation-types', 'les-foundations-expression', 'Articulation & Note Envelope', 'Legato, staccato, accent, tenuto, and sustain/release shaping.'),
  ('con-time-signature-anatomy', 'les-rhythm-meter', 'Time Signature Anatomy', 'Numerator (beats/groupings per bar) and denominator (beat note value, e.g., 3/4 vs 3/8 vs 6/8).'),
  ('con-pulse-tempo', 'les-rhythm-meter', 'Pulse & Tempo (BPM)', 'Steady pulse (BPM) vs rhythmic surface activity.'),
  ('con-simple-meter', 'les-rhythm-meter', 'Simple Meter (2/4, 3/4, 4/4)', 'Duple, triple, and quadruple simple meters where the beat divides in 2.'),
  ('con-compound-meter', 'les-rhythm-meter', 'Compound Meter (6/8, 9/8, 12/8)', 'Compound meters where the dotted-quarter beat divides in 3.'),
  ('con-binary-subdivisions', 'les-rhythm-subdivisions', 'Binary Subdivisions (1/4 to 1/16)', 'Whole, half, quarter, eighth, and sixteenth-note subdivisions.'),
  ('con-triplets-tuplet', 'les-rhythm-subdivisions', 'Triplets & Tuplets', 'Triplets (3:2) and irregular beat divisions.'),
  ('con-rests-ties', 'les-rhythm-subdivisions', 'Rests, Ties, Dotted Durations & Anacrusis', 'Metric silence (rests), duration extension across beats/barlines (ties/dots), and pickup measures (anacrusis).'),
  ('con-syncopation', 'les-rhythm-syncopation', 'Syncopation & Anticipation', 'Anticipations and accents on weak beats or off-beat subdivisions.'),
  ('con-swing-feel', 'les-rhythm-syncopation', 'Swing Ratio & Groove Feel', 'Unequal eighth-note subdivision ratios (straight 50/50 vs triplet swing 67/33).'),
  ('con-odd-additive-meter', 'les-rhythm-polyrhythm', 'Odd & Additive Meters (5/4, 7/8)', 'Asymmetric meters (5/4, 7/8 as 2+2+3 vs 3+2+2).'),
  ('con-polyrhythm', 'les-rhythm-polyrhythm', 'Polyrhythms (3:2, 4:3)', 'Superimposing conflicting divisions over the same bar/beat (3:2, 4:3, 5:4).'),
  ('con-polymeter', 'les-rhythm-polyrhythm', 'Polymeter & Phase Alignment', 'Independent meters sharing a common pulse (3/4 over 4/4) that phase and realign.'),
  ('con-major-scale-formula', 'les-scales-major-minor', 'Major Scale Formula & Tendency Tones', 'Ionian W-W-H-W-W-W-H formula and scale-degree tendencies (7 -> 1, 4 -> 3).'),
  ('con-natural-minor-formula', 'les-scales-major-minor', 'Natural Minor Formula', 'Aeolian W-H-W-W-H-W-W formula (b3, b6, b7).'),
  ('con-relative-parallel-keys', 'les-scales-major-minor', 'Relative & Parallel Key Relationships', 'Relative (C major / A minor) vs parallel (C major / C minor) relationships.'),
  ('con-circle-of-fifths', 'les-scales-circle-of-fifths', 'The Circle of Fifths & Key Distance', 'Fifth/fourth key map governing sharp/flat accumulation, closely related keys, and fifth-based harmonic motion.'),
  ('con-harmonic-minor', 'les-scales-minor-variants', 'Harmonic Minor (#7 Leading Tone)', 'Raised 7th (#7) creating a leading tone and an augmented 2nd (b6-#7) in minor keys.'),
  ('con-melodic-minor', 'les-scales-minor-variants', 'Melodic Minor (#6, #7)', 'Raised 6th and 7th (#6, #7) smoothing the ascending minor line (and jazz minor).'),
  ('con-modal-brightness-spectrum', 'les-scales-modes', 'Modal Brightness Spectrum', 'Ordering modes from brightest to darkest (Lydian -> Ionian -> Mixolydian -> Dorian -> Aeolian -> Phrygian -> Locrian).'),
  ('con-characteristic-modal-tones', 'les-scales-modes', 'Characteristic Modal Color Tones', 'Defining color degrees (#4 Lydian, b7 Mixolydian, natural 6 Dorian, b2 Phrygian, b5 Locrian).'),
  ('con-pentatonic-scales', 'les-scales-pentatonic-symmetric', 'Major & Minor Pentatonic Scales', 'Major (1-2-3-5-6) and Minor (1-b3-4-5-b7) pentatonics and avoidance of half-step clashes.'),
  ('con-blues-scale', 'les-scales-pentatonic-symmetric', 'Blues Scale (b5 Blue Note)', 'Minor pentatonic + #4/b5 blue note.'),
  ('con-symmetric-scales', 'les-scales-symmetric', 'Whole-Tone & Diminished Symmetric Scales', 'Whole-tone (W-W-W-W-W-W) and diminished octatonic (H-W / W-H) symmetry.'),
  ('con-melodic-contour', 'les-scales-melodic-craft', 'Melodic Contour & Leap Recovery', 'Conjunct (stepwise) vs disjunct (leap) motion, climax placement, and leap recovery.'),
  ('con-non-chord-tones', 'les-scales-melodic-craft', 'Non-Chord Tones & Suspensions', 'Passing tones, neighbor tones, suspensions (4-3), appoggiaturas, and anticipations.'),
  ('con-motion-types', 'les-scales-counterpoint', 'Contrary, Oblique, Similar & Parallel Motion', 'Contrary, oblique, similar, and parallel motion between two lines.'),
  ('con-species-counterpoint', 'les-scales-counterpoint', 'Species Counterpoint & Voice Independence', '1st species (1:1 consonance, avoiding parallel 5ths/8ves) and 2nd/4th species (passing & suspended dissonance).'),
  ('con-triad-qualities', 'les-harmony-triads', 'Triad Qualities (Maj, Min, Dim, Aug)', 'Stacked-third formulas for Major (4+3), Minor (3+4), Diminished (3+3), and Augmented (4+4).'),
  ('con-suspended-chords', 'les-harmony-triads', 'Suspended Chords (sus2, sus4)', 'sus2 and sus4 replacing the 3rd to remove major/minor polarity.'),
  ('con-seventh-qualities', 'les-harmony-sevenths', 'Seventh Chord Qualities', 'Adding major or minor 7ths (maj7, 7, m7, m7b5, dim7).'),
  ('con-dominant-tritone', 'les-harmony-sevenths', 'Dominant 3-7 Tritone Resolution', 'The 3-b7 tritone inside dominant 7th chords driving resolution.'),
  ('con-chord-inversions', 'les-harmony-inversions', 'Chord Inversions (1st, 2nd, 3rd)', 'Root position, 1st inversion (6 / /3rd), 2nd inversion (6/4 / /5th), and 3rd inversion (7th in bass).'),
  ('con-slash-chord-notation', 'les-harmony-inversions', 'Inversional Slash Chords & Stepwise Bass Lines', 'Inversional slash chords (C/E, G/B) for stepwise bass lines (distinct from hybrid polychord slash chords like F/G).'),
  ('con-chord-extensions', 'les-harmony-extensions', '9th, 11th & 13th Extensions', 'Compound intervals (9, 11, 13), add9 vs 9, and shell voicings (3 + 7 + color).'),
  ('con-avoid-notes', 'les-harmony-extensions', 'Avoid Notes & #11 Adjustments', 'Why natural 11 clashes against a M3 (#11 Lydian fix).'),
  ('con-quartal-harmony', 'les-harmony-quartal', 'Quartal Harmony & Voicings', 'Chords stacked in 4ths (C-F-Bb-Eb-G, So What voicing) vs tertian stacks.'),
  ('con-altered-dominants', 'les-harmony-altered-quartal', 'Altered Dominants (b9, #9, #11, b13)', 'Altered extensions derived from the altered scale (7th mode of melodic minor).'),
  ('con-polychords', 'les-harmony-altered-quartal', 'Polychords & Upper Structures', 'Superimposing two distinct triads and hybrid slash voicings (e.g., D/C7 = C13#11, F/G = G11sus4).'),
  ('con-diatonic-chords', 'les-harmony-cadences', 'Diatonic Harmonization & Roman Numerals', 'Harmonizing major scales into Roman numerals (I-ii-iii-IV-V-vi-vii°).'),
  ('con-harmonic-function', 'les-harmony-cadences', 'Tonic, Predominant & Dominant Functions', 'Tonic (I, iii, vi), Predominant (ii, IV), and Dominant (V, vii°) roles.'),
  ('con-cadence-types', 'les-harmony-cadences', 'Cadences (Authentic, Plagal, Half, Deceptive)', 'Authentic (V-I), Plagal (IV-I), Half (-> V), and Deceptive (V-vi) cadences.'),
  ('con-minor-key-harmony', 'les-harmony-minor-key', 'Minor-Key Diatonic Harmony & iiø7-V7-i', 'Harmonizing natural/harmonic minor (i-ii°-III-iv-v/V-VI-VII/vii°) and minor iiø7-V7(b9)-i cadences.'),
  ('con-harmonic-sequences-turnarounds', 'les-harmony-sequences', 'Harmonic Sequences & Turnarounds (I-vi-ii-V)', 'Circle-of-fifths sequences, descending-third patterns, and turnaround loops.'),
  ('con-secondary-dominants', 'les-harmony-secondary-dominants', 'Secondary Dominants (V7/x)', 'Borrowing V7/x (V7/ii, V7/V, V7/vi) to temporarily tonicize any diatonic chord.'),
  ('con-secondary-ii-v', 'les-harmony-secondary-dominants', 'Secondary ii-V Tonicizations', 'Pairing a related ii before a secondary dominant (iiø7-V7/vi).'),
  ('con-modal-interchange', 'les-harmony-interchange-tritone', 'Modal Interchange (Borrowed Chords)', 'Borrowing chords from parallel modes (bVI, bVII, iv, bIIImaj7 from Aeolian; bII Neapolitan from Phrygian).'),
  ('con-tritone-substitution', 'les-harmony-interchange-tritone', 'Tritone Substitution (bII7 for V7)', 'Replacing V7 with bII7 (G7 <-> Db7) because both share the exact same 3-7 tritone (B-F / Cb-F).'),
  ('con-pivot-chord-modulation', 'les-harmony-modulation', 'Pivot-Chord Modulation', 'Diatonic common-chord modulation (C: vi = G: ii -> V7 -> I).'),
  ('con-chromatic-direct-modulation', 'les-harmony-modulation', 'Direct, Common-Tone & Chromatic Modulation', 'Direct/truck-driver shifts, chromatic voice-leading modulation, and common-tone (including dim7) modulation.'),
  ('con-tonal-anchor', 'les-ear-solfege', 'Tonal Center Anchoring', 'Establishing tonic drone reference (Do / 1) before judging pitch function.'),
  ('con-movable-do-tendency', 'les-ear-solfege', 'Scale-Degree Tendency Hearing', 'Hearing active scale degrees (4 -> 3, 7 -> 1, 6 -> 5) relative to a key center.'),
  ('con-harmonic-vs-melodic-ear', 'les-ear-intervals-chords', 'Blind Harmonic vs Melodic Interval Hearing', 'Context-free blind recognition of ascending, descending, and simultaneous intervals.'),
  ('con-chord-color-ear', 'les-ear-intervals-chords', 'Blind Mixed Chord Quality Hearing', 'Context-free discrimination of triads, 7ths, and extensions by guide-tone friction alone.'),
  ('con-chunked-dictation', 'les-ear-melodic-dictation', 'Melodic & Rhythmic Dictation', 'Capturing rhythm first, contour second, and exact scale degrees third.'),
  ('con-bass-root-hearing', 'les-ear-melodic-dictation', 'Polyphonic Bass & Inversion Isolation', 'Extracting the lowest voice in a multi-part texture by ear to transcribe bass lines and inversions.'),
  ('con-staff-clefs', 'les-notation-clefs', 'Treble, Bass & Grand Staff', 'Treble (G4), Bass (F3), Middle C (C4) ledger-line bridge, and Grand Staff alignment.'),
  ('con-key-signatures-accidentals', 'les-notation-clefs', 'Key Signatures & Accidentals', 'Order of sharps (F C G D A E B) and flats (B E A D G C F), plus barline accidental persistence.'),
  ('con-lead-sheet-conventions', 'les-notation-charts', 'Lead Sheets & Chord Symbol Standards', 'Standardizing maj7, m7, m7b5, dim7, extensions, and slash-bass notation.'),
  ('con-rhythmic-notation-reading', 'les-notation-charts', 'Beam Groupings & Form Roadmaps', 'Reading beam groupings, dotted rhythms, syncopated ties, and repeat/coda roadmaps (D.S. al Coda).'),
  ('con-motif-phrase', 'les-structure-phrases', 'Motifs, Periods & Sentences', 'Motif, sub-phrase, antecedent/consequent periods (half -> authentic cadence), and sentence structure (1+1+2).'),
  ('con-harmonic-rhythm', 'les-structure-phrases', 'Harmonic Rhythm', 'Rate of chord change and how accelerating harmonic rhythm drives cadences.'),
  ('con-popular-song-forms', 'les-structure-song-forms', 'Popular Song Forms (Verse-Chorus, AABA, Blues)', 'Verse-Chorus, Pre-Chorus lift, Bridge contrast, AABA (32-bar), and 12-Bar Blues.'),
  ('con-rondo-sonata-overview', 'les-structure-song-forms', 'Binary, Ternary, Rondo & Sonata Forms', 'Contrast & return principles (Binary AB, Ternary ABA, Rondo ABACA, and Exposition-Development-Recapitulation).'),
  ('con-register-orchestration', 'les-composition-texture', 'Register Separation & Low-Interval Limits', 'Low-interval limits (avoiding muddy 3rds below C3), bass/pad/melody frequency separation.'),
  ('con-guide-tone-lines', 'les-composition-texture', 'Guide-Tone Voice Leading (3rds & 7ths)', 'Threading 3rds and 7ths smoothly across chord changes in Progression Studio.'),
  ('con-chord-tone-improv', 'les-composition-improvisation', 'Chord-Tone Targeting & Voice-Led Soloing', 'Hitting chord 3rds and 7ths on structural beats and connecting them with scale/chromatic passing tones.'),
  ('con-melody-reharmonisation', 'les-composition-reharm', 'Melody Reharmonisation Techniques', 'Keeping a fixed melody while swapping underlying chords via common tones, relative subs, secondary dominants, modal interchange, and tritone subs.'),
  ('con-pedal-point-ostinato', 'les-composition-reharm', 'Pedal Point & Harmonic Ostinato', 'Using tonic or dominant pedal tones beneath shifting upper harmonies.'),
  ('con-end-to-end-composition', 'les-composition-capstone', 'End-to-End Multi-Section Composition', 'Integrating form, rhythmic groove, harmonic arc, modulation/bridge contrast, and counter-melody into a cohesive piece.')
on conflict (id) do update set lesson_id = excluded.lesson_id, title = excluded.title, summary = excluded.summary;

insert into public.concept_prerequisites (concept_id, prerequisite_concept_id) values
  ('con-half-step', 'con-octave-equivalence'),
  ('con-half-step', 'con-enharmonic-spelling'),
  ('con-whole-step', 'con-half-step'),
  ('con-interval-size-quality', 'con-half-step'),
  ('con-interval-size-quality', 'con-whole-step'),
  ('con-consonance-dissonance', 'con-interval-size-quality'),
  ('con-interval-inversion', 'con-interval-size-quality'),
  ('con-compound-intervals', 'con-interval-size-quality'),
  ('con-compound-intervals', 'con-octave-equivalence'),
  ('con-dynamics-contour', 'con-pitch-frequency'),
  ('con-articulation-types', 'con-pitch-frequency'),
  ('con-time-signature-anatomy', 'con-pulse-tempo'),
  ('con-simple-meter', 'con-time-signature-anatomy'),
  ('con-compound-meter', 'con-time-signature-anatomy'),
  ('con-binary-subdivisions', 'con-simple-meter'),
  ('con-triplets-tuplet', 'con-simple-meter'),
  ('con-rests-ties', 'con-binary-subdivisions'),
  ('con-syncopation', 'con-binary-subdivisions'),
  ('con-syncopation', 'con-rests-ties'),
  ('con-swing-feel', 'con-triplets-tuplet'),
  ('con-odd-additive-meter', 'con-compound-meter'),
  ('con-odd-additive-meter', 'con-syncopation'),
  ('con-polyrhythm', 'con-triplets-tuplet'),
  ('con-polyrhythm', 'con-binary-subdivisions'),
  ('con-polymeter', 'con-syncopation'),
  ('con-polymeter', 'con-simple-meter'),
  ('con-polymeter', 'con-compound-meter'),
  ('con-major-scale-formula', 'con-whole-step'),
  ('con-natural-minor-formula', 'con-whole-step'),
  ('con-relative-parallel-keys', 'con-major-scale-formula'),
  ('con-relative-parallel-keys', 'con-natural-minor-formula'),
  ('con-circle-of-fifths', 'con-relative-parallel-keys'),
  ('con-circle-of-fifths', 'con-interval-size-quality'),
  ('con-harmonic-minor', 'con-natural-minor-formula'),
  ('con-melodic-minor', 'con-harmonic-minor'),
  ('con-modal-brightness-spectrum', 'con-major-scale-formula'),
  ('con-characteristic-modal-tones', 'con-modal-brightness-spectrum'),
  ('con-pentatonic-scales', 'con-major-scale-formula'),
  ('con-blues-scale', 'con-pentatonic-scales'),
  ('con-symmetric-scales', 'con-interval-size-quality'),
  ('con-symmetric-scales', 'con-dominant-tritone'),
  ('con-melodic-contour', 'con-major-scale-formula'),
  ('con-non-chord-tones', 'con-melodic-contour'),
  ('con-non-chord-tones', 'con-triad-qualities'),
  ('con-motion-types', 'con-melodic-contour'),
  ('con-motion-types', 'con-interval-size-quality'),
  ('con-species-counterpoint', 'con-motion-types'),
  ('con-species-counterpoint', 'con-consonance-dissonance'),
  ('con-species-counterpoint', 'con-non-chord-tones'),
  ('con-triad-qualities', 'con-interval-size-quality'),
  ('con-suspended-chords', 'con-triad-qualities'),
  ('con-seventh-qualities', 'con-triad-qualities'),
  ('con-dominant-tritone', 'con-seventh-qualities'),
  ('con-dominant-tritone', 'con-consonance-dissonance'),
  ('con-chord-inversions', 'con-triad-qualities'),
  ('con-slash-chord-notation', 'con-chord-inversions'),
  ('con-chord-extensions', 'con-seventh-qualities'),
  ('con-chord-extensions', 'con-major-scale-formula'),
  ('con-chord-extensions', 'con-compound-intervals'),
  ('con-avoid-notes', 'con-chord-extensions'),
  ('con-avoid-notes', 'con-half-step'),
  ('con-avoid-notes', 'con-consonance-dissonance'),
  ('con-quartal-harmony', 'con-interval-size-quality'),
  ('con-quartal-harmony', 'con-modal-brightness-spectrum'),
  ('con-altered-dominants', 'con-chord-extensions'),
  ('con-altered-dominants', 'con-melodic-minor'),
  ('con-polychords', 'con-altered-dominants'),
  ('con-diatonic-chords', 'con-major-scale-formula'),
  ('con-diatonic-chords', 'con-seventh-qualities'),
  ('con-harmonic-function', 'con-diatonic-chords'),
  ('con-cadence-types', 'con-harmonic-function'),
  ('con-minor-key-harmony', 'con-harmonic-minor'),
  ('con-minor-key-harmony', 'con-diatonic-chords'),
  ('con-minor-key-harmony', 'con-cadence-types'),
  ('con-harmonic-sequences-turnarounds', 'con-cadence-types'),
  ('con-harmonic-sequences-turnarounds', 'con-circle-of-fifths'),
  ('con-secondary-dominants', 'con-harmonic-function'),
  ('con-secondary-dominants', 'con-dominant-tritone'),
  ('con-secondary-dominants', 'con-harmonic-sequences-turnarounds'),
  ('con-secondary-ii-v', 'con-secondary-dominants'),
  ('con-modal-interchange', 'con-relative-parallel-keys'),
  ('con-modal-interchange', 'con-characteristic-modal-tones'),
  ('con-tritone-substitution', 'con-dominant-tritone'),
  ('con-tritone-substitution', 'con-secondary-dominants'),
  ('con-pivot-chord-modulation', 'con-diatonic-chords'),
  ('con-pivot-chord-modulation', 'con-circle-of-fifths'),
  ('con-pivot-chord-modulation', 'con-secondary-dominants'),
  ('con-chromatic-direct-modulation', 'con-diatonic-chords'),
  ('con-chromatic-direct-modulation', 'con-pivot-chord-modulation'),
  ('con-chromatic-direct-modulation', 'con-modal-interchange'),
  ('con-tonal-anchor', 'con-major-scale-formula'),
  ('con-movable-do-tendency', 'con-tonal-anchor'),
  ('con-harmonic-vs-melodic-ear', 'con-interval-size-quality'),
  ('con-chord-color-ear', 'con-seventh-qualities'),
  ('con-chunked-dictation', 'con-movable-do-tendency'),
  ('con-chunked-dictation', 'con-binary-subdivisions'),
  ('con-bass-root-hearing', 'con-chord-inversions'),
  ('con-staff-clefs', 'con-octave-equivalence'),
  ('con-key-signatures-accidentals', 'con-staff-clefs'),
  ('con-key-signatures-accidentals', 'con-circle-of-fifths'),
  ('con-lead-sheet-conventions', 'con-staff-clefs'),
  ('con-lead-sheet-conventions', 'con-seventh-qualities'),
  ('con-lead-sheet-conventions', 'con-slash-chord-notation'),
  ('con-lead-sheet-conventions', 'con-chord-extensions'),
  ('con-rhythmic-notation-reading', 'con-rests-ties'),
  ('con-motif-phrase', 'con-cadence-types'),
  ('con-harmonic-rhythm', 'con-cadence-types'),
  ('con-popular-song-forms', 'con-motif-phrase'),
  ('con-rondo-sonata-overview', 'con-motif-phrase'),
  ('con-register-orchestration', 'con-octave-equivalence'),
  ('con-register-orchestration', 'con-interval-size-quality'),
  ('con-register-orchestration', 'con-chord-inversions'),
  ('con-guide-tone-lines', 'con-diatonic-chords'),
  ('con-guide-tone-lines', 'con-chord-inversions'),
  ('con-guide-tone-lines', 'con-dominant-tritone'),
  ('con-chord-tone-improv', 'con-guide-tone-lines'),
  ('con-chord-tone-improv', 'con-pentatonic-scales'),
  ('con-chord-tone-improv', 'con-non-chord-tones'),
  ('con-melody-reharmonisation', 'con-modal-interchange'),
  ('con-melody-reharmonisation', 'con-tritone-substitution'),
  ('con-pedal-point-ostinato', 'con-harmonic-function'),
  ('con-end-to-end-composition', 'con-popular-song-forms'),
  ('con-end-to-end-composition', 'con-melody-reharmonisation'),
  ('con-end-to-end-composition', 'con-pivot-chord-modulation'),
  ('con-end-to-end-composition', 'con-syncopation'),
  ('con-end-to-end-composition', 'con-register-orchestration')
on conflict (concept_id, prerequisite_concept_id) do nothing;

insert into public.lesson_objectives (id, lesson_id, sort_order, learning_objective) values
  ('obj-les-foundations-pitch-map-1', 'les-foundations-pitch-map', 1, 'Locate any pitch class across multiple octaves on the keyboard.'),
  ('obj-les-foundations-pitch-map-2', 'les-foundations-pitch-map', 2, 'Distinguish pitch class from specific MIDI octave (C4 vs C5).'),
  ('obj-les-foundations-steps-1', 'les-foundations-steps', 1, 'Distinguish 1-semitone vs 2-semitone steps by sight and ear.'),
  ('obj-les-foundations-intervals-1', 'les-foundations-intervals', 1, 'Hear and build major/minor 3rds, perfect 5ths, and tritones.'),
  ('obj-les-foundations-intervals-2', 'les-foundations-intervals', 2, 'Classify consonance vs tritone tension.'),
  ('obj-les-foundations-interval-inversion-1', 'les-foundations-interval-inversion', 1, 'Invert any simple interval within an octave using the Rule of 9.'),
  ('obj-les-foundations-interval-inversion-2', 'les-foundations-interval-inversion', 2, 'Map compound intervals (9ths, 11ths, 13ths) back to simple equivalents.'),
  ('obj-les-foundations-expression-1', 'les-foundations-expression', 1, 'Hear and apply velocity and note-length contrast to transform a flat line into a musical phrase.'),
  ('obj-les-rhythm-meter-1', 'les-rhythm-meter', 1, 'Decode time signature numerators and denominators (3/4 vs 3/8 vs 6/8).'),
  ('obj-les-rhythm-meter-2', 'les-rhythm-meter', 2, 'Feel and distinguish simple vs compound meters and maintain steady tempo.'),
  ('obj-les-rhythm-subdivisions-1', 'les-rhythm-subdivisions', 1, 'Read, hear, and place quantized notes, rests, ties, and pickup measures (anacrusis) in a grid.'),
  ('obj-les-rhythm-syncopation-1', 'les-rhythm-syncopation', 1, 'Identify and program off-beat anticipations.'),
  ('obj-les-rhythm-syncopation-2', 'les-rhythm-syncopation', 2, 'Adjust swing percentage by ear.'),
  ('obj-les-rhythm-polyrhythm-1', 'les-rhythm-polyrhythm', 1, 'Separate 2+2+3 vs 3+2+2 groupings in 7/8.'),
  ('obj-les-rhythm-polyrhythm-2', 'les-rhythm-polyrhythm', 2, 'Hear and construct 3:2 and 4:3 polyrhythms and polymetric phasing.'),
  ('obj-les-scales-major-minor-1', 'les-scales-major-minor', 1, 'Construct any major or natural minor scale.'),
  ('obj-les-scales-major-minor-2', 'les-scales-major-minor', 2, 'Hear the emotional shift of b3, b6, b7.'),
  ('obj-les-scales-circle-of-fifths-1', 'les-scales-circle-of-fifths', 1, 'Navigate key signatures clockwise (5ths/sharps) and counter-clockwise (4ths/flats).'),
  ('obj-les-scales-circle-of-fifths-2', 'les-scales-circle-of-fifths', 2, 'Determine key distance for modulation and fifth-based chord motion.'),
  ('obj-les-scales-minor-variants-1', 'les-scales-minor-variants', 1, 'Explain why minor keys raise the 7th for cadence pull and the 6th for melodic smoothness.'),
  ('obj-les-scales-modes-1', 'les-scales-modes', 1, 'Hear and build modes over a pedal root by altering one characteristic degree at a time.'),
  ('obj-les-scales-pentatonic-symmetric-1', 'les-scales-pentatonic-symmetric', 1, 'Construct major and minor pentatonic scales and locate the blues b5 passing tone.'),
  ('obj-les-scales-symmetric-1', 'les-scales-symmetric', 1, 'Recognize symmetric interval repetition and how it suspends a single tonal center.'),
  ('obj-les-scales-symmetric-2', 'les-scales-symmetric', 2, 'Map half-whole diminished and whole-tone scales to dominant 7th alterations.'),
  ('obj-les-scales-melodic-craft-1', 'les-scales-melodic-craft', 1, 'Label chord tones vs non-chord tones in a melody.'),
  ('obj-les-scales-melodic-craft-2', 'les-scales-melodic-craft', 2, 'Balance melodic leaps with stepwise resolution.'),
  ('obj-les-scales-counterpoint-1', 'les-scales-counterpoint', 1, 'Write a singable counter-melody that maintains rhythmic and directional independence without parallel fifths/octaves.'),
  ('obj-les-harmony-triads-1', 'les-harmony-triads', 1, 'Construct and morph triads by shifting a single voice by 1 semitone.'),
  ('obj-les-harmony-triads-2', 'les-harmony-triads', 2, 'Hear sus4 -> maj resolution.'),
  ('obj-les-harmony-sevenths-1', 'les-harmony-sevenths', 1, 'Distinguish maj7 stability from 7 dominant tension and m7b5 half-diminished color.'),
  ('obj-les-harmony-inversions-1', 'les-harmony-inversions', 1, 'Re-voice progressions using triad and 7th inversions to eliminate large bass leaps and preserve common tones.'),
  ('obj-les-harmony-extensions-1', 'les-harmony-extensions', 1, 'Voice rich 9th, #11, and 13th chords without muddy low-register clusters.'),
  ('obj-les-harmony-quartal-1', 'les-harmony-quartal', 1, 'Stack perfect and augmented 4ths to create open, ambiguous modal voicings.'),
  ('obj-les-harmony-altered-quartal-1', 'les-harmony-altered-quartal', 1, 'Build altered dominant tensions (b9, #9, #11, b13) for minor/major resolutions.'),
  ('obj-les-harmony-altered-quartal-2', 'les-harmony-altered-quartal', 2, 'Interpret hybrid slash chords and upper-structure polychords.'),
  ('obj-les-harmony-cadences-1', 'les-harmony-cadences', 1, 'Analyze major-key progressions with Roman numerals.'),
  ('obj-les-harmony-cadences-2', 'les-harmony-cadences', 2, 'Hear ii-V-I tension-and-release voice leading.'),
  ('obj-les-harmony-minor-key-1', 'les-harmony-minor-key', 1, 'Harmonize natural and harmonic minor scales into Roman numerals (i-ii°-III-iv-v/V-VI-VII/vii°).'),
  ('obj-les-harmony-minor-key-2', 'les-harmony-minor-key', 2, 'Execute half-diminished to dominant-7th resolution in minor keys.'),
  ('obj-les-harmony-sequences-1', 'les-harmony-sequences', 1, 'Recognize repeating root-motion patterns (descending 5ths, descending 3rds) and turnaround loops.'),
  ('obj-les-harmony-secondary-dominants-1', 'les-harmony-secondary-dominants', 1, 'Hear and insert chromatic V7/x chords to intensify movement toward non-tonic targets.'),
  ('obj-les-harmony-interchange-tritone-1', 'les-harmony-interchange-tritone', 1, 'Use parallel-minor borrowed chords for bittersweet color.'),
  ('obj-les-harmony-interchange-tritone-2', 'les-harmony-interchange-tritone', 2, 'Apply bII7 for chromatic b2 -> 1 bass motion.'),
  ('obj-les-harmony-modulation-1', 'les-harmony-modulation', 1, 'Distinguish brief tonicization from true modulation.'),
  ('obj-les-harmony-modulation-2', 'les-harmony-modulation', 2, 'Execute smooth pivot-chord, common-tone, and chromatic transitions.'),
  ('obj-les-ear-solfege-1', 'les-ear-solfege', 1, 'Identify any diatonic scale degree played over a tonic drone without seeing the keyboard.'),
  ('obj-les-ear-intervals-chords-1', 'les-ear-intervals-chords', 1, 'Recognize all 12 chromatic intervals and core triad/7th/9th qualities in blind, non-visual contexts.'),
  ('obj-les-ear-melodic-dictation-1', 'les-ear-melodic-dictation', 1, 'Transcribe 2-4 bar melodies and bass lines onto the piano roll or staff.'),
  ('obj-les-notation-clefs-1', 'les-notation-clefs', 1, 'Read and place notes fluently across treble and bass clefs.'),
  ('obj-les-notation-clefs-2', 'les-notation-clefs', 2, 'Decode any key signature.'),
  ('obj-les-notation-charts-1', 'les-notation-charts', 1, 'Read a 16-bar lead sheet (melody + chord symbols + roadmaps) and realize chords on the keyboard.'),
  ('obj-les-structure-phrases-1', 'les-structure-phrases', 1, 'Segment a melody into 4-bar/8-bar phrases.'),
  ('obj-les-structure-phrases-2', 'les-structure-phrases', 2, 'Identify period vs sentence construction.'),
  ('obj-les-structure-song-forms-1', 'les-structure-song-forms', 1, 'Map full-song timelines into labeled structural sections.'),
  ('obj-les-structure-song-forms-2', 'les-structure-song-forms', 2, 'Explain how contrast (key, register, density) creates lift.'),
  ('obj-les-composition-texture-1', 'les-composition-texture', 1, 'Arrange a 4-bar progression across bass, inner harmony, and melody without register crowding.'),
  ('obj-les-composition-improvisation-1', 'les-composition-improvisation', 1, 'Connect scales to moving chord changes by targeting guide tones on strong beats and decorating with passing tones.'),
  ('obj-les-composition-reharm-1', 'les-composition-reharm', 1, 'Produce 3 distinct reharmonisations (diatonic, chromatic/jazz, modal) of the same 4-bar melody.'),
  ('obj-les-composition-capstone-1', 'les-composition-capstone', 1, 'Compose and export/play a complete multi-section piece in Progression Studio demonstrating deliberate tension, contrast, and resolution.')
on conflict (id) do update set lesson_id = excluded.lesson_id, sort_order = excluded.sort_order, learning_objective = excluded.learning_objective;

insert into public.lesson_exercises (id, lesson_id, sort_order, exercise_idea, interactive_demo) values
  ('ex-les-foundations-pitch-map-1', 'les-foundations-pitch-map', 1, 'Locate target pitch classes across octaves.', 'Interactive 2-octave PianoKeyboard showing live frequency (Hz) and MIDI number on key press.'),
  ('ex-les-foundations-pitch-map-2', 'les-foundations-pitch-map', 2, 'Spell black-key pitches upward (#) vs downward (b).', 'Interactive 2-octave PianoKeyboard showing live frequency (Hz) and MIDI number on key press.'),
  ('ex-les-foundations-steps-1', 'les-foundations-steps', 1, 'Identify half vs whole steps by ear.', 'Keyboard step-distance highlighter + staff interval playback.'),
  ('ex-les-foundations-steps-2', 'les-foundations-steps', 2, 'Construct half/whole steps above a given root on the piano.', 'Keyboard step-distance highlighter + staff interval playback.'),
  ('ex-les-foundations-intervals-1', 'les-foundations-intervals', 1, 'Build target intervals from changing roots.', 'Interval comparison slider (3, 4, 6, 7 semitones) with live staff & piano highlighting.'),
  ('ex-les-foundations-intervals-2', 'les-foundations-intervals', 2, 'Classify consonance vs tritone tension by ear.', 'Interval comparison slider (3, 4, 6, 7 semitones) with live staff & piano highlighting.'),
  ('ex-les-foundations-interval-inversion-1', 'les-foundations-interval-inversion', 1, 'Invert 6ths/7ths/tritones on the keyboard.', 'Octave-folding keyboard showing 2nd <-> 9th, 4th <-> 11th, 6th <-> 13th and Rule-of-9 inversions.'),
  ('ex-les-foundations-interval-inversion-2', 'les-foundations-interval-inversion', 2, 'Distinguish close 2nd clusters from open 9th spacing by ear.', 'Octave-folding keyboard showing 2nd <-> 9th, 4th <-> 11th, 6th <-> 13th and Rule-of-9 inversions.'),
  ('ex-les-foundations-expression-1', 'les-foundations-expression', 1, 'Adjust note durations/velocities in a short 4-bar motif to match a target expression contour.', 'Side-by-side phrase playback toggling flat velocity vs dynamic/articulated phrasing.'),
  ('ex-les-rhythm-meter-1', 'les-rhythm-meter', 1, 'Tap/click on beat 1 of shifting meters.', 'Visual pendulum/metronome accenting strong vs weak beats in 4/4, 3/4, 3/8, and 6/8 with numerator/denominator readout.'),
  ('ex-les-rhythm-meter-2', 'les-rhythm-meter', 2, 'Classify played grooves as simple or compound.', 'Visual pendulum/metronome accenting strong vs weak beats in 4/4, 3/4, 3/8, and 6/8 with numerator/denominator readout.'),
  ('ex-les-rhythm-subdivisions-1', 'les-rhythm-subdivisions', 1, 'Transcribe 1-bar rhythmic patterns and 1-beat pickups onto a 16th-note grid.', 'Interactive step-grid (linked to Progression Studio grid subdivisions) playing back subdivisions and pickup bars against a click.'),
  ('ex-les-rhythm-syncopation-1', 'les-rhythm-syncopation', 1, 'Shift a straight chord riff onto off-beat anticipations.', 'Swing-ratio slider (50% -> 67%) over a live 2-bar hi-hat and chord stab groove.'),
  ('ex-les-rhythm-syncopation-2', 'les-rhythm-syncopation', 2, 'Match a target swing feel.', 'Swing-ratio slider (50% -> 67%) over a live 2-bar hi-hat and chord stab groove.'),
  ('ex-les-rhythm-polyrhythm-1', 'les-rhythm-polyrhythm', 1, 'Build a 3:2 or 4:3 pattern on the grid.', 'Dual-track circular/grid polyrhythm visualizer (3 vs 4 pulses) with solo/mute toggles.'),
  ('ex-les-rhythm-polyrhythm-2', 'les-rhythm-polyrhythm', 2, 'Identify odd-meter subdivisions by ear.', 'Dual-track circular/grid polyrhythm visualizer (3 vs 4 pulses) with solo/mute toggles.'),
  ('ex-les-scales-major-minor-1', 'les-scales-major-minor', 1, 'Build major/minor scales from arbitrary roots.', 'Live degree-toggle keyboard + staff showing parallel Major vs Natural Minor.'),
  ('ex-les-scales-major-minor-2', 'les-scales-major-minor', 2, 'Convert a major melody to parallel minor.', 'Live degree-toggle keyboard + staff showing parallel Major vs Natural Minor.'),
  ('ex-les-scales-circle-of-fifths-1', 'les-scales-circle-of-fifths', 1, 'Trace I -> IV -> vii -> iii -> vi -> ii -> V -> I around the circle.', 'Interactive Circle of Fifths wheel highlighting sharp/flat accumulation, relative minors, and adjacent key distance.'),
  ('ex-les-scales-circle-of-fifths-2', 'les-scales-circle-of-fifths', 2, 'Identify the 3 closely related keys around any given major/minor center.', 'Interactive Circle of Fifths wheel highlighting sharp/flat accumulation, relative minors, and adjacent key distance.'),
  ('ex-les-scales-minor-variants-1', 'les-scales-minor-variants', 1, 'Identify natural vs harmonic vs melodic minor by ear.', 'Toggle b7 -> natural 7 and b6 -> natural 6 on A minor while hearing a V -> i cadence.'),
  ('ex-les-scales-minor-variants-2', 'les-scales-minor-variants', 2, 'Build each minor form on the keyboard.', 'Toggle b7 -> natural 7 and b6 -> natural 6 on A minor while hearing a V -> i cadence.'),
  ('ex-les-scales-modes-1', 'les-scales-modes', 1, 'Transform a C natural minor scale into C Dorian or C Phrygian by moving one key.', 'Drone-pedal modal switcher comparing Dorian (natural 6), Lydian (#4), Mixolydian (b7), and Phrygian (b2).'),
  ('ex-les-scales-pentatonic-symmetric-1', 'les-scales-pentatonic-symmetric', 1, 'Improvise/place a 2-bar pentatonic melody over a I-IV-V loop.', 'Keyboard highlight showing tritone-free major/minor pentatonics and the b5 blue note over a I-IV-V loop.'),
  ('ex-les-scales-symmetric-1', 'les-scales-symmetric', 1, 'Build H-W diminished over G7 and hear its b9/#9/#11/13 tensions.', 'Symmetry visualizer showing whole-tone (W-W-W-W-W-W) and octatonic (H-W / W-H) root transposition.'),
  ('ex-les-scales-melodic-craft-1', 'les-scales-melodic-craft', 1, 'Embellish a 4-note triad skeleton using passing tones and a 4-3 suspension.', 'Melody overlay highlighting chord tones (solid) vs passing/neighbor/suspension tones (outlined).'),
  ('ex-les-scales-counterpoint-1', 'les-scales-counterpoint', 1, 'Compose a 4-bar 1st-species or 4th-species counter-line above a cantus firmus.', '2-voice piano roll flagging parallel 5ths/8ves vs contrary motion in real time.'),
  ('ex-les-harmony-triads-1', 'les-harmony-triads', 1, 'Build requested triads/sus chords on the piano.', 'Chord Lab +/-1 semitone voice-morphing keyboard.'),
  ('ex-les-harmony-triads-2', 'les-harmony-triads', 2, 'Identify triad quality by ear.', 'Chord Lab +/-1 semitone voice-morphing keyboard.'),
  ('ex-les-harmony-sevenths-1', 'les-harmony-sevenths', 1, 'Construct 7th chords on the keyboard.', 'Compare Cmaj7 (B) vs C7 (Bb) vs Cm7 (Eb, Bb) with guide-tone highlighting.'),
  ('ex-les-harmony-sevenths-2', 'les-harmony-sevenths', 2, 'Resolve the 3-b7 tritone inward/outward.', 'Compare Cmaj7 (B) vs C7 (Bb) vs Cm7 (Eb, Bb) with guide-tone highlighting.'),
  ('ex-les-harmony-inversions-1', 'les-harmony-inversions', 1, 'Build a C - G/B - Am stepwise bass line on the keyboard.', 'Bass-rotation toggle keeping upper voices stationary while cycling the lowest note.'),
  ('ex-les-harmony-extensions-1', 'les-harmony-extensions', 1, 'Build Dm9, G13, and Cmaj9#11 voicings on the piano.', 'Toggle 9, #11, and 13 extensions on a Cmaj7 shell voicing.'),
  ('ex-les-harmony-quartal-1', 'les-harmony-quartal', 1, 'Construct a So What quartal voicing on D and voice-lead it up by step in D Dorian.', 'Tertian (1-3-5-7) vs Quartal (1-4-b7-b3-5) voicing comparator over modal vamps.'),
  ('ex-les-harmony-altered-quartal-1', 'les-harmony-altered-quartal', 1, 'Voice a G7alt -> Cmaj9 cadence and a D/C7 upper-structure voicing.', 'Upper-structure triad overlay (e.g., D/C7 = C13#11, Ab/C7 = C7#9b13) with tension/resolution playback.'),
  ('ex-les-harmony-cadences-1', 'les-harmony-cadences', 1, 'Classify cadence types by ear.', 'Synchronized ii7 - V7 - Imaj7 piano roll showing 7th -> 3rd guide-tone resolution.'),
  ('ex-les-harmony-cadences-2', 'les-harmony-cadences', 2, 'Assemble a ii-V-I in multiple keys.', 'Synchronized ii7 - V7 - Imaj7 piano roll showing 7th -> 3rd guide-tone resolution.'),
  ('ex-les-harmony-minor-key-1', 'les-harmony-minor-key', 1, 'Build a Dm7b5 - G7b9 - Cm7 cadence in Progression Studio.', 'Interactive minor-key Roman numeral grid toggling natural minor v7 vs harmonic minor V7 -> i.'),
  ('ex-les-harmony-sequences-1', 'les-harmony-sequences', 1, 'Assemble a 4-bar I-vi-ii-V turnaround with smooth guide tones.', 'Progression Studio turnaround builder looping I-vi-ii-V and descending-fifths sequences.'),
  ('ex-les-harmony-secondary-dominants-1', 'les-harmony-secondary-dominants', 1, 'Identify the chromatic pitch creating a secondary dominant.', 'Progression Studio loop toggling I - vi - ii - V vs I - V7/ii - ii - V7/V - V.'),
  ('ex-les-harmony-secondary-dominants-2', 'les-harmony-secondary-dominants', 2, 'Resolve A7 -> Dm7 in C major.', 'Progression Studio loop toggling I - vi - ii - V vs I - V7/ii - ii - V7/V - V.'),
  ('ex-les-harmony-interchange-tritone-1', 'les-harmony-interchange-tritone', 1, 'Reharmonize a V7 cadence using its tritone sub.', 'Side-by-side Dm7 - G7 - Cmaj7 vs Dm7 - Db7 - Cmaj7 showing shared B/F tritone keys.'),
  ('ex-les-harmony-interchange-tritone-2', 'les-harmony-interchange-tritone', 2, 'Spot borrowed iv / bVI chords in real songs.', 'Side-by-side Dm7 - G7 - Cmaj7 vs Dm7 - Db7 - Cmaj7 showing shared B/F tritone keys.'),
  ('ex-les-harmony-modulation-1', 'les-harmony-modulation', 1, 'Connect C major to A minor, G major, and Eb major using pivot or common-tone bridges.', 'Dual Roman-numeral analyzer showing a pivot chord''s dual function in old and new keys.'),
  ('ex-les-ear-solfege-1', 'les-ear-solfege', 1, 'Blind scale-degree recognition (1-7) in major and natural minor.', 'Drone-backed Practice Room drill playing tonic cadence + mystery degree.'),
  ('ex-les-ear-intervals-chords-1', 'les-ear-intervals-chords', 1, 'Non-repeating blind ear drills for intervals, chord qualities, and scale modes.', 'Practice Room blind ear drills with streak tracking and replayable reference root.'),
  ('ex-les-ear-melodic-dictation-1', 'les-ear-melodic-dictation', 1, 'Transcribe 2-bar melodies and bass-line progressions from audio.', '3-listen dictation player with speed control (0.75x, 1x) and solo-bass filter.'),
  ('ex-les-notation-clefs-1', 'les-notation-clefs', 1, 'Sight-identify notes on grand staff.', 'Interactive StaffNotation linked bidirectionally to PianoKeyboard across C2-C6.'),
  ('ex-les-notation-clefs-2', 'les-notation-clefs', 2, 'Map key signatures to major/minor keys.', 'Interactive StaffNotation linked bidirectionally to PianoKeyboard across C2-C6.'),
  ('ex-les-notation-charts-1', 'les-notation-charts', 1, 'Convert between staff notation, chord symbols, and Roman numerals.', 'Annotated lead-sheet viewer highlighting active bar, chord voicing, and melody simultaneously.'),
  ('ex-les-structure-phrases-1', 'les-structure-phrases', 1, 'Label antecedent vs consequent phrases and spot harmonic rhythm acceleration.', 'Phrase-bracket overlay on a piano roll marking cadences and chord-change density.'),
  ('ex-les-structure-song-forms-1', 'les-structure-song-forms', 1, 'Annotate the form and harmonic contrast of a 3-minute track.', 'Interactive song-timeline map using Harmonica''s real-song references to jump between Verse, Chorus, and Bridge.'),
  ('ex-les-composition-texture-1', 'les-composition-texture', 1, 'Re-voice a blocky root-position progression into smooth inner-voice guide tones.', 'Progression Studio multi-register view showing bass (C2-C3), shell (C3-G4), and melody (C4-C6).'),
  ('ex-les-composition-improvisation-1', 'les-composition-improvisation', 1, 'Record or sequence a 4-bar solo line over Dm7 - G7 - Cmaj7 hitting 3rds/7ths on beat 1.', 'Live backing-track looper highlighting target 3rds and 7ths on the keyboard as chords change.'),
  ('ex-les-composition-reharm-1', 'les-composition-reharm', 1, 'Reharmonize a 4-bar diatonic melody using modal interchange and a tritone substitution.', 'Fixed-melody reharmonisation workbench swapping chord blocks underneath a locked top line.'),
  ('ex-les-composition-capstone-1', 'les-composition-capstone', 1, 'Build a 16-32 bar original piece with at least one inversion/bass line, one borrowed/secondary chord, and rhythmic variation.', 'Multi-section Progression Studio template (Intro -> A -> A'' -> Bridge -> Final A).')
on conflict (id) do update set lesson_id = excluded.lesson_id, sort_order = excluded.sort_order, exercise_idea = excluded.exercise_idea, interactive_demo = excluded.interactive_demo;

-- 5. Non-Destructive Backfill: Map Existing submodule_progress -> lesson_progress
insert into public.lesson_progress (user_id, lesson_id, status, best_score, attempts, completed_at, updated_at)
select
  sp.user_id,
  cl.id as lesson_id,
  case
    when sp.status in ('not_started', 'in_progress', 'completed', 'mastered') then sp.status
    else 'not_started'
  end as status,
  coalesce(sp.best_score, 0) as best_score,
  coalesce(sp.attempts, 0) as attempts,
  case when sp.status in ('completed', 'mastered') then sp.updated_at else null end as completed_at,
  coalesce(sp.updated_at, now()) as updated_at
from public.submodule_progress sp
join public.curriculum_lessons cl
  on cl.existing_submodule_id = sp.submodule_id
on conflict (user_id, lesson_id) do nothing;
