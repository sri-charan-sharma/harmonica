import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BookOpen, Sliders, Dumbbell, Award, Play, ArrowRight, Music2, Lock } from 'lucide-react';
import { PANEL_TRANSITION } from '../../utils/motionSystem';
import PianoKeyboard from '../PianoKeyboard';
import StaffNotation from '../StaffNotation';
import MasteryBadge from './MasteryBadge';
import ExerciseRunner from './ExerciseRunner';
import RealSongsPanel from './RealSongsPanel';
import { SONG_REFERENCES_BY_LESSON } from '../../data/curriculum/songReferences';
import { audioEngine } from '../../engine/audioEngine';
import { midiToNoteName, midiToPitchClass } from '../../engine/musicTheory';
import { getSongsCompletion } from '../../utils/storage';

const CONCEPT_STEP = { id: 'concept', label: 'Concept', Icon: BookOpen };
const DEMO_STEP = { id: 'demo', label: 'Interactive Demo', Icon: Sliders };
const SONGS_STEP = { id: 'songs', label: 'In Real Songs', Icon: Music2 };
const PRACTICE_STEP = { id: 'practice', label: 'Practice & Check', Icon: Dumbbell };

export default function SubmodulePlayer({
  submodule,
  submoduleState,
  learnerProfile,
  isHydratingProgress = false,
  rootPc = 0,
  preferFlat = false,
  onDemoInteract,
  onSongInteract,
  onExerciseAttempt,
  onCompleteAssessment,
  onStepChange,
  onGoNextSubmodule,
  nextSubmoduleTitle,
}) {
  const [step, setStep] = useState('concept');
  const [activePresetIdx, setActivePresetIdx] = useState(0);
  const [inspectedMidi, setInspectedMidi] = useState(60);
  const [assessmentSummary, setAssessmentSummary] = useState(null);
  const [practiceLockMsg, setPracticeLockMsg] = useState('');

  const skillLevel = learnerProfile?.skillLevel || 'beginner';
  const adaptiveStepMs = skillLevel === 'expert' ? 280 : skillLevel === 'intermediate' ? 360 : 450;
  const adaptiveModeLabel =
    skillLevel === 'expert'
      ? 'Expert Pace • Minimal Hints'
      : skillLevel === 'intermediate'
      ? 'Intermediate Path • Balanced'
      : 'Beginner Guided • Steady Tempo';

  const demoStartMidi = submodule.demo?.startMidi ?? 48;
  const demoEndMidi = submodule.demo?.endMidi ?? 76;
  const inspectedFreq = 440 * Math.pow(2, (inspectedMidi - 69) / 12);
  const sharpName = midiToNoteName(inspectedMidi, false);
  const flatName = midiToNoteName(inspectedMidi, true);
  const enharmonicLabel = sharpName === flatName ? sharpName : `${sharpName} / ${flatName}`;

  const presets = submodule.demo?.presets || [];
  const activePreset = presets[activePresetIdx] || presets[0];
  const lessonSongs = SONG_REFERENCES_BY_LESSON[submodule.lessonId] || [];
  const songsStatus = getSongsCompletion(submoduleState.songInteractions, lessonSongs);
  const isPracticeLocked = lessonSongs.length > 0 && !songsStatus.allCompleted;
  const steps = lessonSongs.length
    ? [CONCEPT_STEP, DEMO_STEP, SONGS_STEP, PRACTICE_STEP]
    : [CONCEPT_STEP, DEMO_STEP, PRACTICE_STEP];

  const demoNotes = (activePreset?.notes || []).map((m) => m + rootPc);
  const highlightedDemo = demoNotes.map((m, idx) => ({
    midi: m,
    role: idx === 0 ? 'root' : activePreset?.roles?.[idx] || 'guide',
    label: midiToPitchClass(m, preferFlat),
  }));

  const handleStep = (nextStep) => {
    if (nextStep === 'practice' && isPracticeLocked) {
      setPracticeLockMsg(
        `Explore all ${songsStatus.totalCount} songs and their chord progressions (${songsStatus.completedCount}/${songsStatus.totalCount} done) to unlock Practice & Check.`
      );
      setStep('songs');
      onStepChange?.('songs');
      return;
    }
    setPracticeLockMsg('');
    audioEngine.stop();
    setStep(nextStep);
    onStepChange?.(nextStep);
    if (nextStep === 'demo') {
      onDemoInteract?.(submodule.id);
    }
  };

  const playPreset = (preset) => {
    onDemoInteract?.(submodule.id);
    const shifted = (preset.notes || []).map((m) => m + rootPc);
    if (submodule.demo?.mode === 'sequence') {
      audioEngine.playSequence(shifted, { stepMs: adaptiveStepMs });
    } else if (submodule.demo?.mode === 'progression' && preset.chords) {
      const shiftedChords = preset.chords.map((ch) => ch.map((m) => m + rootPc));
      audioEngine.playProgression(shiftedChords, { stepMs: 850 });
    } else {
      audioEngine.playChord(shifted, { arpeggiate: true, strumMs: 70, duration: '2n' });
    }
  };

  const handleAssessmentDone = ({ scorePercent, hintsUsedInSession }) => {
    onDemoInteract?.(submodule.id);
    const criteria = submodule.completionCriteria || { minPassPercent: 70, masteryPercent: 100 };
    onCompleteAssessment?.(submodule.id, {
      scorePercent,
      hintsUsedInSession,
      minPassPercent: criteria.minPassPercent,
      masteryPercent: criteria.masteryPercent,
    });
    setAssessmentSummary({
      scorePercent,
      passed: scorePercent >= criteria.minPassPercent,
      mastered: scorePercent >= criteria.masteryPercent && hintsUsedInSession <= 1,
    });
  };

  return (
    <div className="submodule-player">
      <div className="submodule-top-meta">
        <div>
          <span className="badge badge-primary">Objective</span>
          <p className="submodule-objective">{submodule.objective}</p>
        </div>
        <div className="submodule-status-col">
          <span className="adaptive-level-pill">{adaptiveModeLabel}</span>
          <MasteryBadge status={submoduleState.status} />
          {submoduleState.bestScore > 0 && (
            <span className="score-pill">Best: {submoduleState.bestScore}%</span>
          )}
        </div>
      </div>

      <div className="activity-tabs" role="tablist" aria-label="Submodule Steps">
        {steps.map(({ id, label, Icon }) => {
          const locked = id === 'practice' && isPracticeLocked;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={step === id}
              className={`activity-tab ${step === id ? 'is-active' : ''} ${locked ? 'is-locked' : ''}`}
              onClick={() => handleStep(id)}
              title={
                locked
                  ? `Complete all ${songsStatus.totalCount} songs in In Real Songs to unlock`
                  : label
              }
            >
              {locked ? <Lock size={14} className="activity-tab-icon" /> : <Icon size={16} className="activity-tab-icon" />}
              <span className="activity-tab-title">{label}</span>
            </button>
          );
        })}
      </div>

      {practiceLockMsg && (
        <div className="unlock-banner" role="status">
          <span><Lock size={14} /> {practiceLockMsg}</span>
        </div>
      )}

      <AnimatePresence mode="wait">
        {step === 'concept' && activePreset && (
          <motion.div key="concept" className="concept-live-grid" {...PANEL_TRANSITION}>
          <div className="concept-editorial-col">
            <h3>{submodule.title}</h3>
            <p className="lead-text">{submodule.concept.summary}</p>
            <div className="concept-why-box">
              <span className="group-label">Why It Matters</span>
              <p>{submodule.concept.whyItMatters}</p>
            </div>
            {submodule.concept.keyPoints?.length > 0 && (
              <ul className="concept-points">
                {submodule.concept.keyPoints.map((pt, i) => (
                  <li key={i}>{pt}</li>
                ))}
              </ul>
            )}
            <div className="btn-row">
              <button type="button" className="btn btn-secondary" onClick={() => playPreset(activePreset)}>
                <Play size={15} /> Hear Concept
              </button>
              <button type="button" className="btn btn-primary" onClick={() => handleStep('demo')}>
                Try Interactive Demo <ArrowRight size={15} />
              </button>
            </div>
          </div>

          <div className="concept-preview-col">
            <PianoKeyboard
              startMidi={demoStartMidi}
              endMidi={demoEndMidi}
              highlightedNotes={highlightedDemo}
              preferFlat={preferFlat}
              onKeyClick={(midi) => {
                setInspectedMidi(midi);
                onDemoInteract?.(submodule.id);
              }}
            />
            <StaffNotation
              mode={submodule.demo?.mode === 'sequence' ? 'sequence' : 'chord'}
              notes={demoNotes}
              preferFlat={preferFlat}
              caption={`${activePreset.label} — ${activePreset.explanation}`}
            />
          </div>
        </motion.div>
        )}

        {step === 'demo' && activePreset && (
          <motion.div key="demo" className="submodule-demo-stage" {...PANEL_TRANSITION}>
          <div className="now-playing-bar">
            <div>
              <span className="badge badge-primary">Interactive Demo</span>
              <h3>{activePreset.label}</h3>
            </div>
            <div className="btn-row">
              <button type="button" className="btn btn-primary" onClick={() => playPreset(activePreset)}>
                <Play size={15} /> Play Example
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => handleStep(lessonSongs.length ? 'songs' : 'practice')}
              >
                {lessonSongs.length ? 'In Real Songs' : 'Start Exercises'} <ArrowRight size={15} />
              </button>
            </div>
          </div>

          <PianoKeyboard
            startMidi={demoStartMidi}
            endMidi={demoEndMidi}
            highlightedNotes={highlightedDemo}
            preferFlat={preferFlat}
            onKeyClick={(midi) => {
              setInspectedMidi(midi);
              onDemoInteract?.(submodule.id);
            }}
          />

          {submodule.demo?.showTelemetry && (
            <div className="pitch-telemetry-bar" role="status">
              <div>
                <span className="telemetry-label">PITCH</span>
                <strong>{enharmonicLabel}</strong>
              </div>
              <div>
                <span className="telemetry-label">MIDI</span>
                <strong>{inspectedMidi}</strong>
              </div>
              <div>
                <span className="telemetry-label">FREQUENCY</span>
                <strong>{inspectedFreq.toFixed(2)} Hz</strong>
              </div>
              <div>
                <span className="telemetry-label">OCTAVE UP (2×)</span>
                <strong>{(inspectedFreq * 2).toFixed(2)} Hz</strong>
              </div>
            </div>
          )}

          <div className="lab-lower-grid">
            <StaffNotation
              mode={submodule.demo?.mode === 'sequence' ? 'sequence' : 'chord'}
              notes={demoNotes}
              preferFlat={preferFlat}
              caption={activePreset.explanation}
            />
            <div className="panel-card">
              <span className="group-label">Explore Examples</span>
              <div className="stack-list">
                {presets.map((p, idx) => (
                  <button
                    key={p.label}
                    type="button"
                    className={`action-card ${activePresetIdx === idx ? 'is-selected' : ''}`}
                    onClick={() => {
                      setActivePresetIdx(idx);
                      playPreset(p);
                    }}
                  >
                    <div>
                      <strong>{p.label}</strong>
                      <span>{p.explanation}</span>
                    </div>
                    <Play size={15} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
        )}

        {step === 'practice' && (
          <motion.div key="practice" className="panel-card submodule-card" {...PANEL_TRANSITION}>
          {assessmentSummary && (
            <div className={`unlock-banner ${assessmentSummary.mastered ? 'is-mastered-banner' : ''}`}>
              <span>
                <Award size={16} /> Score: <strong>{assessmentSummary.scorePercent}%</strong> —{' '}
                {assessmentSummary.mastered
                  ? 'Mastered! Perfect score with minimal hints.'
                  : assessmentSummary.passed
                  ? 'Completed! Next unit unlocked.'
                  : 'Keep practicing — score 70%+ to complete this unit.'}
              </span>
              {assessmentSummary.passed && nextSubmoduleTitle && (
                <button type="button" className="btn btn-primary" onClick={onGoNextSubmodule}>
                  Next: {nextSubmoduleTitle} <ArrowRight size={14} />
                </button>
              )}
            </div>
          )}

          <ExerciseRunner
            key={submodule.id}
            exercises={submodule.exercises}
            onAttempt={(exId, payload) => onExerciseAttempt?.(submodule.id, exId, payload)}
            onCompleteAll={handleAssessmentDone}
          />
        </motion.div>
        )}

        {step === 'songs' && lessonSongs.length > 0 && (
          <motion.div key="songs" {...PANEL_TRANSITION}>
            <RealSongsPanel
              key={submodule.id}
              lessonId={submodule.lessonId}
              songs={lessonSongs}
              preferFlat={preferFlat}
              songsStatus={songsStatus}
              isHydratingProgress={isHydratingProgress}
              onSongInteract={(songId, kind) => onSongInteract?.(submodule.id, songId, kind)}
              onProceedToPractice={() => handleStep('practice')}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

