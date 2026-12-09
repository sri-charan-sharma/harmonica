// Authoritative, idempotent achievement evaluator.
// Badges are derived strictly from verified persisted mastery & creation records.

export const ACHIEVEMENT_CATALOG = [
  {
    id: 'first-resonance',
    title: 'First Resonance',
    represents: 'Your first real step from memorizing theory to hearing and applying it.',
    howEarned: 'Passed the knowledge check on your first Theory Library unit with at least 70%.',
    requirement: 'Complete 1 learning unit (score ≥ 70% on its knowledge check).',
    qualifies: (state) => countByStatus(state, ['completed', 'mastered']) >= 1,
  },
  {
    id: 'pure-precision',
    title: 'Pure Precision',
    represents: 'Complete command of a concept without relying on hints or guesswork.',
    howEarned: 'Achieved a 100% assessment score on a unit while using at most 1 hint.',
    requirement: 'Achieve Mastered status (100% score, ≤ 1 hint) on any unit.',
    qualifies: (state) => countByStatus(state, ['mastered']) >= 1,
  },
  {
    id: 'chord-architect',
    title: 'Chord Architect',
    represents: 'Hands-on voicing experimentation beyond guided lessons.',
    howEarned: 'Built and saved a custom chord voicing inside Module 2: Chord Lab.',
    requirement: 'Save at least 1 custom chord voicing in Chord Lab.',
    qualifies: (state) => (state.savedChords || []).length >= 1,
  },
  {
    id: 'harmonic-explorer',
    title: 'Harmonic Explorer',
    represents: 'Consistent progress across intervals, scales, and chord construction.',
    howEarned: 'Completed 5 or more Theory Library units through interactive practice.',
    requirement: 'Complete at least 5 learning units in Theory Library.',
    qualifies: (state) => countByStatus(state, ['completed', 'mastered']) >= 5,
  },
  {
    id: 'theory-maestro',
    title: 'Theory Maestro',
    represents: 'Full mastery of Harmonica’s core harmonic foundation.',
    howEarned: 'Mastered all 9 Theory Library units with 100% assessment accuracy.',
    requirement: 'Master all 9 units in Module 1: Theory Library.',
    qualifies: (state) => countByStatus(state, ['mastered']) >= 9,
  },
];

function countByStatus(state, statuses) {
  const map = state.submodules || {};
  return Object.values(map).filter((entry) => statuses.includes(entry?.status)).length;
}

/**
 * Idempotently reconciles earnedAchievements against current persisted state.
 * Keyed by achievement.id so repeating a requirement never creates duplicate badges.
 */
export function reconcileAchievements(state) {
  const existing = state.earnedAchievements || {};
  const nextEarned = { ...existing };
  let changed = false;

  for (const def of ACHIEVEMENT_CATALOG) {
    const alreadyEarned = Boolean(nextEarned[def.id]);
    if (!alreadyEarned && def.qualifies(state)) {
      nextEarned[def.id] = {
        id: def.id,
        earnedAt: new Date().toISOString(),
      };
      changed = true;
    }
  }

  return { earnedAchievements: nextEarned, changed };
}

export function getAchievementsView(state) {
  const earnedMap = state.earnedAchievements || {};
  const earned = [];
  const locked = [];

  for (const def of ACHIEVEMENT_CATALOG) {
    const record = earnedMap[def.id];
    if (record) {
      earned.push({
        id: def.id,
        title: def.title,
        represents: def.represents,
        howEarned: def.howEarned,
        requirement: def.requirement,
        earnedAt: record.earnedAt,
        earned: true,
      });
    } else {
      locked.push({
        id: def.id,
        title: def.title,
        represents: def.represents,
        howEarned: def.howEarned,
        requirement: def.requirement,
        earned: false,
      });
    }
  }

  return { earned, locked };
}

