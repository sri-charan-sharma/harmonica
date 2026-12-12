import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Lock, Music2, RotateCcw } from 'lucide-react';
import MasteryBadge, { RankBadge } from './learning/MasteryBadge';
import { ALL_SUBMODULES } from '../data/curriculum';
import {
  FALLBACK_CURRICULUM,
  getDifficultyMatch,
  getEffectiveLessonState,
  isCurriculumLessonUnlocked,
} from '../services/curriculumService';
import { DEFAULT_KEY_COLORS, getMusicianRank } from '../utils/storage';

const COLOR_ENTRIES = [
  { role: 'root', label: 'Root' },
  { role: 'guide', label: '3rd / Guide' },
  { role: 'fifth', label: '5th' },
  { role: 'seventh', label: '7th' },
  { role: 'extension', label: '9/11/13' },
  { role: 'bass', label: 'Inv. Bass' },
];

export default function CurriculumPage({
  curriculum = FALLBACK_CURRICULUM,
  lessonProgress = {},
  submodulesProgress,
  activeLessonId,
  activeSubmoduleId,
  learnerProfile,
  onSelectLesson,
  onBackToWorkspace,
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

  useEffect(() => {
    const rootStyle = document.documentElement.style;
    Object.entries(keyColors || DEFAULT_KEY_COLORS).forEach(([role, hex]) => {
      rootStyle.setProperty(`--key-${role}`, hex);
    });
  }, [keyColors]);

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

  return (
    <div className="curriculum-page">
      <div className="curriculum-page-topbar">
        <button type="button" className="btn btn-secondary" onClick={onBackToWorkspace}>
          <ArrowLeft size={15} /> Back to Lesson
        </button>

        <div className="curriculum-page-summary">
          <span><Music2 size={15} /> {completedLessonsCount} / {totalLessons} Lessons Completed</span>
          <span className="summary-sep">•</span>
          <span>{rankInfo.masteredCount} / {ALL_SUBMODULES.length} Core Mastered</span>
          <RankBadge rankInfo={rankInfo} />
        </div>

        <div className="drawer-path-toggle curriculum-page-filter" role="group" aria-label="Learning path filter">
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
          >
            {skillLabel} Path
          </button>
        </div>
      </div>

      <header className="curriculum-page-header">
        <span className="onboarding-kicker">HARMONICA // FULL CURRICULUM ATLAS</span>
        <h1>8 Domains. 40 Interactive Lessons.</h1>
        <p>
          Choose any domain below. Lessons unlock as you complete their prerequisite concepts—your{' '}
          <strong>{skillLabel}</strong> preference highlights matching starting points without
          restricting access.
        </p>
      </header>

      <div className="curriculum-domain-grid" role="tablist" aria-label="Curriculum Domains">
        {domains.map((dom, idx) => {
          const domLessons = (dom.modules || []).flatMap((m) => m.lessons || []);
          const domDone = domLessons.filter((les) => {
            const st = getEffectiveLessonState(les, lessonProgress, submodulesProgress);
            return st.status === 'completed' || st.status === 'mastered';
          }).length;
          const isSelected = visibleDomain?.id === dom.id;

          return (
            <button
              key={dom.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              className={`curriculum-domain-card ${isSelected ? 'is-active' : ''}`}
              onClick={() => setSelectedDomainId(dom.id)}
            >
              <div className="domain-card-top">
                <span className="domain-card-code">0{idx + 1}</span>
                <span className="domain-card-count">{domDone} / {domLessons.length}</span>
              </div>
              <strong>{dom.title}</strong>
              <p>{dom.description}</p>
            </button>
          );
        })}
      </div>

      {visibleDomain && (
        <section className="curriculum-domain-detail" aria-label={visibleDomain.title}>
          <div className="domain-detail-head">
            <div>
              <h2>{visibleDomain.title}</h2>
              <p>{visibleDomain.description}</p>
            </div>
          </div>

          <div className="curriculum-modules-stack">
            {(visibleDomain.modules || []).map((mod, modIdx) => {
              const moduleLessons = (mod.lessons || []).filter(
                (les) => pathFilter === 'all' || les.difficulty === targetDiff
              );
              if (!moduleLessons.length) return null;

              return (
                <div key={mod.id} className="curriculum-module-section">
                  <div className="curriculum-module-heading">
                    <span>MODULE {modIdx + 1}</span>
                    <h3>{mod.title}</h3>
                  </div>

                  <div className="curriculum-lessons-grid">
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
                          className={`curriculum-lesson-card ${isActive ? 'is-active' : ''} ${
                            !lockCheck.unlocked ? 'is-locked' : ''
                          }`}
                          onClick={() => {
                            if (!lockCheck.unlocked) return;
                            onSelectLesson?.(les);
                          }}
                        >
                          <div className="lesson-card-top">
                            <span className="lesson-card-diff">
                              {les.difficulty}
                              {diffMatch.isPreferred ? ' • Your Level' : ''}
                            </span>
                            {lockCheck.unlocked ? (
                              <MasteryBadge status={lesState.status} compact />
                            ) : (
                              <Lock size={14} className="topic-lock-icon" />
                            )}
                          </div>

                          <strong>{les.title}</strong>

                          {lockCheck.unlocked ? (
                            <span className="lesson-card-cta">
                              {isActive ? 'Currently Active' : 'Open Lesson'} <ArrowRight size={13} />
                            </span>
                          ) : (
                            <span className="drawer-lock-reason">{lockCheck.reason}</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section className="curriculum-color-strip" aria-label="Piano Color Key">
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
        <div className="curriculum-color-row">
          {COLOR_ENTRIES.map(({ role, label }) => (
            <label key={role} className="legend-swatch-label" title={`Click to customize ${label} color`}>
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
      </section>
    </div>
  );
}
