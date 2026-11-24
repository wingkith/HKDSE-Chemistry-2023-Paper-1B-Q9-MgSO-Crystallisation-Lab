/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { DseRubricDeck } from './components/DseRubricDeck';
import { LabStageCanvas, LabState } from './components/LabStageCanvas';
import { LessonGuideView } from './components/LessonGuideView';
import { TermBankView } from './components/TermBankView';
import { WritingTrainerView } from './components/WritingTrainerView';
import { DSE_QUESTION } from './data/dseContent';

type AppView = 'lab' | 'writing' | 'terms' | 'lesson-guide';

const INITIAL_LAB_STATE: LabState = {
  activeStage: 1,
  spatulaCount: 0,
  isFilteringStage1: false,
  isFilteredStage1: false,
  isEffervescing: false,
  heatLevel: 0,
  isHeating: false,
  glassRodTested: false,
  coolingMethod: null,
  coolingTemp: 85,
  isFilteringStage4: false,
  stage4Filtered: false,
  isWashingStage4: false,
  washChoice: null,
  dryMethod: null,
  dryAnimationKey: 0,
};

const STORAGE_KEY = 'hkdse_mgso4_lab_v1';

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>('lab');
  const [showZh, setShowZh] = useState<boolean>(true);
  const [labState, setLabState] = useState<LabState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.labState) {
          return {
            ...INITIAL_LAB_STATE,
            ...parsed.labState,
            isHeating: false,
            isEffervescing: false,
            isFilteringStage1: false,
            isFilteringStage4: false,
            isWashingStage4: false,
          };
        }
      }
    } catch {
      // Ignore storage error
    }
    return INITIAL_LAB_STATE;
  });
  const [draftText, setDraftText] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.draftText === 'string') return parsed.draftText;
      }
    } catch {
      // Ignore storage error
    }
    return '';
  });

  // Persist revision progress locally
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ labState, draftText })
      );
    } catch {
      // Ignore storage error
    }
  }, [labState, draftText]);

  // Continuous heating loop in Stage 2
  useEffect(() => {
    if (!labState.isHeating || labState.activeStage !== 2) return;
    const timer = window.setInterval(() => {
      setLabState((prev) => {
        if (!prev.isHeating) return prev;
        const nextLevel = Math.min(100, prev.heatLevel + 4);
        return {
          ...prev,
          heatLevel: nextLevel,
          isHeating: nextLevel >= 100 ? false : prev.isHeating,
        };
      });
    }, 320);
    return () => window.clearInterval(timer);
  }, [labState.isHeating, labState.activeStage]);

  // Continuous cooling loop in Stage 3
  useEffect(() => {
    if (!labState.coolingMethod || labState.coolingTemp <= 25) return;
    const stepMs = labState.coolingMethod === 'slow-cool' ? 220 : 180;
    const timer = window.setInterval(() => {
      setLabState((prev) => {
        if (prev.coolingTemp <= 25) return prev;
        return { ...prev, coolingTemp: Math.max(25, prev.coolingTemp - 4) };
      });
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [labState.coolingMethod, labState.coolingTemp]);

  // Earned DSE marks derived from real lab completion
  const mark1Earned = labState.spatulaCount >= 3 && labState.isFilteredStage1;
  const mark2Earned = labState.heatLevel >= 68 && labState.heatLevel <= 88 && !labState.isHeating;
  const mark3Earned = labState.coolingTemp <= 25;
  const mark4Earned =
    labState.stage4Filtered &&
    labState.washChoice === 'cool-small' &&
    labState.dryMethod !== null;

  const earnedMarks = [mark1Earned, mark2Earned, mark3Earned, mark4Earned];

  const maxUnlockedStage: 1 | 2 | 3 | 4 = mark3Earned
    ? 4
    : mark2Earned
    ? 3
    : mark1Earned
    ? 2
    : 1;

  const handleAddSpatula = () => {
    setLabState((prev) => {
      const nextCount = Math.min(3, prev.spatulaCount + 1);
      return {
        ...prev,
        spatulaCount: nextCount,
        isEffervescing: nextCount < 3,
      };
    });
    window.setTimeout(() => {
      setLabState((prev) => ({ ...prev, isEffervescing: false }));
    }, 900);
  };

  const handleFilterStage1 = () => {
    setLabState((prev) => ({
      ...prev,
      isFilteringStage1: true,
    }));
    window.setTimeout(() => {
      setLabState((prev) => ({
        ...prev,
        isFilteringStage1: false,
        isFilteredStage1: true,
      }));
    }, 2300);
  };

  const handleToggleHeating = () => {
    setLabState((prev) => ({
      ...prev,
      isHeating: !prev.isHeating,
    }));
  };

  const handleTestGlassRod = () => {
    setLabState((prev) => ({
      ...prev,
      glassRodTested: true,
      isHeating: prev.heatLevel >= 68 ? false : prev.isHeating,
    }));
  };

  const handleUndoOverheat = () => {
    setLabState((prev) => ({
      ...prev,
      heatLevel: 76,
      isHeating: false,
      glassRodTested: true,
    }));
  };

  const handleStartCooling = (method: 'slow-cool' | 'set-aside') => {
    setLabState((prev) => ({
      ...prev,
      coolingMethod: method,
    }));
  };

  const handleStage4Filter = () => {
    setLabState((prev) => ({ ...prev, isFilteringStage4: true }));
    window.setTimeout(() => {
      setLabState((prev) => ({
        ...prev,
        isFilteringStage4: false,
        stage4Filtered: true,
      }));
    }, 2100);
  };

  const handleStage4Wash = (choice: 'cool-small' | 'warm-large') => {
    if (choice === 'cool-small') {
      setLabState((prev) => ({
        ...prev,
        washChoice: 'cool-small',
        isWashingStage4: true,
      }));
      window.setTimeout(() => {
        setLabState((prev) => ({
          ...prev,
          isWashingStage4: false,
        }));
      }, 2100);
    } else {
      setLabState((prev) => ({ ...prev, washChoice: choice, isWashingStage4: false }));
    }
  };

  const handleStage4Dry = (method: 'filter-paper' | 'desiccator' | 'oven') => {
    setLabState((prev) => ({
      ...prev,
      dryMethod: method,
      dryAnimationKey: prev.dryAnimationKey + 1,
    }));
  };

  const handleResetLab = () => {
    setLabState(INITIAL_LAB_STATE);
    setCurrentView('lab');
  };

  const navItems: { id: AppView; label: string }[] = [
    { id: 'lab', label: 'Lab Simulation' },
    { id: 'writing', label: 'DSE Writing' },
    { id: 'terms', label: 'Term Bank' },
    { id: 'lesson-guide', label: 'Lesson Guide' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-[1440px] mx-auto px-6 py-4 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setCurrentView('lab')}
            className="text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 cursor-pointer"
          >
            MgSO₄ Crystallisation Lab
          </button>

          {/* Zone 2: Concise single-line nav links */}
          <nav className="flex items-center gap-6 overflow-x-auto">
            {navItems.map((item) => {
              const active = currentView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCurrentView(item.id)}
                  className={`text-sm font-medium pb-0.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-[#0284C7] border-b-2 border-[#0284C7]'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleResetLab}
              className="px-4 py-2 text-xs font-medium text-white bg-[#0F172A] rounded-lg hover:bg-[#1E293B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Reset Lab
            </button>
          </div>
        </div>
      </header>

      {/* Workspace Toolbar (Bilingual Toggle & Exam Context) */}
      <div className="border-b border-[#E2E8F0] bg-[#F8FAFC]">
        <div className="max-w-[1440px] mx-auto px-6 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569]">
            <span className="font-semibold text-[#0F172A]">{DSE_QUESTION.paper}</span>
            <span aria-hidden="true">·</span>
            <span>Preparing MgSO₄ crystals from solid MgCO₃ & dilute H₂SO₄</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">5 Marks</span>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#E2E8F0]/60 rounded-lg">
            <button
              type="button"
              onClick={() => setShowZh(true)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showZh
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              EN + 中文術語提示
            </button>
            <button
              type="button"
              onClick={() => setShowZh(false)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                !showZh
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              EN Only (Exam)
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-6 py-6">
        {currentView === 'lab' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8">
              <LabStageCanvas
                state={labState}
                showZh={showZh}
                maxUnlockedStage={maxUnlockedStage}
                onAddSpatula={handleAddSpatula}
                onFilterStage1={handleFilterStage1}
                onToggleHeating={handleToggleHeating}
                onTestGlassRod={handleTestGlassRod}
                onUndoOverheat={handleUndoOverheat}
                onStartCooling={handleStartCooling}
                onStage4Filter={handleStage4Filter}
                onStage4Wash={handleStage4Wash}
                onStage4Dry={handleStage4Dry}
                onSelectStage={(stage) =>
                  setLabState((prev) => ({
                    ...prev,
                    activeStage: stage,
                    isHeating: false,
                  }))
                }
              />
            </div>

            <div className="lg:col-span-4">
              <DseRubricDeck
                earnedMarks={earnedMarks}
                showZh={showZh}
                onGoToWriting={() => setCurrentView('writing')}
              />
            </div>
          </div>
        )}

        {currentView === 'writing' && (
          <WritingTrainerView
            showZh={showZh}
            draftText={draftText}
            onChangeDraft={setDraftText}
          />
        )}

        {currentView === 'terms' && <TermBankView showZh={showZh} />}

        {currentView === 'lesson-guide' && <LessonGuideView />}
      </main>
    </div>
  );
}
