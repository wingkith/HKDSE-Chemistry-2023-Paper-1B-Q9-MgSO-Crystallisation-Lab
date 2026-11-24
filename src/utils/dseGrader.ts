export interface MarkCheckResult {
  id: number;
  titleEn: string;
  titleZh: string;
  earned: boolean;
  position: number;
  matchedNotes: string[];
  missingHintEn: string;
  missingHintZh: string;
}

export interface DseGradingReport {
  knowledgeScore: number;
  communicationMark: number;
  totalScore: number;
  marks: MarkCheckResult[];
  warnings: { code: string; messageEn: string; messageZh: string }[];
  communicationReasons: { passed: boolean; labelEn: string; labelZh: string }[];
  orderValid: boolean;
}

export function gradeDseAnswer(rawText: string): DseGradingReport {
  const text = rawText.trim();
  const lower = text.toLowerCase();

  // Fatal conceptual traps
  const warnings: { code: string; messageEn: string; messageZh: string }[] = [];
  const hasHeatToDryness =
    /\b(heat|evaporate|boil)\b[^.!?\n]{0,35}\b(to\s+dryness|completely\s+dry|until\s+dry)\b/.test(
      lower
    );
  if (hasHeatToDryness) {
    warnings.push({
      code: 'DRY_TRAP',
      messageEn:
        'Conceptual error detected: "heat/evaporate to dryness" drives off water of crystallisation and prevents hydrated crystals from forming.',
      messageZh:
        '發現常見失分陷阱：「加熱／蒸乾至乾」會令晶體失去結晶水，無法得到水合硫酸鎂晶體。',
    });
  }

  const hasExcessAcid = /\bexcess\s+(dilute\s+)?(sulphuric|sulfuric)\s+acid\b/.test(lower);
  if (hasExcessAcid) {
    warnings.push({
      code: 'EXCESS_ACID',
      messageEn:
        'Reagent error: Add excess solid magnesium carbonate (insoluble), NOT excess sulphuric acid (which cannot be filtered off).',
      messageZh:
        '試劑錯誤：應加入過量「固體碳酸鎂」，而非過量硫酸（過量酸液無法透過過濾除去）。',
    });
  }

  const hasWarmWash =
    /\bwash\b[^.!?\n]{0,40}\b(hot|warm|boiling)\s+(deionized\s+|distilled\s+)?water\b/.test(lower);
  if (hasWarmWash) {
    warnings.push({
      code: 'WARM_WASH',
      messageEn:
        'Washing error: Use COOL (cold) water rather than warm/hot water so crystals do not redissolve.',
      messageZh:
        '清洗錯誤：應使用「冷」去離子水清洗晶體，用熱水會令晶體重新溶解。',
    });
  }

  // Mark 1: Excess MgCO3 + dilute H2SO4 + filter/decant
  const posReact = lower.search(/magnesium\s+carbonate|mgco3/);
  const hasAcid = /sulphuric\s+acid|sulfuric\s+acid|h2so4/.test(lower);
  const hasExcessSolid =
    /\bexcess\b/.test(lower) && !hasExcessAcid;
  const hasUnreactedRemoval =
    /\b(unreacted|remaining|excess)\b[^.!?\n]{0,35}\b(magnesium\s+carbonate|solid|mgco3)\b/.test(
      lower
    ) || /\bno\s+more\s+(gas\s+)?bubbles|effervescence\s+(stops|ceases)\b/.test(lower);
  const firstFilterMatch = lower.match(/\b(filter|filtrate|filtration|decant)\b/);
  const posMark1 =
    posReact !== -1 && firstFilterMatch?.index !== undefined
      ? Math.min(posReact, firstFilterMatch.index)
      : posReact;

  const mark1Earned =
    posReact !== -1 &&
    hasAcid &&
    Boolean(firstFilterMatch) &&
    (hasExcessSolid || hasUnreactedRemoval);

  const mark1Missing: string[] = [];
  if (posReact === -1 || !hasAcid) mark1Missing.push('State both reactants (solid MgCO₃ + dilute H₂SO₄)');
  if (!hasExcessSolid && !hasUnreactedRemoval)
    mark1Missing.push('Mention adding "excess" solid MgCO₃ (or removing unreacted solid)');
  if (!firstFilterMatch) mark1Missing.push('Include "filter" or "decant" to remove excess solid');

  // Mark 2: Heat until saturated / more concentrated
  const heatMatch = lower.match(/\b(heat|boil|warm|evaporate)\b/);
  const satMatch = lower.match(
    /\b(saturated|more\s+concentrated|concentrated\s+solution)\b/
  );
  const mark2Earned = Boolean(heatMatch && satMatch) && !hasHeatToDryness;
  const posMark2 = heatMatch?.index ?? satMatch?.index ?? -1;

  const mark2Missing: string[] = [];
  if (!heatMatch) mark2Missing.push('State "heat" the filtrate/solution');
  if (!satMatch) mark2Missing.push('Specify until it becomes "saturated" or "more concentrated"');
  if (hasHeatToDryness) mark2Missing.push('Remove "to dryness" — stop at saturation');

  // Mark 3: Cool slowly / at room conditions (or evaporate/set aside for a long time)
  const coolMatch = lower.match(/\b(cool|cooling)\b/);
  const slowOrRoom = /\b(slowly|slow|room\s+conditions|room\s+temperature|gradually|overnight|stand)\b/.test(
    lower
  );
  const setAsideLong =
    /\b(set\s+aside|leave|evaporate)\b[^.!?\n]{0,40}\b(long\s+time|slowly|days|room\s+conditions)\b/.test(
      lower
    );
  const mentionsCrystals = /\bcrystal(s|lisation|lization)?\b/.test(lower);
  const onlyCrystallization =
    /\bcrystallis(e|ation)|crystalliz(e|ation)\b/.test(lower) &&
    !coolMatch &&
    !setAsideLong;

  if (onlyCrystallization) {
    warnings.push({
      code: 'ONLY_CRYSTALLIZATION',
      messageEn:
        'Marking Scheme Note: If you only mention "use crystallization" without describing heating to saturation and slow cooling, at most 1 mark is awarded for the crystallisation idea.',
      messageZh:
        '評分準則提示：若只寫「use crystallization」而沒有說明加熱至飽和及緩慢冷卻，整體最多只獲 1 分。',
    });
  }

  const mark3Earned =
    (Boolean(coolMatch) && slowOrRoom && mentionsCrystals) ||
    (setAsideLong && mentionsCrystals);
  const posMark3 = coolMatch?.index ?? (setAsideLong ? lower.search(/\b(set\s+aside|leave|evaporate)\b/) : -1);

  const mark3Missing: string[] = [];
  if (!coolMatch && !setAsideLong)
    mark3Missing.push('State "cool" the saturated solution (or set aside for a long time)');
  if (coolMatch && !slowOrRoom)
    mark3Missing.push('Specify cooling "slowly" or "at room conditions"');
  if (!mentionsCrystals) mark3Missing.push('State "to obtain the crystals"');

  // Mark 4: Filter + wash with small amount of cool (deionized) water + dry
  const filterPositions = [...lower.matchAll(/\b(filter|filtration)\b/g)].map((m) => m.index ?? 0);
  const washMatch = lower.match(/\bwash\b|\brinse\b/);
  const smallAmount = /\b(small\s+amount|little|few\s+drops|minimum\s+amount)\b/.test(lower);
  const coolWater = /\b(cool|cold|ice-cold)\s+(deionized\s+|distilled\s+)?water\b/.test(lower);
  const dryMatch = lower.match(
    /\b(dry|dried)\b[^.!?\n]{0,45}\b(filter\s+paper|desiccator|oven|gentle\s+heat|gently|warm\s+air)\b/
  );
  const hasSecondFilter =
    filterPositions.length >= 2 ||
    (filterPositions.length === 1 && washMatch?.index !== undefined && filterPositions[0] > (posMark2 >= 0 ? posMark2 : 0));

  const mark4Earned =
    hasSecondFilter && Boolean(washMatch) && smallAmount && coolWater && Boolean(dryMatch) && !hasWarmWash;
  const posMark4 = washMatch?.index ?? dryMatch?.index ?? -1;

  const mark4Missing: string[] = [];
  if (!hasSecondFilter) mark4Missing.push('Include "filter" after cooling to collect the crystals');
  if (!washMatch || !smallAmount || !coolWater)
    mark4Missing.push('Specify "wash with a small amount of cool (deionized) water"');
  if (!dryMatch)
    mark4Missing.push('State a drying method (filter paper / desiccator / oven / gentle heating)');

  const marks: MarkCheckResult[] = [
    {
      id: 1,
      titleEn: 'Mark 1 · Excess MgCO₃ + Filter/Decant',
      titleZh: '第 1 分 · 過量碳酸鎂與過濾分離',
      earned: mark1Earned,
      position: posMark1,
      matchedNotes: mark1Earned
        ? ['Reactants identified', 'Excess / unreacted solid removal stated', 'Filter/decant included']
        : [],
      missingHintEn: mark1Missing.join(' · '),
      missingHintZh: mark1Earned
        ? '已符合過量反應及過濾分離條件。'
        : '請確保寫明：加入「excess（過量）」固體碳酸鎂至稀硫酸，再「filter/decant（過濾／傾析）」。',
    },
    {
      id: 2,
      titleEn: 'Mark 2 · Heat Until Saturated',
      titleZh: '第 2 分 · 加熱至飽和／較濃',
      earned: mark2Earned,
      position: posMark2,
      matchedNotes: mark2Earned ? ['Heating stated', 'Saturated / more concentrated endpoint stated'] : [],
      missingHintEn: mark2Missing.join(' · '),
      missingHintZh: mark2Earned
        ? '已清楚交代加熱至飽和溶液。'
        : '請寫明「Heat（加熱）」濾液直至成為「saturated / more concentrated（飽和／較濃）」溶液。',
    },
    {
      id: 3,
      titleEn: 'Mark 3 · Cool Slowly to Crystallise',
      titleZh: '第 3 分 · 緩慢冷卻析出晶體',
      earned: mark3Earned,
      position: posMark3,
      matchedNotes: mark3Earned ? ['Slow/room-condition cooling or long evaporation stated', 'Crystal formation stated'] : [],
      missingHintEn: mark3Missing.join(' · '),
      missingHintZh: mark3Earned
        ? '已寫明緩慢／室溫冷卻以取得晶體。'
        : '請寫明「Cool（冷卻）」飽和溶液「slowly / at room conditions（緩慢／室溫下）」以析出晶體。',
    },
    {
      id: 4,
      titleEn: 'Mark 4 · Filter, Wash & Dry',
      titleZh: '第 4 分 · 過濾、冷洗及弄乾',
      earned: mark4Earned,
      position: posMark4,
      matchedNotes: mark4Earned
        ? ['Crystal filtration stated', 'Small amount of cool water wash stated', 'Valid drying method stated']
        : [],
      missingHintEn: mark4Missing.join(' · '),
      missingHintZh: mark4Earned
        ? '已完整涵蓋過濾、少量冷去離子水清洗及弄乾。'
        : '必須齊全三動作：過濾（Filter）→ 用「少量冷去離子水」清洗（Wash）→ 用濾紙／乾燥器／溫和加熱弄乾（Dry）。',
    },
  ];

  const knowledgeScore = marks.filter((m) => m.earned).length;

  // Sequence check among found steps
  const validPositions = marks.map((m) => m.position).filter((p) => p >= 0);
  let orderValid = validPositions.length >= 2;
  for (let i = 1; i < validPositions.length; i++) {
    if (validPositions[i] < validPositions[i - 1]) {
      orderValid = false;
      break;
    }
  }
  if (posMark1 >= 0 && posMark2 >= 0 && posMark1 > posMark2) orderValid = false;
  if (posMark2 >= 0 && posMark3 >= 0 && posMark2 > posMark3) orderValid = false;
  if (posMark3 >= 0 && posMark4 >= 0 && posMark3 > posMark4) orderValid = false;

  // Sentence completeness check (avoid pure keyword fragments / bullet keywords)
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  const hasProseStructure = wordCount >= 24 && /[.!?\n]/.test(text);
  const noFatalError = warnings.filter((w) => w.code !== 'ONLY_CRYSTALLIZATION').length === 0;
  const enoughContentForComm = knowledgeScore >= 3;

  const communicationReasons = [
    {
      passed: enoughContentForComm,
      labelEn: `At least 3 of 4 chemical knowledge marks earned (currently ${knowledgeScore}/4)`,
      labelZh: `獲得至少 3 項化學知識分數（現時 ${knowledgeScore}/4）`,
    },
    {
      passed: orderValid,
      labelEn: 'Steps follow logical experimental sequence (React & filter → Heat → Cool → Wash & dry)',
      labelZh: '步驟符合正確實驗先後次序（過量過濾 → 加熱飽和 → 冷卻結晶 → 洗淨弄乾）',
    },
    {
      passed: hasProseStructure,
      labelEn: 'Written in coherent, complete English sentences rather than fragmented keywords',
      labelZh: '以完整連貫的英文句子表達，而非零碎關鍵詞',
    },
    {
      passed: noFatalError,
      labelEn: 'Free from disqualifying contradictions (e.g. heating to dryness, excess acid, warm wash)',
      labelZh: '沒有嚴重自相矛盾或錯誤操作（如加熱至乾、過量硫酸、熱水清洗）',
    },
  ];

  const communicationMark =
    enoughContentForComm && orderValid && hasProseStructure && noFatalError ? 1 : 0;

  return {
    knowledgeScore,
    communicationMark,
    totalScore: knowledgeScore + communicationMark,
    marks,
    warnings,
    communicationReasons,
    orderValid,
  };
}
