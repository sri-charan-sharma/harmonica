import React, { useState } from 'react';
import { Play, Check, RotateCcw } from 'lucide-react';
import PianoKeyboard from '../PianoKeyboard';
import StaffNotation from '../StaffNotation';
import FeedbackPanel from './FeedbackPanel';
import { audioEngine } from '../../engine/audioEngine';
import { midiToNoteName, midiToPitchClass } from '../../engine/musicTheory';

function evaluateChordMistake(selectedMidis, target, commonMistakes = {}) {
  const rootPc = target.rootMidi % 12;
  const relSet = new Set(selectedMidis.map((m) => ((m - rootPc) % 12 + 12) % 12));

  if (commonMistakes.hasFlat7 && relSet.has(10) && target.requiredIntervals.includes(11)) {
    return commonMistakes.hasFlat7;
  }
  if (commonMistakes.hasMaj7 && relSet.has(11) && target.requiredIntervals.includes(10)) {
    return commonMistakes.hasMaj7;
  }
  if (commonMistakes.hasMinor3rd && relSet.has(3) && target.requiredIntervals.includes(4)) {
    return commonMistakes.hasMinor3rd;
  }
  if (commonMistakes.hasMajor3rd && relSet.has(4) && target.requiredIntervals.includes(3)) {
    return commonMistakes.hasMajor3rd;
  }
  if (commonMistakes.missingThird && !relSet.has(3) && !relSet.has(4)) {
    return commonMistakes.missingThird;
  }
  if (commonMistakes.wrongBass && target.requiredBassPc !== undefined) {
    const sorted = [...selectedMidis].sort((a, b) => a - b);
    if (sorted.length && ((sorted[0] % 12) + 12) % 12 !== target.requiredBassPc) {
      return commonMistakes.wrongBass;
    }
  }
  return commonMistakes.default || 'Check the distance in semitones from the root note and try again.';
}

export default function ExerciseRunner({
  exercises = [],
  onAttempt,
  onCompleteAll,
}) {
  const [exIdx, setExIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [pianoSelection, setPianoSelection] = useState([]);
  const [showHint, setShowHint] = useState(false);
  const [result, setResult] = useState(null);
  const [passedMap, setPassedMap] = useState({});
  const [hintsUsedCount, setHintsUsedCount] = useState(0);

  const exercise = exercises[exIdx];
  if (!exercise) return null;

  const isInteractivePiano =
    exercise.type === 'chord_build' ||
    exercise.type === 'practical_challenge' ||
    (exercise.type === 'interval_id' && exercise.interactivePiano);

  const resetCurrent = () => {
    setSelectedOption(null);
    setPianoSelection([]);
    setResult(null);
  };

  const handleToggleHint = () => {
    if (!showHint) {
      setHintsUsedCount((c) => c + 1);
    }
    setShowHint((v) => !v);
  };

  const playExerciseAudio = () => {
    if (exercise.audioNotes?.length) {
      if (exercise.audioMode === 'chord') {
        audioEngine.playChord(exercise.audioNotes, { arpeggiate: true, strumMs: 75, duration: '2n' });
      } else {
        audioEngine.playSequence(exercise.audioNotes, { stepMs: 360 });
      }
    }
  };

  const handlePianoClick = (midi) => {
    if (!isInteractivePiano) return;
    if (exercise.type === 'interval_id') {
      setPianoSelection([midi]);
      return;
    }
    setPianoSelection((prev) =>
      prev.includes(midi) ? prev.filter((m) => m !== midi) : [...prev, midi].sort((a, b) => a - b)
    );
  };

  const submitAnswer = () => {
    let passed = false;
    let mistakeMessage = '';
    let answerPayload = selectedOption;

    if (exercise.type === 'mcq' || exercise.type === 'audio_id' || (exercise.type === 'interval_id' && !exercise.interactivePiano)) {
      if (!selectedOption) return;
      passed = selectedOption === exercise.correctOptionId;
      if (!passed) {
        const chosen = exercise.options?.find((o) => o.id === selectedOption);
        mistakeMessage =
          (chosen?.mistakeKey && exercise.commonMistakes?.[chosen.mistakeKey]) ||
          exercise.commonMistakes?.default ||
          'Listen again or check the interval formula.';
      }
    } else if (exercise.type === 'interval_id' && exercise.interactivePiano) {
      if (!pianoSelection.length) return;
      answerPayload = pianoSelection[0];
      passed = pianoSelection[0] === exercise.targetMidi;
      if (!passed) {
        const diff = pianoSelection[0] - exercise.rootMidi;
        mistakeMessage =
          exercise.commonMistakes?.default ||
          `You selected ${midiToNoteName(pianoSelection[0])} (${diff} semitones from ${midiToNoteName(exercise.rootMidi)}).`;
      }
    } else if (exercise.type === 'chord_build' || exercise.type === 'practical_challenge') {
      if (!pianoSelection.length) return;
      answerPayload = pianoSelection;
      const rootPc = exercise.target.rootMidi % 12;
      const selectedRelPcs = new Set(pianoSelection.map((m) => ((m - rootPc) % 12 + 12) % 12));
      const reqPcs = exercise.target.requiredIntervals.map((s) => ((s % 12) + 12) % 12);
      const allPresent = reqPcs.every((pc) => selectedRelPcs.has(pc)) && selectedRelPcs.size === new Set(reqPcs).size;

      const sorted = [...pianoSelection].sort((a, b) => a - b);
      const bassOk =
        exercise.target.requiredBassPc === undefined ||
        (sorted.length > 0 && ((sorted[0] % 12) + 12) % 12 === exercise.target.requiredBassPc);

      passed = allPresent && bassOk;
      if (!passed) {
        mistakeMessage = evaluateChordMistake(pianoSelection, exercise.target, exercise.commonMistakes);
      }
    }

    const nextResult = { passed, mistakeMessage };
    setResult(nextResult);

    const nextPassedMap = {
      ...passedMap,
      [exercise.id]: passedMap[exercise.id] || passed,
    };
    setPassedMap(nextPassedMap);

    onAttempt?.(exercise.id, {
      passed,
      answer: answerPayload,
      usedHint: showHint,
    });

    const total = exercises.length;
    const passedCount = Object.values(nextPassedMap).filter(Boolean).length;
    if (passed && exIdx === total - 1) {
      const scorePercent = Math.round((passedCount / total) * 100);
      onCompleteAll?.({ scorePercent, hintsUsedInSession: hintsUsedCount });
    }
  };

  const handleNext = () => {
    if (exIdx < exercises.length - 1) {
      setExIdx((i) => i + 1);
      setSelectedOption(null);
      setPianoSelection([]);
      setResult(null);
      setShowHint(false);
    }
  };

  const highlightedNotes = (() => {
    if (isInteractivePiano) {
      const base = exercise.anchorMidis
        ? exercise.anchorMidis.map((m) => ({ midi: m, role: 'root', label: midiToPitchClass(m) }))
        : [];
      const userHits = pianoSelection.map((m) => ({
        midi: m,
        role: 'guide',
        label: midiToPitchClass(m),
      }));
      return [...base, ...userHits];
    }
    return (exercise.displayNotes || []).map((m, i) => ({
      midi: m,
      role: i === 0 ? 'root' : 'guide',
      label: midiToPitchClass(m),
    }));
  })();

  const staffNotes = isInteractivePiano
    ? [...(exercise.anchorMidis || []), ...pianoSelection]
    : exercise.displayNotes || [];

  return (
    <div className="exercise-runner">
      <div className="exercise-header">
        <span className="badge badge-primary">
          Exercise {exIdx + 1} of {exercises.length}
        </span>
        <span className="exercise-type-pill">{exercise.type.replace('_', ' ')}</span>
      </div>

      <h4 className="exercise-prompt">{exercise.prompt}</h4>

      {exercise.audioNotes?.length > 0 && (
        <div className="btn-row">
          <button type="button" className="btn btn-primary" onClick={playExerciseAudio}>
            <Play size={15} /> Play Audio Prompt
          </button>
          {isInteractivePiano && pianoSelection.length > 0 && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => audioEngine.playChord(pianoSelection, { arpeggiate: true, duration: '2n' })}
            >
              <Play size={15} /> Hear Your Notes
            </button>
          )}
        </div>
      )}

      {(isInteractivePiano || exercise.displayNotes?.length > 0) && (
        <div className="exercise-visuals">
          <PianoKeyboard
            startMidi={48}
            endMidi={76}
            highlightedNotes={highlightedNotes}
            onKeyClick={handlePianoClick}
          />
          {staffNotes.length > 0 && (
            <StaffNotation
              mode={exercise.audioMode === 'sequence' ? 'sequence' : 'chord'}
              notes={staffNotes}
              caption={
                isInteractivePiano
                  ? `Selected: ${pianoSelection.length ? pianoSelection.map((m) => midiToNoteName(m)).join(' • ') : 'Click keys on the piano'}`
                  : 'Reference notation'
              }
            />
          )}
        </div>
      )}

      {exercise.options?.length > 0 && (
        <div className="mcq-options">
          {exercise.options.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`mcq-option ${selectedOption === opt.id ? 'is-selected' : ''}`}
              onClick={() => {
                setSelectedOption(opt.id);
                setResult(null);
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}

      <div className="btn-row">
        <button type="button" className="btn btn-primary" onClick={submitAnswer}>
          <Check size={15} /> Check Answer
        </button>
        {isInteractivePiano && pianoSelection.length > 0 && (
          <button type="button" className="btn btn-secondary" onClick={resetCurrent}>
            <RotateCcw size={14} /> Clear Keys
          </button>
        )}
      </div>

      <FeedbackPanel
        result={result}
        explanation={exercise.explanation}
        hint={exercise.hint}
        showHint={showHint}
        onToggleHint={handleToggleHint}
        onRetry={resetCurrent}
        onNext={handleNext}
        hasNext={exIdx < exercises.length - 1}
      />
    </div>
  );
}

