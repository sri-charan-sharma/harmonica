import React from 'react';
import { Award, CheckCircle2, CircleDashed, Zap } from 'lucide-react';

const STATUS_META = {
  not_started: { label: 'Not Started', Icon: CircleDashed, cls: 'is-not-started' },
  in_progress: { label: 'In Progress', Icon: Zap, cls: 'is-in-progress' },
  completed: { label: 'Completed', Icon: CheckCircle2, cls: 'is-completed' },
  mastered: { label: 'Mastered', Icon: Award, cls: 'is-mastered' },
};

export default function MasteryBadge({ status = 'not_started', compact = false }) {
  const meta = STATUS_META[status] || STATUS_META.not_started;
  const { Icon } = meta;
  return (
    <span className={`mastery-badge ${meta.cls} ${compact ? 'is-compact' : ''}`}>
      <Icon size={compact ? 12 : 13} />
      <span>{meta.label}</span>
    </span>
  );
}

export function RankBadge({ rankInfo }) {
  if (!rankInfo) return null;
  return (
    <span className={`rank-badge tier-${rankInfo.tier}`} title={`${rankInfo.masteredCount} mastered • ${rankInfo.completedCount} completed`}>
      <Award size={13} />
      <span>{rankInfo.rank}</span>
    </span>
  );
}

