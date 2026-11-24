export interface RubricPoint {
  id: number;
  stageTitleEn: string;
  stageTitleZh: string;
  markLabel: string;
  officialLines: {
    prefix: string;
    keywords: { text: string; zh: string }[];
    middle?: string;
    keywords2?: { text: string; zh: string }[];
    suffix: string;
  }[];
  alternativeNote?: string;
  whyItMattersEn: string;
  whyItMattersZh: string;
}

export interface TermEntry {
  id: string;
  en: string;
  zh: string;
  category: 'reaction' | 'separation' | 'crystallisation' | 'drying';
  categoryLabelEn: string;
  categoryLabelZh: string;
  examPhrase: string;
  noteEn: string;
  noteZh: string;
}

export interface LessonSuggestion {
  id: string;
  number: string;
  titleZh: string;
  titleEn: string;
  focusTagZh: string;
  problemZh: string;
  strategyZh: string;
  classroomActionZh: string;
  dseLinkEn: string;
}

export const DSE_QUESTION = {
  paper: 'HKDSE Chemistry 2023 Paper 1B Q9',
  marks: 5,
  promptEn:
    'Outline the steps in preparing magnesium sulphate crystals from solid magnesium carbonate and dilute sulphuric acid. You do NOT need to mention the apparatus involved.',
  promptZh:
    '簡述從固體碳酸鎂及稀硫酸製備硫酸鎂晶體的步驟。無須提及所使用的儀器。',
  equation: 'MgCO₃(s) + H₂SO₄(aq) → MgSO₄(aq) + H₂O(l) + CO₂(g)',
  crystalFormula: 'MgSO₄·7H₂O(s)',
};

export const RUBRIC_POINTS: RubricPoint[] = [
  {
    id: 1,
    stageTitleEn: 'Excess Reaction & Filtration',
    stageTitleZh: '加入過量固體及過濾',
    markLabel: '1 mark',
    officialLines: [
      {
        prefix: 'Add ',
        keywords: [{ text: 'excess', zh: '過量' }],
        middle: ' solid magnesium carbonate to dilute sulphuric acid, then ',
        keywords2: [{ text: 'filter / decant', zh: '過濾／傾析' }],
        suffix: ' the mixture.',
      },
    ],
    alternativeNote:
      'Or: Add solid magnesium carbonate to dilute sulphuric acid, then filter/decant to remove the unreacted solid magnesium carbonate.',
    whyItMattersEn:
      'Excess MgCO₃ ensures all dilute H₂SO₄ reacts completely so the filtrate is pure MgSO₄(aq) without leftover acid.',
    whyItMattersZh:
      '加入過量碳酸鎂確保稀硫酸完全反應，令濾液只含純硫酸鎂溶液而沒有殘餘酸液。',
  },
  {
    id: 2,
    stageTitleEn: 'Heat to Saturation',
    stageTitleZh: '加熱至飽和溶液',
    markLabel: '1 mark',
    officialLines: [
      {
        prefix: '',
        keywords: [{ text: 'Heat', zh: '加熱' }],
        middle: ' the solution until it becomes ',
        keywords2: [
          { text: 'saturated', zh: '飽和' },
          { text: 'more concentrated', zh: '較濃' },
        ],
        suffix: '.',
      },
    ],
    whyItMattersEn:
      'Never heat to dryness! Removing some water concentrates the solution without driving off water of crystallisation.',
    whyItMattersZh:
      '切勿加熱至乾！只需蒸發部分水分使溶液飽和，避免失去結晶水而變成無水粉末。',
  },
  {
    id: 3,
    stageTitleEn: 'Cool Slowly to Crystallise',
    stageTitleZh: '緩慢冷卻析出晶體',
    markLabel: '1 mark',
    officialLines: [
      {
        prefix: '',
        keywords: [{ text: 'Cool', zh: '冷卻' }],
        middle: ' the saturated solution ',
        keywords2: [{ text: 'slowly / at room conditions', zh: '緩慢／在室溫下' }],
        suffix: ' to obtain the crystals.',
      },
    ],
    alternativeNote:
      'Or: Evaporate / Set aside the solution for a long time to obtain the crystals. (If only mention "use crystallization", award 1 mark only.)',
    whyItMattersEn:
      'Solubility of MgSO₄ decreases sharply as temperature drops, allowing large, regular hydrated crystals to form slowly.',
    whyItMattersZh:
      '硫酸鎂的溶解度隨溫度下降而減低，緩慢冷卻可讓大顆而規則的水合晶體逐步析出。',
  },
  {
    id: 4,
    stageTitleEn: 'Filter, Wash & Dry',
    stageTitleZh: '過濾、清洗及弄乾晶體',
    markLabel: '1 mark',
    officialLines: [
      {
        prefix: '',
        keywords: [{ text: 'Filter', zh: '過濾' }],
        middle: ' (the mixture to obtain crystals), ',
        keywords2: [{ text: 'wash', zh: '清洗' }],
        suffix:
          ' with a small amount of cool (deionized) water, and then dry by filter paper / in a desiccator / in an oven / by gentle heating.',
      },
    ],
    whyItMattersEn:
      'Cool deionized water removes surface impurities in small volume so minimal product dissolves back into water.',
    whyItMattersZh:
      '使用少量冷去離子水清洗可除去表面雜質，同時把晶體重新溶解的損失減至最低。',
  },
];

export const TERM_BANK: TermEntry[] = [
  {
    id: 'excess',
    en: 'excess',
    zh: '過量',
    category: 'reaction',
    categoryLabelEn: 'Reaction',
    categoryLabelZh: '反應',
    examPhrase: 'Add excess solid magnesium carbonate to dilute sulphuric acid',
    noteEn: 'Proves all acid is used up; visually confirmed when solid stops dissolving and bubbles cease.',
    noteZh: '證明稀硫酸已完全耗盡；當不再有氣泡及底部仍有未反應固體時即達過量。',
  },
  {
    id: 'effervescence',
    en: 'effervescence / colourless gas bubbles',
    zh: '泡騰／無色氣泡',
    category: 'reaction',
    categoryLabelEn: 'Reaction',
    categoryLabelZh: '反應',
    examPhrase: 'Add solid magnesium carbonate until no more gas bubbles are evolved',
    noteEn: 'Useful experimental observation confirming CO₂ evolution has stopped.',
    noteZh: '用作判斷碳酸鎂與酸的反應已經完結的重要實驗觀察。',
  },
  {
    id: 'filter-decant',
    en: 'filter / decant',
    zh: '過濾／傾析',
    category: 'separation',
    categoryLabelEn: 'Separation',
    categoryLabelZh: '分離',
    examPhrase: 'Filter the mixture to remove the unreacted solid magnesium carbonate',
    noteEn: 'Separates insoluble excess MgCO₃(s) from aqueous MgSO₄(aq) filtrate.',
    noteZh: '把不溶於水的過量固體碳酸鎂從硫酸鎂濾液中分離出來。',
  },
  {
    id: 'filtrate',
    en: 'filtrate',
    zh: '濾液',
    category: 'separation',
    categoryLabelEn: 'Separation',
    categoryLabelZh: '分離',
    examPhrase: 'Collect the filtrate (magnesium sulphate solution)',
    noteEn: 'The clear liquid that passes through the filter paper.',
    noteZh: '通過濾紙的澄清溶液。',
  },
  {
    id: 'saturated',
    en: 'saturated / more concentrated',
    zh: '飽和／較濃',
    category: 'crystallisation',
    categoryLabelEn: 'Crystallisation',
    categoryLabelZh: '結晶',
    examPhrase: 'Heat the filtrate until it becomes saturated',
    noteEn: 'Do NOT write "heat to dryness". Test saturation by dipping a cool glass rod.',
    noteZh: '切勿寫「加熱至乾」；可用冷玻璃棒沾取溶液測試是否出現微晶。',
  },
  {
    id: 'cool-slowly',
    en: 'cool slowly / at room conditions',
    zh: '緩慢冷卻／於室溫靜置',
    category: 'crystallisation',
    categoryLabelEn: 'Crystallisation',
    categoryLabelZh: '結晶',
    examPhrase: 'Cool the hot saturated solution slowly at room conditions',
    noteEn: 'Yields larger, purer crystals than rapid ice-bath cooling.',
    noteZh: '比急速冰浴冷卻更能得出較大顆且純度較高的晶體。',
  },
  {
    id: 'small-cool-water',
    en: 'small amount of cool deionized water',
    zh: '少量冷去離子水（蒸餾水）',
    category: 'drying',
    categoryLabelEn: 'Washing & Drying',
    categoryLabelZh: '清洗及弄乾',
    examPhrase: 'Wash the crystals with a small amount of cool deionized water',
    noteEn: 'All three qualifiers ("small amount", "cool", "water") protect crystal yield.',
    noteZh: '「少量」與「冷」兩詞極重要，可避免硫酸鎂晶體在清洗過程中重新溶解。',
  },
  {
    id: 'dry-methods',
    en: 'dry by filter paper / desiccator / gentle heating',
    zh: '以濾紙吸乾／乾燥器／溫和加熱烘乾',
    category: 'drying',
    categoryLabelEn: 'Washing & Drying',
    categoryLabelZh: '清洗及弄乾',
    examPhrase: 'Dry the crystals between pieces of filter paper (or in a desiccator)',
    noteEn: 'Strong heating drives away water of crystallisation, turning crystals into powder.',
    noteZh: '過度強熱會趕走結晶水，破壞晶體結構，故只可用濾紙、乾燥器或溫和烘乾。',
  },
];

export const LESSON_IMPROVEMENTS: LessonSuggestion[] = [
  {
    id: 'poe',
    number: '01',
    titleZh: '「加熱至飽和」vs「加熱至乾」的 Predict–Observe–Explain (POE) 對比實驗',
    titleEn: 'POE Contrast: Heating to Saturation vs. Heating to Dryness',
    focusTagZh: '破解 DSE 最常見失分陷阱',
    problemZh:
      '約 40% 學生在默寫或實驗後仍會寫「Heat the solution to dryness」，把結晶法與直接蒸發法混淆。',
    strategyZh:
      '在課堂示範時預先準備兩組對照：左邊只加熱至飽和並冷卻（得出透明針狀結晶），右邊刻意加熱至乾（變成白色粉末且失去結晶水）。',
    classroomActionZh:
      '先讓學生預測兩者產物外觀（Predict），再比較本模擬 Stage 2 的過熱警告與真實樣本（Observe），最後用「結晶水 MgSO₄·7H₂O 受熱分解」解釋（Explain），印象比單純背誦深得多。',
    dseLinkEn: 'Directly protects Mark 2 & Communication Mark.',
  },
  {
    id: 'bilingual-bridge',
    number: '02',
    titleZh: '「詞彙拆件 → 句式組裝」雙語鷹架（先理解動詞，再練寫作）',
    titleEn: 'Lexical Chunking to Full-Sentence Prose Bridging',
    focusTagZh: '照顧中英雙語能力差異',
    problemZh:
      '中英文混合學習時，學生往往記得中文概念（如「加到唔再起泡」），卻寫不出得分英文關鍵詞（excess, filter, saturated, small amount of cool water），或只寫零碎點列而失掉 Communication Mark。',
    strategyZh:
      '利用「動作動詞 + 限定詞」配對卡：例如把「Wash」強制配對「a small amount of + cool + deionized water」，讓學生明白每一個形容詞背後的化學原因，而非死記硬背。',
    classroomActionZh:
      '課堂上先要求學生用本模擬完成 4 個操作階段並截圖 Rubric 鎖匙，回家再用 Writing Trainer 的「關閉中文提示模式」限時 4 分鐘默寫完整段落。',
    dseLinkEn: 'Targets exact underlined HKEAA Marking Scheme phrases.',
  },
  {
    id: 'micro-macro',
    number: '03',
    titleZh: '連繫「過量固體」與「雜質控制」的因果提問（為什麼不是過量硫酸？）',
    titleEn: 'Diagnostic Questioning: Why Excess Solid, Never Excess Acid?',
    focusTagZh: '深化反應設計邏輯',
    problemZh:
      '題目改為其他鹽類製備時，學生常誤寫「add excess dilute sulphuric acid」，忽略酸是液體無法用過濾移除。',
    strategyZh:
      '在 Stage 1 加入反向思考提問：「如果加入過量稀硫酸，過濾後濾液會剩下什麼？你還能只靠過濾分開它們嗎？」',
    classroomActionZh:
      '在課堂工作紙加設一欄「What if... 反向驗證」：比較用 MgCO₃(s) 過濾分離，與改用 Na₂CO₃(aq) 時必須改用滴定法（Titration）的分別，打通整個 Acids & Bases 製鹽單元。',
    dseLinkEn: 'Reinforces Mark 1 rationale & cross-topic transfer.',
  },
  {
    id: 'peer-marking',
    number: '04',
    titleZh: '讓學生化身閱卷員：專項批改「Communication Mark (1 分)」',
    titleEn: 'Peer Marking Workshop Focused on the Communication Mark',
    focusTagZh: '提升表達邏輯與完整度',
    problemZh:
      '學生常疑惑為何寫齊四點關鍵字仍只有 4/5 分——通常因為漏寫完整句子、步驟次序倒錯，或前後矛盾（例如先寫 cool 再寫 heat）。',
    strategyZh:
      '在課堂最後 8 分鐘展示 3 份匿名「有瑕疵的 4 分答案」（如純點列關鍵詞、漏寫過濾只寫結晶、次序錯亂），讓學生用本模擬的評分標準批改並修改成 5 分滿分卷。',
    classroomActionZh:
      '特別提醒 Marking Scheme 括號備註：「若只寫 use crystallization 最多只得 1 分」，讓學生明白必須拆解成「加熱飽和 + 緩慢冷卻 + 過濾洗乾」三個獨立得分動作。',
    dseLinkEn: 'Secures the decisive 5th Communication Mark.',
  },
];

export const MODEL_ANSWER_5_MARKS =
  'Add excess solid magnesium carbonate to dilute sulphuric acid until no more gas bubbles are evolved, then filter the mixture to remove the unreacted solid magnesium carbonate. Heat the filtrate until it becomes saturated. Cool the saturated solution slowly at room conditions to obtain magnesium sulphate crystals. Finally, filter the mixture to obtain the crystals, wash them with a small amount of cool deionized water, and dry them between pieces of filter paper.';
