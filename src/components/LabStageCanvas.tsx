import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Droplets,
  Flame,
  FlaskConical,
  Snowflake,
  Sparkles,
  Wind,
} from 'lucide-react';

export interface LabState {
  activeStage: 1 | 2 | 3 | 4;
  spatulaCount: number; // 0..4 (excess reached at 3)
  isFilteringStage1: boolean;
  isFilteredStage1: boolean;
  isEffervescing: boolean;
  heatLevel: number; // 0..100 (optimal saturated: 68..86, overheated: >88)
  isHeating: boolean;
  glassRodTested: boolean;
  coolingMethod: 'slow-cool' | 'set-aside' | null;
  coolingTemp: number; // 85 down to 25
  isFilteringStage4: boolean;
  stage4Filtered: boolean;
  isWashingStage4: boolean;
  washChoice: 'cool-small' | 'warm-large' | null;
  dryMethod: 'filter-paper' | 'desiccator' | 'oven' | null;
  dryAnimationKey: number;
}

interface LabStageCanvasProps {
  state: LabState;
  showZh: boolean;
  onAddSpatula: () => void;
  onFilterStage1: () => void;
  onToggleHeating: () => void;
  onTestGlassRod: () => void;
  onUndoOverheat: () => void;
  onStartCooling: (method: 'slow-cool' | 'set-aside') => void;
  onStage4Filter: () => void;
  onStage4Wash: (choice: 'cool-small' | 'warm-large') => void;
  onStage4Dry: (method: 'filter-paper' | 'desiccator' | 'oven') => void;
  onSelectStage: (stage: 1 | 2 | 3 | 4) => void;
  maxUnlockedStage: 1 | 2 | 3 | 4;
}

export const LabStageCanvas: React.FC<LabStageCanvasProps> = ({
  state,
  showZh,
  onAddSpatula,
  onFilterStage1,
  onToggleHeating,
  onTestGlassRod,
  onUndoOverheat,
  onStartCooling,
  onStage4Filter,
  onStage4Wash,
  onStage4Dry,
  onSelectStage,
  maxUnlockedStage,
}) => {
  const excessReached = state.spatulaCount >= 3;
  const currentPh = Math.min(7.0, 1.0 + state.spatulaCount * 2.0);
  const isSaturated = state.heatLevel >= 68 && state.heatLevel <= 88;
  const isOverheated = state.heatLevel > 88;
  const crystalProgress = Math.max(0, Math.min(1, (85 - state.coolingTemp) / 60));

  // Solubility curve points for MgSO4 (g per 100g water vs Temp °C)
  // Approx data: 20°C: 35g, 40°C: 45g, 60°C: 55g, 80°C: 64g, 90°C: 68g
  const solubilityPath = 'M 36 112 Q 95 92 178 44';
  const dotX = 36 + ((state.coolingTemp - 20) / 70) * 142;
  const dotY =
    state.coolingTemp >= 25
      ? 112 - ((state.coolingTemp - 20) / 70) * 68
      : 108;

  const stageTabs: { id: 1 | 2 | 3 | 4; labelEn: string; labelZh: string }[] = [
    { id: 1, labelEn: '1. React & Filter', labelZh: '過量反應與過濾' },
    { id: 2, labelEn: '2. Heat to Saturate', labelZh: '加熱至飽和' },
    { id: 3, labelEn: '3. Cool & Crystallise', labelZh: '緩慢冷卻結晶' },
    { id: 4, labelEn: '4. Filter, Wash & Dry', labelZh: '過濾、清洗及弄乾' },
  ];

  return (
    <section
      aria-label="Interactive Chemistry Workbench"
      className="flex flex-col bg-white border border-[#E2E8F0] rounded-xl overflow-hidden"
    >
      {/* Stage Progression Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-[#E2E8F0] bg-[#F8FAFC]">
        <div className="flex items-center gap-1 p-1 bg-[#E2E8F0]/60 rounded-lg overflow-x-auto">
          {stageTabs.map((tab) => {
            const unlocked = tab.id <= maxUnlockedStage;
            const active = state.activeStage === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                disabled={!unlocked}
                onClick={() => onSelectStage(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed ${
                  active
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : unlocked
                    ? 'text-[#475569] hover:text-[#0F172A]'
                    : 'text-[#94A3B8] opacity-70'
                }`}
              >
                {tab.labelEn}
                {showZh && (
                  <span className="ml-1 text-[11px] font-normal text-[#64748B]">
                    {tab.labelZh}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Live Telemetry Readout */}
        <div className="flex items-center gap-3 text-xs font-mono tabular-nums text-[#475569] whitespace-nowrap shrink-0">
          {state.activeStage === 1 && (
            <>
              <span>pH {currentPh.toFixed(1)}</span>
              <span aria-hidden="true">·</span>
              <span>Spatulas: {state.spatulaCount}/3</span>
            </>
          )}
          {state.activeStage === 2 && (
            <>
              <span>Temp {Math.round(25 + state.heatLevel * 0.78)}°C</span>
              <span aria-hidden="true">·</span>
              <span>Conc. {state.heatLevel}%</span>
            </>
          )}
          {state.activeStage === 3 && (
            <>
              <span>Temp {state.coolingTemp}°C</span>
              <span aria-hidden="true">·</span>
              <span>Yield {Math.round(crystalProgress * 100)}%</span>
            </>
          )}
          {state.activeStage === 4 && (
            <>
              <span>Temp 25°C</span>
              <span aria-hidden="true">·</span>
              <span>Product: MgSO₄·7H₂O</span>
            </>
          )}
        </div>
      </div>

      {/* Main Bright Laboratory Workbench SVG Viewport */}
      <div className="relative bg-gradient-to-b from-[#F8FAFC] via-[#F1F5F9]/60 to-[#E2E8F0]/55 px-6 pt-6 pb-5 border-b border-[#E2E8F0]">
        {/* Subtle Benchtop Horizon */}
        <div className="w-full h-[330px] flex items-center justify-center">
          {/* STAGE 1 SVG */}
          {state.activeStage === 1 && (
            <svg
              viewBox="0 0 640 310"
              className="w-full h-full max-w-[640px]"
              role="img"
              aria-label="Stage 1: Adding excess solid magnesium carbonate to dilute sulphuric acid and filtering"
            >
              {/* Lab bench surface */}
              <rect x="20" y="264" width="600" height="14" rx="4" fill="#CBD5E1" />
              <line x1="20" y1="264" x2="620" y2="264" stroke="#94A3B8" strokeWidth="1.5" />

              {/* Left Side: Reaction Beaker */}
              <g transform="translate(80, 48)">
                {/* Spatula pouring powder when spatulas > 0 */}
                <g
                  transform={`translate(${state.isEffervescing ? '72, 16' : '98, 4'}) rotate(${
                    state.isEffervescing ? '-22' : '-8'
                  })`}
                  className="transition-transform duration-300"
                >
                  <rect x="0" y="0" width="96" height="6" rx="3" fill="#64748B" />
                  <path d="M -16 -2 L 4 -2 L 4 8 L -14 8 Q -22 3 -16 -2 Z" fill="#94A3B8" />
                  {!excessReached && (
                    <ellipse cx="-6" cy="-3" rx="9" ry="4" fill="#FFFFFF" stroke="#CBD5E1" />
                  )}
                </g>

                {/* Falling powder particles */}
                {state.isEffervescing && (
                  <g fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="0.6">
                    <circle cx="62" cy="48" r="2.2" />
                    <circle cx="68" cy="64" r="1.8" />
                    <circle cx="58" cy="78" r="2" />
                    <circle cx="66" cy="92" r="2.4" />
                  </g>
                )}

                {/* Liquid inside Beaker (Dilute H2SO4 -> MgSO4(aq)) */}
                <path
                  d="M 22 114 L 22 206 Q 22 214 30 214 L 114 214 Q 122 214 122 206 L 122 114 Z"
                  fill={excessReached ? '#E0F2FE' : '#BAE6FD'}
                  opacity="0.72"
                />
                {/* Liquid meniscus */}
                <ellipse cx="72" cy="114" rx="50" ry="5" fill="#7DD3FC" opacity="0.45" />

                {/* CO2 Effervescence Bubbles */}
                {(state.isEffervescing || (state.spatulaCount > 0 && !excessReached)) && (
                  <g>
                    <circle cx="48" cy="188" r="3" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1" className="animate-bubble" />
                    <circle cx="64" cy="196" r="4" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1" className="animate-bubble" style={{ animationDelay: '0.3s' }} />
                    <circle cx="82" cy="184" r="2.8" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1" className="animate-bubble" style={{ animationDelay: '0.6s' }} />
                    <circle cx="95" cy="194" r="3.5" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1" className="animate-bubble" style={{ animationDelay: '0.9s' }} />
                  </g>
                )}

                {/* Excess Unreacted Solid MgCO3 at bottom */}
                {excessReached && !state.isFilteredStage1 && (
                  <path
                    d="M 30 212 Q 52 199 72 203 Q 95 198 114 212 Z"
                    fill="#FFFFFF"
                    stroke="#94A3B8"
                    strokeWidth="1.2"
                  />
                )}

                {/* Beaker Glass Outline */}
                <path
                  d="M 16 58 L 22 66 L 22 206 Q 22 214 30 214 L 114 214 Q 122 214 122 206 L 122 58"
                  fill="none"
                  stroke="#334155"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                {/* Beaker Graduation Ticks */}
                <line x1="106" y1="100" x2="118" y2="100" stroke="#64748B" strokeWidth="1.2" />
                <line x1="110" y1="135" x2="118" y2="135" stroke="#64748B" strokeWidth="1.2" />
                <line x1="106" y1="170" x2="118" y2="170" stroke="#64748B" strokeWidth="1.2" />

                <text x="72" y="238" textAnchor="middle" className="fill-[#0F172A] text-[12px] font-semibold">
                  {excessReached ? 'Excess MgCO₃(s) + MgSO₄(aq)' : 'Dilute H₂SO₄(aq)'}
                </text>
              </g>

              {/* Transition Arrow */}
              <g transform="translate(268, 150)">
                <line
                  x1="0"
                  y1="0"
                  x2="76"
                  y2="0"
                  stroke={excessReached ? '#0284C7' : '#CBD5E1'}
                  strokeWidth="2.2"
                  strokeDasharray={state.isFilteredStage1 ? 'none' : '5 4'}
                />
                <polygon
                  points="76,-5 86,0 76,5"
                  fill={excessReached ? '#0284C7' : '#CBD5E1'}
                />
                <text x="40" y="-12" textAnchor="middle" className="fill-[#475569] text-[11px] font-medium">
                  Filter / Decant
                </text>
              </g>

              {/* Right Side: Filter Funnel + Conical Flask */}
              <g transform="translate(390, 42)" opacity={state.isFilteredStage1 || excessReached ? 1 : 0.42}>
                {/* Conical Flask */}
                <path
                  d="M 64 114 L 64 136 L 28 212 Q 24 220 34 220 L 126 220 Q 136 220 132 212 L 96 136 L 96 114"
                  fill="none"
                  stroke="#334155"
                  strokeWidth="2.4"
                />
                {/* Clear MgSO4(aq) Filtrate inside flask */}
                {state.isFilteredStage1 && (
                  <path
                    d="M 46 178 L 30 212 Q 26 218 35 218 L 125 218 Q 134 218 130 212 L 114 178 Z"
                    fill="#BAE6FD"
                    opacity="0.72"
                  />
                )}

                {/* Filter Funnel */}
                <polygon
                  points="36,42 124,42 86,102 86,138 74,138 74,102"
                  fill="#FFFFFF"
                  fillOpacity="0.65"
                  stroke="#334155"
                  strokeWidth="2.2"
                />
                {/* Filter Paper Cone */}
                <polygon
                  points="44,44 116,44 80,96"
                  fill="#F8FAFC"
                  stroke="#94A3B8"
                  strokeWidth="1.4"
                />

                {/* Unreacted MgCO3(s) residue trapped on filter paper */}
                {state.isFilteredStage1 && (
                  <>
                    <path d="M 65 74 Q 80 65 95 74 L 80 94 Z" fill="#FFFFFF" stroke="#64748B" strokeWidth="1" />
                    <circle cx="80" cy="144" r="3" fill="#0284C7" className="animate-drip" />
                    <text x="150" y="66" className="fill-[#475569] text-[11px] font-medium">
                      Residue: unreacted MgCO₃(s)
                    </text>
                    <line x1="94" y1="74" x2="144" y2="64" stroke="#94A3B8" strokeWidth="1" />
                  </>
                )}

                <text x="80" y="244" textAnchor="middle" className="fill-[#0F172A] text-[12px] font-semibold">
                  {state.isFilteredStage1 ? 'Clear MgSO₄(aq) Filtrate' : 'Filtration Setup'}
                </text>
              </g>
            </svg>
          )}

          {/* STAGE 2 SVG */}
          {state.activeStage === 2 && (
            <svg
              viewBox="0 0 640 310"
              className="w-full h-full max-w-[640px]"
              role="img"
              aria-label="Stage 2: Heating the magnesium sulphate filtrate until saturated"
            >
              {/* Bench */}
              <rect x="20" y="264" width="600" height="14" rx="4" fill="#CBD5E1" />
              <line x1="20" y1="264" x2="620" y2="264" stroke="#94A3B8" strokeWidth="1.5" />

              {/* Bunsen Burner + Tripod + Evaporating Basin */}
              <g transform="translate(115, 22)">
                {/* Tripod Legs */}
                <line x1="75" y1="138" x2="45" y2="242" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
                <line x1="165" y1="138" x2="195" y2="242" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
                <line x1="65" y1="138" x2="175" y2="138" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
                {/* Wire Gauze */}
                <rect x="55" y="131" width="130" height="6" rx="2" fill="#94A3B8" />

                {/* Bunsen Burner */}
                <rect x="92" y="232" width="56" height="10" rx="3" fill="#334155" />
                <rect x="114" y="182" width="12" height="50" fill="#475569" />

                {/* Flame */}
                {state.isHeating && (
                  <g>
                    <path
                      d="M 120 140 Q 134 162 120 182 Q 106 162 120 140 Z"
                      fill="#0284C7"
                      opacity="0.82"
                    />
                    <path
                      d="M 120 152 Q 127 166 120 180 Q 113 166 120 152 Z"
                      fill="#38BDF8"
                    />
                  </g>
                )}

                {/* Evaporating Basin */}
                <path
                  d="M 52 94 Q 58 131 120 131 Q 182 131 188 94 Z"
                  fill="#FFFFFF"
                  stroke="#334155"
                  strokeWidth="2.4"
                />
                {/* Solution Level shrinking as heatLevel rises */}
                {!isOverheated ? (
                  <path
                    d={`M ${60 + state.heatLevel * 0.14} ${102 + state.heatLevel * 0.14} Q 120 ${
                      128
                    } ${180 - state.heatLevel * 0.14} ${102 + state.heatLevel * 0.14} Z`}
                    fill={isSaturated ? '#7DD3FC' : '#BAE6FD'}
                    opacity="0.85"
                  />
                ) : (
                  <path
                    d="M 76 122 Q 120 128 164 122 L 154 127 L 86 127 Z"
                    fill="#F1F5F9"
                    stroke="#DC2626"
                    strokeWidth="1.2"
                  />
                )}

                {/* Crystal rim indicator when saturated */}
                {isSaturated && (
                  <g fill="#FFFFFF" stroke="#0284C7" strokeWidth="0.9">
                    <rect x="66" y="106" width="5" height="5" transform="rotate(20 66 106)" />
                    <rect x="168" y="106" width="5" height="5" transform="rotate(-15 168 106)" />
                  </g>
                )}

                {/* Steam Wisps */}
                {state.isHeating && !isOverheated && (
                  <g stroke="#94A3B8" strokeWidth="2" fill="none" strokeLinecap="round">
                    <path d="M 96 86 Q 90 74 98 62" className="animate-steam" />
                    <path d="M 120 84 Q 128 70 118 56" className="animate-steam" style={{ animationDelay: '0.5s' }} />
                    <path d="M 144 86 Q 138 74 146 62" className="animate-steam" style={{ animationDelay: '1s' }} />
                  </g>
                )}

                {/* Glass Rod Dip Test */}
                {state.glassRodTested && (
                  <g transform="translate(154, 24) rotate(26)">
                    <rect x="0" y="0" width="6" height="86" rx="3" fill="#E2E8F0" stroke="#475569" strokeWidth="1.4" />
                    {isSaturated && (
                      <g fill="#FFFFFF" stroke="#0284C7" strokeWidth="1">
                        <polygon points="3,82 7,87 3,92 -1,87" />
                        <circle cx="5" cy="78" r="2.2" />
                      </g>
                    )}
                  </g>
                )}
              </g>

              {/* Right Panel: Saturation & Glass Rod Readout */}
              <g transform="translate(388, 56)">
                <rect x="0" y="0" width="208" height="162" rx="10" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
                <text x="16" y="28" className="fill-[#0F172A] text-[13px] font-semibold">
                  Evaporation Monitor
                </text>
                <text x="16" y="46" className="fill-[#64748B] text-[11px]">
                  Target: Saturated zone (68–88%)
                </text>

                {/* Progress Bar */}
                <rect x="16" y="64" width="176" height="14" rx="7" fill="#F1F5F9" />
                {/* Optimal Zone Marker */}
                <rect x="135" y="61" width="36" height="20" rx="4" fill="#059669" fillOpacity="0.16" stroke="#059669" strokeWidth="1" />
                <rect
                  x="16"
                  y="64"
                  width={Math.min(176, (state.heatLevel / 100) * 176)}
                  height="14"
                  rx="7"
                  fill={isOverheated ? '#DC2626' : isSaturated ? '#059669' : '#0284C7'}
                />

                <text x="16" y="106" className="fill-[#0F172A] text-[12px] font-medium">
                  State:{' '}
                  {isOverheated
                    ? 'OVERHEATED (Dryness!)'
                    : isSaturated
                    ? 'SATURATED'
                    : 'Unsaturated'}
                </text>
                <text x="16" y="128" className="fill-[#475569] text-[11px]">
                  {state.glassRodTested
                    ? isSaturated
                      ? 'Glass rod: Tiny crystals formed!'
                      : 'Glass rod: No crystals yet.'
                    : 'Dip a glass rod to check saturation.'}
                </text>
              </g>
            </svg>
          )}

          {/* STAGE 3 SVG */}
          {state.activeStage === 3 && (
            <svg
              viewBox="0 0 640 310"
              className="w-full h-full max-w-[640px]"
              role="img"
              aria-label="Stage 3: Cooling the saturated magnesium sulphate solution slowly to form crystals"
            >
              {/* Bench */}
              <rect x="20" y="264" width="600" height="14" rx="4" fill="#CBD5E1" />
              <line x1="20" y1="264" x2="620" y2="264" stroke="#94A3B8" strokeWidth="1.5" />

              {/* Left: Evaporating Dish Cooling Slowly */}
              <g transform="translate(88, 86)">
                <path
                  d="M 20 72 Q 30 132 124 132 Q 218 132 228 72 Z"
                  fill="#FFFFFF"
                  stroke="#334155"
                  strokeWidth="2.4"
                />
                {/* Mother liquor */}
                <path
                  d="M 32 86 Q 124 128 216 86 Z"
                  fill="#BAE6FD"
                  opacity="0.72"
                />
                {/* Growing MgSO4·7H2O Crystals */}
                {crystalProgress > 0.08 && (
                  <g
                    fill="#FFFFFF"
                    stroke="#0284C7"
                    strokeWidth="1.3"
                    opacity={Math.min(1, crystalProgress * 1.25)}
                  >
                    <polygon points="88,116 98,98 106,116" />
                    <polygon points="108,119 124,92 134,118" />
                    <polygon points="136,118 148,100 158,117" />
                    {crystalProgress > 0.45 && (
                      <>
                        <polygon points="72,112 82,102 90,115" />
                        <polygon points="158,114 170,99 178,112" />
                        <rect x="115" y="106" width="12" height="12" transform="rotate(35 121 112)" />
                      </>
                    )}
                  </g>
                )}

                <text x="124" y="160" textAnchor="middle" className="fill-[#0F172A] text-[12px] font-semibold">
                  {state.coolingTemp <= 28
                    ? 'MgSO₄·7H₂O Crystals Formed'
                    : 'Saturated Solution Cooling'}
                </text>
              </g>

              {/* Right: Live Solubility vs Temperature Curve */}
              <g transform="translate(362, 42)">
                <rect x="0" y="0" width="234" height="196" rx="10" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
                <text x="16" y="26" className="fill-[#0F172A] text-[12px] font-semibold">
                  MgSO₄ Solubility Curve
                </text>

                <g transform="translate(18, 36)">
                  {/* Axes */}
                  <line x1="28" y1="12" x2="28" y2="128" stroke="#64748B" strokeWidth="1.5" />
                  <line x1="28" y1="128" x2="196" y2="128" stroke="#64748B" strokeWidth="1.5" />
                  {/* Grid */}
                  <line x1="28" y1="70" x2="196" y2="70" stroke="#F1F5F9" strokeWidth="1" />
                  {/* Curve */}
                  <path d={solubilityPath} fill="none" stroke="#0284C7" strokeWidth="2.5" />
                  {/* Live Point */}
                  <circle cx={dotX} cy={dotY} r="5.5" fill="#059669" stroke="#FFFFFF" strokeWidth="1.8" />
                  <text x="10" y="72" textAnchor="middle" transform="rotate(-90 10 72)" className="fill-[#64748B] text-[10px]">
                    Solubility (g/100g)
                  </text>
                  <text x="112" y="146" textAnchor="middle" className="fill-[#64748B] text-[10px]">
                    Temperature (°C): 20° → 90°
                  </text>
                </g>
              </g>
            </svg>
          )}

          {/* STAGE 4 SVG */}
          {state.activeStage === 4 && (
            <svg
              viewBox="0 0 640 310"
              className="w-full h-full max-w-[640px]"
              role="img"
              aria-label="Stage 4: Filtering, washing with a wash bottle of cool deionized water, and drying crystals with filter paper"
            >
              {/* Bench */}
              <rect x="20" y="264" width="600" height="14" rx="4" fill="#CBD5E1" />
              <line x1="20" y1="264" x2="620" y2="264" stroke="#94A3B8" strokeWidth="1.5" />

              {/* Left: Filter + Wash Bottle */}
              <g transform="translate(88, 46)">
                {/* Evaporating Dish pouring crystal suspension during Stage 4 filtration */}
                {state.isFilteringStage4 && (
                  <g>
                    <g transform="translate(-62, -16) rotate(32)">
                      <path
                        d="M 10 34 Q 16 62 56 62 Q 96 62 102 34 Z"
                        fill="#FFFFFF"
                        stroke="#334155"
                        strokeWidth="2.2"
                      />
                      <path d="M 22 44 Q 56 58 92 44 Z" fill="#BAE6FD" opacity="0.75" />
                    </g>
                    <path
                      d="M 18 28 Q 52 28 74 58"
                      fill="none"
                      stroke="#38BDF8"
                      strokeWidth="6"
                      strokeLinecap="round"
                      opacity="0.78"
                    />
                    <path
                      d="M 18 28 Q 52 28 74 58"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="2"
                      className="animate-stream"
                    />
                    <polygon points="44,31 50,26 53,34" fill="#FFFFFF" stroke="#0284C7" strokeWidth="0.9" />
                    <polygon points="60,42 66,37 69,45" fill="#FFFFFF" stroke="#0284C7" strokeWidth="0.9" />
                  </g>
                )}

                {/* Conical Flask */}
                <path
                  d="M 64 114 L 64 136 L 28 212 Q 24 220 34 220 L 126 220 Q 136 220 132 212 L 96 136 L 96 114"
                  fill="none"
                  stroke="#334155"
                  strokeWidth="2.4"
                />
                {state.isFilteringStage4 && (
                  <path
                    d="M 38 198 L 30 212 Q 26 218 35 218 L 125 218 Q 134 218 130 212 L 122 198 Z"
                    fill="#BAE6FD"
                    opacity="0.65"
                  />
                )}
                {state.stage4Filtered && (
                  <path
                    d="M 46 184 L 30 212 Q 26 218 35 218 L 125 218 Q 134 218 130 212 L 114 184 Z"
                    fill="#BAE6FD"
                    opacity="0.68"
                  />
                )}

                {/* Funnel */}
                <polygon
                  points="36,42 124,42 86,102 86,138 74,138 74,102"
                  fill="#FFFFFF"
                  fillOpacity="0.65"
                  stroke="#334155"
                  strokeWidth="2.2"
                />
                <polygon points="44,44 116,44 80,96" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.4" />

                {/* Liquid inside funnel while filtering or washing */}
                {(state.isFilteringStage4 || state.isWashingStage4) && (
                  <polygon points="56,62 104,62 80,94" fill="#BAE6FD" opacity="0.65" />
                )}

                {/* Crystals inside filter paper */}
                {(state.isFilteringStage4 || state.stage4Filtered) && state.washChoice !== 'warm-large' && (
                  <g fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.15">
                    <polygon points="65,78 73,65 81,78" />
                    <polygon points="78,80 86,67 94,80" />
                    <polygon points="72,88 80,75 88,88" />
                  </g>
                )}

                {/* Shrunk/dissolving crystals warning when warm water used */}
                {state.washChoice === 'warm-large' && (
                  <g>
                    <g fill="#FFFFFF" stroke="#DC2626" strokeWidth="0.9" opacity="0.45">
                      <polygon points="76,84 80,78 84,84" />
                    </g>
                    {/* Large warm water pouring stream */}
                    <path
                      d="M 16 4 Q 56 8 78 58"
                      fill="none"
                      stroke="#F97316"
                      strokeWidth="8"
                      strokeLinecap="round"
                      opacity="0.65"
                    />
                    <path d="M 60 12 Q 56 2 62 -6" fill="none" stroke="#94A3B8" strokeWidth="1.8" className="animate-steam" />
                    <path d="M 74 10 Q 70 0 76 -8" fill="none" stroke="#94A3B8" strokeWidth="1.8" className="animate-steam" style={{ animationDelay: '0.4s' }} />
                  </g>
                )}

                {/* Filtration / Wash Droplets dripping into flask */}
                {(state.isFilteringStage4 || state.isWashingStage4) && (
                  <g>
                    <circle cx="80" cy="140" r="3.2" fill="#0284C7" className="animate-drip" />
                    <circle cx="80" cy="140" r="2.6" fill="#38BDF8" className="animate-drip" style={{ animationDelay: '0.45s' }} />
                  </g>
                )}

                {/* Squeeze Wash Bottle Animation (Step 2a: Cool Deionized Water) */}
                {state.washChoice === 'cool-small' && (
                  <g>
                    {/* Wash bottle positioned upper-left angled toward funnel */}
                    <g transform="translate(-54, -22) rotate(28)">
                      {/* Bottle body (squeezes while washing) */}
                      <g className={state.isWashingStage4 ? 'animate-squeeze' : ''}>
                        <rect
                          x="10"
                          y="20"
                          width="34"
                          height="56"
                          rx="8"
                          fill="#FFFFFF"
                          stroke="#334155"
                          strokeWidth="2"
                        />
                        {/* Cool deionized water inside bottle */}
                        <rect x="13" y="36" width="28" height="37" rx="5" fill="#BAE6FD" opacity="0.85" />
                        <text x="27" y="57" textAnchor="middle" className="fill-[#0369A1] text-[8px] font-bold">
                          H₂O
                        </text>
                      </g>
                      {/* Screw Cap */}
                      <rect x="18" y="10" width="18" height="10" rx="2" fill="#0284C7" />
                      {/* Bent Spout Nozzle */}
                      <path
                        d="M 27 10 L 27 -2 Q 27 -8 35 -6 L 56 2"
                        fill="none"
                        stroke="#334155"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                      />
                    </g>

                    {/* Fine cool water stream from wash bottle spout onto crystals */}
                    <path
                      d="M 14 14 Q 50 18 76 62"
                      fill="none"
                      stroke="#0284C7"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      className={state.isWashingStage4 ? 'animate-stream' : ''}
                      opacity={state.isWashingStage4 ? 0.95 : 0.45}
                    />
                    {state.isWashingStage4 && (
                      <g fill="#0284C7">
                        <circle cx="64" cy="44" r="2.2" />
                        <circle cx="72" cy="54" r="2.2" />
                      </g>
                    )}
                    <text x="-20" y="-20" className="fill-[#0369A1] text-[10px] font-semibold">
                      Cool Deionized H₂O
                    </text>
                  </g>
                )}

                <text x="80" y="242" textAnchor="middle" className="fill-[#0F172A] text-[12px] font-semibold">
                  {state.isFilteringStage4
                    ? 'Filtering Crystals...'
                    : state.isWashingStage4
                    ? 'Washing with Cool Water...'
                    : '1. Filter & Wash Crystals'}
                </text>
              </g>

              {/* Arrow */}
              <g transform="translate(264, 150)">
                <line
                  x1="0"
                  y1="0"
                  x2="70"
                  y2="0"
                  stroke={state.washChoice === 'cool-small' ? '#059669' : '#CBD5E1'}
                  strokeWidth="2.2"
                />
                <polygon
                  points="70,-5 80,0 70,5"
                  fill={state.washChoice === 'cool-small' ? '#059669' : '#CBD5E1'}
                />
              </g>

              {/* Right: Drying Station */}
              <g transform="translate(376, 66)" opacity={state.washChoice === 'cool-small' ? 1 : 0.45}>
                {state.dryMethod === 'desiccator' ? (
                  <g>
                    <path d="M 30 130 L 170 130 L 158 172 L 42 172 Z" fill="#E2E8F0" stroke="#334155" strokeWidth="2.2" />
                    <rect x="52" y="144" width="96" height="14" rx="4" fill="#93C5FD" opacity="0.7" />
                    <path d="M 28 130 Q 100 42 172 130 Z" fill="#FFFFFF" fillOpacity="0.7" stroke="#334155" strokeWidth="2.2" />
                    <circle cx="100" cy="64" r="8" fill="#FFFFFF" stroke="#334155" strokeWidth="2" />
                    <g fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.2">
                      <polygon points="82,126 90,114 98,126" />
                      <polygon points="100,126 110,112 118,126" />
                    </g>
                    <path d="M 134 104 L 136 98 L 138 104 L 144 106 L 138 108 L 136 114 L 134 108 L 128 106 Z" fill="#059669" className="animate-sparkle" />
                  </g>
                ) : state.dryMethod === 'oven' ? (
                  <g>
                    <rect x="34" y="48" width="132" height="122" rx="8" fill="#F1F5F9" stroke="#334155" strokeWidth="2.4" />
                    <rect x="52" y="68" width="96" height="68" rx="4" fill="#FFFBEB" stroke="#64748B" strokeWidth="1.6" />
                    <g fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.2">
                      <polygon points="86,126 94,114 102,126" />
                      <polygon points="102,126 110,114 118,126" />
                    </g>
                    <path d="M 76 92 Q 82 86 76 80" fill="none" stroke="#D97706" strokeWidth="1.6" className="animate-steam" />
                    <path d="M 122 92 Q 128 86 122 80" fill="none" stroke="#D97706" strokeWidth="1.6" className="animate-steam" style={{ animationDelay: '0.5s' }} />
                    <text x="100" y="156" textAnchor="middle" className="fill-[#D97706] text-[11px] font-mono">
                      45°C GENTLE
                    </text>
                  </g>
                ) : (
                  <g key={state.dryAnimationKey}>
                    {/* Bottom Filter Paper Sheet */}
                    <ellipse cx="100" cy="152" rx="80" ry="20" fill="#FFFFFF" stroke="#64748B" strokeWidth="2" />

                    {/* Hydrated Crystals on Bottom Filter Paper */}
                    <g fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.3">
                      <polygon points="72,146 82,130 92,146" />
                      <polygon points="92,149 103,128 113,149" />
                      <polygon points="111,146 121,132 130,146" />
                    </g>

                    {/* Moisture droplets absorbed during filter paper pressing */}
                    {state.dryMethod === 'filter-paper' && (
                      <>
                        <g fill="#38BDF8" className="animate-moisture-absorb">
                          <circle cx="64" cy="146" r="2.6" />
                          <circle cx="88" cy="154" r="2.2" />
                          <circle cx="116" cy="154" r="2.4" />
                          <circle cx="136" cy="146" r="2.6" />
                        </g>

                        {/* Top Filter Paper Sheet gently pressing & blotting */}
                        <g className="animate-paper-press">
                          <ellipse
                            cx="100"
                            cy="118"
                            rx="76"
                            ry="17"
                            fill="#FFFFFF"
                            fillOpacity="0.92"
                            stroke="#475569"
                            strokeWidth="1.9"
                            strokeDasharray="5 3"
                          />
                          {/* Faint absorbed water spots on upper paper */}
                          <ellipse cx="86" cy="118" rx="9" ry="3.5" fill="#BAE6FD" opacity="0.6" />
                          <ellipse cx="112" cy="120" rx="11" ry="4" fill="#BAE6FD" opacity="0.55" />
                        </g>

                        {/* Clean Dry Sparkles */}
                        <path
                          d="M 142 126 L 144 120 L 146 126 L 152 128 L 146 130 L 144 136 L 142 130 L 136 128 Z"
                          fill="#059669"
                          className="animate-sparkle"
                        />
                      </>
                    )}
                  </g>
                )}

                <text x="100" y="218" textAnchor="middle" className="fill-[#0F172A] text-[12px] font-semibold">
                  {state.dryMethod === 'filter-paper'
                    ? '2. Blotted Dry with Filter Paper'
                    : '2. Dry Pure Crystals'}
                </text>
              </g>
            </svg>
          )}
        </div>
      </div>

      {/* Interactive Control Deck Below Workbench */}
      <div className="p-5 bg-white space-y-4">
        {state.activeStage === 1 && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-[#0F172A]">
                  Stage 1: Add Excess Solid MgCO₃ & Filter
                  {showZh && <span className="ml-2 text-sm font-normal text-[#64748B]">第一階段：加入過量碳酸鎂固體並過濾</span>}
                </h2>
                <p className="text-sm text-[#475569] mt-0.5">
                  {!excessReached
                    ? 'Add solid magnesium carbonate spatula by spatula until effervescence stops and unreacted solid remains.'
                    : state.isFilteringStage1
                    ? 'Filtering out unreacted solid MgCO₃(s) and collecting clear MgSO₄(aq) filtrate...'
                    : !state.isFilteredStage1
                    ? 'Effervescence has stopped—excess solid MgCO₃(s) is visible. Now separate it from MgSO₄(aq).'
                    : 'Unreacted MgCO₃(s) removed! Pure MgSO₄(aq) filtrate is ready for Stage 2.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={onAddSpatula}
                  disabled={excessReached}
                  className="px-4 py-2 rounded-lg text-sm font-medium bg-[#0284C7] text-white hover:bg-[#0369A1] disabled:bg-[#E2E8F0] disabled:text-[#94A3B8] transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0 flex items-center gap-2"
                >
                  <FlaskConical className="w-4 h-4" />
                  <span>Add Spatula of MgCO₃(s)</span>
                </button>
                <button
                  type="button"
                  onClick={onFilterStage1}
                  disabled={!excessReached || state.isFilteredStage1 || state.isFilteringStage1}
                  className="px-4 py-2 rounded-lg text-sm font-medium border border-[#CBD5E1] bg-white text-[#0F172A] hover:bg-[#F8FAFC] disabled:opacity-45 transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0"
                >
                  {state.isFilteringStage1
                    ? 'Filtering...'
                    : state.isFilteredStage1
                    ? 'Filtered ✓'
                    : 'Filter / Decant Mixture'}
                </button>
                {state.isFilteredStage1 && (
                  <button
                    type="button"
                    onClick={() => onSelectStage(2)}
                    className="px-4 py-2 rounded-lg text-sm font-medium bg-[#059669] text-white hover:bg-[#047857] transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Proceed to Heating</span>
                  </button>
                )}
              </div>
            </div>
            {state.spatulaCount > 0 && !excessReached && (
              <div className="text-xs text-[#D97706] bg-[#FFFBEB] border border-[#FDE68A] rounded-lg px-3.5 py-2.5 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  CAUTION: Gas bubbles are still evolving (pH {currentPh.toFixed(1)}). Unreacted H₂SO₄ remains—keep adding until <strong>excess</strong>!
                  {showZh && '（氣泡仍未停止，代表稀硫酸未完全反應，必須繼續加入至過量。）'}
                </span>
              </div>
            )}
          </div>
        )}

        {state.activeStage === 2 && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-[#0F172A]">
                  Stage 2: Heat Filtrate Until Saturated
                  {showZh && <span className="ml-2 text-sm font-normal text-[#64748B]">第二階段：加熱濾液至飽和</span>}
                </h2>
                <p className="text-sm text-[#475569] mt-0.5">
                  Heat the MgSO₄(aq) solution gently to evaporate water, then test with a cool glass rod. Stop as soon as it becomes saturated.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={onToggleHeating}
                  disabled={isOverheated}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-2 ${
                    state.isHeating
                      ? 'bg-[#D97706] text-white hover:bg-[#B45309]'
                      : 'bg-[#0284C7] text-white hover:bg-[#0369A1]'
                  } disabled:opacity-45`}
                >
                  <Flame className="w-4 h-4" />
                  <span>{state.isHeating ? 'Stop Heating' : 'Turn On Bunsen Burner'}</span>
                </button>
                <button
                  type="button"
                  onClick={onTestGlassRod}
                  disabled={state.heatLevel < 20 || isOverheated}
                  className="px-4 py-2 rounded-lg text-sm font-medium border border-[#CBD5E1] bg-white text-[#0F172A] hover:bg-[#F8FAFC] disabled:opacity-45 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Glass Rod Dip Test
                </button>
                {isSaturated && !state.isHeating && (
                  <button
                    type="button"
                    onClick={() => onSelectStage(3)}
                    className="px-4 py-2 rounded-lg text-sm font-medium bg-[#059669] text-white hover:bg-[#047857] transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Proceed to Cooling</span>
                  </button>
                )}
              </div>
            </div>

            {isOverheated && (
              <div className="text-xs text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>
                    ERROR: Heated to dryness! Water of crystallisation is lost, leaving anhydrous MgSO₄ powder instead of crystals.
                    {showZh && '（切勿加熱至乾！會失去結晶水並只得白色粉末。）'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onUndoOverheat}
                  className="px-3 py-1 rounded bg-[#DC2626] text-white font-medium hover:bg-[#B91C1C] cursor-pointer"
                >
                  Reset to Saturated
                </button>
              </div>
            )}

            {isSaturated && !isOverheated && (
              <div className="text-xs text-[#059669] bg-[#ECFDF5] border border-[#A7F3D0] rounded-lg px-3.5 py-2.5 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  SATURATED: Solution is concentrated/saturated! Stop heating and move to Stage 3 to cool slowly.
                  {showZh && '（已達飽和溶液！請停止加熱並進入冷卻結晶階段。）'}
                </span>
              </div>
            )}
          </div>
        )}

        {state.activeStage === 3 && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-[#0F172A]">
                  Stage 3: Cool Saturated Solution Slowly
                  {showZh && <span className="ml-2 text-sm font-normal text-[#64748B]">第三階段：緩慢冷卻析出晶體</span>}
                </h2>
                <p className="text-sm text-[#475569] mt-0.5">
                  Choose a DSE-accepted crystallisation route and observe the solubility drop from 85°C to 25°C.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onStartCooling('slow-cool')}
                  disabled={state.coolingTemp <= 25}
                  className="px-4 py-2 rounded-lg text-sm font-medium bg-[#0284C7] text-white hover:bg-[#0369A1] disabled:bg-[#E2E8F0] disabled:text-[#94A3B8] transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-2"
                >
                  <Snowflake className="w-4 h-4" />
                  <span>Cool Slowly at Room Conditions</span>
                </button>
                <button
                  type="button"
                  onClick={() => onStartCooling('set-aside')}
                  disabled={state.coolingTemp <= 25}
                  className="px-4 py-2 rounded-lg text-sm font-medium border border-[#CBD5E1] bg-white text-[#0F172A] hover:bg-[#F8FAFC] disabled:opacity-45 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Set Aside to Evaporate Slowly
                </button>
                {state.coolingTemp <= 25 && (
                  <button
                    type="button"
                    onClick={() => onSelectStage(4)}
                    className="px-4 py-2 rounded-lg text-sm font-medium bg-[#059669] text-white hover:bg-[#047857] transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Harvest Crystals</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {state.activeStage === 4 && (
          <div className="space-y-3">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">
                Stage 4: Filter, Wash with Cool Deionized Water & Dry
                {showZh && <span className="ml-2 text-sm font-normal text-[#64748B]">第四階段：過濾、少量冷去離子水清洗及弄乾</span>}
              </h2>
              <p className="text-sm text-[#475569] mt-0.5">
                Complete all three final recovery steps in order to secure Mark 4.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onStage4Filter}
                disabled={state.stage4Filtered || state.isFilteringStage4}
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0 ${
                  state.stage4Filtered
                    ? 'bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]'
                    : 'bg-[#0284C7] text-white hover:bg-[#0369A1] disabled:opacity-65'
                }`}
              >
                {state.isFilteringStage4
                  ? '1. Filtering...'
                  : state.stage4Filtered
                  ? '1. Filtered ✓'
                  : '1. Filter Crystals'}
              </button>

              <button
                type="button"
                onClick={() => onStage4Wash('cool-small')}
                disabled={!state.stage4Filtered || state.isWashingStage4 || state.washChoice === 'cool-small'}
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0 flex items-center gap-1.5 disabled:opacity-45 ${
                  state.washChoice === 'cool-small'
                    ? 'bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]'
                    : 'border border-[#CBD5E1] bg-white text-[#0F172A] hover:bg-[#F8FAFC]'
                }`}
              >
                <Droplets className="w-4 h-4" />
                <span>
                  {state.isWashingStage4
                    ? '2a. Washing with Wash Bottle...'
                    : state.washChoice === 'cool-small'
                    ? '2a. Washed (Cool Water) ✓'
                    : '2a. Wash: Small Amount Cool Water'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onStage4Wash('warm-large')}
                disabled={!state.stage4Filtered || state.isWashingStage4 || state.washChoice === 'cool-small'}
                className="px-3.5 py-2 rounded-lg text-sm font-medium border border-[#CBD5E1] bg-white text-[#475569] hover:bg-[#FEF2F2] hover:text-[#DC2626] disabled:opacity-45 transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0"
              >
                2b. Test: Large Amount Warm Water
              </button>
            </div>

            {state.washChoice === 'warm-large' && (
              <div className="text-xs text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3.5 py-2.5 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  ERROR: Large volume of warm water redissolved your crystals! Choose a <strong>small amount of cool deionized water</strong> instead.
                  {showZh && '（用大量溫水會令晶體重新溶解流失！請改選少量冷去離子水。）'}
                </span>
              </div>
            )}

            {state.washChoice === 'cool-small' && !state.isWashingStage4 && (
              <div className="pt-2 border-t border-[#E2E8F0] flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-[#475569] mr-1 flex items-center gap-1">
                  <Wind className="w-3.5 h-3.5" />
                  3. Select Drying Method:
                </span>
                {(
                  [
                    { id: 'filter-paper', label: 'Filter Paper' },
                    { id: 'desiccator', label: 'Desiccator' },
                    { id: 'oven', label: 'Gentle Heating / Oven' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onStage4Dry(m.id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      state.dryMethod === m.id
                        ? 'bg-[#059669] text-white'
                        : 'bg-[#F1F5F9] text-[#334155] hover:bg-[#E2E8F0]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
