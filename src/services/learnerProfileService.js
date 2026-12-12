import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import { loadAppState, savePreferences } from '../utils/storage';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const SKILL_LEVELS = [
  {
    id: 'beginner',
    label: 'Beginner',
    subtitle: 'Starting from scratch or learning notes, intervals, and basic triads.',
    previewChord: [60, 64, 67],
    previewSymbol: 'C major triad',
  },
  {
    id: 'intermediate',
    label: 'Intermediate',
    subtitle: 'Comfortable with scales, 7th chords, or playing songs by ear.',
    previewChord: [60, 64, 67, 71],
    previewSymbol: 'Cmaj7',
  },
  {
    id: 'expert',
    label: 'Expert',
    subtitle: 'Fluent in extensions, inversions, and harmony—sharpening ear & speed.',
    previewChord: [60, 64, 67, 71, 74, 66],
    previewSymbol: 'Cmaj9#11',
  },
];

export const INSTRUMENT_OPTIONS = [
  'Piano / Keys',
  'Guitar',
  'Vocals',
  'Bass',
  'Strings / Winds',
  'DAW / Production',
  'Drums / Rhythm',
  'Just Exploring',
];

export const LEARNING_GOAL_OPTIONS = [
  'Understand Music Theory',
  'Build & Voice Chords',
  'Write Chord Progressions',
  'Train My Ear',
  'Analyze Real Songs',
  'Improvise & Jam',
];

export const DEFAULT_LEARNER_PROFILE = {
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
};

export function normalizeLearnerProfile(raw) {
  if (!raw || typeof raw !== 'object') {
    return {
      ...DEFAULT_LEARNER_PROFILE,
      adaptiveProfile: { ...DEFAULT_LEARNER_PROFILE.adaptiveProfile },
    };
  }

  const validSkill = ['beginner', 'intermediate', 'expert'].includes(raw.skillLevel)
    ? raw.skillLevel
    : null;
  const instruments = Array.isArray(raw.instruments)
    ? raw.instruments.filter((item) => typeof item === 'string' && item.trim())
    : [];
  const learningGoals = Array.isArray(raw.learningGoals)
    ? raw.learningGoals.filter((item) => typeof item === 'string' && item.trim())
    : [];

  return {
    skillLevel: validSkill,
    instruments,
    learningGoals,
    onboardingCompleted: Boolean(raw.onboardingCompleted),
    onboardingCompletedAt: raw.onboardingCompletedAt || null,
    adaptiveProfile: {
      ...DEFAULT_LEARNER_PROFILE.adaptiveProfile,
      ...(raw.adaptiveProfile && typeof raw.adaptiveProfile === 'object' ? raw.adaptiveProfile : {}),
      selfReportedLevel: validSkill,
      focusAreas: learningGoals,
      accessRestricted: false,
    },
  };
}

/**
 * Modular hook for future adaptive difficulty without restricting module access.
 * Treats self-reported skill as an initial calibration preference only.
 */
export function buildAdaptiveProfileHint(profile) {
  const normalized = normalizeLearnerProfile(profile);
  const level = normalized.skillLevel || 'beginner';
  return {
    selfReportedLevel: level,
    recommendedTempoBpm: level === 'expert' ? 116 : level === 'intermediate' ? 96 : 80,
    hintPolicy: level === 'expert' ? 'minimal' : 'standard',
    focusAreas: normalized.learningGoals,
    accessRestricted: false,
  };
}

export function getLocalLearnerProfile() {
  const state = loadAppState();
  return normalizeLearnerProfile(state.preferences?.learnerProfile);
}

export async function saveLearnerProfile(user, patch) {
  const current = getLocalLearnerProfile();
  const merged = normalizeLearnerProfile({
    ...current,
    ...patch,
  });
  const adaptiveProfile = buildAdaptiveProfileHint(merged);
  const nextProfile = {
    ...merged,
    adaptiveProfile,
    onboardingCompletedAt: merged.onboardingCompleted
      ? merged.onboardingCompletedAt || new Date().toISOString()
      : null,
  };

  savePreferences({ learnerProfile: nextProfile });

  if (isSupabaseConfigured && supabase && UUID_REGEX.test(user?.id || '')) {
    const state = loadAppState();
    const cleanColors = { ...(state.preferences?.keyColors || {}) };
    delete cleanColors.__learnerProfile;

    // 1. Always persist inside existing profiles.key_colors jsonb so it works
    // immediately even before 004_learner_onboarding.sql is run in Supabase.
    const { error: fallbackErr } = await supabase
      .from('profiles')
      .upsert(
        {
          id: user.id,
          name: user.name || 'Musician',
          theme: state.preferences?.theme || 'dark',
          key_colors: {
            ...cleanColors,
            __learnerProfile: nextProfile,
          },
        },
        { onConflict: 'id' }
      );

    // 2. Also persist to dedicated onboarding columns (once 004_learner_onboarding.sql is applied).
    const { error: colErr } = await supabase
      .from('profiles')
      .upsert(
        {
          id: user.id,
          name: user.name || 'Musician',
          skill_level: nextProfile.skillLevel,
          instruments: nextProfile.instruments,
          learning_goals: nextProfile.learningGoals,
          onboarding_completed: nextProfile.onboardingCompleted,
          onboarding_completed_at: nextProfile.onboardingCompletedAt,
          adaptive_profile: nextProfile.adaptiveProfile,
        },
        { onConflict: 'id' }
      );

    if (fallbackErr && colErr) {
      return { ok: false, profile: nextProfile, error: colErr.message || fallbackErr.message };
    }
  }

  return { ok: true, profile: nextProfile };
}
