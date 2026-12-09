import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { FEEDBACK_TRANSITION, MOTION_DURATION, MOTION_EASE, PANEL_TRANSITION } from '../../utils/motionSystem';
import {
  Play,
  Volume2,
  Check,
  RotateCcw,
  ArrowRight,
  Flame,
  Target,
  Headphones,
  Music,
  Sparkles,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import PianoKeyboard from '../../components/PianoKeyboard';
import StaffNotation from '../../components/StaffNotation';
import {
  INTERVALS,
  SCALES_AND_MODES,
  CHORD_TYPES,
  buildChordMidi,
  midiToNoteName,
  midiToPitchClass,
} from '../../engine/musicTheory';
import { audioEngine } from '../../engine/audioEngine';
import { loadAppState, recordPracticeResult } from '../../utils/storage';

const PRACTICE_MODES = [
  { id: 'intervals', label: 'Interval Recognition', Icon: Target },
  { id: 'chords', label: 'Chord Identification', Icon: Music },
  { id: 'scales', label: 'Scale Recognition', Icon: Sparkles },
  { id: 'ear', label: 'Ear Training Drill', Icon: Headphones },
  { id: 'challenges', label: 'Musical Challenges', Icon: Flame },
];

const CHORD_POOL = [
  ...CHORD_TYPES.triads,
  ...CHORD_TYPES.sevenths,
  ...CHORD_TYPES.extended.slice(0, 3),
];

const MUSICAL_CHALLENGES = [
  {
    id: 'mc-resolve-c',
    title: 'Resolve the Dominant Pull',
    prompt: 'You just heard G7 (V7) in C Major. Build Cmaj7 on the piano to resolve the tension.',
    contextChords: [[55, 59, 62, 65]],
    rootMidi: 60,
    requiredIntervals: [0, 4, 7, 11],
    explanation: 'Cmaj7 (C–E–G–B) resolves the B–F tritone inside G7 smoothly back home to C.',
    mistakeFlat7: 'You included a minor 7th instead of a Major 7th — that keeps dominant tension instead of resolving.',
  },
  {
    id: 'mc-smooth-bass',
    title: 'Smooth Bassline Inversion',
    prompt: 'Build F Major in 1st Inversion (F/A) on the piano.',
    contextChords: [[53, 57, 60]],
    rootMidi: 53,
    requiredIntervals: [0, 4, 7],
    requiredBassPc: 9, // A
    explanation: 'Putting the 3rd (A) in the bass turns F Major into F/A, creating a smooth stepwise bassline.',
    mistakeBass: 'Check your lowest selected note — in 1st inversion (F/A), the 3rd must be at the bottom.',
  },
  {
    id: 'mc-lush-nine',
    title: 'Add Neo-Soul 9th Color',
    prompt: 'Upgrade Cmin7 into Cmin9 on the piano.',
    contextChords: [[48, 51, 55, 58]],
    rootMidi: 48,
    requiredIntervals: [0, 3, 7, 10, 14],
    explanation: 'Adding the 9th (D) softens Cmin7 into a velvety neo-soul voicing.',
    mistakeDefault: 'Build a C minor 7th chord and add the 9th above it.',
  },
  {
    id: 'mc-dom-lead',
    title: 'Create Dominant Pull to G',
    prompt: 'Build D7 (the V7 chord that pulls into G Major) on the piano.',
    contextChords: [[55, 59, 62]],
    rootMidi: 62,
    requiredIntervals: [0, 4, 7, 10],
    explanation: 'D7 (D–F#–A–C) introduces a tritone that resolves cleanly into G Major.',
    mistakeDefault: 'Remember a Dominant 7th uses a Major triad plus a minor 7th.',
  },
];

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function buildQuestion(modeId, seenKeys = []) {
  const recentSet = new Set(seenKeys.slice(-8));

  for (let attempt = 0; attempt < 25; attempt += 1) {
    const rootPc = Math.floor(Math.random() * 8); // C..G so everything fits nicely on staff/piano
    const rootMidi = 60 + rootPc;
    const rootName = midiToPitchClass(rootMidi);

    if (modeId === 'intervals') {
      const pool = INTERVALS.filter((i) => i.semitones >= 1 && i.semitones <= 12);
      const target = pickRandom(pool);
      const key = `int-${target.semitones}-${rootPc}`;
      if (recentSet.has(key) && attempt < 24) continue;

      const distractors = pool
        .filter((i) => i.semitones !== target.semitones)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      const options = [target, ...distractors]
        .sort((a, b) => a.semitones - b.semitones)
        .map((i) => ({ id: String(i.semitones), label: `${i.short} — ${i.name}` }));

      return {
        key,
        modeId,
        kind: 'interval',
        prompt: `Listen to the interval starting on ${rootName}. Which interval is it?`,
        notes: [rootMidi, rootMidi + target.semitones],
        audioMode: 'sequence',
        correctId: String(target.semitones),
        options,
        explanation: `${midiToNoteName(rootMidi)} → ${midiToNoteName(rootMidi + target.semitones)} is ${target.name} (${target.semitones} semitones): ${target.why}`,
      };
    }

    if (modeId === 'chords') {
      const target = pickRandom(CHORD_POOL);
      const key = `chd-${target.id}-${rootPc}`;
      if (recentSet.has(key) && attempt < 24) continue;

      const distractors = CHORD_POOL.filter((c) => c.id !== target.id)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      const options = [target, ...distractors]
        .sort(() => Math.random() - 0.5)
        .map((c) => ({ id: c.id, label: c.name }));
      const base = target.intervals.length > 4 ? 48 + rootPc : rootMidi;

      return {
        key,
        modeId,
        kind: 'chord',
        prompt: `Listen to this chord built on ${rootName}. Identify its quality.`,
        notes: buildChordMidi(base, target.intervals),
        audioMode: 'chord',
        correctId: target.id,
        options,
        explanation: `${rootName}${target.symbol} (${target.name}) — ${target.why}`,
      };
    }

    if (modeId === 'scales') {
      const target = pickRandom(SCALES_AND_MODES);
      const key = `scl-${target.id}-${rootPc}`;
      if (recentSet.has(key) && attempt < 24) continue;

      const distractors = SCALES_AND_MODES.filter((s) => s.id !== target.id)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      const options = [target, ...distractors]
        .sort(() => Math.random() - 0.5)
        .map((s) => ({ id: s.id, label: s.name }));

      return {
        key,
        modeId,
        kind: 'scale',
        prompt: `Listen to the scale starting on ${rootName}. Which scale or mode is it?`,
        notes: [...target.intervals.map((st) => rootMidi + st), rootMidi + 12],
        audioMode: 'sequence',
        correctId: target.id,
        options,
        explanation: `${rootName} ${target.name} (${target.characteristic}): ${target.why}`,
      };
    }

    if (modeId === 'ear') {
      const subMode = pickRandom(['intervals', 'chords', 'scales']);
      const q = buildQuestion(subMode, seenKeys);
      return { ...q, modeId: 'ear' };
    }

    // Musical challenges — never repeat until all challenges are cycled
    const available = MUSICAL_CHALLENGES.filter((c) => !recentSet.has(c.id));
    const challenge = available.length ? pickRandom(available) : pickRandom(MUSICAL_CHALLENGES);
    return {
      key: challenge.id,
      modeId: 'challenges',
      kind: 'challenge',
      ...challenge,
    };
  }

  return buildQuestion(modeId, []);
}

export default function PracticeRoomModule() {
  const [modeId, setModeId] = useState('intervals');
  const [seenKeys, setSeenKeys] = useState([]);
  const [question, setQuestion] = useState(() => buildQuestion('intervals', []));
  const [selectedOption, setSelectedOption] = useState(null);
  const [pianoSelection, setPianoSelection] = useState([]);
  const [feedback, setFeedback] = useState(null); // { correct: boolean, message: string }
  const [stats, setStats] = useState(() => loadAppState().practiceStats);

  const bestStreakFromStack =
    Array.isArray(stats.bestStreakStack) && stats.bestStreakStack.length
      ? stats.bestStreakStack[stats.bestStreakStack.length - 1]
      : stats.bestStreak || 0;

  const accuracy =
    stats.totalAnswered > 0
      ? Math.round((stats.totalCorrect / stats.totalAnswered) * 100)
      : 0;

  const playQuestionAudio = (q = question, forceBlock = false) => {
    if (q.kind === 'challenge') {
      if (q.contextChords?.length) {
        audioEngine.playProgression(q.contextChords, { stepMs: 700 });
      }
      return;
    }
    if (q.audioMode === 'chord') {
      audioEngine.playChord(q.notes, { arpeggiate: !forceBlock, strumMs: 75, duration: '2n' });
    } else {
      audioEngine.playSequence(q.notes, { stepMs: q.kind === 'scale' ? 240 : 380 });
    }
  };

  const handleSwitchMode = (nextMode) => {
    audioEngine.stop();
    setModeId(nextMode);
    const nextHistory = [...seenKeys, question.key].filter(Boolean).slice(-12);
    const nextQ = buildQuestion(nextMode, nextHistory);
    setSeenKeys([...nextHistory, nextQ.key].filter(Boolean).slice(-12));
    setQuestion(nextQ);
    setSelectedOption(null);
    setPianoSelection([]);
    setFeedback(null);
  };

  const handleNextQuestion = () => {
    const nextHistory = [...seenKeys, question.key].filter(Boolean).slice(-12);
    const nextQ = buildQuestion(modeId, nextHistory);
    setSeenKeys([...nextHistory, nextQ.key].filter(Boolean).slice(-12));
    setQuestion(nextQ);
    setSelectedOption(null);
    setPianoSelection([]);
    setFeedback(null);
    playQuestionAudio(nextQ);
  };

  const handleOptionSubmit = (optId) => {
    if (feedback) return;
    setSelectedOption(optId);
    const isCorrect = optId === question.correctId;
    const nextStats = recordPracticeResult(modeId, isCorrect);
    setStats(nextStats);
    setFeedback({
      correct: isCorrect,
      message: question.explanation,
    });
  };

  const handlePianoClick = (midi) => {
    if (question.kind !== 'challenge') return;
    setPianoSelection((prev) =>
      prev.includes(midi) ? prev.filter((m) => m !== midi) : [...prev, midi].sort((a, b) => a - b)
    );
  };

  const handleCheckChallenge = () => {
    if (!pianoSelection.length) return;
    const rootPc = question.rootMidi % 12;
    const relSet = new Set(pianoSelection.map((m) => ((m - rootPc) % 12 + 12) % 12));
    const reqPcs = question.requiredIntervals.map((s) => ((s % 12) + 12) % 12);
    const notesMatch =
      reqPcs.every((pc) => relSet.has(pc)) && relSet.size === new Set(reqPcs).size;

    const sorted = [...pianoSelection].sort((a, b) => a - b);
    const bassOk =
      question.requiredBassPc === undefined ||
      (sorted.length > 0 && ((sorted[0] % 12) + 12) % 12 === question.requiredBassPc);

    const isCorrect = notesMatch && bassOk;
    const nextStats = recordPracticeResult(modeId, isCorrect);
    setStats(nextStats);

    if (isCorrect) {
      setFeedback({ correct: true, message: question.explanation });
      audioEngine.playChord(pianoSelection, { arpeggiate: true, duration: '2n' });
    } else {
      let hintMsg = question.mistakeDefault || 'Check the intervals from the root and try again.';
      if (question.mistakeFlat7 && relSet.has(10)) hintMsg = question.mistakeFlat7;
      if (question.mistakeBass && !bassOk) hintMsg = question.mistakeBass;
      setFeedback({ correct: false, message: hintMsg });
    }
  };

  const highlightedNotes = (() => {
    if (question.kind === 'challenge') {
      return pianoSelection.map((m, i) => ({
        midi: m,
        role: i === 0 ? 'root' : 'guide',
        label: midiToPitchClass(m),
      }));
    }
    if (!feedback) return [];
    return (question.notes || []).map((m, i) => ({
      midi: m,
      role: i === 0 ? 'root' : 'guide',
      label: midiToPitchClass(m),
    }));
  })();

  return (
    <div className="practice-page">
      {/* Top Stats & Mode Selector */}
      <section className="now-playing-bar practice-header-bar">
        <div>
          <span className="badge badge-primary">Practice Room</span>
          <h3>Test your ears &amp; instincts</h3>
        </div>
        <div className="practice-stats-strip">
          <div className="practice-stat-chip">
            <Flame size={15} />
            <span>
              Streak:{' '}
              <motion.strong
                key={stats.currentStreak}
                initial={stats.currentStreak > 0 ? { scale: 1.25 } : false}
                animate={{ scale: 1 }}
                transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE }}
                style={{ display: 'inline-block' }}
              >
                {stats.currentStreak}
              </motion.strong>
            </span>
          </div>
          <div className="practice-stat-chip">
            <span>Best: <strong>{bestStreakFromStack}</strong></span>
          </div>
          <div className="practice-stat-chip">
            <span>Accuracy: <strong>{accuracy}%</strong> ({stats.totalCorrect}/{stats.totalAnswered})</span>
          </div>
        </div>
      </section>

      <div className="practice-mode-tabs" role="tablist" aria-label="Practice Modes">
        {PRACTICE_MODES.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={modeId === id}
            className={`activity-tab ${modeId === id ? 'is-active' : ''}`}
            onClick={() => handleSwitchMode(id)}
          >
            <Icon size={16} className="activity-tab-icon" />
            <span className="activity-tab-title">{label}</span>
          </button>
        ))}
      </div>

      {/* Main Challenge Stage */}
      <div className="panel-card practice-stage-card">
        <AnimatePresence mode="wait">
          <motion.div
            key={question.id}
            className="practice-prompt-row"
            {...PANEL_TRANSITION}
          >
            <div>
              {question.title && <span className="group-label">{question.title}</span>}
              <h4 className="exercise-prompt">{question.prompt}</h4>
            </div>
            <div className="btn-row">
              <button type="button" className="btn btn-primary" onClick={() => playQuestionAudio(question, false)}>
                <Play size={15} /> {question.kind === 'challenge' ? 'Play Context' : 'Listen'}
              </button>
              {question.audioMode === 'chord' && (
                <button type="button" className="btn btn-secondary" onClick={() => playQuestionAudio(question, true)}>
                  <Volume2 size={15} /> Block
                </button>
              )}
              <button type="button" className="btn btn-secondary" onClick={handleNextQuestion}>
                Next <ArrowRight size={15} />
              </button>
            </div>
          </motion.div>
        </AnimatePresence>

        <PianoKeyboard
          startMidi={48}
          endMidi={76}
          highlightedNotes={highlightedNotes}
          onKeyClick={handlePianoClick}
        />

        {(feedback || (question.kind === 'challenge' && pianoSelection.length > 0)) && (
          <StaffNotation
            mode={question.audioMode === 'sequence' ? 'sequence' : 'chord'}
            notes={question.kind === 'challenge' ? pianoSelection : question.notes}
            caption={
              question.kind === 'challenge'
                ? `Your notes: ${pianoSelection.map((m) => midiToNoteName(m)).join(' • ')}`
                : 'Revealed notes'
            }
          />
        )}

        {question.options && (
          <div className="mcq-options">
            {question.options.map((opt) => {
              const isChosen = selectedOption === opt.id;
              const isAnswer = feedback && opt.id === question.correctId;
              const isWrongChosen = feedback && isChosen && !isAnswer;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={Boolean(feedback)}
                  className={`mcq-option ${isChosen ? 'is-selected' : ''} ${
                    isAnswer ? 'is-correct-opt' : ''
                  } ${isWrongChosen ? 'is-wrong-opt' : ''}`}
                  onClick={() => handleOptionSubmit(opt.id)}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        )}

        {question.kind === 'challenge' && (
          <div className="btn-row">
            <button type="button" className="btn btn-primary" onClick={handleCheckChallenge}>
              <Check size={15} /> Check Solution
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setPianoSelection([]);
                setFeedback(null);
              }}
            >
              <RotateCcw size={14} /> Clear Keys
            </button>
          </div>
        )}

        <AnimatePresence>
          {feedback && (
            <motion.div
              key={feedback.correct ? 'correct' : 'wrong'}
              className={`feedback-card ${feedback.correct ? 'is-pass' : 'is-fail'}`}
              {...FEEDBACK_TRANSITION}
            >
              <div className="feedback-card-head">
                {feedback.correct ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
                <strong>{feedback.correct ? 'Nice ear!' : 'Not quite'}</strong>
              </div>
              <p className="feedback-explanation">{feedback.message}</p>
              <div className="btn-row">
                {!feedback.correct && question.kind === 'challenge' && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setFeedback(null)}
                  >
                    <RotateCcw size={14} /> Retry
                  </button>
                )}
                <button type="button" className="btn btn-primary" onClick={handleNextQuestion}>
                  Next Question <ArrowRight size={14} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

