import React from 'react';
import SubmodulePlayer from '../../components/learning/SubmodulePlayer';
import LessonBlueprintView from '../../components/learning/LessonBlueprintView';
import { RankBadge } from '../../components/learning/MasteryBadge';
import {
  CURRICULUM_LESSONS,
  ALL_SUBMODULES,
  SUBMODULE_BY_ID,
  SUBMODULE_TITLE_MAP,
} from '../../data/curriculum';
import {
  FALLBACK_CURRICULUM,
  getDifficultyMatch,
  getEffectiveLessonState,
  isCurriculumLessonUnlocked,
} from '../../services/curriculumService';
import { ROOT_OPTIONS } from '../../engine/musicTheory';
import { audioEngine } from '../../engine/audioEngine';
import {
  getSubmoduleState,
  isSubmoduleUnlocked,
  getMusicianRank,
  saveCurrentPosition,
  savePreferences,
} from '../../utils/storage';

export default function TheoryLibraryModule({
  curriculum = FALLBACK_CURRICULUM,
  lessonProgress = {},
  submodulesProgress,
  isHydratingProgress = false,
  activeLessonId,
  activeSubmoduleId,
  learnerProfile,
  onSelectSubmodule,
  onCompleteCurriculumLesson,
  rootPc,
  onChangeRootPc,
  onDemoInteract,
  onSongInteract,
  onExerciseAttempt,
  onCompleteAssessment,
}) {
  const selectedRoot = ROOT_OPTIONS.find((r) => r.pc === rootPc) || ROOT_OPTIONS[0];
  const dynamicLesson =
    curriculum?.lessonById?.[activeLessonId] ||
    curriculum?.lessonBySubmoduleId?.[activeSubmoduleId] ||
    null;
  const targetSubmoduleId = dynamicLesson?.existing_submodule_id || activeSubmoduleId;
  const isBlueprintLesson = Boolean(dynamicLesson && !dynamicLesson.existing_submodule_id);

  const activeIdx = ALL_SUBMODULES.findIndex((s) => s.id === targetSubmoduleId);
  const activeSubmodule = SUBMODULE_BY_ID[targetSubmoduleId] || ALL_SUBMODULES[activeIdx] || ALL_SUBMODULES[0];
  const activeLesson =
    CURRICULUM_LESSONS.find((l) => l.id === activeSubmodule.lessonId) || CURRICULUM_LESSONS[0];
  const nextSubmodule = activeIdx >= 0 ? ALL_SUBMODULES[activeIdx + 1] || null : null;

  const activeSubState = getSubmoduleState(submodulesProgress, activeSubmodule.id);
  const rankInfo = getMusicianRank(submodulesProgress, ALL_SUBMODULES.length);

  const dynamicModule = dynamicLesson ? curriculum?.moduleById?.[dynamicLesson.module_id] : null;
  const dynamicDomain = dynamicModule ? curriculum?.domainById?.[dynamicModule.domain_id] : null;
  const dynamicLessonState = dynamicLesson
    ? getEffectiveLessonState(dynamicLesson, lessonProgress, submodulesProgress)
    : null;
  const dynamicLockCheck = dynamicLesson
    ? isCurriculumLessonUnlocked(dynamicLesson, curriculum, lessonProgress, submodulesProgress)
    : { unlocked: true, reason: '' };
  const difficultyMatch = dynamicLesson
    ? getDifficultyMatch(dynamicLesson, learnerProfile)
    : null;
  const prereqTitles = (dynamicLesson?.prerequisiteLessonIds || []).map(
    (pid) => curriculum?.lessonById?.[pid]?.title || pid
  );

  const handleGoNext = () => {
    if (!nextSubmodule) return;
    const check = isSubmoduleUnlocked(submodulesProgress, nextSubmodule, SUBMODULE_TITLE_MAP);
    if (!check.unlocked) return;
    audioEngine.stop();
    onSelectSubmodule(nextSubmodule);
  };

  return (
    <div className="module-layout is-fullwidth">
      <section className="topic-stage">
        <header className="stage-header">
          <div>
            <div className="stage-breadcrumb">
              <span>{dynamicDomain?.title || activeLesson.title}</span>
              <span>•</span>
              <RankBadge rankInfo={rankInfo} />
            </div>
            <h2>{dynamicLesson?.title || activeSubmodule.title}</h2>
            <p>{dynamicModule?.title || activeLesson.subtitle}</p>
          </div>
          <label className="root-selector">
            <span>Key / Root</span>
            <select
              value={rootPc}
              onChange={(e) => {
                const nextPc = Number(e.target.value);
                onChangeRootPc(nextPc);
                savePreferences({ rootPc: nextPc });
              }}
            >
              {ROOT_OPTIONS.map((opt) => (
                <option key={opt.pc} value={opt.pc}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        </header>

        {dynamicLockCheck && !dynamicLockCheck.unlocked && (
          <div className="unlock-banner" role="status">
            <span>
              Exploring freely — {dynamicLockCheck.reason.replace(' to unlock.', ' for structured progression.')}
            </span>
          </div>
        )}

        {isBlueprintLesson ? (
          <LessonBlueprintView
            lesson={dynamicLesson}
            domain={dynamicDomain}
            moduleItem={dynamicModule}
            lessonState={dynamicLessonState}
            lockCheck={dynamicLockCheck}
            difficultyMatch={difficultyMatch}
            prerequisiteTitles={prereqTitles}
            onCompleteLesson={onCompleteCurriculumLesson}
          />
        ) : (
          <SubmodulePlayer
            key={activeSubmodule.id}
            submodule={activeSubmodule}
            submoduleState={activeSubState}
            learnerProfile={learnerProfile}
            isHydratingProgress={isHydratingProgress}
            rootPc={selectedRoot.pc}
            preferFlat={selectedRoot.preferFlat}
            onDemoInteract={onDemoInteract}
            onSongInteract={onSongInteract}
            onExerciseAttempt={onExerciseAttempt}
            onCompleteAssessment={onCompleteAssessment}
            onStepChange={(nextStep) => saveCurrentPosition({ step: nextStep })}
            onGoNextSubmodule={handleGoNext}
            nextSubmoduleTitle={nextSubmodule?.title}
          />
        )}
      </section>
    </div>
  );
}
