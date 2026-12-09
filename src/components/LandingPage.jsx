import React, { useRef, useState } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import {
  MOTION_EASE,
  MOTION_DURATION,
  VIEWPORT_ONCE,
  REVEAL_VARIANTS,
  STAGGER_BASE,
  STAGGER_FAST,
} from '../utils/motionSystem';
import { Play, ArrowRight, Eye, Sliders, Headphones } from 'lucide-react';
import { audioEngine } from '../engine/audioEngine';
import { isBlackKey, midiToNoteName } from '../engine/musicTheory';
import StaffNotation from './StaffNotation';
import PianoKeyboard from './PianoKeyboard';
import { useInView } from '../hooks/useInView';
import pianistHeroBg from '../assets/pianist-hero-bg.jpg';

const DEMO_CHORDS = [
  { label: 'Warm & Happy', notes: [60, 64, 67, 71], mood: 'Open, bright, and peaceful' },
  { label: 'Dreamy & Soft', notes: [57, 60, 64, 67, 71], mood: 'Reflective, late-night feel' },
  { label: 'Movie Soundtrack', notes: [53, 57, 60, 64], mood: 'Wide, hopeful, and uplifting' },
  { label: 'Suspenseful', notes: [55, 59, 62, 65, 69], mood: 'Pulls you toward the next sound' },
];

const CHORD_ATLAS = [
  {
    symbol: 'Cmaj7',
    mood: 'Warm & Peaceful',
    color: '#c4a747',
    notes: [60, 64, 67, 71],
    noteNames: 'C • E • G • B',
  },
  {
    symbol: 'Dm9',
    mood: 'Smooth & Jazzy',
    color: '#7da264',
    notes: [62, 65, 69, 72, 76],
    noteNames: 'D • F • A • C • E',
  },
  {
    symbol: 'Fmaj7#11',
    mood: 'Floating & Cinematic',
    color: '#5a8f7b',
    notes: [65, 69, 72, 76, 71],
    noteNames: 'F • A • C • E • B',
  },
  {
    symbol: 'G13',
    mood: 'Rich Tension',
    color: '#6b8cae',
    notes: [55, 59, 62, 65, 69],
    noteNames: 'G • B • D • F • E',
  },
  {
    symbol: 'Am9',
    mood: 'Late-Night & Soft',
    color: '#8f6b99',
    notes: [57, 60, 64, 67, 71],
    noteNames: 'A • C • E • G • B',
  },
  {
    symbol: 'Bm7b5',
    mood: 'Dramatic & Noir',
    color: '#b56e65',
    notes: [59, 62, 65, 69],
    noteNames: 'B • D • F • A',
  },
];

export default function LandingPage({ onOpenAuth }) {
  const [activeNotes, setActiveNotes] = useState([60, 64, 67, 71]);
  const [activeMood, setActiveMood] = useState('Warm & Happy — Open, bright, and peaceful');
  const [pulseKey, setPulseKey] = useState(0);
  const [activeAtlasSymbol, setActiveAtlasSymbol] = useState('Cmaj7');
  const [atlasRef, isAtlasInView] = useInView({ rootMargin: '260px' });
  const heroStageRef = useRef(null);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroStageRef,
    offset: ['start start', 'end start'],
  });
  const wordmarkY = useTransform(heroScroll, [0, 1], [0, 44]);
  const wordmarkOpacity = useTransform(heroScroll, [0, 0.85], [1, 0.3]);
  const portalY = useTransform(heroScroll, [0, 1], [0, -18]);

  const bgY = useTransform(smoothProgress, [0, 1], ['0%', '-10%']);
  const bgOpacity = useTransform(smoothProgress, [0, 0.55, 1], [0.28, 0.16, 0.08]);
  const glowY = useTransform(smoothProgress, [0, 1], ['0%', '14%']);

  const startMidi = 53; // F3
  const endMidi = 76;   // E5

  const whiteKeys = [];
  const blackKeys = [];
  let whiteIdx = 0;

  for (let midi = startMidi; midi <= endMidi; midi += 1) {
    if (isBlackKey(midi)) {
      blackKeys.push({ midi, leftWhiteIndex: whiteIdx - 1, name: midiToNoteName(midi) });
    } else {
      whiteKeys.push({ midi, whiteIdx, name: midiToNoteName(midi) });
      whiteIdx += 1;
    }
  }

  const handleKeyPress = (midi) => {
    setActiveNotes([midi]);
    setActiveMood(`Single Note (${midiToNoteName(midi)}) — Click another key to compare`);
    setPulseKey((k) => k + 1);
    audioEngine.playNote(midi, '4n');
  };

  const handlePlayDemoChord = (chord) => {
    setActiveNotes(chord.notes);
    setActiveMood(`${chord.label} — ${chord.mood}`);
    setPulseKey((k) => k + 1);
    audioEngine.playChord(chord.notes, { arpeggiate: true, strumMs: 70, duration: '2n' });
  };

  return (
    <div className="landing-page">
        <div className="landing-bg-stage" aria-hidden="true">
          <motion.div
            className="landing-bg-image"
            style={{
              y: bgY,
              opacity: bgOpacity,
              backgroundImage: `url(${pianistHeroBg})`,
            }}
          />
          <motion.div className="landing-bg-glow" style={{ y: glowY }} />
          <div className="landing-bg-scrim" />
        </div>

        <motion.div
          className="landing-scroll-progress"
          style={{ scaleX: smoothProgress }}
          aria-hidden="true"
        />

        <div className="landing-inner">
          <motion.header
            className="landing-topbar"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: MOTION_DURATION.reveal, ease: MOTION_EASE }}
          >
          <p className="landing-tagline">LEARN - MANIPULATE - USE</p>
          <nav className="landing-auth-nav" aria-label="Authentication">
            <button
              type="button"
              className="landing-nav-link"
              onClick={() => onOpenAuth('signup')}
            >
              SIGN UP
            </button>
            <button
              type="button"
              className="landing-nav-link is-solid"
              onClick={() => onOpenAuth('login')}
            >
              LOGIN
            </button>
          </nav>
          </motion.header>

          <section ref={heroStageRef} className="landing-hero-stage">
            <motion.h1
              className="landing-wordmark"
              aria-label="HARMONICA"
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: MOTION_DURATION.hero, ease: MOTION_EASE }}
              style={{ y: wordmarkY, opacity: wordmarkOpacity }}
            >
              harmonica
            </motion.h1>

            <motion.div
              className="landing-portal-frame"
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: MOTION_DURATION.hero, delay: 0.1, ease: MOTION_EASE }}
              style={{ y: portalY }}
            >
            <div className="landing-piano-card">
              <div className="landing-piano-header">
                <div className="landing-mood-row">
                  <div key={pulseKey} className="mini-wave" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                    <span />
                  </div>
                  <span className="landing-piano-status">{activeMood}</span>
                </div>
                <div className="landing-demo-pills">
                  {DEMO_CHORDS.map((c) => (
                    <button
                      key={c.label}
                      type="button"
                      className="landing-demo-btn"
                      onClick={() => handlePlayDemoChord(c)}
                    >
                      <Play size={12} /> {c.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="landing-piano-keys">
                {whiteKeys.map((k) => {
                  const isActive = activeNotes.includes(k.midi);
                  return (
                    <button
                      key={k.midi}
                      type="button"
                      className={`lp-key lp-white ${isActive ? 'is-lit' : ''}`}
                      onClick={() => handleKeyPress(k.midi)}
                      aria-label={`Play ${k.name}`}
                    >
                      <span>{k.name}</span>
                    </button>
                  );
                })}
                {blackKeys.map((k) => {
                  const isActive = activeNotes.includes(k.midi);
                  const leftPct = ((k.leftWhiteIndex + 0.68) / whiteKeys.length) * 100;
                  const widthPct = (0.64 / whiteKeys.length) * 100;
                  return (
                    <button
                      key={k.midi}
                      type="button"
                      className={`lp-key lp-black ${isActive ? 'is-lit' : ''}`}
                      style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                      onClick={() => handleKeyPress(k.midi)}
                      aria-label={`Play ${k.name}`}
                    />
                  );
                })}
              </div>

              <div className="landing-staff-preview">
                <StaffNotation
                  mode="chord"
                  notes={activeNotes}
                  caption="Every note you press appears on the staff in real time"
                />
              </div>
            </div>
            </motion.div>
          </section>

          <motion.section
            className="landing-flank-copy"
            variants={STAGGER_BASE}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
          >
            <motion.div className="landing-copy-col" variants={REVEAL_VARIANTS}>
              <h2 className="landing-headline">
                Understand why music sounds the way it does — by playing with it.
              </h2>
              <p className="landing-description">
                Traditional music lessons make you memorize rules and terms on paper without ever
                letting you feel what they do. Harmonica turns music into something you can touch:
                press a key, change a single note, and immediately hear whether the sound turns warm,
                sad, dreamy, or tense.
              </p>
            </motion.div>

            <motion.div className="landing-copy-col" variants={REVEAL_VARIANTS}>
              <p className="landing-description">
                You don’t need to read sheet music or know fancy vocabulary to start. Everything
                updates live right in front of you — on the piano, on the page, and in your ears.
              </p>
              <div className="landing-cta-row">
                <button
                  type="button"
                  className="landing-cta-primary"
                  onClick={() => onOpenAuth('signup')}
                >
                  <span>START LEARNING FREE</span>
                  <ArrowRight size={18} />
                </button>
                <button
                  type="button"
                  className="landing-cta-secondary"
                  onClick={() => onOpenAuth('login')}
                >
                  I ALREADY HAVE AN ACCOUNT
                </button>
              </div>
            </motion.div>
          </motion.section>

          <motion.section
            className="landing-pillars"
            aria-label="How Harmonica Works"
            variants={STAGGER_BASE}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
          >
            <motion.div className="pillar-item" variants={REVEAL_VARIANTS}>
              <div className="pillar-icon"><Eye size={18} /></div>
              <strong>1. SEE &amp; HEAR IT</strong>
              <span>
                Short, plain-English explanations paired with a live piano and music sheet so every
                idea makes sense at a glance.
              </span>
            </motion.div>
            <motion.div className="pillar-item" variants={REVEAL_VARIANTS}>
              <div className="pillar-icon"><Sliders size={18} /></div>
              <strong>2. CHANGE IT YOURSELF</strong>
              <span>
                Move notes up or down, swap moods, and flip shapes around to hear how one tiny change
                transforms the entire feeling.
              </span>
            </motion.div>
            <motion.div className="pillar-item" variants={REVEAL_VARIANTS}>
              <div className="pillar-icon"><Headphones size={18} /></div>
              <strong>3. USE IT IN REAL MUSIC</strong>
              <span>
                Put what you just learned into actual song patterns, train your ear with quick games,
                and save your own ideas.
              </span>
            </motion.div>
          </motion.section>

          <section ref={atlasRef} className="landing-atlas" aria-label="Interactive Chord Atlas">
            <motion.div
              className="atlas-header"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: MOTION_DURATION.reveal, ease: MOTION_EASE }}
            >
              <div>
                <span className="compare-eyebrow">INTERACTIVE SOUND ATLAS</span>
                <h2 className="gallery-title">Click any row to hear &amp; see its shape</h2>
              </div>
              <span className="atlas-subtitle">Color • Keyboard • Sheet Music • Notes</span>
            </motion.div>

            {isAtlasInView ? (
              <motion.div
                className="atlas-list"
                variants={STAGGER_FAST}
                initial="hidden"
                animate="visible"
              >
                {CHORD_ATLAS.map((row) => {
                  const isSelected = activeAtlasSymbol === row.symbol;
                  const minMidi = Math.min(...row.notes);
                  const startMidi = minMidi < 60 ? 48 : 60;
                  const endMidi = startMidi + 17;
                  const highlighted = row.notes.map((m, idx) => ({
                    midi: m,
                    role: idx === 0 ? 'root' : idx === 1 ? 'guide' : idx === 2 ? 'fifth' : 'seventh',
                  }));

                  return (
                    <motion.button
                      key={row.symbol}
                      type="button"
                      variants={REVEAL_VARIANTS}
                      className={`atlas-row ${isSelected ? 'is-active' : ''}`}
                      onClick={() => {
                        setActiveAtlasSymbol(row.symbol);
                        audioEngine.playChord(row.notes, { arpeggiate: true, strumMs: 65, duration: '2n' });
                      }}
                    >
                    <div className="atlas-badge" style={{ backgroundColor: row.color }}>
                      <strong>{row.symbol}</strong>
                      <span>{row.mood}</span>
                    </div>

                    <div className="atlas-piano">
                      <PianoKeyboard
                        startMidi={startMidi}
                        endMidi={endMidi}
                        highlightedNotes={highlighted}
                        compact
                      />
                    </div>

                    <div className="atlas-staff">
                      <StaffNotation mode="chord" notes={row.notes} />
                    </div>

                    <div className="atlas-notes">
                      <span className="atlas-note-names">{row.noteNames}</span>
                      <span className="atlas-play-hint"><Play size={12} /> Click to hear</span>
                    </div>
                    </motion.button>
                  );
                })}
              </motion.div>
            ) : (
              <div className="atlas-placeholder" style={{ minHeight: '520px' }} />
            )}
          </section>
        </div>
      </div>
  );
}
