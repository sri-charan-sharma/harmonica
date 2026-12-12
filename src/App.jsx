import React, { useState, useEffect, Suspense, lazy } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { AudioLines, BookOpen, CircleUserRound, GitFork, Headphones, ListMusic, Lock, Menu, Moon, Sliders, Sun } from 'lucide-react';
import { MOTION_DURATION, MOTION_EASE, PANEL_TRANSITION } from './utils/motionSystem';
import { useScrollDirection } from './hooks/useScrollDirection';
import LandingPage from './components/LandingPage';
import AuthModal from './components/AuthModal';
import OnboardingFlow from './components/OnboardingFlow';
import WorkspaceLoader from './components/WorkspaceLoader';
import { FarewellScreen, LogoutConfirmModal } from './components/LogoutFlow';
import { ALL_SUBMODULES, SUBMODULE_TITLE_MAP } from './data/curriculum';
import { normalizeLearnerProfile } from './services/learnerProfileService';

const LearningTreePage = lazy(() => import('./components/LearningTreePage'));
const CurriculumPage = lazy(() => import('./components/CurriculumPage'));
const ProfilePage = lazy(() => import('./components/ProfilePage'));
const TheoryLibraryModule = lazy(() => import('./modules/theoryLibrary/TheoryLibraryModule'));
const ChordLabModule = lazy(() => import('./modules/chordLab/ChordLabModule'));
const ProgressionStudioModule = lazy(() => import('./modules/progressionStudio/ProgressionStudioModule'));
const PracticeRoomModule = lazy(() => import('./modules/practiceRoom/PracticeRoomModule'));
import { audioEngine } from './engine/audioEngine';
import { getSessionUser, initAuthSession, logoutUser } from './utils/auth';
import { cancelCloudSync, flushCloudSync, hydrateUserFromSupabase } from './services/supabaseSync';
import {
  FALLBACK_CURRICULUM,
  fetchCurriculumFromSupabase,
  isCurriculumLessonUnlocked,
  saveLessonProgressToSupabase,
} from './services/curriculumService';
import {
  DEFAULT_KEY_COLORS,
  loadAppState,
  saveAppState,
  isSubmoduleUnlocked,
  markSubmoduleDemoInteracted,
  recordCurriculumLessonProgress,
  recordSongInteraction,
  recordExerciseAttempt,
  finalizeSubmoduleAssessment,
  saveCurrentPosition,
  savePreferences,
} from './utils/storage';

const MODULES = [
  { id: 'learning-tree', label: 'Learning Tree', Icon: GitFork, ready: true },
  { id: 'theory-library', label: 'Theory Library', Icon: BookOpen, ready: true },
  { id: 'chord-lab', label: 'Chord Lab', Icon: Sliders, ready: true },
  { id: 'progression-studio', label: 'Progression Studio', Icon: ListMusic, ready: true },
  { id: 'practice-room', label: 'Practice Room', Icon: Headphones, ready: true },
];

function AuthenticatedWorkspace({ user, onLogout }) {
  const [activeModule, setActiveModule] = useState('learning-tree');
  const [lastModule, setLastModule] = useState('learning-tree');
  const [moduleSwitchingMsg, setModuleSwitchingMsg] = useState(null);
  const { isHidden: isNavHidden, isScrolled } = useScrollDirection();

  const [curriculum, setCurriculum] = useState(FALLBACK_CURRICULUM);
  const [submodulesProgress, setSubmodulesProgress] = useState(() => loadAppState().submodules);
  const [lessonProgress, setLessonProgress] = useState(() => loadAppState().lessonProgress || {});
  const [hydratedUserId, setHydratedUserId] = useState(null);
  const currentUserKey = user?.id || 'guest';
  const isHydratingProgress = hydratedUserId !== currentUserKey;
  const [rootPc, setRootPc] = useState(() => loadAppState().preferences.rootPc);
  const [keyColors, setKeyColors] = useState(() => loadAppState().preferences.keyColors);
  const [theme, setTheme] = useState(() => loadAppState().preferences.theme || 'dark');
  const [learnerProfile, setLearnerProfile] = useState(() =>
    normalizeLearnerProfile(loadAppState().preferences?.learnerProfile)
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    let active = true;
    fetchCurriculumFromSupabase().then(({ graph }) => {
      if (active && graph) setCurriculum(graph);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const local = loadAppState();
    hydrateUserFromSupabase(user, local)
      .then((merged) => {
        if (!active || !merged) return;
        saveAppState(merged, { skipCloudSync: true });
        setSubmodulesProgress(merged.submodules || {});
        setLessonProgress(merged.lessonProgress || {});
        if (merged.preferences?.keyColors) setKeyColors(merged.preferences.keyColors);
        if (merged.preferences?.theme) setTheme(merged.preferences.theme);
        if (typeof merged.preferences?.rootPc === 'number') setRootPc(merged.preferences.rootPc);
        if (merged.preferences?.learnerProfile) {
          setLearnerProfile(normalizeLearnerProfile(merged.preferences.learnerProfile));
        }
      })
      .finally(() => {
        if (active) setHydratedUserId(currentUserKey);
      });
    return () => {
      active = false;
    };
  }, [user, currentUserKey]);

  const handleToggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    savePreferences({ theme: next });
  };
  const [activeSubmoduleId, setActiveSubmoduleId] = useState(() => {
    const state = loadAppState();
    const savedSubId = state.currentPosition?.submoduleId || ALL_SUBMODULES[0].id;
    const found = ALL_SUBMODULES.find((s) => s.id === savedSubId) || ALL_SUBMODULES[0];
    const check = isSubmoduleUnlocked(state.submodules, found, SUBMODULE_TITLE_MAP);
    return check.unlocked ? found.id : ALL_SUBMODULES[0].id;
  });
  const [activeLessonId, setActiveLessonId] = useState(() => {
    const state = loadAppState();
    const savedCurId = state.currentPosition?.curriculumLessonId;
    if (savedCurId && FALLBACK_CURRICULUM.lessonById[savedCurId]) return savedCurId;
    const savedSubId = state.currentPosition?.submoduleId || ALL_SUBMODULES[0].id;
    return FALLBACK_CURRICULUM.lessonBySubmoduleId[savedSubId]?.id || 'les-foundations-steps';
  });

  const handleSwitchModule = (mod) => {
    if (!mod.ready || mod.id === activeModule) return;
    audioEngine.stop();
    setLastModule(mod.id);
    setModuleSwitchingMsg({ operation: 'module', targetLabel: mod.label });
    setTimeout(() => {
      setActiveModule(mod.id);
      setModuleSwitchingMsg(null);
    }, 450);
  };

  const handleOpenProfile = () => {
    if (activeModule === 'profile') return;
    audioEngine.stop();
    setLastModule(activeModule);
    setModuleSwitchingMsg({ operation: 'progress', targetLabel: 'Profile & Badges' });
    setTimeout(() => {
      setActiveModule('profile');
      setModuleSwitchingMsg(null);
    }, 380);
  };

  const handleOpenCurriculum = () => {
    audioEngine.stop();
    if (activeModule === 'curriculum') {
      setActiveModule(lastModule && lastModule !== 'curriculum' ? lastModule : 'theory-library');
      return;
    }
    setLastModule(activeModule);
    setActiveModule('curriculum');
  };

  const handleSelectSubmodule = (sub) => {
    audioEngine.stop();
    setActiveSubmoduleId(sub.id);
    const mappedLesson = curriculum.lessonBySubmoduleId?.[sub.id];
    if (mappedLesson) setActiveLessonId(mappedLesson.id);
    saveCurrentPosition({
      lessonId: sub.lessonId,
      submoduleId: sub.id,
      curriculumLessonId: mappedLesson?.id || activeLessonId,
      step: 'concept',
    });
    if (activeModule !== 'theory-library') {
      setActiveModule('theory-library');
      setLastModule('theory-library');
    }
  };

  const handleSelectCurriculumLesson = (lesson) => {
    audioEngine.stop();
    setActiveLessonId(lesson.id);
    if (lesson.existing_submodule_id) {
      setActiveSubmoduleId(lesson.existing_submodule_id);
      saveCurrentPosition({
        curriculumLessonId: lesson.id,
        submoduleId: lesson.existing_submodule_id,
        step: 'concept',
      });
    } else {
      saveCurrentPosition({ curriculumLessonId: lesson.id });
    }
    if (activeModule !== 'theory-library') {
      setActiveModule('theory-library');
      setLastModule('theory-library');
    }
  };

  const handleCompleteCurriculumLesson = async (lessonId) => {
    const lesson = curriculum.lessonById?.[lessonId];
    if (lesson) {
      const lockCheck = isCurriculumLessonUnlocked(
        lesson,
        curriculum,
        lessonProgress,
        submodulesProgress
      );
      if (!lockCheck.unlocked) return;
    }
    const nextProgress = recordCurriculumLessonProgress(lessonId, {
      status: 'completed',
      bestScore: 100,
    });
    setLessonProgress(nextProgress);
    if (user?.id && nextProgress[lessonId]) {
      await saveLessonProgressToSupabase(user.id, lessonId, nextProgress[lessonId]);
    }
  };

  const handleColorChange = (role, hex) => {
    const next = { ...keyColors, [role]: hex };
    setKeyColors(next);
    savePreferences({ keyColors: next });
  };

  const handleResetColors = () => {
    setKeyColors(DEFAULT_KEY_COLORS);
    savePreferences({ keyColors: DEFAULT_KEY_COLORS });
  };

  if (isHydratingProgress && !learnerProfile.onboardingCompleted) {
    return <WorkspaceLoader operation="progress" userName={user?.name} />;
  }

  if (!isHydratingProgress && !learnerProfile.onboardingCompleted) {
    return (
      <OnboardingFlow
        user={user}
        initialProfile={learnerProfile}
        onComplete={(nextProfile) => setLearnerProfile(normalizeLearnerProfile(nextProfile))}
      />
    );
  }

  return (
    <div className="app-shell">
      <motion.header
        className={`top-bar ${isScrolled ? 'is-scrolled' : ''}`}
        initial={{ opacity: 0, y: -14 }}
        animate={{
          y: isNavHidden ? '-100%' : '0%',
          opacity: isNavHidden ? 0 : 1,
        }}
        transition={{ duration: MOTION_DURATION.reveal, ease: MOTION_EASE }}
      >
        <div className="brand">
          <button
            type="button"
            className={`menu-toggle-btn ${activeModule === 'curriculum' ? 'is-active' : ''}`}
            onClick={handleOpenCurriculum}
            aria-label="Open full curriculum page"
            aria-pressed={activeModule === 'curriculum'}
            title="Full Curriculum (8 Domains / 40 Lessons)"
          >
            <Menu size={18} />
          </button>
          <div className="brand-icon">
            <AudioLines size={20} />
          </div>
          <div>
            <h1>HARMONICA</h1>
            <span className="brand-tagline">Learn → Manipulate → Use</span>
          </div>
        </div>

        <nav className="module-hud" aria-label="Harmonica Studio Modules">
          {MODULES.map((mod) => {
            const { Icon } = mod;
            return (
              <button
                key={mod.id}
                type="button"
                disabled={!mod.ready}
                className={`hud-item ${activeModule === mod.id ? 'is-active' : ''} ${
                  !mod.ready ? 'is-locked' : ''
                }`}
                onClick={() => handleSwitchModule(mod)}
                title={mod.ready ? mod.label : 'Coming in next milestone'}
              >
                {!mod.ready ? <Lock size={13} /> : <Icon size={14} />}
                <span>{mod.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="user-bar">
          <button
            type="button"
            className="theme-toggle-btn"
            onClick={handleToggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <button
            type="button"
            className={`profile-icon-btn ${activeModule === 'profile' ? 'is-active' : ''}`}
            onClick={handleOpenProfile}
            aria-label="Open profile and progress"
            title={`${user.name} — Progress, Badges & Logout`}
          >
            <CircleUserRound size={24} strokeWidth={1.8} />
          </button>
        </div>
      </motion.header>

      <main className="main-content">
        {moduleSwitchingMsg ? (
          <div className="module-inline-loader">
            <WorkspaceLoader
              operation={moduleSwitchingMsg.operation}
              targetLabel={moduleSwitchingMsg.targetLabel}
              userName={user?.name}
            />
          </div>
        ) : null}
        <Suspense
          fallback={
            <div className="module-inline-loader">
              <WorkspaceLoader operation="module" userName={user?.name} />
            </div>
          }
        >
          <div className={activeModule === 'theory-library' && !moduleSwitchingMsg ? 'module-pane is-active' : 'module-pane is-hidden'}>
            <TheoryLibraryModule
              curriculum={curriculum}
              lessonProgress={lessonProgress}
              submodulesProgress={submodulesProgress}
              isHydratingProgress={isHydratingProgress}
              activeLessonId={activeLessonId}
              activeSubmoduleId={activeSubmoduleId}
              learnerProfile={learnerProfile}
              onSelectSubmodule={handleSelectSubmodule}
              onCompleteCurriculumLesson={handleCompleteCurriculumLesson}
              rootPc={rootPc}
              onChangeRootPc={setRootPc}
              onDemoInteract={(subId) => setSubmodulesProgress(markSubmoduleDemoInteracted(subId))}
              onSongInteract={(subId, songId, kind) =>
                setSubmodulesProgress(recordSongInteraction(subId, songId, kind))
              }
              onExerciseAttempt={(subId, exId, payload) =>
                setSubmodulesProgress(recordExerciseAttempt(subId, exId, payload))
              }
              onCompleteAssessment={(subId, payload) => {
                const nextSubmodules = finalizeSubmoduleAssessment(subId, payload);
                setSubmodulesProgress(nextSubmodules);
                const mappedLesson = curriculum.lessonBySubmoduleId?.[subId];
                const subState = nextSubmodules[subId];
                if (mappedLesson && subState) {
                  const nextLp = recordCurriculumLessonProgress(mappedLesson.id, {
                    status: subState.status,
                    bestScore: subState.bestScore,
                    attempts: subState.attempts,
                  });
                  setLessonProgress(nextLp);
                  if (user?.id && nextLp[mappedLesson.id]) {
                    saveLessonProgressToSupabase(user.id, mappedLesson.id, nextLp[mappedLesson.id]);
                  }
                }
              }}
            />
          </div>
          <div className={activeModule === 'chord-lab' && !moduleSwitchingMsg ? 'module-pane is-active' : 'module-pane is-hidden'}>
            <ChordLabModule />
          </div>
          <div className={activeModule === 'progression-studio' && !moduleSwitchingMsg ? 'module-pane is-active' : 'module-pane is-hidden'}>
            <ProgressionStudioModule isActive={activeModule === 'progression-studio' && !moduleSwitchingMsg} />
          </div>
          <div className={activeModule === 'practice-room' && !moduleSwitchingMsg ? 'module-pane is-active' : 'module-pane is-hidden'}>
            <PracticeRoomModule />
          </div>
          {activeModule === 'learning-tree' && !moduleSwitchingMsg && (
            <motion.div {...PANEL_TRANSITION}>
              <LearningTreePage
                curriculum={curriculum}
                lessonProgress={lessonProgress}
                submodulesProgress={submodulesProgress}
                activeLessonId={activeLessonId}
                learnerProfile={learnerProfile}
                onSelectLesson={handleSelectCurriculumLesson}
              />
            </motion.div>
          )}
          {activeModule === 'curriculum' && !moduleSwitchingMsg && (
            <motion.div {...PANEL_TRANSITION}>
              <CurriculumPage
                curriculum={curriculum}
                lessonProgress={lessonProgress}
                submodulesProgress={submodulesProgress}
                activeLessonId={activeLessonId}
                activeSubmoduleId={activeSubmoduleId}
                learnerProfile={learnerProfile}
                onSelectLesson={handleSelectCurriculumLesson}
                onBackToWorkspace={() =>
                  setActiveModule(lastModule && lastModule !== 'curriculum' ? lastModule : 'theory-library')
                }
                keyColors={keyColors}
                onChangeKeyColor={handleColorChange}
                onResetKeyColors={handleResetColors}
              />
            </motion.div>
          )}
          {activeModule === 'profile' && !moduleSwitchingMsg && (
            <motion.div {...PANEL_TRANSITION}>
              <ProfilePage
                user={user}
                learnerProfile={learnerProfile}
                onUpdateLearnerProfile={(nextProfile) =>
                  setLearnerProfile(normalizeLearnerProfile(nextProfile))
                }
                onBackToModule={() => setActiveModule(lastModule || 'theory-library')}
                onLogout={onLogout}
              />
            </motion.div>
          )}
        </Suspense>
      </main>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(() => getSessionUser());
  const [authModalMode, setAuthModalMode] = useState(null);
  const [transitionMessage, setTransitionMessage] = useState(null);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');
  const [showFarewell, setShowFarewell] = useState(false);
  const [farewellUserName, setFarewellUserName] = useState('');

  useEffect(() => {
    let unsubscribe = null;
    initAuthSession((nextUser) => {
      setUser(nextUser);
    }).then((unsub) => {
      if (typeof unsub === 'function') unsubscribe = unsub;
    });
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  const handleAuthSuccess = (loggedInUser) => {
    cancelCloudSync();
    setAuthModalMode(null);
    setShowFarewell(false);
    setTransitionMessage({ operation: 'login', userName: loggedInUser?.name || '' });
    setTimeout(() => {
      setUser(loggedInUser);
      setTransitionMessage(null);
    }, 850);
  };

  const handleRequestLogout = () => {
    audioEngine.stop();
    setLogoutError('');
    setShowLogoutConfirm(true);
  };

  const handleCancelLogout = () => {
    if (isLoggingOut) return;
    setShowLogoutConfirm(false);
    setLogoutError('');
  };

  const handleConfirmLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    setLogoutError('');

    const closingName = user?.name || '';
    await flushCloudSync(user?.id);
    const result = await logoutUser();

    if (!result?.ok) {
      setLogoutError(result?.error || 'Unable to sign out. Please try again.');
      setIsLoggingOut(false);
      return;
    }

    cancelCloudSync();
    audioEngine.stop();
    setShowLogoutConfirm(false);
    setIsLoggingOut(false);
    setUser(null);
    setFarewellUserName(closingName);
    setShowFarewell(true);
  };

  const handleFinishFarewell = () => {
    document.documentElement.removeAttribute('data-theme');
    setShowFarewell(false);
    setFarewellUserName('');
    setAuthModalMode(null);
  };

  if (transitionMessage) {
    return (
      <MotionConfig reducedMotion="user">
        <WorkspaceLoader
          operation={transitionMessage.operation}
          userName={transitionMessage.userName}
        />
      </MotionConfig>
    );
  }

  if (showFarewell) {
    return (
      <MotionConfig reducedMotion="user">
        <FarewellScreen userName={farewellUserName} onContinue={handleFinishFarewell} />
      </MotionConfig>
    );
  }

  if (!user) {
    return (
      <MotionConfig reducedMotion="user">
        <LandingPage onOpenAuth={(mode) => setAuthModalMode(mode)} />
        <AnimatePresence>
          {authModalMode && (
            <AuthModal
              initialMode={authModalMode}
              onClose={() => setAuthModalMode(null)}
              onSuccess={handleAuthSuccess}
            />
          )}
        </AnimatePresence>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <AuthenticatedWorkspace key={user.id} user={user} onLogout={handleRequestLogout} />
      <AnimatePresence>
        {showLogoutConfirm && (
          <LogoutConfirmModal
            isSubmitting={isLoggingOut}
            error={logoutError}
            onConfirm={handleConfirmLogout}
            onCancel={handleCancelLogout}
          />
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
