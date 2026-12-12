import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import approvedSeed from '../data/curriculum/approvedCurriculum.json';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const STATUS_RANK = {
  not_started: 0,
  in_progress: 1,
  completed: 2,
  mastered: 3,
};

export function buildCurriculumGraph(raw = approvedSeed) {
  const domainsRaw = [...(raw.domains || [])].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
  const modulesRaw = [...(raw.modules || [])].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
  const lessonsRaw = [...(raw.lessons || [])].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
  const conceptsRaw = raw.concepts || [];
  const prereqsRaw = raw.prerequisites || [];
  const objectivesRaw = [...(raw.learning_objectives || [])].sort(
    (a, b) => (a.sort_order ?? a.objective_order ?? 0) - (b.sort_order ?? b.objective_order ?? 0)
  );
  const exercisesRaw = [...(raw.exercises || [])].sort(
    (a, b) => (a.sort_order ?? a.exercise_order ?? 0) - (b.sort_order ?? b.exercise_order ?? 0)
  );
  const resourcesRaw = raw.resources || [];

  const conceptById = Object.fromEntries(conceptsRaw.map((c) => [c.id, c]));
  const conceptsByLesson = {};
  conceptsRaw.forEach((c) => {
    if (!conceptsByLesson[c.lesson_id]) conceptsByLesson[c.lesson_id] = [];
    conceptsByLesson[c.lesson_id].push(c);
  });

  const objectivesByLesson = {};
  objectivesRaw.forEach((o) => {
    if (!objectivesByLesson[o.lesson_id]) objectivesByLesson[o.lesson_id] = [];
    objectivesByLesson[o.lesson_id].push(o);
  });

  const exercisesByLesson = {};
  exercisesRaw.forEach((e) => {
    if (!exercisesByLesson[e.lesson_id]) exercisesByLesson[e.lesson_id] = [];
    exercisesByLesson[e.lesson_id].push(e);
  });

  const resourcesByLesson = {};
  resourcesRaw.forEach((r) => {
    if (!resourcesByLesson[r.lesson_id]) resourcesByLesson[r.lesson_id] = [];
    resourcesByLesson[r.lesson_id].push(r);
  });

  const prereqsByConcept = {};
  prereqsRaw.forEach((p) => {
    if (!prereqsByConcept[p.concept_id]) prereqsByConcept[p.concept_id] = [];
    prereqsByConcept[p.concept_id].push(p.prerequisite_concept_id);
  });

  const seedLessonById = Object.fromEntries(
    (approvedSeed.lessons || []).map((sl) => [sl.id, sl])
  );

  const lessons = lessonsRaw.map((l) => {
    const lessonConcepts = conceptsByLesson[l.id] || [];
    const reqLessonSet = new Set();
    lessonConcepts.forEach((c) => {
      (prereqsByConcept[c.id] || []).forEach((preCid) => {
        const preConcept = conceptById[preCid];
        if (preConcept && preConcept.lesson_id && preConcept.lesson_id !== l.id) {
          reqLessonSet.add(preConcept.lesson_id);
        }
      });
    });

    const mappedSubId =
      l.existing_submodule_id || seedLessonById[l.id]?.existing_submodule_id || null;

    return {
      ...l,
      implementation_status: mappedSubId ? 'implemented' : l.implementation_status,
      existing_submodule_id: mappedSubId,
      concepts: lessonConcepts,
      objectives: objectivesByLesson[l.id] || [],
      exercises: exercisesByLesson[l.id] || [],
      resources: resourcesByLesson[l.id] || [],
      prerequisiteLessonIds: [...reqLessonSet],
    };
  });

  const lessonById = Object.fromEntries(lessons.map((l) => [l.id, l]));
  const lessonBySubmoduleId = {};
  lessons.forEach((l) => {
    if (l.existing_submodule_id) {
      lessonBySubmoduleId[l.existing_submodule_id] = l;
    }
  });

  const lessonsByModule = {};
  lessons.forEach((l) => {
    if (!lessonsByModule[l.module_id]) lessonsByModule[l.module_id] = [];
    lessonsByModule[l.module_id].push(l);
  });

  const modules = modulesRaw.map((m) => ({
    ...m,
    lessons: lessonsByModule[m.id] || [],
  }));
  const moduleById = Object.fromEntries(modules.map((m) => [m.id, m]));

  const modulesByDomain = {};
  modules.forEach((m) => {
    if (!modulesByDomain[m.domain_id]) modulesByDomain[m.domain_id] = [];
    modulesByDomain[m.domain_id].push(m);
  });

  const domains = domainsRaw.map((d) => ({
    ...d,
    modules: modulesByDomain[d.id] || [],
  }));
  const domainById = Object.fromEntries(domains.map((d) => [d.id, d]));

  return {
    domains,
    modules,
    lessons,
    concepts: conceptsRaw,
    prerequisites: prereqsRaw,
    domainById,
    moduleById,
    lessonById,
    conceptById,
    lessonBySubmoduleId,
  };
}

export const FALLBACK_CURRICULUM = buildCurriculumGraph(approvedSeed);

export async function fetchCurriculumFromSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    return { graph: FALLBACK_CURRICULUM, source: 'local-seed' };
  }

  try {
    const [
      domRes,
      modRes,
      lesRes,
      conRes,
      preRes,
      objRes,
      exRes,
      resRes,
    ] = await Promise.all([
      supabase.from('curriculum_domains').select('*').order('sort_order', { ascending: true }),
      supabase.from('curriculum_modules').select('*').order('sort_order', { ascending: true }),
      supabase.from('curriculum_lessons').select('*').order('sort_order', { ascending: true }),
      supabase.from('curriculum_concepts').select('*'),
      supabase.from('concept_prerequisites').select('*'),
      supabase.from('lesson_objectives').select('*').order('sort_order', { ascending: true }),
      supabase.from('lesson_exercises').select('*').order('sort_order', { ascending: true }),
      supabase.from('lesson_resources').select('*').then((r) => r).catch(() => ({ data: [] })),
    ]);

    if (domRes.error || !domRes.data || domRes.data.length === 0) {
      return { graph: FALLBACK_CURRICULUM, source: 'local-seed' };
    }

    const graph = buildCurriculumGraph({
      domains: domRes.data,
      modules: modRes.data || [],
      lessons: lesRes.data || [],
      concepts: conRes.data || [],
      prerequisites: preRes.data || [],
      learning_objectives: objRes.data || [],
      exercises: exRes.data || [],
      resources: resRes?.data || [],
    });

    return { graph, source: 'supabase' };
  } catch {
    return { graph: FALLBACK_CURRICULUM, source: 'local-seed' };
  }
}

export function getEffectiveLessonState(lesson, lessonProgressMap = {}, submodulesProgress = {}) {
  const lp = lessonProgressMap?.[lesson.id] || {};
  const sp = lesson.existing_submodule_id
    ? submodulesProgress?.[lesson.existing_submodule_id] || {}
    : {};

  const lpStatus = lp.status || 'not_started';
  const spStatus = sp.status || 'not_started';
  const status =
    (STATUS_RANK[spStatus] || 0) >= (STATUS_RANK[lpStatus] || 0) ? spStatus : lpStatus;

  return {
    status,
    bestScore: Math.max(lp.bestScore || 0, sp.bestScore || 0),
    attempts: Math.max(lp.attempts || 0, sp.attempts || 0),
    completedAt: lp.completedAt || sp.completedAt || null,
  };
}

export function isCurriculumLessonUnlocked(lesson, graph, lessonProgressMap = {}, submodulesProgress = {}) {
  const reqIds = lesson?.prerequisiteLessonIds || [];
  if (!reqIds.length) {
    return { unlocked: true, reason: '', missingLessonIds: [] };
  }

  const missing = reqIds.filter((reqLessonId) => {
    const reqLesson = graph?.lessonById?.[reqLessonId];
    if (!reqLesson) return false;
    const st = getEffectiveLessonState(reqLesson, lessonProgressMap, submodulesProgress);
    return st.status !== 'completed' && st.status !== 'mastered';
  });

  if (!missing.length) {
    return { unlocked: true, reason: '', missingLessonIds: [] };
  }

  const names = missing
    .map((id) => graph?.lessonById?.[id]?.title || id)
    .slice(0, 2)
    .join(', ');
  const extra = missing.length > 2 ? ` (+${missing.length - 2} more)` : '';

  return {
    unlocked: false,
    reason: `Complete "${names}"${extra} to unlock.`,
    missingLessonIds: missing,
  };
}

export function getDifficultyMatch(lesson, learnerProfile) {
  const skill = learnerProfile?.skillLevel || 'beginner';
  const targetDifficulty =
    skill === 'expert' ? 'Advanced' : skill === 'intermediate' ? 'Intermediate' : 'Beginner';
  return {
    isPreferred: lesson?.difficulty === targetDifficulty,
    targetDifficulty,
    accessRestricted: false,
  };
}

export async function saveLessonProgressToSupabase(userId, lessonId, entry) {
  if (!isSupabaseConfigured || !supabase || !UUID_REGEX.test(userId || '')) {
    return { ok: false, localOnly: true };
  }

  try {
    const { error } = await supabase.from('lesson_progress').upsert(
      {
        user_id: userId,
        lesson_id: lessonId,
        status: entry.status || 'not_started',
        best_score: entry.bestScore || 0,
        attempts: entry.attempts || 0,
        completed_at: entry.completedAt || null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,lesson_id' }
    );
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch {
    return { ok: false, error: 'Network error' };
  }
}
