import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function ensureUuid(id) {
  if (typeof id === 'string' && UUID_REGEX.test(id)) return id;
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

let syncTimer = null;
let pendingSync = null;
let activeSyncEpoch = 0;

export function cancelCloudSync() {
  activeSyncEpoch += 1;
  if (syncTimer) {
    clearTimeout(syncTimer);
    syncTimer = null;
  }
  pendingSync = null;
}

export async function flushCloudSync(expectedUserId) {
  if (syncTimer) {
    clearTimeout(syncTimer);
    syncTimer = null;
  }
  if (!pendingSync) return;
  const { userId, state, epoch } = pendingSync;
  pendingSync = null;
  if (expectedUserId && userId !== expectedUserId) return;
  if (epoch !== activeSyncEpoch) return;
  try {
    await pushStateToSupabase(userId, state);
  } catch {
    // Ignore transient network errors on flush
  }
}

export function scheduleCloudSync(userId, state) {
  if (!isSupabaseConfigured || !supabase || !UUID_REGEX.test(userId || '')) return;
  if (syncTimer) clearTimeout(syncTimer);

  const epoch = activeSyncEpoch;
  pendingSync = { userId, state, epoch };

  syncTimer = setTimeout(() => {
    syncTimer = null;
    if (!pendingSync || pendingSync.epoch !== activeSyncEpoch) return;
    const payload = pendingSync;
    pendingSync = null;
    pushStateToSupabase(payload.userId, payload.state).catch(() => {
      // Keep local cache intact if offline or transient network error
    });
  }, 350);
}

async function pushStateToSupabase(userId, state) {
  if (!supabase || !UUID_REGEX.test(userId || '')) return;

  const ops = [];

  // 1. Profile preferences (theme + custom key colors + learner onboarding)
  if (state.preferences) {
    const cleanKeyColors = { ...(state.preferences.keyColors || {}) };
    delete cleanKeyColors.__learnerProfile;
    const lp = state.preferences.learnerProfile;

    ops.push(
      supabase.from('profiles').update({
        theme: state.preferences.theme || 'dark',
        key_colors:
          lp && (lp.onboardingCompleted || lp.skillLevel || lp.instruments?.length || lp.learningGoals?.length)
            ? { ...cleanKeyColors, __learnerProfile: lp }
            : cleanKeyColors,
      }).eq('id', userId)
    );

    if (lp && (lp.onboardingCompleted || lp.skillLevel || lp.instruments?.length || lp.learningGoals?.length)) {
      ops.push(
        supabase
          .from('profiles')
          .update({
            skill_level: lp.skillLevel || null,
            instruments: Array.isArray(lp.instruments) ? lp.instruments : [],
            learning_goals: Array.isArray(lp.learningGoals) ? lp.learningGoals : [],
            onboarding_completed: Boolean(lp.onboardingCompleted),
            onboarding_completed_at: lp.onboardingCompletedAt || null,
            adaptive_profile: lp.adaptiveProfile || {},
          })
          .eq('id', userId)
          .then(() => null)
          .catch(() => null)
      );
    }
  }

  // 2. Submodule progress (embed __songInteractions mirror inside exercise_attempts for backwards compatibility)
  const subEntries = Object.entries(state.submodules || {});
  if (subEntries.length > 0) {
    const rows = subEntries.map(([submoduleId, sub]) => {
      const cleanResults = { ...(sub.exerciseResults || {}) };
      if (sub.songInteractions && Object.keys(sub.songInteractions).length > 0) {
        cleanResults.__songInteractions = sub.songInteractions;
      }
      return {
        user_id: userId,
        submodule_id: submoduleId,
        status: sub.status || 'not_started',
        best_score: sub.bestScore || 0,
        attempts: sub.attempts || 0,
        demo_interacted: Boolean(sub.demoInteracted),
        exercise_attempts: cleanResults,
        updated_at: new Date().toISOString(),
      };
    });
    ops.push(supabase.from('submodule_progress').upsert(rows, { onConflict: 'user_id,submodule_id' }));
  }

  // 2b. Dedicated song_progress table (unique per user_id, submodule_id, song_id)
  const songRows = [];
  subEntries.forEach(([submoduleId, sub]) => {
    Object.entries(sub.songInteractions || {}).forEach(([songId, entry]) => {
      if (entry?.songPlayed || entry?.chordsExplored) {
        songRows.push({
          user_id: userId,
          submodule_id: submoduleId,
          song_id: songId,
          song_played: Boolean(entry.songPlayed),
          chords_explored: Boolean(entry.chordsExplored),
          updated_at: new Date().toISOString(),
        });
      }
    });
  });
  if (songRows.length > 0) {
    ops.push(
      supabase
        .from('song_progress')
        .upsert(songRows, { onConflict: 'user_id,submodule_id,song_id' })
        .then(() => null)
        .catch(() => null)
    );
  }

  // 2c. Comprehensive curriculum lesson_progress (per user_id, lesson_id)
  const lessonProgEntries = Object.entries(state.lessonProgress || {});
  if (lessonProgEntries.length > 0) {
    const lpRows = lessonProgEntries.map(([lessonId, lp]) => ({
      user_id: userId,
      lesson_id: lessonId,
      status: lp.status || 'not_started',
      best_score: lp.bestScore || 0,
      attempts: lp.attempts || 0,
      completed_at: lp.completedAt || null,
      updated_at: new Date().toISOString(),
    }));
    ops.push(
      supabase
        .from('lesson_progress')
        .upsert(lpRows, { onConflict: 'user_id,lesson_id' })
        .then(() => null)
        .catch(() => null)
    );
  }

  // 3. Idempotent achievements
  const achEntries = Object.entries(state.earnedAchievements || {});
  if (achEntries.length > 0) {
    const rows = achEntries.map(([achievementId, earnedAt]) => ({
      user_id: userId,
      achievement_id: achievementId,
      earned_at: typeof earnedAt === 'string' ? earnedAt : new Date().toISOString(),
    }));
    ops.push(supabase.from('user_achievements').upsert(rows, { onConflict: 'user_id,achievement_id' }));
  }

  // 4. Practice stats & streak stack
  if (state.practiceStats) {
    const ps = state.practiceStats;
    ops.push(
      supabase.from('practice_stats').upsert(
        {
          user_id: userId,
          current_streak: ps.currentStreak || 0,
          best_streak_stack: Array.isArray(ps.bestStreakStack) && ps.bestStreakStack.length ? ps.bestStreakStack : [0],
          total_answered: ps.totalAnswered || 0,
          total_correct: ps.totalCorrect || 0,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      )
    );
  }

  // 5. Saved chords (upsert current list, remove deleted ones)
  const chords = state.savedChords || [];
  const chordIds = chords.map((c) => ensureUuid(c.id));
  if (chords.length > 0) {
    const chordRows = chords.map((c, idx) => ({
      id: chordIds[idx],
      user_id: userId,
      symbol: c.symbol || 'Chord',
      name: c.name || null,
      midi_notes: c.midiNotes || c.notes || [],
      voicing_style: c.voicingStyle || null,
      inversion: c.inversion || 0,
    }));
    ops.push(supabase.from('saved_chords').upsert(chordRows, { onConflict: 'id' }));
  }

  // 6. Saved progressions
  const progs = state.savedProgressions || [];
  const progIds = progs.map((p) => ensureUuid(p.id));
  if (progs.length > 0) {
    const progRows = progs.map((p, idx) => ({
      id: progIds[idx],
      user_id: userId,
      title: p.title || 'Progression',
      root_pc: p.rootPc ?? 0,
      bpm: p.bpm ?? 96,
      bars: p.bars || [],
    }));
    ops.push(supabase.from('saved_progressions').upsert(progRows, { onConflict: 'id' }));
  }

  await Promise.all(ops);

  // Clean up deleted saved chords/progressions if any were removed locally
  const { data: remoteChords } = await supabase.from('saved_chords').select('id').eq('user_id', userId);
  if (remoteChords) {
    const keepSet = new Set(chordIds);
    const toDelete = remoteChords.map((r) => r.id).filter((id) => !keepSet.has(id));
    if (toDelete.length > 0) {
      await supabase.from('saved_chords').delete().in('id', toDelete);
    }
  }

  const { data: remoteProgs } = await supabase.from('saved_progressions').select('id').eq('user_id', userId);
  if (remoteProgs) {
    const keepSet = new Set(progIds);
    const toDelete = remoteProgs.map((r) => r.id).filter((id) => !keepSet.has(id));
    if (toDelete.length > 0) {
      await supabase.from('saved_progressions').delete().in('id', toDelete);
    }
  }
}

export async function hydrateUserFromSupabase(user, localState) {
  if (!isSupabaseConfigured || !supabase || !UUID_REGEX.test(user?.id || '')) {
    return null;
  }

  const startEpoch = activeSyncEpoch;

  try {
    const [profileRes, progRes, achRes, chordsRes, progsRes, statsRes, songProgRes, lessonProgRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
      supabase.from('submodule_progress').select('*').eq('user_id', user.id),
      supabase.from('user_achievements').select('*').eq('user_id', user.id),
      supabase.from('saved_chords').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
      supabase.from('saved_progressions').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
      supabase.from('practice_stats').select('*').eq('user_id', user.id).maybeSingle(),
      supabase.from('song_progress').select('*').eq('user_id', user.id).then((r) => r).catch(() => ({ data: null })),
      supabase.from('lesson_progress').select('*').eq('user_id', user.id).then((r) => r).catch(() => ({ data: null })),
    ]);

    // Guard against account switch / logout while request was in flight
    if (startEpoch !== activeSyncEpoch) {
      return null;
    }

    // Ensure profile row exists
    if (!profileRes.data) {
      await supabase.from('profiles').upsert({
        id: user.id,
        name: user.name || 'Musician',
        theme: localState.preferences?.theme || 'dark',
        key_colors: localState.preferences?.keyColors || {},
      });
    }

    // Build songInteractions map from dedicated song_progress rows (if table exists)
    const remoteSongsBySub = {};
    (songProgRes?.data || []).forEach((row) => {
      if (!remoteSongsBySub[row.submodule_id]) {
        remoteSongsBySub[row.submodule_id] = {};
      }
      remoteSongsBySub[row.submodule_id][row.song_id] = {
        songPlayed: Boolean(row.song_played),
        chordsExplored: Boolean(row.chords_explored),
      };
    });

    const nextSubmodules = { ...(localState.submodules || {}) };
    (progRes.data || []).forEach((row) => {
      const rawResults = { ...(row.exercise_attempts || {}) };
      const mirroredSongs = rawResults.__songInteractions || {};
      delete rawResults.__songInteractions;

      const localSongs = nextSubmodules[row.submodule_id]?.songInteractions || {};
      const tableSongs = remoteSongsBySub[row.submodule_id] || {};
      const mergedSongs = {};
      const allSongIds = new Set([
        ...Object.keys(localSongs),
        ...Object.keys(mirroredSongs),
        ...Object.keys(tableSongs),
      ]);
      allSongIds.forEach((sid) => {
        mergedSongs[sid] = {
          songPlayed: Boolean(
            localSongs[sid]?.songPlayed || mirroredSongs[sid]?.songPlayed || tableSongs[sid]?.songPlayed
          ),
          chordsExplored: Boolean(
            localSongs[sid]?.chordsExplored || mirroredSongs[sid]?.chordsExplored || tableSongs[sid]?.chordsExplored
          ),
        };
      });

      nextSubmodules[row.submodule_id] = {
        status: row.status,
        bestScore: row.best_score,
        lastScore: row.best_score,
        attempts: row.attempts,
        demoInteracted: row.demo_interacted,
        exerciseResults: rawResults,
        songInteractions: mergedSongs,
        hintsUsed: 0,
        completedAt: row.status === 'completed' || row.status === 'mastered' ? row.updated_at : null,
        masteredAt: row.status === 'mastered' ? row.updated_at : null,
      };
    });

    // Also merge any song_progress rows for submodules that didn't have a submodule_progress row yet
    Object.entries(remoteSongsBySub).forEach(([subId, tableSongs]) => {
      if (nextSubmodules[subId]) return;
      nextSubmodules[subId] = {
        status: 'in_progress',
        bestScore: 0,
        lastScore: 0,
        attempts: 0,
        demoInteracted: false,
        exerciseResults: {},
        songInteractions: tableSongs,
        hintsUsed: 0,
        completedAt: null,
        masteredAt: null,
      };
    });

    const nextAchievements = { ...(localState.earnedAchievements || {}) };
    (achRes.data || []).forEach((row) => {
      nextAchievements[row.achievement_id] = row.earned_at;
    });

    const remoteChords = (chordsRes.data || []).map((row) => ({
      id: row.id,
      symbol: row.symbol,
      name: row.name,
      midiNotes: row.midi_notes || [],
      voicingStyle: row.voicing_style || 'close',
      inversion: row.inversion || 0,
      createdAt: row.created_at,
    }));

    const remoteProgs = (progsRes.data || []).map((row) => ({
      id: row.id,
      title: row.title,
      rootPc: row.root_pc ?? 0,
      bpm: row.bpm ?? 96,
      bars: row.bars || [],
      createdAt: row.created_at,
    }));

    const remoteStats = statsRes.data
      ? {
          ...(localState.practiceStats || {}),
          currentStreak: statsRes.data.current_streak || 0,
          bestStreakStack: statsRes.data.best_streak_stack || [0],
          bestStreak: Math.max(...(statsRes.data.best_streak_stack || [0])),
          totalAnswered: statsRes.data.total_answered || 0,
          totalCorrect: statsRes.data.total_correct || 0,
        }
      : localState.practiceStats;

    const localLearner = localState.preferences?.learnerProfile || {};
    const rawKeyColors = { ...(profileRes.data?.key_colors || {}) };
    const mirroredLearner =
      rawKeyColors.__learnerProfile && typeof rawKeyColors.__learnerProfile === 'object'
        ? rawKeyColors.__learnerProfile
        : {};
    delete rawKeyColors.__learnerProfile;

    const remoteLearner = profileRes.data
      ? {
          skillLevel:
            profileRes.data.skill_level ?? mirroredLearner.skillLevel ?? localLearner.skillLevel ?? null,
          instruments: Array.isArray(profileRes.data.instruments)
            ? profileRes.data.instruments
            : Array.isArray(mirroredLearner.instruments)
            ? mirroredLearner.instruments
            : localLearner.instruments || [],
          learningGoals: Array.isArray(profileRes.data.learning_goals)
            ? profileRes.data.learning_goals
            : Array.isArray(mirroredLearner.learningGoals)
            ? mirroredLearner.learningGoals
            : localLearner.learningGoals || [],
          onboardingCompleted: Boolean(
            profileRes.data.onboarding_completed ||
              mirroredLearner.onboardingCompleted ||
              localLearner.onboardingCompleted
          ),
          onboardingCompletedAt:
            profileRes.data.onboarding_completed_at ||
            mirroredLearner.onboardingCompletedAt ||
            localLearner.onboardingCompletedAt ||
            null,
          adaptiveProfile:
            profileRes.data.adaptive_profile && Object.keys(profileRes.data.adaptive_profile).length > 0
              ? profileRes.data.adaptive_profile
              : mirroredLearner.adaptiveProfile && Object.keys(mirroredLearner.adaptiveProfile).length > 0
              ? mirroredLearner.adaptiveProfile
              : localLearner.adaptiveProfile || {},
        }
      : localLearner;

    const nextPreferences = {
      ...localState.preferences,
      ...(profileRes.data
        ? {
            theme: profileRes.data.theme || localState.preferences?.theme || 'dark',
            keyColors: {
              ...(localState.preferences?.keyColors || {}),
              ...rawKeyColors,
            },
          }
        : {}),
      learnerProfile: remoteLearner,
    };

    const nextLessonProgress = { ...(localState.lessonProgress || {}) };
    (lessonProgRes?.data || []).forEach((row) => {
      const prev = nextLessonProgress[row.lesson_id] || {};
      const rank = { not_started: 0, in_progress: 1, completed: 2, mastered: 3 };
      const bestStatus =
        (rank[row.status] || 0) >= (rank[prev.status] || 0) ? row.status : prev.status;
      nextLessonProgress[row.lesson_id] = {
        status: bestStatus || 'not_started',
        bestScore: Math.max(row.best_score || 0, prev.bestScore || 0),
        attempts: Math.max(row.attempts || 0, prev.attempts || 0),
        completedAt: row.completed_at || prev.completedAt || null,
      };
    });

    return {
      ...localState,
      submodules: nextSubmodules,
      lessonProgress: nextLessonProgress,
      earnedAchievements: nextAchievements,
      savedChords: remoteChords.length > 0 ? remoteChords : localState.savedChords,
      savedProgressions: remoteProgs.length > 0 ? remoteProgs : localState.savedProgressions,
      practiceStats: remoteStats,
      preferences: nextPreferences,
    };
  } catch {
    return null;
  }
}
