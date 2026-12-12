import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  FEEDBACK_TRANSITION,
  REVEAL_VARIANTS,
  STAGGER_FAST,
  VIEWPORT_ONCE,
} from '../utils/motionSystem';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  Check,
  CircleUserRound,
  Compass,
  Crown,
  Flame,
  Layers,
  Lock,
  LogOut,
  Music2,
  Sliders,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import MasteryBadge, { RankBadge } from './learning/MasteryBadge';
import { ALL_SUBMODULES, SUBMODULE_TITLE_MAP } from '../data/curriculum';
import { getAchievementsView } from '../services/achievementService';
import {
  INSTRUMENT_OPTIONS,
  LEARNING_GOAL_OPTIONS,
  SKILL_LEVELS,
  normalizeLearnerProfile,
  saveLearnerProfile,
} from '../services/learnerProfileService';
import {
  getMusicianRank,
  getSubmoduleState,
  isSubmoduleUnlocked,
  loadAppState,
} from '../utils/storage';

const BADGE_ICONS = {
  'first-resonance': Flame,
  'pure-precision': Sparkles,
  'chord-architect': Layers,
  'harmonic-explorer': Compass,
  'theory-maestro': Crown,
};

const RANK_LADDER = [
  { tier: 'initiate', name: 'Initiate', req: 'Start Module 1' },
  { tier: 'listener', name: 'Listener', req: '1+ unit completed' },
  { tier: 'tonalist', name: 'Tonalist', req: '35%+ mastery progress' },
  { tier: 'harmonist', name: 'Harmonist', req: '65%+ mastery progress' },
  { tier: 'maestro', name: 'Maestro', req: 'All 9 units mastered' },
];

export default function ProfilePage({
  user,
  learnerProfile,
  onUpdateLearnerProfile,
  onBackToModule,
  onLogout,
}) {
  const [selectedBadgeId, setSelectedBadgeId] = useState(null);
  const appState = loadAppState();
  const initialPrefs = normalizeLearnerProfile(learnerProfile || appState.preferences?.learnerProfile);
  const [prefSkill, setPrefSkill] = useState(initialPrefs.skillLevel || 'beginner');
  const [prefInstruments, setPrefInstruments] = useState(initialPrefs.instruments || []);
  const [prefGoals, setPrefGoals] = useState(initialPrefs.learningGoals || []);
  const [isSavingPrefs, setIsSavingPrefs] = useState(false);
  const [prefsNotice, setPrefsNotice] = useState('');

  const togglePrefItem = (list, setList, value) => {
    setPrefsNotice('');
    setList(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  };

  const handleSavePreferences = async () => {
    if (isSavingPrefs) return;
    setIsSavingPrefs(true);
    setPrefsNotice('');
    const result = await saveLearnerProfile(user, {
      skillLevel: prefSkill,
      instruments: prefInstruments,
      learningGoals: prefGoals,
      onboardingCompleted: true,
    });
    setIsSavingPrefs(false);
    if (result.profile) {
      onUpdateLearnerProfile?.(result.profile);
    }
    setPrefsNotice(result.ok ? 'Preferences saved.' : 'Saved locally (cloud sync pending).');
  };
  const submodules = appState.submodules || {};
  const rankInfo = getMusicianRank(submodules, ALL_SUBMODULES.length);
  const currentRankIdx = RANK_LADDER.findIndex((r) => r.tier === rankInfo.tier);

  const totalAttempts = ALL_SUBMODULES.reduce(
    (sum, sub) => sum + getSubmoduleState(submodules, sub.id).attempts,
    0
  );
  const savedChordsCount = (appState.savedChords || []).length;
  const savedProgsCount = (appState.savedProgressions || []).length;

  const { earned: earnedBadges, locked: lockedBadges } = getAchievementsView(appState);
  const allBadges = [...earnedBadges, ...lockedBadges];
  const selectedBadge = allBadges.find((b) => b.id === selectedBadgeId) || null;

  // Partition curriculum units into Unlocked/Active vs Locked
  const unlockedUnits = [];
  const lockedUnits = [];

  for (const sub of ALL_SUBMODULES) {
    const lockCheck = isSubmoduleUnlocked(submodules, sub, SUBMODULE_TITLE_MAP);
    const st = getSubmoduleState(submodules, sub.id);
    const entry = {
      ...sub,
      state: st,
      lockReason: lockCheck.reason,
    };
    if (lockCheck.unlocked) {
      unlockedUnits.push(entry);
    } else {
      lockedUnits.push(entry);
    }
  }

  return (
    <div className="profile-page">
      <div className="profile-topbar">
        <button type="button" className="btn btn-secondary" onClick={onBackToModule}>
          <ArrowLeft size={15} /> Back to Workspace
        </button>
      </div>

      {/* Learner Identity (Focal Point) + Stats Beneath */}
      <section className="profile-hero-card is-stacked">
        <div className="profile-identity">
          <div className="profile-avatar-lg">
            <CircleUserRound size={52} strokeWidth={1.5} />
          </div>
          <div className="profile-identity-text">
            <div className="profile-name-row">
              <h2>{user.name}</h2>
              <RankBadge rankInfo={rankInfo} />
            </div>
            <p className="profile-email">{user.email}</p>
          </div>
        </div>

        <div className="profile-stats-divider" />

        <div className="profile-stats-grid">
          <div className="profile-stat">
            <span className="stat-label">Units Completed</span>
            <strong>{rankInfo.completedCount} / {ALL_SUBMODULES.length}</strong>
          </div>
          <div className="profile-stat">
            <span className="stat-label">Units Mastered</span>
            <strong>{rankInfo.masteredCount} / {ALL_SUBMODULES.length}</strong>
          </div>
          <div className="profile-stat">
            <span className="stat-label">Exercise Attempts</span>
            <strong>{totalAttempts}</strong>
          </div>
          <div className="profile-stat">
            <span className="stat-label">Saved Creations</span>
            <strong>{savedChordsCount + savedProgsCount}</strong>
          </div>
        </div>

        <p className="profile-metrics-note">
          Each <strong>unit</strong> is a focused submodule. <strong>Completed</strong> requires ≥70% on its knowledge check; <strong>Mastered</strong> requires 100% with ≤1 hint.
        </p>
      </section>

      {/* Connected Rank Progression Path */}
      <section className="panel-card">
        <h4><Target size={16} /> Rank Progression Path</h4>
        <motion.div
          className="rank-path"
          variants={STAGGER_FAST}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
        >
          {RANK_LADDER.map((item, idx) => {
            const isPast = idx < currentRankIdx;
            const isCurrent = idx === currentRankIdx;
            const isFuture = idx > currentRankIdx;
            return (
              <motion.div
                key={item.tier}
                variants={REVEAL_VARIANTS}
                className={`rank-path-node ${isPast ? 'is-past' : ''} ${isCurrent ? 'is-current' : ''
                  } ${isFuture ? 'is-locked' : ''}`}
              >
                {idx > 0 && (
                  <span
                    className={`rank-connector ${idx <= currentRankIdx ? 'is-filled' : ''}`}
                    aria-hidden="true"
                  />
                )}
                <div className="rank-node-circle">
                  {isPast && <Check size={15} />}
                  {isCurrent && <Award size={16} />}
                  {isFuture && <Lock size={14} />}
                </div>
                <strong className="rank-node-title">{item.name}</strong>
                <span className="rank-req">{item.req}</span>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      {/* Unified Minimal Icon Badges (Earned first, then Locked) */}
      <section className="panel-card">
        <div className="section-head-row">
          <h4><Sparkles size={16} /> Achievement Badges</h4>
          <span className="progress-pill">{earnedBadges.length}/{earnedBadges.length + lockedBadges.length} earned</span>
        </div>

        <motion.div
          className="badge-medallions-row"
          variants={STAGGER_FAST}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
        >
          {allBadges.map((ach) => {
            const Icon = BADGE_ICONS[ach.id] || Award;
            const isSelected = selectedBadge?.id === ach.id;
            return (
              <motion.button
                key={ach.id}
                type="button"
                variants={REVEAL_VARIANTS}
                className={`badge-medallion ${ach.earned ? 'is-unlocked' : 'is-locked'} ${isSelected ? 'is-selected' : ''
                  }`}
                onClick={() => setSelectedBadgeId((prev) => (prev === ach.id ? null : ach.id))}
              >
                <div className="medallion-ring">
                  <Icon size={ach.earned ? 22 : 20} />
                  {!ach.earned && (
                    <span className="medallion-lock-dot">
                      <Lock size={10} />
                    </span>
                  )}
                </div>
                <strong>{ach.title}</strong>
              </motion.button>
            );
          })}
        </motion.div>

        <AnimatePresence mode="wait">
          {selectedBadge && (
            <motion.div
              key={selectedBadge.id}
              className={`badge-detail-panel ${selectedBadge.earned ? 'is-unlocked' : 'is-locked'}`}
              {...FEEDBACK_TRANSITION}
            >
              <div className="badge-detail-head">
                <div>
                  <strong>{selectedBadge.title}</strong>
                  <span className="badge-detail-status">
                    {selectedBadge.earned
                      ? `Earned ${new Date(selectedBadge.earnedAt).toLocaleDateString()}`
                      : 'Locked'}
                  </span>
                </div>
                <button
                  type="button"
                  className="drawer-close-btn"
                  onClick={() => setSelectedBadgeId(null)}
                  aria-label="Close badge details"
                >
                  <X size={14} />
                </button>
              </div>
              <div className="badge-detail-grid">
                <div>
                  <span className="group-label">What it represents</span>
                  <p>{selectedBadge.represents}</p>
                </div>
                <div>
                  <span className="group-label">How it’s earned</span>
                  <p>{selectedBadge.earned ? selectedBadge.howEarned : 'Complete the requirement below to earn this badge.'}</p>
                </div>
                <div>
                  <span className="group-label">Unlock requirement</span>
                  <p>{selectedBadge.requirement}</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Unified Multi-Column Curriculum Mastery */}
      <section className="panel-card">
        <div className="section-head-row">
          <h4><Music2 size={16} /> Curriculum Mastery</h4>
          <span className="progress-pill">{unlockedUnits.length}/{ALL_SUBMODULES.length} unlocked</span>
        </div>

        <div className="units-grid">
          {unlockedUnits.map((unit) => {
            const st = unit.state;
            const isWeakArea =
              (st.status === 'in_progress' && st.attempts > 0) ||
              (st.bestScore > 0 && st.bestScore < 80) ||
              (st.attempts >= 3 && st.status !== 'mastered');

            return (
              <div key={unit.id} className={`unit-tile ${isWeakArea ? 'is-weak' : ''}`}>
                <div className="unit-tile-head">
                  <strong>{unit.title}</strong>
                  <MasteryBadge status={st.status} compact />
                </div>

                <div className="unit-progress-track">
                  <div
                    className="unit-progress-fill"
                    style={{ width: `${st.bestScore}%` }}
                  />
                </div>

                <div className="unit-tile-foot">
                  <span>{st.bestScore}% • {st.attempts} tries</span>
                  {isWeakArea && (
                    <span className="weak-area-pill">
                      <AlertTriangle size={11} /> Review
                    </span>
                  )}
                </div>
              </div>
            );
          })}

          {lockedUnits.map((unit) => (
            <div key={unit.id} className="unit-tile is-locked-unit" tabIndex={0}>
              <div className="unit-tile-head">
                <strong>{unit.title}</strong>
                <Lock size={14} className="topic-lock-icon" />
              </div>
              <span className="unit-lock-reveal">{unit.lockReason}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="profile-section profile-prefs-section" aria-label="Account Settings & Learning Preferences">
        <div className="section-head">
          <div>
            <h3><Sliders size={16} /> Learning Preferences</h3>
            <p className="muted">
              Update your self-reported experience, instruments, and goals anytime. All modules stay unlocked.
            </p>
          </div>
          <div className="prefs-save-actions">
            {prefsNotice && <span className="prefs-saved-note">{prefsNotice}</span>}
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleSavePreferences}
              disabled={isSavingPrefs}
            >
              {isSavingPrefs ? 'Saving...' : 'Save Preferences'}
            </button>
          </div>
        </div>

        <div className="prefs-block">
          <span className="prefs-label">Musical Experience</span>
          <div className="prefs-skill-row">
            {SKILL_LEVELS.map((lvl) => (
              <button
                key={lvl.id}
                type="button"
                className={`onboarding-chip ${prefSkill === lvl.id ? 'is-selected' : ''}`}
                onClick={() => {
                  setPrefsNotice('');
                  setPrefSkill(lvl.id);
                }}
              >
                {prefSkill === lvl.id && <Check size={13} />}
                <span>{lvl.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="prefs-block">
          <span className="prefs-label">Instruments Played (Optional)</span>
          <div className="prefs-chips-wrap">
            {INSTRUMENT_OPTIONS.map((inst) => {
              const selected = prefInstruments.includes(inst);
              return (
                <button
                  key={inst}
                  type="button"
                  className={`onboarding-chip ${selected ? 'is-selected' : ''}`}
                  onClick={() => togglePrefItem(prefInstruments, setPrefInstruments, inst)}
                >
                  {selected && <Check size={13} />}
                  <span>{inst}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="prefs-block">
          <span className="prefs-label">Learning Goals (Optional)</span>
          <div className="prefs-chips-wrap">
            {LEARNING_GOAL_OPTIONS.map((goal) => {
              const selected = prefGoals.includes(goal);
              return (
                <button
                  key={goal}
                  type="button"
                  className={`onboarding-chip ${selected ? 'is-selected' : ''}`}
                  onClick={() => togglePrefItem(prefGoals, setPrefGoals, goal)}
                >
                  {selected && <Check size={13} />}
                  <span>{goal}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {onLogout && (
        <section className="profile-logout-row" aria-label="Session Controls">
          <div>
            <strong>Session</strong>
            <p className="muted">Signed in as {user?.email || user?.name}. Your progress is synced.</p>
          </div>
          <button type="button" className="btn btn-secondary" onClick={onLogout}>
            <LogOut size={14} /> Log out
          </button>
        </section>
      )}
    </div>
  );
}
