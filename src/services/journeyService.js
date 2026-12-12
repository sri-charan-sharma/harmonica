import {
  getEffectiveLessonState,
  isCurriculumLessonUnlocked,
} from './curriculumService';

/**
 * 5-tier progression status:
 * - Mastered: status === 'mastered'
 * - Proficient: bestScore >= 85 (or completed with >= 85%)
 * - Completed: status === 'completed'
 * - Eligible: prerequisites satisfied, ready for structured progression
 * - Available: prerequisites not yet satisfied, open for free exploration
 */
export function getLessonJourneyStatus(lesson, graph, lessonProgress = {}, submodulesProgress = {}) {
  const eff = getEffectiveLessonState(lesson, lessonProgress, submodulesProgress);
  const prereqCheck = isCurriculumLessonUnlocked(lesson, graph, lessonProgress, submodulesProgress);

  let tier = 'Available';
  if (eff.status === 'mastered') {
    tier = 'Mastered';
  } else if (eff.status === 'completed' && eff.bestScore >= 85) {
    tier = 'Proficient';
  } else if (eff.status === 'completed') {
    tier = 'Completed';
  } else if (prereqCheck.unlocked) {
    tier = 'Eligible';
  }

  return {
    tier,
    eff,
    prereqCheck,
    isCompletedOrBetter: tier === 'Completed' || tier === 'Proficient' || tier === 'Mastered',
    isMastered: tier === 'Mastered',
  };
}

export function getDomainJourneyMetrics(domain, graph, lessonProgress = {}, submodulesProgress = {}) {
  const modules = domain?.modules || [];
  const lessons = modules.flatMap((m) => m.lessons || []);
  const totalLessons = lessons.length;

  let totalConcepts = 0;
  let masteredConcepts = 0;
  let completedLessons = 0;
  let proficientLessons = 0;
  let masteredLessons = 0;
  let eligibleLessons = 0;
  let availableOnlyLessons = 0;
  let inProgressLessons = 0;

  lessons.forEach((les) => {
    const conceptCount = (les.concepts || []).length;
    totalConcepts += conceptCount;

    const st = getLessonJourneyStatus(les, graph, lessonProgress, submodulesProgress);
    if (st.eff.status === 'in_progress') inProgressLessons += 1;

    if (st.tier === 'Mastered') {
      masteredLessons += 1;
      completedLessons += 1;
      masteredConcepts += conceptCount;
    } else if (st.tier === 'Proficient') {
      proficientLessons += 1;
      completedLessons += 1;
      masteredConcepts += conceptCount;
    } else if (st.tier === 'Completed') {
      completedLessons += 1;
    } else if (st.tier === 'Eligible') {
      eligibleLessons += 1;
    } else {
      availableOnlyLessons += 1;
    }
  });

  const progressPercent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  let statusLabel = 'Not Started';
  if (totalLessons > 0 && masteredLessons === totalLessons) {
    statusLabel = 'Mastered';
  } else if (totalLessons > 0 && completedLessons === totalLessons) {
    statusLabel = 'Proficient';
  } else if (completedLessons > 0 || inProgressLessons > 0) {
    statusLabel = 'In Progress';
  }

  return {
    totalLessons,
    totalConcepts,
    masteredConcepts,
    completedLessons,
    proficientLessons,
    masteredLessons,
    eligibleLessons,
    availableOnlyLessons,
    progressPercent,
    statusLabel,
  };
}

export function computeJourneyRecommendation({
  curriculum,
  lessonProgress = {},
  submodulesProgress = {},
  learnerProfile = {},
  practiceStats = {},
}) {
  const lessons = curriculum?.lessons || [];
  if (!lessons.length) return null;

  const skill = learnerProfile?.skillLevel || 'beginner';
  const targetDifficulty =
    skill === 'expert' ? 'Advanced' : skill === 'intermediate' ? 'Intermediate' : 'Beginner';

  const statuses = lessons.map((les) => ({
    lesson: les,
    ...getLessonJourneyStatus(les, curriculum, lessonProgress, submodulesProgress),
  }));

  const hasAssessmentData =
    (practiceStats?.totalAnswered || 0) > 0 ||
    statuses.some((s) => s.eff.attempts > 0 || s.eff.bestScore > 0 || s.isCompletedOrBetter);

  // If no assessment data exists yet, provide a clear Suggested Starting Point (not fake personalization)
  if (!hasAssessmentData) {
    const eligibleMatching =
      statuses.find((s) => s.tier === 'Eligible' && s.lesson.difficulty === targetDifficulty) ||
      statuses.find((s) => s.tier === 'Eligible') ||
      statuses[0];

    return {
      isPersonalised: false,
      badge: 'Suggested Starting Point',
      lesson: eligibleMatching.lesson,
      domain: curriculum.domainById?.[curriculum.moduleById?.[eligibleMatching.lesson.module_id]?.domain_id],
      reason:
        `No assessment history recorded yet. Start here to establish a baseline (${eligibleMatching.lesson.difficulty} level, all prerequisites open).`,
    };
  }

  // 1. Prioritize an in-progress or weak-score lesson (< 85%) that is eligible/started
  const needsStrengthening = statuses.find(
    (s) =>
      (s.eff.status === 'in_progress' || (s.eff.bestScore > 0 && s.eff.bestScore < 85)) &&
      !s.isMastered
  );
  if (needsStrengthening) {
    const scoreNote =
      needsStrengthening.eff.bestScore > 0
        ? `Current best score is ${needsStrengthening.eff.bestScore}% (below 85% proficiency).`
        : 'You already started this unit.';
    return {
      isPersonalised: true,
      badge: 'Personalised Next Step',
      lesson: needsStrengthening.lesson,
      domain: curriculum.domainById?.[curriculum.moduleById?.[needsStrengthening.lesson.module_id]?.domain_id],
      reason: `${scoreNote} Completing or raising your score here unlocks downstream concepts cleanly.`,
    };
  }

  // 2. Otherwise pick an Eligible uncompleted lesson matching difficulty preference, then any Eligible
  const nextEligiblePreferred = statuses.find(
    (s) => s.tier === 'Eligible' && s.lesson.difficulty === targetDifficulty
  );
  const nextEligibleAny = statuses.find((s) => s.tier === 'Eligible');
  const chosen = nextEligiblePreferred || nextEligibleAny;

  if (chosen) {
    const prereqNames = (chosen.lesson.prerequisiteLessonIds || [])
      .map((id) => curriculum.lessonById?.[id]?.title)
      .filter(Boolean)
      .slice(0, 2);
    const prereqClause = prereqNames.length
      ? `Prerequisites satisfied (${prereqNames.join(' & ')}).`
      : 'Entry-level prerequisites satisfied.';

    return {
      isPersonalised: true,
      badge: 'Personalised Next Step',
      lesson: chosen.lesson,
      domain: curriculum.domainById?.[curriculum.moduleById?.[chosen.lesson.module_id]?.domain_id],
      reason: `${prereqClause} Matches your ${skill} preference and advances your concept mastery.`,
    };
  }

  // 3. Fallback: an unmastered Completed lesson to polish to Mastery
  const toMaster = statuses.find((s) => !s.isMastered) || statuses[0];
  return {
    isPersonalised: true,
    badge: 'Mastery Polish',
    lesson: toMaster.lesson,
    domain: curriculum.domainById?.[curriculum.moduleById?.[toMaster.lesson.module_id]?.domain_id],
    reason: 'Aim for 100% with minimal hints to achieve full concept mastery.',
  };
}
