// Per-user LocalStorage persistence for Harmonica mastery, exercises, and saved music.
import { getSessionUser } from './auth';
import { reconcileAchievements } from '../services/achievementService';
import { ensureUuid, scheduleCloudSync } from '../services/supabaseSync';

const LEGACY_KEY = 'harmonia_progress_v2';
const STORAGE_PREFIX = 'harmonia_progress_v3_';

export const DEFAULT_KEY_COLORS = {
  root: '#fbbf24',
  guide: '#38bdf8',
  fifth: '#818cf8',
  seventh: '#c084fc',
  extension: '#34d399',
  bass: '#fb7185',
};

export const DEFAULT_SUBMODULE_STATE = {
  status: 'not_started', // 'not_started' | 'in_progress' | 'completed' | 'mastered'
  demoInteracted: false,
  attempts: 0,
  bestScore: 0,
  lastScore: 0,
  hintsUsed: 0,
  exerciseResults: {},
  songInteractions: {},
  completedAt: null,
  masteredAt: null,
};

function getStorageKey() {
  const user = getSessionUser();
  return `${STORAGE_PREFIX}${user?.id || 'guest'}`;
}

function getDefaultState() {
  return {
    currentPosition: {
      lessonId: 'intervals',
      submoduleId: 'intervals-1-steps',
      step: 'concept', // 'concept' | 'demo' | 'practice' | 'check'
    },
    submodules: {},
    lessonProgress: {},
    earnedAchievements: {},
    practiceStats: {
      totalAnswered: 0,
      totalCorrect: 0,
      currentStreak: 0,
      bestStreak: 0,
      bestStreakStack: [0],
      byMode: {},
    },
    savedProgressions: [],
    savedChords: [],
    preferences: {
      rootPc: 0,
      preferFlat: false,
      theme: 'dark',
      keyColors: DEFAULT_KEY_COLORS,
      learnerProfile: {
        skillLevel: null,
        instruments: [],
        learningGoals: [],
        onboardingCompleted: false,
        onboardingCompletedAt: null,
        adaptiveProfile: {
          selfReportedLevel: null,
          recommendedTempoBpm: 90,
          hintPolicy: 'standard',
          focusAreas: [],
          accessRestricted: false,
        },
      },
    },
  };
}

export function loadAppState() {
  const defaults = getDefaultState();
  const key = getStorageKey();

  try {
    let raw = window.localStorage.getItem(key);
    // One-time migration of preferences & saved creations from v2
    if (!raw) {
      const legacyRaw = window.localStorage.getItem(LEGACY_KEY);
      if (legacyRaw) {
        const legacy = JSON.parse(legacyRaw);
        const migrated = {
          ...defaults,
          savedProgressions: legacy.savedProgressions || [],
          savedChords: legacy.savedChords || [],
          preferences: {
            ...defaults.preferences,
            ...(legacy.preferences || {}),
            keyColors: {
              ...DEFAULT_KEY_COLORS,
              ...(legacy.preferences?.keyColors || {}),
            },
          },
        };
        window.localStorage.setItem(key, JSON.stringify(migrated));
        return migrated;
      }
      return defaults;
    }

    const parsed = JSON.parse(raw);
    const hydrated = {
      ...defaults,
      ...parsed,
      currentPosition: {
        ...defaults.currentPosition,
        ...(parsed.currentPosition || {}),
      },
      submodules: parsed.submodules || {},
      earnedAchievements: parsed.earnedAchievements || {},
      practiceStats: {
        ...defaults.practiceStats,
        ...(parsed.practiceStats || {}),
        byMode: parsed.practiceStats?.byMode || {},
      },
      preferences: {
        ...defaults.preferences,
        ...(parsed.preferences || {}),
        keyColors: {
          ...DEFAULT_KEY_COLORS,
          ...(parsed.preferences?.keyColors || {}),
        },
      },
    };
    const { earnedAchievements, changed } = reconcileAchievements(hydrated);
    if (changed) {
      const synced = { ...hydrated, earnedAchievements };
      window.localStorage.setItem(key, JSON.stringify(synced));
      return synced;
    }
    return hydrated;
  } catch {
    return defaults;
  }
}

export function saveAppState(nextState, { skipCloudSync = false } = {}) {
  try {
    const { earnedAchievements } = reconcileAchievements(nextState);
    const finalState = { ...nextState, earnedAchievements };
    window.localStorage.setItem(getStorageKey(), JSON.stringify(finalState));
    if (!skipCloudSync) {
      const user = getSessionUser();
      if (user?.id) {
        scheduleCloudSync(user.id, finalState);
      }
    }
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function getSubmoduleState(submodulesMap, submoduleId) {
  return {
    ...DEFAULT_SUBMODULE_STATE,
    ...(submodulesMap?.[submoduleId] || {}),
    exerciseResults: submodulesMap?.[submoduleId]?.exerciseResults || {},
    songInteractions: submodulesMap?.[submoduleId]?.songInteractions || {},
  };
}

export function isSubmoduleDone(submodulesMap, submoduleId) {
  const st = getSubmoduleState(submodulesMap, submoduleId).status;
  return st === 'completed' || st === 'mastered';
}

export function isSubmoduleUnlocked(submodulesMap, submodule, titleById = {}) {
  const prereqs = submodule?.prerequisites || [];
  if (!prereqs.length) {
    return { unlocked: true, reason: '' };
  }
  const missing = prereqs.filter((reqId) => !isSubmoduleDone(submodulesMap, reqId));
  if (!missing.length) {
    return { unlocked: true, reason: '' };
  }
  const missingNames = missing.map((id) => titleById[id] || id).join(', ');
  return {
    unlocked: false,
    reason: `Complete "${missingNames}" (pass its knowledge check) to unlock.`,
  };
}

export function saveCurrentPosition(partialPos) {
  const state = loadAppState();
  const nextPos = { ...state.currentPosition, ...partialPos };
  saveAppState({ ...state, currentPosition: nextPos });
  return nextPos;
}

export function markSubmoduleDemoInteracted(submoduleId) {
  const state = loadAppState();
  const prev = getSubmoduleState(state.submodules, submoduleId);
  const nextStatus = prev.status === 'not_started' ? 'in_progress' : prev.status;
  const nextSubmodules = {
    ...state.submodules,
    [submoduleId]: {
      ...prev,
      demoInteracted: true,
      status: nextStatus,
    },
  };
  saveAppState({ ...state, submodules: nextSubmodules });
  return nextSubmodules;
}

export function recordSongInteraction(submoduleId, songId, kind) {
  const state = loadAppState();
  const prev = getSubmoduleState(state.submodules, submoduleId);
  const prevInteractions = prev.songInteractions || {};
  const prevSong = prevInteractions[songId] || { songPlayed: false, chordsExplored: false };
  const field = kind === 'song' ? 'songPlayed' : 'chordsExplored';

  if (prevSong[field]) {
    return state.submodules;
  }

  const nextStatus = prev.status === 'not_started' ? 'in_progress' : prev.status;
  const nextSubmodules = {
    ...state.submodules,
    [submoduleId]: {
      ...prev,
      status: nextStatus,
      songInteractions: {
        ...prevInteractions,
        [songId]: {
          ...prevSong,
          [field]: true,
        },
      },
    },
  };
  saveAppState({ ...state, submodules: nextSubmodules });
  return nextSubmodules;
}

export function getSongsCompletion(songInteractions = {}, songs = []) {
  const totalCount = songs.length;
  let completedCount = 0;
  const bySongId = {};

  songs.forEach((s) => {
    const key = s.songId || s.id;
    const entry = songInteractions?.[key] || { songPlayed: false, chordsExplored: false };
    const done = Boolean(entry.songPlayed && entry.chordsExplored);
    if (done) completedCount += 1;
    bySongId[key] = {
      songPlayed: Boolean(entry.songPlayed),
      chordsExplored: Boolean(entry.chordsExplored),
      done,
    };
  });

  return {
    completedCount,
    totalCount,
    allCompleted: totalCount === 0 || completedCount >= totalCount,
    bySongId,
  };
}

export function recordExerciseAttempt(submoduleId, exerciseId, { passed, answer, usedHint = false }) {
  const state = loadAppState();
  const prev = getSubmoduleState(state.submodules, submoduleId);
  const prevEx = prev.exerciseResults[exerciseId] || { passed: false, attempts: 0, lastAnswer: null };

  const nextExerciseResults = {
    ...prev.exerciseResults,
    [exerciseId]: {
      passed: prevEx.passed || passed,
      attempts: prevEx.attempts + 1,
      lastAnswer: answer,
    },
  };

  const nextStatus = prev.status === 'not_started' ? 'in_progress' : prev.status;
  const nextSubmodules = {
    ...state.submodules,
    [submoduleId]: {
      ...prev,
      status: nextStatus,
      attempts: prev.attempts + 1,
      hintsUsed: prev.hintsUsed + (usedHint ? 1 : 0),
      exerciseResults: nextExerciseResults,
    },
  };

  saveAppState({ ...state, submodules: nextSubmodules });
  return nextSubmodules;
}

export function finalizeSubmoduleAssessment(
  submoduleId,
  { scorePercent, hintsUsedInSession = 0, minPassPercent = 70, masteryPercent = 100 }
) {
  const state = loadAppState();
  const prev = getSubmoduleState(state.submodules, submoduleId);
  const bestScore = Math.max(prev.bestScore, scorePercent);
  const passed = scorePercent >= minPassPercent;
  const mastered = scorePercent >= masteryPercent && hintsUsedInSession <= 1;

  let nextStatus = prev.status;
  if (prev.status === 'not_started') {
    nextStatus = 'in_progress';
  }
  if (passed && nextStatus !== 'mastered') {
    nextStatus = 'completed';
  }
  if (mastered) {
    nextStatus = 'mastered';
  }

  const now = new Date().toISOString();
  const nextSubmodules = {
    ...state.submodules,
    [submoduleId]: {
      ...prev,
      status: nextStatus,
      lastScore: scorePercent,
      bestScore,
      completedAt: passed && !prev.completedAt ? now : prev.completedAt,
      masteredAt: mastered && !prev.masteredAt ? now : prev.masteredAt,
    },
  };

  saveAppState({ ...state, submodules: nextSubmodules });
  return nextSubmodules;
}

export function recordCurriculumLessonProgress(lessonId, { status = 'completed', bestScore = 100, attempts } = {}) {
  const state = loadAppState();
  const prev = state.lessonProgress?.[lessonId] || {
    status: 'not_started',
    bestScore: 0,
    attempts: 0,
    completedAt: null,
  };
  const rank = { not_started: 0, in_progress: 1, completed: 2, mastered: 3 };
  const nextStatus = (rank[status] || 0) >= (rank[prev.status] || 0) ? status : prev.status;
  const now = new Date().toISOString();

  const nextLessonProgress = {
    ...(state.lessonProgress || {}),
    [lessonId]: {
      status: nextStatus,
      bestScore: Math.max(prev.bestScore || 0, bestScore || 0),
      attempts: typeof attempts === 'number' ? attempts : (prev.attempts || 0) + 1,
      completedAt:
        (nextStatus === 'completed' || nextStatus === 'mastered') && !prev.completedAt
          ? now
          : prev.completedAt,
    },
  };

  saveAppState({ ...state, lessonProgress: nextLessonProgress });
  return nextLessonProgress;
}

export function getMusicianRank(submodulesMap, totalSubmodules) {
  const values = Object.values(submodulesMap || {});
  const masteredCount = values.filter((s) => s.status === 'mastered').length;
  const completedCount = values.filter((s) => s.status === 'completed' || s.status === 'mastered').length;
  const ratio = totalSubmodules > 0 ? (completedCount + masteredCount * 0.5) / (totalSubmodules * 1.5) : 0;

  if (masteredCount >= totalSubmodules && totalSubmodules > 0) {
    return { rank: 'Maestro', tier: 'maestro', completedCount, masteredCount };
  }
  if (ratio >= 0.65) {
    return { rank: 'Harmonist', tier: 'harmonist', completedCount, masteredCount };
  }
  if (ratio >= 0.35) {
    return { rank: 'Tonalist', tier: 'tonalist', completedCount, masteredCount };
  }
  if (completedCount >= 1) {
    return { rank: 'Listener', tier: 'listener', completedCount, masteredCount };
  }
  return { rank: 'Initiate', tier: 'initiate', completedCount, masteredCount };
}

export function savePreferences(partialPrefs) {
  const state = loadAppState();
  saveAppState({
    ...state,
    preferences: {
      ...state.preferences,
      ...partialPrefs,
    },
  });
}

export function saveCustomProgression(item) {
  const state = loadAppState();
  const itemWithUuid = { ...item, id: ensureUuid(item.id) };
  const next = [itemWithUuid, ...state.savedProgressions].slice(0, 20);
  state.savedProgressions = next;
  saveAppState(state);
  return next;
}

export function deleteCustomProgression(id) {
  const state = loadAppState();
  state.savedProgressions = state.savedProgressions.filter((p) => p.id !== id);
  saveAppState(state);
  return state.savedProgressions;
}

export function saveLabChord(item) {
  const state = loadAppState();
  const itemWithUuid = { ...item, id: ensureUuid(item.id) };
  const next = [itemWithUuid, ...(state.savedChords || [])].slice(0, 16);
  state.savedChords = next;
  saveAppState(state);
  return next;
}

export function deleteLabChord(id) {
  const state = loadAppState();
  state.savedChords = (state.savedChords || []).filter((c) => c.id !== id);
  saveAppState(state);
  return state.savedChords;
}

export function recordPracticeResult(modeId, isCorrect) {
  const state = loadAppState();
  const prev = state.practiceStats || {
    totalAnswered: 0,
    totalCorrect: 0,
    currentStreak: 0,
    bestStreak: 0,
    bestStreakStack: [0],
    byMode: {},
  };
  const prevMode = prev.byMode[modeId] || { answered: 0, correct: 0 };
  const nextStreak = isCorrect ? prev.currentStreak + 1 : 0;

  // Stack memory for best streak: if currentStreak beats top of stack, pop & push new best
  const stack = Array.isArray(prev.bestStreakStack) && prev.bestStreakStack.length
    ? [...prev.bestStreakStack]
    : [prev.bestStreak || 0];
  const currentBest = stack[stack.length - 1];
  if (nextStreak > currentBest) {
    stack.pop();
    stack.push(nextStreak);
  }
  const nextBest = stack[stack.length - 1];

  const nextPracticeStats = {
    totalAnswered: prev.totalAnswered + 1,
    totalCorrect: prev.totalCorrect + (isCorrect ? 1 : 0),
    currentStreak: nextStreak,
    bestStreak: nextBest,
    bestStreakStack: stack,
    byMode: {
      ...prev.byMode,
      [modeId]: {
        answered: prevMode.answered + 1,
        correct: prevMode.correct + (isCorrect ? 1 : 0),
      },
    },
  };

  saveAppState({ ...state, practiceStats: nextPracticeStats });
  return nextPracticeStats;
}
