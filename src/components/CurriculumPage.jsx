import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Compass,
  Info,
  Layers,
  Music2,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { RankBadge } from './learning/MasteryBadge';
import { ALL_SUBMODULES } from '../data/curriculum';
import { FALLBACK_CURRICULUM } from '../services/curriculumService';
import {
  computeJourneyRecommendation,
  getDomainJourneyMetrics,
  getLessonJourneyStatus,
} from '../services/journeyService';
import { DEFAULT_KEY_COLORS, getMusicianRank, loadAppState } from '../utils/storage';
import { MOTION_DURATION, MOTION_EASE } from '../utils/motionSystem';

const COLOR_ENTRIES = [
  { role: 'root', label: 'Root' },
  { role: 'guide', label: '3rd / Guide' },
  { role: 'fifth', label: '5th' },
  { role: 'seventh', label: '7th' },
  { role: 'extension', label: '9/11/13' },
  { role: 'bass', label: 'Inv. Bass' },
];

const TIER_CLASS = {
  Mastered: 'tier-mastered',
  Proficient: 'tier-proficient',
  Completed: 'tier-completed',
  Eligible: 'tier-eligible',
  Available: 'tier-available',
};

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
  const practiceStats = loadAppState().practiceStats || {};
  const domains = curriculum?.domains || [];
  const activeLesson =
    curriculum?.lessonById?.[activeLessonId] ||
    curriculum?.lessonBySubmoduleId?.[activeSubmoduleId] ||
    curriculum?.lessons?.[0];
  const activeModule = activeLesson ? curriculum?.moduleById?.[activeLesson.module_id] : null;

  const [selectedDomainId, setSelectedDomainId] = useState(
    () => activeModule?.domain_id || domains[0]?.id || 'dom-01-foundations'
  );
  const [expandedLessonIds, setExpandedLessonIds] = useState({});

  useEffect(() => {
    const rootStyle = document.documentElement.style;
    Object.entries(keyColors || DEFAULT_KEY_COLORS).forEach(([role, hex]) => {
      rootStyle.setProperty(`--key-${role}`, hex);
    });
  }, [keyColors]);

  const skillLevel = learnerProfile?.skillLevel || 'beginner';
  const skillLabel =
    skillLevel === 'expert' ? 'Expert' : skillLevel === 'intermediate' ? 'Intermediate' : 'Beginner';

  const visibleDomain =
    domains.find((d) => d.id === selectedDomainId) ||
    domains.find((d) => d.id === activeModule?.domain_id) ||
    domains[0];

  const recommendation = computeJourneyRecommendation({
    curriculum,
    lessonProgress,
    submodulesProgress,
    learnerProfile,
    practiceStats,
  });

  const totalLessons = (curriculum?.lessons || []).length;
  const totalConcepts = (curriculum?.concepts || []).length;
  const allMetrics = domains.map((dom) => ({
    domain: dom,
    metrics: getDomainJourneyMetrics(dom, curriculum, lessonProgress, submodulesProgress),
  }));
  const completedLessonsCount = allMetrics.reduce((s, d) => s + d.metrics.completedLessons, 0);
  const masteredConceptsCount = allMetrics.reduce((s, d) => s + d.metrics.masteredConcepts, 0);

  const toggleExpandLesson = (lessonId) => {
    setExpandedLessonIds((prev) => ({ ...prev, [lessonId]: !prev[lessonId] }));
  };

  return (
    <div className="curriculum-page journey-page">
      <div className="curriculum-page-topbar">
        <button type="button" className="btn btn-secondary" onClick={onBackToWorkspace}>
          <ArrowLeft size={15} /> Back to Lesson
        </button>

        <div className="curriculum-page-summary">
          <span>
            <Music2 size={15} /> {completedLessonsCount} / {totalLessons} Lessons
          </span>
          <span className="summary-sep">•</span>
          <span>
            <Layers size={14} /> {masteredConceptsCount} / {totalConcepts} Concepts Mastered
          </span>
          <RankBadge rankInfo={rankInfo} />
        </div>
      </div>

      <header className="curriculum-page-header">
        <span className="onboarding-kicker">HARMONICA // YOUR MUSICAL JOURNEY</span>
        <h1>Your Musical Journey</h1>
        <p>
          Explore all 8 curriculum domains freely. Calibrated to your{' '}
          <strong>{skillLabel}</strong> onboarding preference and updated by your real assessment and
          concept mastery records.
        </p>
      </header>

      {recommendation?.lesson && (
        <section className="journey-recommendation-banner" aria-label="Recommended Next Step">
          <div className="journey-rec-content">
            <div className="journey-rec-badges">
              <span className="journey-rec-tag">
                {recommendation.isPersonalised ? <Sparkles size={13} /> : <Compass size={13} />}
                {recommendation.badge}
              </span>
              {recommendation.domain && (
                <span className="journey-rec-domain">{recommendation.domain.title}</span>
              )}
              <span className="journey-rec-diff">{recommendation.lesson.difficulty}</span>
            </div>
            <h2>{recommendation.lesson.title}</h2>
            <p>{recommendation.reason}</p>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onSelectLesson?.(recommendation.lesson)}
          >
            {recommendation.isPersonalised ? 'Continue Journey' : 'Begin Here'}{' '}
            <ArrowRight size={15} />
          </button>
        </section>
      )}

      <section aria-label="Domain Branches">
        <div className="journey-legend-row">
          <span className="journey-legend-label">PROGRESSION STATES:</span>
          <span className="journey-tier-pill tier-available">Available (Explore)</span>
          <span className="journey-tier-pill tier-eligible">Eligible (Ready)</span>
          <span className="journey-tier-pill tier-completed">Completed</span>
          <span className="journey-tier-pill tier-proficient">Proficient (85%+)</span>
          <span className="journey-tier-pill tier-mastered">Mastered (100%)</span>
        </div>

        <div className="journey-domain-map" role="tablist" aria-label="Curriculum Domains">
          {allMetrics.map(({ domain: dom, metrics }, idx) => {
            const isSelected = visibleDomain?.id === dom.id;
            return (
              <button
                key={dom.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`journey-domain-node ${isSelected ? 'is-active' : ''}`}
                onClick={() => setSelectedDomainId(dom.id)}
              >
                <div className="journey-domain-head">
                  <span className="journey-domain-num">0{idx + 1}</span>
                  <span className={`journey-domain-status status-${metrics.statusLabel.toLowerCase().replace(/\s+/g, '-')}`}>
                    {metrics.statusLabel}
                  </span>
                </div>

                <strong>{dom.title}</strong>

                <div className="journey-domain-stats">
                  <span>{metrics.totalLessons} lessons</span>
                  <span>
                    {metrics.masteredConcepts}/{metrics.totalConcepts} concepts
                  </span>
                </div>

                <div className="journey-progress-track" aria-hidden="true">
                  <div
                    className="journey-progress-fill"
                    style={{ width: `${metrics.progressPercent}%` }}
                  />
                </div>

                <div className="journey-domain-foot">
                  <span>{metrics.progressPercent}% complete</span>
                  <span>
                    {metrics.eligibleLessons} eligible • {metrics.availableOnlyLessons} explore
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {visibleDomain && (
        <section className="curriculum-domain-detail journey-pathway-section" aria-label={visibleDomain.title}>
          <div className="domain-detail-head">
            <div>
              <span className="onboarding-kicker">DOMAIN PATHWAY</span>
              <h2>{visibleDomain.title}</h2>
              <p>{visibleDomain.description}</p>
            </div>
          </div>

          <div className="curriculum-modules-stack">
            {(visibleDomain.modules || []).map((mod, modIdx) => (
              <div key={mod.id} className="curriculum-module-section">
                <div className="curriculum-module-heading">
                  <span>MODULE {modIdx + 1}</span>
                  <h3>{mod.title}</h3>
                </div>

                <div className="journey-lesson-pathway">
                  {(mod.lessons || []).map((les, lesIdx) => {
                    const st = getLessonJourneyStatus(les, curriculum, lessonProgress, submodulesProgress);
                    const isActive = activeLesson?.id === les.id;
                    const isRecommended = recommendation?.lesson?.id === les.id;
                    const isExpanded = Boolean(expandedLessonIds[les.id]);
                    const totalLesConcepts = (les.concepts || []).length;
                    const masteredLesConcepts =
                      st.tier === 'Mastered' || st.tier === 'Proficient' ? totalLesConcepts : 0;

                    return (
                      <div
                        key={les.id}
                        className={`journey-lesson-node ${TIER_CLASS[st.tier]} ${
                          isActive ? 'is-active' : ''
                        } ${isRecommended ? 'is-recommended' : ''}`}
                      >
                        <div className="journey-node-connector" aria-hidden="true">
                          <span className="journey-node-dot" />
                          {lesIdx < (mod.lessons || []).length - 1 && (
                            <span className="journey-node-line" />
                          )}
                        </div>

                        <div className="journey-node-body">
                          <div className="journey-node-top">
                            <div className="journey-node-meta">
                              <span className="journey-node-index">
                                {modIdx + 1}.{lesIdx + 1}
                              </span>
                              <span className="lesson-card-diff">{les.difficulty}</span>
                              <span className={`journey-tier-pill ${TIER_CLASS[st.tier]}`}>
                                {st.tier}
                              </span>
                              {isRecommended && (
                                <span className="journey-rec-inline">Recommended Next</span>
                              )}
                            </div>

                            <div className="journey-node-concepts">
                              <span>
                                {masteredLesConcepts}/{totalLesConcepts} concepts
                              </span>
                              {st.eff.bestScore > 0 && (
                                <span className="journey-score-tag">Best: {st.eff.bestScore}%</span>
                              )}
                            </div>
                          </div>

                          <div className="journey-node-main">
                            <div>
                              <strong>{les.title}</strong>
                              {st.tier === 'Available' && st.prereqCheck.reason && (
                                <p className="journey-prereq-notice">
                                  <Info size={13} />
                                  <span>
                                    Open for exploration — {st.prereqCheck.reason.replace(' to unlock.', ' for structured progression.')}
                                  </span>
                                </p>
                              )}
                            </div>

                            <div className="journey-node-actions">
                              <button
                                type="button"
                                className="btn btn-secondary journey-expand-btn"
                                onClick={() => toggleExpandLesson(les.id)}
                                aria-expanded={isExpanded}
                              >
                                Details {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                              </button>
                              <button
                                type="button"
                                className={`btn ${isActive ? 'btn-secondary' : 'btn-primary'}`}
                                onClick={() => onSelectLesson?.(les)}
                              >
                                {isActive ? 'Active Lesson' : st.tier === 'Available' ? 'Explore' : 'Open Lesson'}{' '}
                                <ArrowRight size={14} />
                              </button>
                            </div>
                          </div>

                          <AnimatePresence initial={false}>
                            {isExpanded && (
                              <motion.div
                                className="journey-node-details"
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE }}
                              >
                                <div className="journey-details-grid">
                                  <div>
                                    <span className="journey-detail-label">CONCEPTS ({totalLesConcepts})</span>
                                    <ul>
                                      {(les.concepts || []).map((c) => (
                                        <li key={c.id}>
                                          <strong>{c.title}</strong> — {c.summary}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                  <div>
                                    <span className="journey-detail-label">PREREQUISITES</span>
                                    {les.prerequisiteLessonIds?.length ? (
                                      <ul>
                                        {les.prerequisiteLessonIds.map((pid) => {
                                          const pLesson = curriculum.lessonById?.[pid];
                                          const pDone = !st.prereqCheck.missingLessonIds.includes(pid);
                                          return (
                                            <li key={pid}>
                                              {pDone ? '✓' : '○'} {pLesson?.title || pid}
                                            </li>
                                          );
                                        })}
                                      </ul>
                                    ) : (
                                      <p className="muted">None (entry-point lesson)</p>
                                    )}
                                    <span className="journey-detail-label" style={{ marginTop: '0.65rem', display: 'block' }}>
                                      ASSESSMENT THRESHOLD
                                    </span>
                                    <p className="muted">{les.assessment_criteria}</p>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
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
