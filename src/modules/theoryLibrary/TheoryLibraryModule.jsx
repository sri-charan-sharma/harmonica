import React from 'react';
import SubmodulePlayer from '../../components/learning/SubmodulePlayer';
import { RankBadge } from '../../components/learning/MasteryBadge';
import { CURRICULUM_LESSONS, ALL_SUBMODULES } from '../../data/curriculum';
import { ROOT_OPTIONS } from '../../engine/musicTheory';
import { audioEngine } from '../../engine/audioEngine';
import {
  getSubmoduleState,
  isSubmoduleUnlocked,
  getMusicianRank,
  saveCurrentPosition,
  savePreferences,
} from '../../utils/storage';
import { SUBMODULE_TITLE_MAP } from '../../data/curriculum';

export default function TheoryLibraryModule({
  submodulesProgress,
  isHydratingProgress = false,
  activeSubmoduleId,
  onSelectSubmodule,
  rootPc,
  onChangeRootPc,
  onDemoInteract,
  onSongInteract,
  onExerciseAttempt,
  onCompleteAssessment,
}) {
  const selectedRoot = ROOT_OPTIONS.find((r) => r.pc === rootPc) || ROOT_OPTIONS[0];
  const activeIdx = ALL_SUBMODULES.findIndex((s) => s.id === activeSubmoduleId);
  const activeSubmodule = ALL_SUBMODULES[activeIdx] || ALL_SUBMODULES[0];
  const activeLesson =
    CURRICULUM_LESSONS.find((l) => l.id === activeSubmodule.lessonId) || CURRICULUM_LESSONS[0];
  const nextSubmodule = ALL_SUBMODULES[activeIdx + 1] || null;

  const activeSubState = getSubmoduleState(submodulesProgress, activeSubmodule.id);
  const rankInfo = getMusicianRank(submodulesProgress, ALL_SUBMODULES.length);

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
              <span>{activeLesson.title}</span>
              <span>•</span>
              <RankBadge rankInfo={rankInfo} />
            </div>
            <h2>{activeSubmodule.title}</h2>
            <p>{activeLesson.subtitle}</p>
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

        <SubmodulePlayer
          key={activeSubmodule.id}
          submodule={activeSubmodule}
          submoduleState={activeSubState}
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
      </section>
    </div>
  );
}
