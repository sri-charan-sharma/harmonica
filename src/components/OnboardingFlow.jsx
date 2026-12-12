import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, Loader2, SkipForward, Volume2 } from 'lucide-react';
import PianoKeyboard from './PianoKeyboard';
import { audioEngine } from '../engine/audioEngine';
import {
  INSTRUMENT_OPTIONS,
  LEARNING_GOAL_OPTIONS,
  SKILL_LEVELS,
  saveLearnerProfile,
} from '../services/learnerProfileService';
import { MOTION_DURATION, MOTION_EASE, PANEL_TRANSITION } from '../utils/motionSystem';

const STEPS = [
  { id: 'experience', code: '01', label: 'Experience' },
  { id: 'instruments', code: '02', label: 'Instruments' },
  { id: 'goals', code: '03', label: 'Goals' },
];

export default function OnboardingFlow({ user, initialProfile, onComplete }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [skillLevel, setSkillLevel] = useState(initialProfile?.skillLevel || 'beginner');
  const [instruments, setInstruments] = useState(initialProfile?.instruments || []);
  const [learningGoals, setLearningGoals] = useState(initialProfile?.learningGoals || []);
  const [isSaving, setIsSaving] = useState(false);

  const activeSkill = SKILL_LEVELS.find((item) => item.id === skillLevel) || SKILL_LEVELS[0];
  const currentStep = STEPS[stepIndex];

  const handleSelectSkill = (item) => {
    setSkillLevel(item.id);
    audioEngine.playChord(item.previewChord, { arpeggiate: true, strumMs: 55, duration: '2n' });
  };

  const toggleItem = (list, setList, value) => {
    setList(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  };

  const handleFinish = async (skipOptional = false) => {
    if (isSaving) return;
    setIsSaving(true);
    audioEngine.stop();

    const result = await saveLearnerProfile(user, {
      skillLevel: skillLevel || 'beginner',
      instruments: skipOptional ? [] : instruments,
      learningGoals: skipOptional ? [] : learningGoals,
      onboardingCompleted: true,
      onboardingCompletedAt: new Date().toISOString(),
    });

    setIsSaving(false);
    onComplete(result.profile);
  };

  const previewHighlights = activeSkill.previewChord.map((midi, idx) => ({
    midi,
    role: idx === 0 ? 'root' : idx >= 4 ? 'extension' : idx === 3 ? 'seventh' : 'guide',
  }));

  return (
    <motion.div
      className="onboarding-shell"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: MOTION_DURATION.base, ease: MOTION_EASE }}
    >
      <div className="onboarding-frame">
        <header className="onboarding-topbar">
          <div className="onboarding-brand-group">
            <span className="onboarding-kicker">00 // LEARNER CALIBRATION</span>
            <span className="onboarding-user-tag">
              WELCOME{user?.name ? `, ${user.name.toUpperCase()}` : ''}
            </span>
          </div>

          <button
            type="button"
            className="onboarding-skip-btn"
            onClick={() => handleFinish(true)}
            disabled={isSaving}
          >
            <SkipForward size={14} /> SKIP SETUP
          </button>
        </header>

        <div className="onboarding-stepper" role="tablist" aria-label="Onboarding steps">
          {STEPS.map((st, idx) => (
            <button
              key={st.id}
              type="button"
              role="tab"
              aria-selected={idx === stepIndex}
              className={`onboarding-step-pill ${idx === stepIndex ? 'is-active' : ''} ${idx < stepIndex ? 'is-done' : ''}`}
              onClick={() => {
                if (!isSaving && idx <= stepIndex) setStepIndex(idx);
              }}
            >
              <span className="onboarding-step-num">{st.code}</span>
              <span>{st.label}</span>
            </button>
          ))}
        </div>

        <div className="onboarding-body">
          <AnimatePresence mode="wait">
            {currentStep.id === 'experience' && (
              <motion.section key="experience" className="onboarding-panel" {...PANEL_TRANSITION}>
                <div className="onboarding-heading-block">
                  <h1>WHERE ARE YOU STARTING FROM?</h1>
                  <p>
                    Self-reported experience is an initial preference only—every module, chord lab,
                    and real-song study remains completely unlocked.
                  </p>
                </div>

                <div className="onboarding-skill-grid">
                  {SKILL_LEVELS.map((item) => {
                    const selected = skillLevel === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`onboarding-skill-card ${selected ? 'is-selected' : ''}`}
                        onClick={() => handleSelectSkill(item)}
                      >
                        <div className="onboarding-skill-head">
                          <strong>{item.label}</strong>
                          <span className="onboarding-skill-chord">{item.previewSymbol}</span>
                        </div>
                        <p>{item.subtitle}</p>
                        <span className="onboarding-skill-cue">
                          {selected ? <><Check size={13} /> SELECTED</> : <><Volume2 size={13} /> AUDITION</>}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="onboarding-piano-strip">
                  <div className="onboarding-piano-meta">
                    <span>VOICING PREVIEW // {activeSkill.previewSymbol.toUpperCase()}</span>
                    <span>CLICK ANY KEY TO HEAR</span>
                  </div>
                  <PianoKeyboard
                    startMidi={60}
                    endMidi={74}
                    highlightedNotes={previewHighlights}
                    showLabels
                    compact
                    onKeyPress={(midi) => audioEngine.playNote(midi)}
                  />
                </div>
              </motion.section>
            )}

            {currentStep.id === 'instruments' && (
              <motion.section key="instruments" className="onboarding-panel" {...PANEL_TRANSITION}>
                <div className="onboarding-heading-block">
                  <span className="onboarding-optional-tag">OPTIONAL</span>
                  <h1>WHAT INSTRUMENTS DO YOU PLAY?</h1>
                  <p>
                    Select any instruments you already touch—or skip if you are starting fresh on
                    Harmonica&apos;s keyboard.
                  </p>
                </div>

                <div className="onboarding-chip-grid">
                  {INSTRUMENT_OPTIONS.map((inst) => {
                    const selected = instruments.includes(inst);
                    return (
                      <button
                        key={inst}
                        type="button"
                        className={`onboarding-chip ${selected ? 'is-selected' : ''}`}
                        onClick={() => toggleItem(instruments, setInstruments, inst)}
                      >
                        {selected && <Check size={14} />}
                        <span>{inst}</span>
                      </button>
                    );
                  })}
                </div>
              </motion.section>
            )}

            {currentStep.id === 'goals' && (
              <motion.section key="goals" className="onboarding-panel" {...PANEL_TRANSITION}>
                <div className="onboarding-heading-block">
                  <span className="onboarding-optional-tag">OPTIONAL</span>
                  <h1>WHAT DO YOU WANT TO MASTER?</h1>
                  <p>
                    Pick one or more musical goals. You can update these anytime from your profile
                    settings.
                  </p>
                </div>

                <div className="onboarding-chip-grid">
                  {LEARNING_GOAL_OPTIONS.map((goal) => {
                    const selected = learningGoals.includes(goal);
                    return (
                      <button
                        key={goal}
                        type="button"
                        className={`onboarding-chip ${selected ? 'is-selected' : ''}`}
                        onClick={() => toggleItem(learningGoals, setLearningGoals, goal)}
                      >
                        {selected && <Check size={14} />}
                        <span>{goal}</span>
                      </button>
                    );
                  })}
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </div>

        <footer className="onboarding-footer">
          <div className="onboarding-footer-left">
            {stepIndex > 0 && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
                disabled={isSaving}
              >
                <ArrowLeft size={14} /> Back
              </button>
            )}
          </div>

          <div className="onboarding-footer-right">
            {stepIndex === 1 && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setInstruments([]);
                  setStepIndex(2);
                }}
                disabled={isSaving}
              >
                Skip for now
              </button>
            )}

            {stepIndex < STEPS.length - 1 ? (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setStepIndex((prev) => Math.min(STEPS.length - 1, prev + 1))}
                disabled={isSaving}
              >
                Continue <ArrowRight size={14} />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => handleFinish(false)}
                  disabled={isSaving}
                >
                  Skip Goals &amp; Enter Lab
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => handleFinish(false)}
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <>
                      <Loader2 size={14} className="spin-icon" /> Saving...
                    </>
                  ) : (
                    <>
                      Save &amp; Enter Lab <ArrowRight size={14} />
                    </>
                  )}
                </button>
              </>
            )}
          </div>
        </footer>
      </div>
    </motion.div>
  );
}
