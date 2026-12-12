import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Lock, Music2, RotateCcw, X } from 'lucide-react';
import { MOTION_DURATION, MOTION_EASE } from '../utils/motionSystem';
import MasteryBadge, { RankBadge } from './learning/MasteryBadge';
import { ALL_SUBMODULES } from '../data/curriculum';
import {
  FALLBACK_CURRICULUM,
  getDifficultyMatch,
  getEffectiveLessonState,
  isCurriculumLessonUnlocked,
} from '../services/curriculumService';
import {
  DEFAULT_KEY_COLORS,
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
  curriculum = FALLBACK_CURRICULUM,
  lessonProgress = {},
  submodulesProgress,
  activeLessonId,
  activeSubmoduleId,
  learnerProfile,
  onSelectLesson,
  keyColors,
  onChangeKeyColor,
  onResetKeyColors,
}) {
  const rankInfo = getMusicianRank(submodulesProgress, ALL_SUBMODULES.length);
  const domains = curriculum?.domains || [];
  const activeLesson =
    curriculum?.lessonById?.[activeLessonId] ||
    curriculum?.lessonBySubmoduleId?.[activeSubmoduleId] ||
    curriculum?.lessons?.[0];
  const activeModule = activeLesson ? curriculum?.moduleById?.[activeLesson.module_id] : null;
  const [selectedDomainId, setSelectedDomainId] = useState(
    () => activeModule?.domain_id || domains[0]?.id || 'dom-01-foundations'
  );
  const [pathFilter, setPathFilter] = useState('all');

  const skillLevel = learnerProfile?.skillLevel || 'beginner';
  const skillLabel =
    skillLevel === 'expert' ? 'Expert' : skillLevel === 'intermediate' ? 'Intermediate' : 'Beginner';
  const targetDiff =
    skillLevel === 'expert' ? 'Advanced' : skillLevel === 'intermediate' ? 'Intermediate' : 'Beginner';

  const visibleDomain =
    domains.find((d) => d.id === selectedDomainId) ||
    domains.find((d) => d.id === activeModule?.domain_id) ||
    domains[0];

  const totalLessons = (curriculum?.lessons || []).length;
  const completedLessonsCount = (curriculum?.lessons || []).filter((les) => {
    const st = getEffectiveLessonState(les, lessonProgress, submodulesProgress);
    return st.status === 'completed' || st.status === 'mastered';
  }).length;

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
          <span>{completedLessonsCount}/{totalLessons} lessons completed</span>
          <span>{rankInfo.masteredCount}/{ALL_SUBMODULES.length} core mastered</span>
        </div>

        <div className="drawer-path-toggle" role="group" aria-label="Learning path filter">
          <button
            type="button"
            className={`drawer-path-btn ${pathFilter === 'all' ? 'is-active' : ''}`}
            onClick={() => setPathFilter('all')}
          >
            All Topics ({totalLessons})
          </button>
          <button
            type="button"
            className={`drawer-path-btn ${pathFilter === 'preferred' ? 'is-active' : ''}`}
            onClick={() => setPathFilter('preferred')}
            title={`Highlight ${targetDiff} lessons suited to your ${skillLabel} preference`}
          >
            {skillLabel} Path
          </button>
        </div>

        <div className="drawer-domain-pills" role="tablist" aria-label="Curriculum Domains">
          {domains.map((dom, idx) => (
            <button
              key={dom.id}
              type="button"
              role="tab"
              aria-selected={visibleDomain?.id === dom.id}
              className={`drawer-domain-pill ${visibleDomain?.id === dom.id ? 'is-active' : ''}`}
              onClick={() => setSelectedDomainId(dom.id)}
              title={dom.title}
            >
              <span>0{idx + 1}</span>
              <span>{dom.title}</span>
            </button>
          ))}
        </div>

        <nav className="curriculum-drawer-list" aria-label="Dynamic Music Curriculum">
          {(visibleDomain?.modules || []).map((mod, modIdx) => {
            const moduleLessons = (mod.lessons || []).filter(
              (les) => pathFilter === 'all' || les.difficulty === targetDiff
            );
            if (!moduleLessons.length) return null;
            return (
              <div key={mod.id} className="drawer-lesson-group">
                <div className="drawer-lesson-heading">
                  <span>{modIdx + 1}. {mod.title}</span>
                </div>
                <div className="drawer-submodules">
                  {moduleLessons.map((les) => {
                  const lesState = getEffectiveLessonState(les, lessonProgress, submodulesProgress);
                  const lockCheck = isCurriculumLessonUnlocked(
                    les,
                    curriculum,
                    lessonProgress,
                    submodulesProgress
                  );
                  const diffMatch = getDifficultyMatch(les, learnerProfile);
                  const isActive = activeLesson?.id === les.id;

                  return (
                    <button
                      key={les.id}
                      type="button"
                      disabled={!lockCheck.unlocked}
                      className={`drawer-sub-item ${isActive ? 'is-active' : ''} ${
                        !lockCheck.unlocked ? 'is-locked' : ''
                      }`}
                      onClick={() => {
                        if (!lockCheck.unlocked) return;
                        onSelectLesson?.(les);
                        onClose();
                      }}
                      title={lockCheck.unlocked ? les.assessment_criteria : lockCheck.reason}
                    >
                      <div className="drawer-sub-text">
                        <strong>{les.title}</strong>
                        <span className="drawer-lesson-meta">
                          {les.difficulty}
                          {diffMatch.isPreferred ? ' • Your Level' : ''}
                          {les.existing_submodule_id ? ' • Interactive' : ''}
                        </span>
                        {!lockCheck.unlocked && (
                          <span className="drawer-lock-reason">{lockCheck.reason}</span>
                        )}
                      </div>
                      {lockCheck.unlocked ? (
                        <MasteryBadge status={lesState.status} compact />
                      ) : (
                        <Lock size={14} className="topic-lock-icon" />
                      )}
                    </button>
                  );
                })}
                </div>
              </div>
            );
          })}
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

