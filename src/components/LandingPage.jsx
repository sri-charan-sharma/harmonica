import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Play, Volume2 } from 'lucide-react';
import { audioEngine } from '../engine/audioEngine';
import PianoKeyboard from './PianoKeyboard';
import StaffNotation from './StaffNotation';
import { MOTION_DURATION, MOTION_EASE, VIEWPORT_ONCE } from '../utils/motionSystem';
import { useScrollDirection } from '../hooks/useScrollDirection';

const DEFAULT_READOUT = {
  midi: null,
  note: 'C4 — B4',
  hz: '12-TET',
  ratio: '1 : 1',
  waveCycles: 2,
  role: 'THE INSTRUMENT IS THE INTERFACE',
  copy: 'Hover or press any key (or use A–J on your keyboard) to inspect its harmonic gravity.',
};

const WHITE_KEYS = [
  {
    midi: 60,
    keyHint: 'A',
    note: 'C4',
    hz: '261.6 HZ',
    ratio: '1 : 1',
    waveCycles: 2,
    role: '01 / TONIC',
    copy: 'Home center. Every tension in the octave eventually asks to come back here.',
  },
  {
    midi: 62,
    keyHint: 'S',
    note: 'D4',
    hz: '293.7 HZ',
    ratio: '9 : 8',
    waveCycles: 2.25,
    role: '02 / SUPERTONIC',
    copy: 'Open step away from rest. Neutral motion that keeps a phrase breathing.',
  },
  {
    midi: 64,
    keyHint: 'D',
    note: 'E4',
    hz: '329.6 HZ',
    ratio: '5 : 4',
    waveCycles: 2.5,
    role: '03 / MAJOR THIRD',
    copy: 'The warmth switch. One semitone separates brightness from shadow.',
  },
  {
    midi: 65,
    keyHint: 'F',
    note: 'F4',
    hz: '349.2 HZ',
    ratio: '4 : 3',
    waveCycles: 2.66,
    role: '04 / SUBDOMINANT',
    copy: 'Soft suspension. Lifts the floor before pulling back toward the third.',
  },
  {
    midi: 67,
    keyHint: 'G',
    note: 'G4',
    hz: '392.0 HZ',
    ratio: '3 : 2',
    waveCycles: 3,
    role: '05 / PERFECT FIFTH',
    copy: 'Structural spine. Pure ratio stability that anchors chords and progressions.',
  },
  {
    midi: 69,
    keyHint: 'H',
    note: 'A4',
    hz: '440.0 HZ',
    ratio: '5 : 3',
    waveCycles: 3.33,
    role: '06 / RELATIVE MINOR',
    copy: 'Concert reference. Turns a major triad into late-night introspection.',
  },
  {
    midi: 71,
    keyHint: 'J',
    note: 'B4',
    hz: '493.9 HZ',
    ratio: '15 : 8',
    waveCycles: 3.75,
    role: '07 / LEADING TONE',
    copy: 'Sharpest gravity in the scale. One half-step shy of resolving to C.',
  },
];

const BLACK_KEYS = [
  {
    midi: 61,
    keyHint: 'W',
    note: 'C#4',
    hz: '277.2 HZ',
    ratio: '16 : 15',
    waveCycles: 2.13,
    leftWhiteIndex: 0,
    role: 'b2 / CHROMATIC',
    copy: 'Friction against the root. Instant tension and forward edge.',
  },
  {
    midi: 63,
    keyHint: 'E',
    note: 'Eb4',
    hz: '311.1 HZ',
    ratio: '6 : 5',
    waveCycles: 2.4,
    leftWhiteIndex: 1,
    role: 'b3 / MINOR THIRD',
    copy: 'Lower E by one key and the entire emotional temperature drops.',
  },
  {
    midi: 66,
    keyHint: 'T',
    note: 'F#4',
    hz: '370.0 HZ',
    ratio: '45 : 32',
    waveCycles: 2.82,
    leftWhiteIndex: 3,
    role: '#4 / TRITONE',
    copy: 'The devil’s interval. Splits the octave in half and refuses to sit still.',
  },
  {
    midi: 68,
    keyHint: 'Y',
    note: 'Ab4',
    hz: '415.3 HZ',
    ratio: '8 : 5',
    waveCycles: 3.2,
    leftWhiteIndex: 4,
    role: 'b6 / DARK COLOR',
    copy: 'Borrowed shadow. Adds immediate cinematic weight to any progression.',
  },
  {
    midi: 70,
    keyHint: 'U',
    note: 'Bb4',
    hz: '466.2 HZ',
    ratio: '16 : 9',
    waveCycles: 3.55,
    leftWhiteIndex: 5,
    role: 'b7 / DOMINANT PULL',
    copy: 'Swap B for Bb and Cmaj7 turns into C7—calm becomes momentum.',
  },
];

const ALL_KEYS = [...WHITE_KEYS, ...BLACK_KEYS];

const KEYBOARD_MIDI_MAP = ALL_KEYS.reduce((acc, item) => {
  acc[item.keyHint.toLowerCase()] = item.midi;
  return acc;
}, {});

function buildWavePath(cycles) {
  const width = 220;
  const midY = 18;
  const amp = 11;
  const points = [];
  for (let x = 0; x <= width; x += 4) {
    const t = (x / width) * Math.PI * 2 * cycles;
    const y = midY + Math.sin(t) * amp;
    points.push(`${x === 0 ? 'M' : 'L'}${x},${y.toFixed(1)}`);
  }
  return points.join(' ');
}

export default function LandingPage({ onOpenAuth }) {
  const [hoveredMidi, setHoveredMidi] = useState(null);
  const [pressedMidi, setPressedMidi] = useState(null);
  const [morphChord, setMorphChord] = useState('Cmaj7');
  const [activeRollStep, setActiveRollStep] = useState(-1);
  const [earRevealed, setEarRevealed] = useState(false);
  const { isHidden: isNavHidden, isScrolled } = useScrollDirection();

  const activeMidi = hoveredMidi ?? pressedMidi;
  const activeKey = ALL_KEYS.find((k) => k.midi === activeMidi) || null;
  const readout = activeKey || DEFAULT_READOUT;

  const handlePressKey = (midi) => {
    setPressedMidi(midi);
    audioEngine.playNote(midi, '4n');
  };

  // Allow playing the hero octave directly from the computer keyboard (A-J + W/E/T/Y/U)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const midi = KEYBOARD_MIDI_MAP[e.key.toLowerCase()];
      if (midi) {
        setPressedMidi(midi);
        audioEngine.playNote(midi, '4n');
      }
    };
    const onKeyUp = (e) => {
      const midi = KEYBOARD_MIDI_MAP[e.key.toLowerCase()];
      if (midi) {
        setPressedMidi((curr) => (curr === midi ? null : curr));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  const morphNotes = morphChord === 'Cmaj7' ? [60, 64, 67, 71] : [60, 64, 67, 70];
  const morphHighlighted = morphNotes.map((m, idx) => ({
    midi: m,
    role: idx === 0 ? 'root' : idx === 3 ? 'seventh' : 'guide',
  }));

  const handlePlayMorph = (symbol) => {
    setMorphChord(symbol);
    const notes = symbol === 'Cmaj7' ? [60, 64, 67, 71] : [60, 64, 67, 70];
    audioEngine.playChord(notes, { arpeggiate: true, strumMs: 60, duration: '2n' });
  };

  const handlePlayProgression = () => {
    const chords = [
      [62, 65, 69, 72],
      [55, 59, 62, 65],
      [60, 64, 67, 71],
    ];
    setActiveRollStep(0);
    audioEngine.playProgression(chords, {
      stepMs: 650,
      onStep: (idx) => setActiveRollStep(idx),
      onDone: () => setActiveRollStep(-1),
    });
  };

  const handlePlayEarSpecimen = () => {
    setEarRevealed(true);
    audioEngine.playSequence([60, 66], { stepMs: 420 });
  };

  const handleScrollToSection = (e, id) => {
    e.preventDefault();
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="brut-landing">
      {/* Direction-Aware Sticky Brutalist Top Bar */}
      <motion.header
        className={`brut-topbar ${isScrolled ? 'is-scrolled' : ''}`}
        initial={{ opacity: 0, y: -18 }}
        animate={{
          y: isNavHidden ? '-100%' : '0%',
          opacity: isNavHidden ? 0 : 1,
        }}
        transition={{ duration: MOTION_DURATION.reveal, ease: MOTION_EASE }}
      >
        <div className="brut-meta-left">
          <span>HARMONICA // ED. 01</span>
          <span className="brut-meta-divider">/</span>
          <span>SOUND LABORATORY</span>
        </div>

        <nav className="brut-anchor-nav" aria-label="Page Sections">
          <a href="#philosophy" onClick={(e) => handleScrollToSection(e, 'philosophy')}>
            01. PHILOSOPHY
          </a>
          <a href="#instruments" onClick={(e) => handleScrollToSection(e, 'instruments')}>
            02. INSTRUMENTS
          </a>
          <a href="#enter" onClick={(e) => handleScrollToSection(e, 'enter')}>
            03. ENTER
          </a>
        </nav>

        <nav className="brut-nav" aria-label="Authentication">
          <button
            type="button"
            className="brut-nav-btn"
            onClick={() => onOpenAuth('signup')}
          >
            SIGN UP
          </button>
          <button
            type="button"
            className="brut-nav-btn is-inverted"
            onClick={() => onOpenAuth('login')}
          >
            LOGIN
          </button>
        </nav>
      </motion.header>

      {/* Left Margin Vertical Specimen Tag */}
      <div className="brut-vertical-rail" aria-hidden="true">
        <span>12-TET HARMONIC ARCHITECTURE</span>
        <span>•</span>
        <span>LEARN / MANIPULATE / USE</span>
      </div>

      {/* SECTION 01: HERO */}
      <section className="brut-hero">
        <div className="brut-hero-header">
          <span className="brut-kicker">00 // ANTI-TEXTBOOK MUSIC LAB</span>
          <div className="brut-hero-marks">
            <span className="brut-kicker">KEY: C4—B4</span>
            <button
              type="button"
              className="brut-inline-audition"
              onClick={() =>
                audioEngine.playChord([60, 64, 67, 71], { arpeggiate: true, strumMs: 55, duration: '2n' })
              }
            >
              <Play size={11} /> AUDITION Cmaj7
            </button>
          </div>
        </div>

        <div className="brut-composition">
          <motion.h1
            className="brut-wordmark"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: MOTION_DURATION.reveal, ease: MOTION_EASE }}
          >
            HARMONICA
          </motion.h1>

          <motion.div
            className="brut-piano"
            role="group"
            aria-label="Interactive one-octave piano"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: MOTION_DURATION.reveal, delay: 0.08, ease: MOTION_EASE }}
            onMouseLeave={() => setHoveredMidi(null)}
          >
            <span className="brut-reg-mark top-left" aria-hidden="true">+</span>
            <span className="brut-reg-mark top-right" aria-hidden="true">+</span>

            <div className="brut-white-keys">
              {WHITE_KEYS.map((k) => {
                const isDepressed = hoveredMidi === k.midi || pressedMidi === k.midi;
                return (
                  <motion.button
                    key={k.midi}
                    type="button"
                    className={`brut-key-white ${isDepressed ? 'is-depressed' : ''}`}
                    animate={{ y: isDepressed ? 7 : 0 }}
                    transition={{ type: 'spring', stiffness: 540, damping: 32 }}
                    onMouseEnter={() => setHoveredMidi(k.midi)}
                    onFocus={() => setHoveredMidi(k.midi)}
                    onBlur={() => setHoveredMidi(null)}
                    onClick={() => handlePressKey(k.midi)}
                    aria-label={`Play ${k.note}`}
                  >
                    <span className="brut-key-hint">{k.keyHint}</span>
                    <span className="brut-key-label">{k.note}</span>
                  </motion.button>
                );
              })}
            </div>

            {BLACK_KEYS.map((k) => {
              const isDepressed = hoveredMidi === k.midi || pressedMidi === k.midi;
              const leftPct = ((k.leftWhiteIndex + 0.67) / WHITE_KEYS.length) * 100;
              const widthPct = (0.62 / WHITE_KEYS.length) * 100;
              return (
                <motion.button
                  key={k.midi}
                  type="button"
                  className={`brut-key-black ${isDepressed ? 'is-depressed' : ''}`}
                  style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                  animate={{ y: isDepressed ? 8 : 0 }}
                  transition={{ type: 'spring', stiffness: 540, damping: 32 }}
                  onMouseEnter={() => setHoveredMidi(k.midi)}
                  onFocus={() => setHoveredMidi(k.midi)}
                  onBlur={() => setHoveredMidi(null)}
                  onClick={() => handlePressKey(k.midi)}
                  aria-label={`Play ${k.note}`}
                >
                  <span className="brut-key-label-black">{k.note}</span>
                </motion.button>
              );
            })}
          </motion.div>

          {/* Asymmetric Telemetry & Live Waveform Strip */}
          <div className="brut-hero-bottom">
            <div className="brut-hero-intro">
              <p>
                An experimental laboratory where music theory stops living on paper and starts
                reacting under your fingers.
              </p>
              <button
                type="button"
                className="brut-hero-enter"
                onClick={() => onOpenAuth('signup')}
              >
                <span>ENTER LAB FREE</span>
                <ArrowUpRight size={15} />
              </button>
            </div>

            <div className="brut-readout-strip" aria-live="polite">
              <div className="brut-readout-top">
                <div className="brut-readout-meta">
                  <span className="brut-readout-note">{readout.note}</span>
                  <span className="brut-readout-hz">{readout.hz}</span>
                  <span className="brut-readout-hz">RATIO {readout.ratio}</span>
                  <span className="brut-readout-role">{readout.role}</span>
                </div>
                <svg
                  className="brut-wave-svg"
                  viewBox="0 0 220 36"
                  width="132"
                  height="22"
                  aria-hidden="true"
                >
                  <line x1="0" y1="18" x2="220" y2="18" stroke="#d4d4d4" strokeWidth="1" />
                  <path
                    d={buildWavePath(readout.waveCycles)}
                    fill="none"
                    stroke="#000000"
                    strokeWidth="1.75"
                  />
                </svg>
              </div>
              <AnimatePresence mode="wait">
                <motion.p
                  key={readout.note}
                  className="brut-readout-copy"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE }}
                >
                  {readout.copy}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 02: PHILOSOPHY */}
      <motion.section
        id="philosophy"
        className="brut-manifesto"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={VIEWPORT_ONCE}
        transition={{ duration: MOTION_DURATION.reveal, ease: MOTION_EASE }}
      >
        <div className="brut-stave-backdrop" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>

        <div className="brut-manifesto-left">
          <span className="brut-section-tag">01 // PHILOSOPHY</span>
          <h2 className="brut-manifesto-headline">
            THEORY WITHOUT SOUND IS JUST PAPERWORK.
          </h2>
        </div>

        <div className="brut-manifesto-right">
          <p className="brut-manifesto-body">
            Traditional lessons ask you to memorize intervals and chord formulas before you ever
            feel what they do. Harmonica reverses the order: touch a note, hear its tension against
            the root, manipulate the voicing, and carry that sound straight into your own music.
          </p>
          <div className="brut-manifesto-pillars">
            <div>
              <strong>01. LEARN</strong>
              <span>Plain-English mechanics paired with live keys and notation.</span>
            </div>
            <div>
              <strong>02. MANIPULATE</strong>
              <span>Alter a single pitch and hear why the emotion shifts.</span>
            </div>
            <div>
              <strong>03. USE</strong>
              <span>Sequence progressions and test your ear under pressure.</span>
            </div>
          </div>
        </div>
      </motion.section>

      {/* SECTION 03: FOUR INSTRUMENTS IN ONE LAB (4 Distinct Compositions) */}
      <section id="instruments" className="brut-lab-index" aria-label="Harmonica Modules">
        <div className="brut-index-header">
          <span className="brut-section-tag">02 // FOUR INSTRUMENTS IN ONE LAB</span>
          <span className="brut-index-sub">DISTINCT WORKBENCHES. ZERO REPETITION.</span>
        </div>

        {/* 01 — Full-Width Horizontal Ledger Strip: Theory Library */}
        <motion.article
          className="brut-comp-ledger"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: MOTION_DURATION.reveal, ease: MOTION_EASE }}
        >
          <div className="brut-comp-ledger-id">
            <span className="brut-specimen-num">01</span>
            <span className="brut-specimen-code">THEORY LIBRARY</span>
          </div>
          <div className="brut-comp-ledger-copy">
            <h3>Structured mastery from intervals to extended harmony.</h3>
            <p>
              Six progressive units covering intervals, scales and modes, triads, 7th/9th/11th/13th
              chords, inversions, and harmonic progressions—each gated by interactive piano checks
              rather than passive reading.
            </p>
          </div>
          <div className="brut-comp-ledger-action">
            <div className="brut-ledger-steps">
              <span>CONCEPT</span>
              <span>DEMO</span>
              <span>CHECK</span>
            </div>
            <button
              type="button"
              className="brut-specimen-btn"
              onClick={() => audioEngine.playChord([60, 64, 67, 71, 74], { arpeggiate: true, strumMs: 55, duration: '2n' })}
            >
              <Volume2 size={14} />
              <span>Hear Cmaj9</span>
            </button>
          </div>
        </motion.article>

        {/* 02 & 03 — Staggered Asymmetric Composition: Chord Lab + Progression Studio */}
        <div className="brut-comp-pair">
          {/* 02 — Inverted Black Monolith: Chord Lab */}
          <motion.article
            className="brut-comp-monolith"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: MOTION_DURATION.reveal, ease: MOTION_EASE }}
          >
            <div className="brut-specimen-top">
              <span className="brut-specimen-num">02</span>
              <span className="brut-specimen-code">CHORD LAB</span>
            </div>
            <h3>Move one note. Watch the harmony mutate.</h3>
            <p>
              Select any root, quality, extension, inversion, or voicing. Nudge a single pitch by ±1
              semitone and read a live explanation of how the chord transformed.
            </p>
            <div className="brut-morph-piano">
              <PianoKeyboard
                startMidi={60}
                endMidi={72}
                highlightedNotes={morphHighlighted}
                preferFlat={morphChord === 'C7'}
                compact
              />
            </div>

            <div className="brut-morph-toggle" role="group" aria-label="Compare Cmaj7 and C7">
              <button
                type="button"
                className={morphChord === 'Cmaj7' ? 'is-active' : ''}
                onClick={() => handlePlayMorph('Cmaj7')}
              >
                Cmaj7 (C E G B)
              </button>
              <button
                type="button"
                className={morphChord === 'C7' ? 'is-active' : ''}
                onClick={() => handlePlayMorph('C7')}
              >
                C7 (C E G Bb)
              </button>
            </div>
            <span className="brut-morph-caption">
              {morphChord === 'Cmaj7'
                ? 'Major 7th — open, calm, resolved.'
                : 'Dominant 7th — lowering B → Bb creates tritone pull.'}
            </span>
          </motion.article>

          {/* 03 — Offset Piano Roll Specimen: Progression Studio */}
          <motion.article
            className="brut-comp-roll"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: MOTION_DURATION.reveal, delay: 0.06, ease: MOTION_EASE }}
          >
            <div className="brut-specimen-top">
              <span className="brut-specimen-num">03</span>
              <span className="brut-specimen-code">PROGRESSION STUDIO</span>
            </div>
            <h3>DAW-style piano roll with Roman numeral clarity.</h3>
            <p>
              Place chords across quantized bars, resize note lengths, adjust BPM and meter, and
              audition voice leading with a live transport playhead.
            </p>

            {/* Minimalist Monochrome Piano Roll Diagram */}
            <div className="brut-mini-roll" aria-hidden="true">
              {[
                { label: 'ii7 • Dm7', rows: [2, 4, 6] },
                { label: 'V7 • G7', rows: [1, 3, 5] },
                { label: 'Imaj7 • Cmaj7', rows: [2, 4, 5] },
              ].map((bar, idx) => (
                <div
                  key={bar.label}
                  className={`brut-mini-bar ${activeRollStep === idx ? 'is-playing' : ''}`}
                >
                  <span className="brut-mini-bar-label">{bar.label}</span>
                  <div className="brut-mini-lanes">
                    {bar.rows.map((r) => (
                      <span
                        key={r}
                        className="brut-mini-note"
                        style={{ top: `${r * 13}%` }}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              className="brut-specimen-btn"
              onClick={handlePlayProgression}
            >
              <Play size={14} />
              <span>Play ii – V – I</span>
            </button>
          </motion.article>
        </div>

        {/* 04 — Asymmetric Ear-Test Split: Practice Room */}
        <motion.article
          className="brut-comp-practice"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: MOTION_DURATION.reveal, ease: MOTION_EASE }}
        >
          <div className="brut-comp-practice-left">
            <div className="brut-specimen-top">
              <span className="brut-specimen-num">04</span>
              <span className="brut-specimen-code">PRACTICE ROOM</span>
            </div>
            <h3>Train instinct, not trivia.</h3>
            <p>
              Blind interval recognition, chord quality identification, scale listening, and keyboard
              construction challenges—with persistent streak tracking and non-repeating drills.
            </p>
          </div>
          <div className="brut-comp-practice-right">
            <span className="brut-ear-tag">BLIND EAR SPECIMEN // 01</span>
            <div className="brut-practice-staff">
              <StaffNotation
                mode="sequence"
                notes={earRevealed ? [60, 66] : [60]}
                caption={
                  earRevealed
                    ? 'C4 → F#4 • Tritone (6 semitones)'
                    : 'Reference root C4 • Click below to hear target interval'
                }
              />
            </div>
            <p className="brut-ear-prompt">
              {earRevealed
                ? 'C4 → F#4 — Tritone (6 semitones). Maximum harmonic restlessness.'
                : 'Listen to the interval from C4. Can you hear the tension before revealing?'}
            </p>
            <button
              type="button"
              className="brut-specimen-btn"
              onClick={handlePlayEarSpecimen}
            >
              <Volume2 size={14} />
              <span>{earRevealed ? 'Replay Tritone' : 'Play Mystery Interval'}</span>
            </button>
          </div>
        </motion.article>
      </section>

      {/* SECTION 04: ENTER THE LABORATORY */}
      <footer id="enter" className="brut-footer-band">
        <div className="brut-footer-stave" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
        <div className="brut-footer-inner">
          <div className="brut-footer-copy">
            <span className="brut-footer-tag">03 // ENTER THE LABORATORY</span>
            <h2 className="brut-footer-headline">STOP MEMORIZING. START HEARING.</h2>
          </div>
          <div className="brut-footer-actions">
            <button
              type="button"
              className="brut-footer-cta"
              onClick={() => onOpenAuth('signup')}
            >
              <span>OPEN FREE STUDIO</span>
              <ArrowUpRight size={18} />
            </button>
            <button
              type="button"
              className="brut-footer-link"
              onClick={() => onOpenAuth('login')}
            >
              EXISTING MEMBER LOGIN
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
