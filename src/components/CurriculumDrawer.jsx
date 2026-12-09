import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Lock, Music2, RotateCcw, X } from 'lucide-react';
import { MOTION_DURATION, MOTION_EASE } from '../utils/motionSystem';
import MasteryBadge, { RankBadge } from './learning/MasteryBadge';
import {
  CURRICULUM_LESSONS,
  ALL_SUBMODULES,
  SUBMODULE_TITLE_MAP,
} from '../data/curriculum';
import {
  DEFAULT_KEY_COLORS,
  getSubmoduleState,
  isSubmoduleUnlocked,
  getMusicianRank,
} from '../utils/storage';

const COLOR_ENTRIES = [
  { role: 'root', label: 'Root' },
  { role: 'guide', label: '3rd / Guide' },
  { role: 'fifth', label: '5th' },
  { role: 'seventh', label: '7th' },
  { role: 'extension', label: '9/11/13' },
  { role: 'bass', label: 'Inv. Bass' },
];

export default function CurriculumDrawer({
  isOpen,
  onClose,
  submodulesProgress,
  activeSubmoduleId,
  onSelectSubmodule,
  keyColors,
  onChangeKeyColor,
  onResetKeyColors,
}) {
  const rankInfo = getMusicianRank(submodulesProgress, ALL_SUBMODULES.length);

  useEffect(() => {
    const rootStyle = document.documentElement.style;
    Object.entries(keyColors || DEFAULT_KEY_COLORS).forEach(([role, hex]) => {
      rootStyle.setProperty(`--key-${role}`, hex);
    });
  }, [keyColors]);

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="drawer-backdrop"
            onClick={onClose}
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE }}
          />
        )}
      </AnimatePresence>

      <aside className={`topic-sidebar is-drawer ${isOpen ? 'is-open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-title">
            <Music2 size={16} />
            <span>Theory Curriculum</span>
          </div>
          <div className="sidebar-header-actions">
            <RankBadge rankInfo={rankInfo} />
            <button
              type="button"
              className="drawer-close-btn"
              onClick={onClose}
              aria-label="Close module contents"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="drawer-progress-summary">
          <span>{rankInfo.completedCount}/{ALL_SUBMODULES.length} completed</span>
          <span>{rankInfo.masteredCount}/{ALL_SUBMODULES.length} mastered</span>
        </div>

        <nav className="curriculum-drawer-list" aria-label="Module 1 Curriculum">
          {CURRICULUM_LESSONS.map((lesson, lessonIdx) => (
            <div key={lesson.id} className="drawer-lesson-group">
              <div className="drawer-lesson-heading">
                <span>{lessonIdx + 1}. {lesson.title}</span>
              </div>
              <div className="drawer-submodules">
                {lesson.submodules.map((sub) => {
                  const subState = getSubmoduleState(submodulesProgress, sub.id);
                  const lockCheck = isSubmoduleUnlocked(submodulesProgress, sub, SUBMODULE_TITLE_MAP);
                  const isActive = sub.id === activeSubmoduleId;

                  return (
                    <button
                      key={sub.id}
                      type="button"
                      disabled={!lockCheck.unlocked}
                      className={`drawer-sub-item ${isActive ? 'is-active' : ''} ${
                        !lockCheck.unlocked ? 'is-locked' : ''
                      }`}
                      onClick={() => {
                        if (!lockCheck.unlocked) return;
                        onSelectSubmodule(sub);
                        onClose();
                      }}
                      title={lockCheck.unlocked ? sub.objective : lockCheck.reason}
                    >
                      <div className="drawer-sub-text">
                        <strong>{sub.title}</strong>
                        {!lockCheck.unlocked && (
                          <span className="drawer-lock-reason">{lockCheck.reason}</span>
                        )}
                      </div>
                      {lockCheck.unlocked ? (
                        <MasteryBadge status={subState.status} compact />
                      ) : (
                        <Lock size={14} className="topic-lock-icon" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="legend-card">
          <div className="legend-header">
            <div className="group-label">Piano Color Key</div>
            <button
              type="button"
              className="legend-reset-btn"
              onClick={onResetKeyColors}
              title="Reset to default colors"
            >
              <RotateCcw size={12} /> Reset
            </button>
          </div>
          <div className="legend-grid">
            {COLOR_ENTRIES.map(({ role, label }) => (
              <label
                key={role}
                className="legend-swatch-label"
                title={`Click to customize ${label} color`}
              >
                <span className="dot" style={{ backgroundColor: keyColors[role] }} />
                <span>{label}</span>
                <input
                  type="color"
                  className="legend-color-input"
                  value={keyColors[role]}
                  onChange={(e) => onChangeKeyColor(role, e.target.value)}
                  aria-label={`Choose ${label} key color`}
                />
              </label>
            ))}
          </div>
        </div>
      </aside>
    </>
  );
}

