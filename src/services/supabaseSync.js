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

export function scheduleCloudSync(userId, state) {
  if (!isSupabaseConfigured || !supabase || !UUID_REGEX.test(userId || '')) return;
  if (syncTimer) clearTimeout(syncTimer);

  syncTimer = setTimeout(() => {
    syncTimer = null;
    pushStateToSupabase(userId, state).catch(() => {
      // Keep local cache intact if offline or transient network error
    });
  }, 500);
}

async function pushStateToSupabase(userId, state) {
  if (!supabase || !UUID_REGEX.test(userId || '')) return;

  const ops = [];

  // 1. Profile preferences (theme + custom key colors)
  if (state.preferences) {
    ops.push(
      supabase.from('profiles').update({
        theme: state.preferences.theme || 'dark',
        key_colors: state.preferences.keyColors || {},
      }).eq('id', userId)
    );
  }

  // 2. Submodule progress
  const subEntries = Object.entries(state.submodules || {});
  if (subEntries.length > 0) {
    const rows = subEntries.map(([submoduleId, sub]) => ({
      user_id: userId,
      submodule_id: submoduleId,
      status: sub.status || 'not_started',
      best_score: sub.bestScore || 0,
      attempts: sub.attempts || 0,
      demo_interacted: Boolean(sub.demoInteracted),
      exercise_attempts: sub.exerciseResults || {},
      updated_at: new Date().toISOString(),
    }));
    ops.push(supabase.from('submodule_progress').upsert(rows, { onConflict: 'user_id,submodule_id' }));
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

  try {
    const [profileRes, progRes, achRes, chordsRes, progsRes, statsRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
      supabase.from('submodule_progress').select('*').eq('user_id', user.id),
      supabase.from('user_achievements').select('*').eq('user_id', user.id),
      supabase.from('saved_chords').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
      supabase.from('saved_progressions').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
      supabase.from('practice_stats').select('*').eq('user_id', user.id).maybeSingle(),
    ]);

    // Ensure profile row exists
    if (!profileRes.data) {
      await supabase.from('profiles').upsert({
        id: user.id,
        name: user.name || 'Musician',
        theme: localState.preferences?.theme || 'dark',
        key_colors: localState.preferences?.keyColors || {},
      });
    }

    const nextSubmodules = { ...(localState.submodules || {}) };
    (progRes.data || []).forEach((row) => {
      nextSubmodules[row.submodule_id] = {
        status: row.status,
        bestScore: row.best_score,
        lastScore: row.best_score,
        attempts: row.attempts,
        demoInteracted: row.demo_interacted,
        exerciseResults: row.exercise_attempts || {},
        hintsUsed: 0,
        completedAt: row.status === 'completed' || row.status === 'mastered' ? row.updated_at : null,
        masteredAt: row.status === 'mastered' ? row.updated_at : null,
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

    const nextPreferences = {
      ...localState.preferences,
      ...(profileRes.data
        ? {
            theme: profileRes.data.theme || localState.preferences?.theme || 'dark',
            keyColors: {
              ...(localState.preferences?.keyColors || {}),
              ...(profileRes.data.key_colors || {}),
            },
          }
        : {}),
    };

    return {
      ...localState,
      submodules: nextSubmodules,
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
