import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Compass,
  GitFork,
  Layers,
  Sparkles,
  X,
} from 'lucide-react';
import { FALLBACK_CURRICULUM } from '../services/curriculumService';
import {
  computeJourneyRecommendation,
  getLessonJourneyStatus,
} from '../services/journeyService';
import { loadAppState } from '../utils/storage';

const TIER_CLASS = {
  Mastered: 'tier-mastered',
  Proficient: 'tier-proficient',
  Completed: 'tier-completed',
  Eligible: 'tier-eligible',
  Available: 'tier-available',
};

function buildHorizonTree(curriculum, anchorId, statusByLessonId) {
  const lessonById = curriculum?.lessonById || {};
  const lessons = curriculum?.lessons || [];
  const childrenMap = {};
  lessons.forEach((l) => {
    childrenMap[l.id] = [];
  });
  lessons.forEach((l) => {
    (l.prerequisiteLessonIds || []).forEach((pid) => {
      if (childrenMap[pid]) childrenMap[pid].push(l.id);
    });
  });

  const anchor = lessonById[anchorId] || lessons[0];
  if (!anchor) {
    return { columns: [], edges: [], childrenMap, nodeSet: new Set() };
  }

  // 1. Collect 2-3 previously completed ancestors (or direct prerequisites if none completed yet)
  const completedAncestors = [];
  const visitedUp = new Set([anchor.id]);
  const upQueue = [...(anchor.prerequisiteLessonIds || [])];
  while (upQueue.length > 0 && completedAncestors.length < 3) {
    const pid = upQueue.shift();
    if (visitedUp.has(pid) || !lessonById[pid]) continue;
    visitedUp.add(pid);
    const st = statusByLessonId[pid];
    if (st?.isCompletedOrBetter) {
      completedAncestors.push({ id: pid, hop: -1 });
    }
    (lessonById[pid].prerequisiteLessonIds || []).forEach((gp) => upQueue.push(gp));
  }

  // Also include any other recently completed lessons if fewer than 2 ancestors were found
  if (completedAncestors.length < 2) {
    lessons.forEach((l) => {
      if (
        completedAncestors.length < 3 &&
        l.id !== anchor.id &&
        !visitedUp.has(l.id) &&
        statusByLessonId[l.id]?.isCompletedOrBetter
      ) {
        completedAncestors.push({ id: l.id, hop: -1 });
        visitedUp.add(l.id);
      }
    });
  }

  // 2. Collect upcoming horizon: +1, +2, +3 hops downstream from anchor
  const hopMap = new Map();
  completedAncestors.forEach((a) => hopMap.set(a.id, -1));
  hopMap.set(anchor.id, 0);

  const downQueue = [{ id: anchor.id, hop: 0 }];
  while (downQueue.length > 0) {
    const { id, hop } = downQueue.shift();
    if (hop >= 3) continue;
    const kids = (childrenMap[id] || []).slice(0, 3);
    kids.forEach((kidId) => {
      if (!hopMap.has(kidId)) {
        hopMap.set(kidId, hop + 1);
        downQueue.push({ id: kidId, hop: hop + 1 });
      }
    });
  }

  // Group into ordered columns: [-1 (Past), 0 (Current), 1 (Next), 2 (Ahead), 3 (Horizon)]
  const columnHops = [-1, 0, 1, 2, 3].filter((h) =>
    [...hopMap.values()].some((val) => val === h)
  );
  const columns = columnHops.map((h) => ({
    hop: h,
    label:
      h === -1
        ? 'Completed Behind You'
        : h === 0
        ? 'Current Position'
        : h === 1
        ? 'Up Next'
        : h === 2
        ? 'Ahead'
        : 'Horizon',
    nodes: [...hopMap.entries()]
      .filter(([, val]) => val === h)
      .map(([id]) => lessonById[id])
      .filter(Boolean)
      .slice(0, 4),
  }));

  const nodeSet = new Set(columns.flatMap((c) => c.nodes.map((n) => n.id)));
  const edges = [];
  nodeSet.forEach((targetId) => {
    const targetLes = lessonById[targetId];
    (targetLes?.prerequisiteLessonIds || []).forEach((pid) => {
      if (nodeSet.has(pid)) {
        edges.push({ from: pid, to: targetId, id: `${pid}__${targetId}` });
      }
    });
  });

  return { columns, edges, childrenMap, nodeSet };
}

export default function LearningTreePage({
  curriculum = FALLBACK_CURRICULUM,
  lessonProgress = {},
  submodulesProgress = {},
  activeLessonId,
  learnerProfile,
  onSelectLesson,
}) {
  const recommendation = useMemo(
    () =>
      computeJourneyRecommendation({
        curriculum,
        lessonProgress,
        submodulesProgress,
        learnerProfile,
        practiceStats: loadAppState().practiceStats || {},
      }),
    [curriculum, lessonProgress, submodulesProgress, learnerProfile]
  );

  const anchorId = recommendation?.lesson?.id || activeLessonId || curriculum?.lessons?.[0]?.id;
  const [selectedNodeId, setSelectedNodeId] = useState(anchorId);
  const [hoveredNodeId, setHoveredNodeId] = useState(null);
  const [isMobileSheetOpen, setIsMobileSheetOpen] = useState(false);

  const statusByLessonId = useMemo(() => {
    const map = {};
    (curriculum?.lessons || []).forEach((les) => {
      map[les.id] = getLessonJourneyStatus(les, curriculum, lessonProgress, submodulesProgress);
    });
    return map;
  }, [curriculum, lessonProgress, submodulesProgress]);

  const horizon = useMemo(
    () => buildHorizonTree(curriculum, anchorId, statusByLessonId),
    [curriculum, anchorId, statusByLessonId]
  );

  // Compute clean normalized SVG positions inside a fixed 1000 x 440 viewBox that fits the page
  const VB_W = 1000;
  const VB_H = 440;
  const NODE_W = 172;
  const NODE_H = 86;

  const { nodePositions, columnMeta } = useMemo(() => {
    const cols = horizon.columns;
    const pos = {};
    const meta = [];
    if (!cols.length) return { nodePositions: pos, columnMeta: meta };

    const padX = 24;
    const maxStepX = 205;
    const stepX =
      cols.length > 1
        ? Math.min(maxStepX, (VB_W - NODE_W - padX * 2) / (cols.length - 1))
        : 0;
    const totalW = (cols.length - 1) * stepX + NODE_W;
    const startX = (VB_W - totalW) / 2;

    cols.forEach((col, cIdx) => {
      const x = startX + cIdx * stepX;
      meta.push({
        hop: col.hop,
        label: col.label,
        centerPct: ((x + NODE_W / 2) / VB_W) * 100,
      });

      const count = col.nodes.length;
      const gapY = 18;
      const totalColH = count * NODE_H + Math.max(0, count - 1) * gapY;
      const startY = Math.max(16, (VB_H - totalColH) / 2);
      col.nodes.forEach((les, rIdx) => {
        pos[les.id] = {
          x,
          y: startY + rIdx * (NODE_H + gapY),
          hop: col.hop,
        };
      });
    });
    return { nodePositions: pos, columnMeta: meta };
  }, [horizon.columns]);

  const focusId = hoveredNodeId || selectedNodeId || anchorId;
  const selectedLesson = curriculum?.lessonById?.[selectedNodeId] || curriculum?.lessonById?.[anchorId];
  const selectedStatus = selectedLesson ? statusByLessonId[selectedLesson.id] : null;
  const selectedModule = selectedLesson ? curriculum?.moduleById?.[selectedLesson.module_id] : null;
  const selectedDomain = selectedModule ? curriculum?.domainById?.[selectedModule.domain_id] : null;

  const selectedDownstream = (horizon.childrenMap[selectedLesson?.id] || [])
    .map((id) => curriculum?.lessonById?.[id])
    .filter(Boolean);
  const selectedPrereqs = (selectedLesson?.prerequisiteLessonIds || [])
    .map((id) => curriculum?.lessonById?.[id])
    .filter(Boolean);

  const handleSelectNode = (lessonId) => {
    setSelectedNodeId(lessonId);
    setIsMobileSheetOpen(true);
  };

  return (
    <div className="learning-tree-page is-horizon-fit">
      {/* Top Question Banner: Where do I go from here? */}
      <section className="tree-hero-bar" aria-label="Where do I go from here?">
        <div className="tree-hero-left">
          <div className="tree-eyebrow">
            <GitFork size={13} />
            <span>LEARNING TREE // WHERE DO I GO FROM HERE?</span>
          </div>
          {recommendation?.lesson ? (
            <div className="tree-rec-row">
              <div>
                <span className="journey-rec-tag">
                  {recommendation.isPersonalised ? <Sparkles size={12} /> : <Compass size={12} />}
                  {recommendation.badge}
                </span>
                <h2>{recommendation.lesson.title}</h2>
                <p>{recommendation.reason}</p>
              </div>
              <div className="tree-rec-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => onSelectLesson?.(recommendation.lesson)}
                >
                  Start Lesson <ArrowRight size={14} />
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* Main Workspace: Fit-to-Page Horizon Tree + Contextual Inspector */}
      <div className="tree-workspace">
        <div className="tree-fit-stage">
          <div className="tree-horizon-headers">
            {columnMeta.map((col) => (
              <span
                key={col.hop}
                style={{ left: `${col.centerPct}%` }}
                className={`tree-col-label ${col.hop === 0 ? 'is-current' : ''} ${
                  col.hop > 1 ? 'is-fading' : ''
                }`}
              >
                {col.label}
              </span>
            ))}
          </div>

          <div className="tree-fit-canvas">
            <svg
              className="tree-fit-svg"
              viewBox={`0 0 ${VB_W} ${VB_H}`}
              preserveAspectRatio="xMidYMid meet"
              aria-hidden="true"
            >
              {horizon.edges.map((edge) => {
                const p1 = nodePositions[edge.from];
                const p2 = nodePositions[edge.to];
                if (!p1 || !p2) return null;

                const x1 = p1.x + NODE_W;
                const y1 = p1.y + NODE_H / 2;
                const x2 = p2.x;
                const y2 = p2.y + NODE_H / 2;
                const dx = Math.max(24, (x2 - x1) * 0.5);
                const d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;

                const isIncoming = edge.to === focusId;
                const isOutgoing = edge.from === focusId;
                const maxHop = Math.max(p1.hop, p2.hop);
                const opacity = isIncoming || isOutgoing ? 1 : maxHop >= 3 ? 0.15 : maxHop === 2 ? 0.35 : 0.6;

                return (
                  <path
                    key={edge.id}
                    d={d}
                    style={{ opacity }}
                    className={`tree-edge ${isIncoming ? 'is-incoming' : ''} ${
                      isOutgoing ? 'is-outgoing' : ''
                    }`}
                  />
                );
              })}
            </svg>

            <div className="tree-fit-nodes-layer">
              {horizon.columns.flatMap((col) =>
                col.nodes.map((les) => {
                  const pos = nodePositions[les.id];
                  if (!pos) return null;
                  const st = statusByLessonId[les.id];
                  const mod = curriculum?.moduleById?.[les.module_id];
                  const dom = mod ? curriculum?.domainById?.[mod.domain_id] : null;
                  const isAnchor = les.id === anchorId;
                  const isSelected = selectedNodeId === les.id;
                  const hopClass =
                    col.hop <= 0
                      ? 'hop-solid'
                      : col.hop === 1
                      ? 'hop-next'
                      : col.hop === 2
                      ? 'hop-ahead'
                      : 'hop-horizon';

                  return (
                    <button
                      key={les.id}
                      type="button"
                      style={{
                        left: `${(pos.x / VB_W) * 100}%`,
                        top: `${(pos.y / VB_H) * 100}%`,
                        width: `${(NODE_W / VB_W) * 100}%`,
                        height: `${(NODE_H / VB_H) * 100}%`,
                      }}
                      className={`tree-node tree-fit-node ${TIER_CLASS[st.tier]} ${hopClass} ${
                        isAnchor ? 'is-anchor-node' : ''
                      } ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => handleSelectNode(les.id)}
                      onMouseEnter={() => setHoveredNodeId(les.id)}
                      onMouseLeave={() => setHoveredNodeId(null)}
                    >
                      <div className="tree-node-head">
                        <span className="tree-node-domain">
                          {isAnchor ? 'YOU ARE HERE' : `0${dom?.sort_order || 1}`}
                        </span>
                        <span className={`journey-tier-pill ${TIER_CLASS[st.tier]}`}>
                          {st.tier}
                        </span>
                      </div>
                      <strong className="tree-node-title">{les.title}</strong>
                      <span className="tree-node-sub">{les.difficulty}</span>
                    </button>
                  );
                })
              )}
            </div>

            <div className="tree-horizon-fade-mask" aria-hidden="true" />
          </div>
        </div>

        {/* Desktop Side Panel / Mobile Bottom Sheet */}
        {selectedLesson && (
          <aside
            className={`tree-inspector ${isMobileSheetOpen ? 'is-sheet-open' : ''}`}
            aria-label="Selected Lesson Details"
          >
            <div className="tree-inspector-head">
              <span className="onboarding-kicker">
                0{selectedDomain?.sort_order || 1} // {selectedDomain?.title?.toUpperCase()}
              </span>
              <div className="tree-inspector-head-right">
                <span className={`journey-tier-pill ${TIER_CLASS[selectedStatus?.tier || 'Available']}`}>
                  {selectedStatus?.tier}
                </span>
                <button
                  type="button"
                  className="tree-sheet-close"
                  onClick={() => setIsMobileSheetOpen(false)}
                  aria-label="Close topic panel"
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            <h3>{selectedLesson.title}</h3>
            <p className="tree-inspector-mod">
              {selectedModule?.title} • {selectedLesson.difficulty}
            </p>

            {selectedLesson.assessment_criteria && (
              <p className="tree-inspector-desc">{selectedLesson.assessment_criteria}</p>
            )}

            <div className="tree-inspector-block">
              <span className="tree-inspector-label">
                REQUIRES ({selectedPrereqs.length})
              </span>
              {selectedPrereqs.length > 0 ? (
                <div className="tree-link-chips">
                  {selectedPrereqs.map((p) => {
                    const pTier = statusByLessonId[p.id]?.tier;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className={`tree-link-chip ${TIER_CLASS[pTier]}`}
                        onClick={() => handleSelectNode(p.id)}
                      >
                        ← {p.title}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="muted">Entry-point node (no prerequisites).</p>
              )}
            </div>

            <div className="tree-inspector-block">
              <span className="tree-inspector-label">
                UNLOCKS NEXT ({selectedDownstream.length})
              </span>
              {selectedDownstream.length > 0 ? (
                <div className="tree-link-chips">
                  {selectedDownstream.map((d) => {
                    const dTier = statusByLessonId[d.id]?.tier;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        className={`tree-link-chip ${TIER_CLASS[dTier]}`}
                        onClick={() => handleSelectNode(d.id)}
                      >
                        {d.title} →
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="muted">Terminal mastery node in this branch.</p>
              )}
            </div>

            <div className="tree-inspector-block">
              <span className="tree-inspector-label">
                <Layers size={12} /> CONCEPTS ({(selectedLesson.concepts || []).length})
              </span>
              <ul className="tree-concept-list">
                {(selectedLesson.concepts || []).map((c) => (
                  <li key={c.id}>{c.title}</li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              className="btn btn-primary tree-open-btn"
              onClick={() => onSelectLesson?.(selectedLesson)}
            >
              Open in Theory Library <ArrowRight size={15} />
            </button>
          </aside>
        )}
      </div>
    </div>
  );
}
