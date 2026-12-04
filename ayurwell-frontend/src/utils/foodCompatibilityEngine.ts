import {
  COMPATIBILITY_FOOD_CATALOG,
  COMPATIBILITY_RULES_KB,
  VERIFIED_REFERENCE_SOURCES,
} from '../data/foodCompatibilityKnowledgeBase';
import type {
  CompatibilityCategoryFlag,
  CompatibilityFoodItem,
  CompatibilityRuleRecord,
  ModernEvidenceClassification,
  SuggestedModificationItem,
  TwoFoodCompatibilityReport,
} from '../types';

export const HEALTH_DISCLAIMER_TEXT =
  'This Food Compatibility Checker provides educational information based on traditional Ayurvedic principles and available nutritional research. It does not replace professional medical or dietary advice. Individual health conditions, allergies and dietary requirements may affect food suitability.';

const SPELLING_NORMALIZATIONS: Record<string, string> = {
  yoghurt: 'yogurt',
  yoghourt: 'yogurt',
  chapatti: 'chapati',
  chappati: 'chapati',
  rotiya: 'roti',
  daal: 'dal',
  dhal: 'dal',
  khichadi: 'khichdi',
  khichri: 'khichdi',
  kitchari: 'khichdi',
  panir: 'paneer',
  shehad: 'shahad',
  khira: 'kheera',
  muli: 'mooli',
  haldi: 'turmeric',
  badam: 'almond',
  anaar: 'pomegranate',
  anar: 'pomegranate',
};

const HARMLESS_QUALIFIERS = new Set([
  'fresh',
  'freshly',
  'raw',
  'ripe',
  'cooked',
  'boiled',
  'steamed',
  'warm',
  'hot',
  'cold',
  'chilled',
  'plain',
  'homemade',
  'organic',
  'pure',
  'whole',
  'sliced',
  'chopped',
  'soaked',
  'dry',
  'roasted',
  'glass',
  'cup',
  'bowl',
  'of',
]);

function singularizeWord(word: string): string {
  if (word.length <= 3) return word;
  if (word.endsWith('ies') && word.length > 4) {
    return `${word.slice(0, -3)}y`;
  }
  if (word.endsWith('oes') && word.length > 4) {
    return word.slice(0, -2);
  }
  if (word.endsWith('es') && /(sh|ch|x|z|s)es$/.test(word)) {
    return word.slice(0, -2);
  }
  if (word.endsWith('s') && !word.endsWith('ss') && !word.endsWith('us')) {
    return word.slice(0, -1);
  }
  return word;
}

export function normalizeFoodQuery(input: string): string {
  return input
    .toLowerCase()
    .replace(/['’]s\b/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((token) => SPELLING_NORMALIZATIONS[token] || token)
    .join(' ');
}

function buildQueryVariants(rawQuery: string): string[] {
  const norm = normalizeFoodQuery(rawQuery);
  if (!norm) return [];

  const tokens = norm.split(' ');
  const singularTokens = tokens.map(singularizeWord);
  const strippedTokens = tokens.filter((t) => !HARMLESS_QUALIFIERS.has(t));
  const strippedSingularTokens = strippedTokens.map(singularizeWord);

  return Array.from(
    new Set(
      [
        norm,
        singularTokens.join(' '),
        strippedTokens.join(' '),
        strippedSingularTokens.join(' '),
      ].filter(Boolean)
    )
  );
}

function editDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + cost);
      }
    }
  }
  return dp[m][n];
}

/**
 * Intelligent multi-stage catalog matcher:
 * 1) Case/punctuation/spelling normalization + singular/plural variants
 * 2) Descriptor stripping (e.g. "Fresh Cow Milk" -> Milk, "Cooked White Rice" -> Rice, "Ripe Bananas" -> Banana)
 * 3) Safe single-character typo resolution for names >= 5 chars
 */
export function resolveFoodOrDish(rawName: string): CompatibilityFoodItem {
  const clean = rawName.trim().replace(/\s+/g, ' ');
  const variants = buildQueryVariants(clean);

  // Build normalized candidate lookup for each catalog entry
  for (const variant of variants) {
    for (const item of COMPATIBILITY_FOOD_CATALOG) {
      const itemNames = [item.name, ...item.alternativeNames];
      for (const cand of itemNames) {
        const candNorm = normalizeFoodQuery(cand);
        const candSingular = candNorm.split(' ').map(singularizeWord).join(' ');
        if (candNorm === variant || candSingular === variant) {
          return item;
        }
      }
    }
  }

  // Stage 3: Single-character typo rescue for unambiguous catalog names >= 5 chars
  const primaryNorm = variants[variants.length - 1] || normalizeFoodQuery(clean);
  if (primaryNorm.length >= 5) {
    let bestMatch: { item: CompatibilityFoodItem; dist: number } | null = null;
    for (const item of COMPATIBILITY_FOOD_CATALOG) {
      const candidates = [item.name, ...item.alternativeNames];
      for (const cand of candidates) {
        const candNorm = normalizeFoodQuery(cand);
        if (Math.abs(candNorm.length - primaryNorm.length) > 1) continue;
        const d = editDistance(primaryNorm, candNorm);
        if (d <= 1 && (!bestMatch || d < bestMatch.dist)) {
          bestMatch = { item, dist: d };
        }
      }
    }
    if (bestMatch) {
      return bestMatch.item;
    }
  }

  return {
    id: `custom-${normalizeFoodQuery(clean).replace(/[^a-z0-9]+/g, '-')}`,
    name: clean,
    alternativeNames: [],
    category: 'Custom Food',
    foodType: 'Custom Food / Dish (Unverified Composition)',
    isDish: true,
    dataSource: 'User Entered (Composition Not Verified)',
    isCustom: true,
  };
}

/**
 * Prefix- and variant-aware autocomplete for both foods and complete dishes.
 */
export function getAutocompleteSuggestions(rawQuery: string, limit = 8): {
  suggestions: CompatibilityFoodItem[];
  fuzzySuggestions: CompatibilityFoodItem[];
} {
  const norm = normalizeFoodQuery(rawQuery);
  if (!norm) {
    return {
      suggestions: COMPATIBILITY_FOOD_CATALOG.slice(0, limit),
      fuzzySuggestions: [],
    };
  }

  const querySingular = norm.split(' ').map(singularizeWord).join(' ');
  const scored: Array<{ item: CompatibilityFoodItem; rank: number }> = [];

  for (const item of COMPATIBILITY_FOOD_CATALOG) {
    const nameNorm = normalizeFoodQuery(item.name);
    const aliasesNorm = item.alternativeNames.map(normalizeFoodQuery);
    const ingredientNorms = (item.ingredientDisplayNames || []).map(normalizeFoodQuery);
    const words = nameNorm.split(/[\s/()-]+/).filter(Boolean);

    let rank = 999;
    if (
      nameNorm === norm ||
      nameNorm === querySingular ||
      aliasesNorm.includes(norm) ||
      aliasesNorm.includes(querySingular)
    ) {
      rank = 0;
    } else if (nameNorm.startsWith(norm) || nameNorm.startsWith(querySingular)) {
      rank = 1;
    } else if (words.some((w) => w.startsWith(norm))) {
      rank = 2;
    } else if (aliasesNorm.some((a) => a.startsWith(norm))) {
      rank = 3;
    } else if (nameNorm.includes(norm) || aliasesNorm.some((a) => a.includes(norm))) {
      rank = 4;
    } else if (ingredientNorms.some((ing) => ing.includes(norm))) {
      rank = 5;
    }

    if (rank < 999) {
      scored.push({ item, rank });
    }
  }

  scored.sort((a, b) => a.rank - b.rank || a.item.name.length - b.item.name.length);
  const suggestions = scored.slice(0, limit).map((s) => s.item);

  let fuzzySuggestions: CompatibilityFoodItem[] = [];
  if (suggestions.length === 0 && norm.length >= 3) {
    fuzzySuggestions = COMPATIBILITY_FOOD_CATALOG.map((item) => {
      const candidates = [item.name, ...item.alternativeNames];
      const minDist = Math.min(
        ...candidates.map((cand) => {
          const cNorm = normalizeFoodQuery(cand);
          const cWords = cNorm.split(/[\s/()-]+/).filter(Boolean);
          return Math.min(editDistance(norm, cNorm), ...cWords.map((w) => editDistance(norm, w)));
        })
      );
      return { item, minDist };
    })
      .filter((entry) => entry.minDist <= Math.max(2, Math.floor(norm.length * 0.35)))
      .sort((a, b) => a.minDist - b.minDist)
      .slice(0, 4)
      .map((entry) => entry.item);
  }

  return { suggestions, fuzzySuggestions };
}

function findDirectRule(idA: string, idB: string): CompatibilityRuleRecord | undefined {
  const exact = COMPATIBILITY_RULES_KB.find(
    (r) => (r.food1Id === idA && r.food2Id === idB) || (r.food1Id === idB && r.food2Id === idA)
  );
  if (exact) {
    return exact;
  }

  // Fallback mapping for Moong Dal to general Dal rules when no Moong-specific override exists
  const aliasId = (id: string) => (id === 'moong_dal' ? 'dal' : id);
  const altA = aliasId(idA);
  const altB = aliasId(idB);
  if (altA !== idA || altB !== idB) {
    return COMPATIBILITY_RULES_KB.find(
      (r) =>
        (r.food1Id === altA && r.food2Id === altB) || (r.food1Id === altB && r.food2Id === altA)
    );
  }

  return undefined;
}

function calculateDocumentedRatio(rule: CompatibilityRuleRecord): {
  total: number;
  ayurvedicScore: number;
  modernScore: number;
  meaning: string;
} {
  const modernMap: Record<ModernEvidenceClassification, number> = {
    COMPLEMENTARY_BENEFIT: 56,
    NO_ESTABLISHED_HARM: 48,
    INSUFFICIENT_EVIDENCE: 44,
    LIMITED_OR_EMERGING: 38,
    ESTABLISHED_CONCERN: 22,
  };

  let ayurvedicScore = 28;
  if (rule.ayurvedicStatus === 'BENEFICIAL') {
    ayurvedicScore = 38;
  } else if (rule.ayurvedicStatus === 'COMPATIBLE') {
    ayurvedicScore = 34;
  } else if (rule.ayurvedicStatus === 'INCOMPATIBLE') {
    const isMildOrConditional =
      rule.ruleId === 'milk-banana' ||
      rule.ruleId === 'milk-curd' ||
      rule.ruleId === 'curd-mango' ||
      rule.ruleId === 'curd-banana' ||
      rule.ruleId === 'curd-paneer' ||
      rule.ruleId === 'radish-urad_dal';
    ayurvedicScore = isMildOrConditional ? 16 : 6;
  }

  const modernScore = modernMap[rule.modernEvidenceClassification];
  const total = Math.min(100, Math.max(0, ayurvedicScore + modernScore));

  let meaning = '';
  if (total >= 85) {
    meaning =
      'Strong Compatibility: Aligns harmoniously across both modern nutritional synergy and classical Ayurvedic principles.';
  } else if (total >= 70) {
    meaning =
      'Generally Compatible With Minor Context Notes: Nutritious pairing overall, with minor absorption or digestive timing considerations.';
  } else if (total >= 50) {
    meaning =
      'Mixed Traditional vs Scientific View: Classical Ayurveda notes Viruddha or heavy digestion caution, while modern science shows low/no universal clinical hazard (or notes specific nutrient absorption trade-offs).';
  } else {
    meaning =
      'Caution Warranted: Significant classical Viruddha warning and/or clinically established thermal, safety, or absorption precaution applies.';
  }

  return { total, ayurvedicScore, modernScore, meaning };
}

function resolveMatchedIngredientRules(
  item1: CompatibilityFoodItem,
  item2: CompatibilityFoodItem
): {
  primaryRule?: CompatibilityRuleRecord;
  ingredientNotes: string[];
} {
  const direct = findDirectRule(item1.id, item2.id);
  if (direct) {
    return {
      primaryRule: direct,
      ingredientNotes: [],
    };
  }

  const ids1 = item1.isDish && item1.ingredients?.length ? item1.ingredients : [item1.id];
  const ids2 = item2.isDish && item2.ingredients?.length ? item2.ingredients : [item2.id];

  const candidateMatches: Array<{
    rule: CompatibilityRuleRecord;
    note: string;
    severityRank: number;
  }> = [];

  for (const ing1 of ids1) {
    for (const ing2 of ids2) {
      if (ing1 === ing2) continue;
      const rule = findDirectRule(ing1, ing2);
      if (rule) {
        const ing1Name = COMPATIBILITY_FOOD_CATALOG.find((c) => c.id === ing1)?.name || ing1;
        const ing2Name = COMPATIBILITY_FOOD_CATALOG.find((c) => c.id === ing2)?.name || ing2;

        let severityRank = 1;
        if (rule.modernEvidenceClassification === 'ESTABLISHED_CONCERN') severityRank = 5;
        else if (rule.ayurvedicStatus === 'INCOMPATIBLE') severityRank = 4;
        else if (rule.modernEvidenceClassification === 'LIMITED_OR_EMERGING') severityRank = 3;
        else if (rule.modernEvidenceClassification === 'COMPLEMENTARY_BENEFIT') severityRank = 2;

        candidateMatches.push({
          rule,
          note: `Ingredient link identified: ${ing1Name} (inside ${item1.name}) + ${ing2Name} (inside ${item2.name}) -> ${rule.ayurvedicClassification}.`,
          severityRank,
        });
      }
    }
  }

  if (candidateMatches.length === 0) {
    return { primaryRule: undefined, ingredientNotes: [] };
  }

  candidateMatches.sort((a, b) => b.severityRank - a.severityRank);
  return {
    primaryRule: candidateMatches[0].rule,
    ingredientNotes: candidateMatches.map((m) => m.note),
  };
}

function collectAllergenNotes(item1: CompatibilityFoodItem, item2: CompatibilityFoodItem): string[] {
  const notices: string[] = [];
  for (const item of [item1, item2]) {
    if (
      item.allergenInfo &&
      /allergen|allergy|gluten|botulism|celiac|peanut|shellfish|lactose|oxalate|caffeine|fodmap/i.test(
        item.allergenInfo
      )
    ) {
      notices.push(`${item.name}: ${item.allergenInfo}.`);
    }
  }
  return notices;
}

function buildResultCategories(
  ayurvedicStatus: CompatibilityRuleRecord['ayurvedicStatus'],
  modernClassification: ModernEvidenceClassification,
  hasValidatedRule: boolean
): CompatibilityCategoryFlag[] {
  const categories: CompatibilityCategoryFlag[] = [];

  if (ayurvedicStatus === 'INCOMPATIBLE') {
    categories.push('Traditional Ayurvedic incompatibility');
  }
  if (modernClassification === 'ESTABLISHED_CONCERN') {
    categories.push('Established modern safety concern');
  }
  if (
    hasValidatedRule &&
    (ayurvedicStatus === 'BENEFICIAL' ||
      ayurvedicStatus === 'COMPATIBLE' ||
      modernClassification === 'COMPLEMENTARY_BENEFIT')
  ) {
    categories.push('Established compatibility information');
  }
  if (modernClassification === 'NO_ESTABLISHED_HARM') {
    categories.push('No established harmful interaction found');
  }
  if (!hasValidatedRule || modernClassification === 'INSUFFICIENT_EVIDENCE') {
    categories.push('Insufficient evidence');
  }

  return Array.from(new Set(categories));
}

function buildPartialFindingsReport(
  clean1: string,
  clean2: string,
  item1: CompatibilityFoodItem,
  item2: CompatibilityFoodItem,
  allergenNotices: string[],
  analyzedAt: string
): TwoFoodCompatibilityReport {
  const anyCustom = Boolean(item1.isCustom || item2.isCustom);
  const customNames = [item1, item2].filter((i) => i.isCustom).map((i) => i.name);

  const dishNotes: string[] = [];
  if (item1.isDish && item1.ingredientDisplayNames?.length) {
    dishNotes.push(`${item1.name} composition: ${item1.ingredientDisplayNames.join(', ')}.`);
  }
  if (item2.isDish && item2.ingredientDisplayNames?.length) {
    dishNotes.push(`${item2.name} composition: ${item2.ingredientDisplayNames.join(', ')}.`);
  }

  // Individual verified facts to display partial findings cleanly
  const whyCompatible: string[] = [];
  if (!item1.isCustom && item1.nutritionalInfo) {
    whyCompatible.push(`${item1.name} verified nutrition: ${item1.nutritionalInfo}.`);
  }
  if (!item2.isCustom && item2.nutritionalInfo) {
    whyCompatible.push(`${item2.name} verified nutrition: ${item2.nutritionalInfo}.`);
  }

  const evidenceLimitations: string[] = [];
  if (anyCustom) {
    evidenceLimitations.push(
      `Custom entry with unknown composition: ${customNames.join(', ')}. AyurWell does not assume unverified ingredients.`
    );
  } else {
    evidenceLimitations.push(
      'No dedicated classical Viruddha citation or clinical pairwise trial investigates this exact combination in the current knowledge base.'
    );
  }

  const modifications: SuggestedModificationItem[] = [];
  if (anyCustom) {
    modifications.push({
      title: 'Check Primary Ingredients Individually',
      recommendation: `Enter the core ingredient of "${customNames[0]}" directly into the input box (for example: Milk, Curd, Dal, Rice, Paneer, or Spinach).`,
      reasonWhyItHelps:
        'Verified core ingredients allow matching against documented classical and modern nutritional interaction records without guesswork.',
    });
  } else {
    modifications.push({
      title: 'Consider Individual Allergies, Preparation & Moderation',
      recommendation:
        'General dietary suitability cannot be established from a missing pair rule alone. Consider individual allergies, fresh hygienic preparation, and balanced portion sizes.',
      reasonWhyItHelps:
        'Absence of a documented harmful interaction does not automatically make every portion size suitable for every individual.',
    });
  }

  const modernClass: ModernEvidenceClassification = anyCustom
    ? 'INSUFFICIENT_EVIDENCE'
    : 'NO_ESTABLISHED_HARM';

  const viryaNote1 = item1.virya ? `${item1.name} (Virya: ${item1.virya})` : `${item1.name} (properties unverified)`;
  const viryaNote2 = item2.virya ? `${item2.name} (Virya: ${item2.virya})` : `${item2.name} (properties unverified)`;

  return {
    food1Input: clean1,
    food2Input: clean2,
    food1Item: item1,
    food2Item: item2,
    resultCategories: buildResultCategories('UNVERIFIED', modernClass, false),
    dishIngredientAnalysisNotes: dishNotes,
    compatibilityRatio: null,
    ratioDisplayLabel: 'Insufficient Evidence',
    ayurvedicComponentScore: null,
    modernComponentScore: null,
    ratioMethodologyExplanation:
      'Compatibility Ratio is not calculated because sufficient validated pairwise compatibility information is unavailable for this specific pairing.',
    ratioScoreMeaning:
      'Not calculated because sufficient validated information is unavailable. Review the individual Ayurvedic profiles, allergen flags, and partial nutritional findings below.',
    ayurvedicAssessment: {
      status: 'UNVERIFIED',
      classification: anyCustom
        ? 'Custom Food / Dish — No Verified Classical Rule'
        : 'No Verified Classical Rule Found',
      traditionalCompatibilityLabel:
        'No verified classical compatibility rule found in the current knowledge base.',
      reason: anyCustom
        ? `At least one entry (${customNames.join(', ')}) is user-entered with unknown composition, so Ayurvedic compatibility cannot be verified.`
        : `Neither classical Charaka Samhita Viruddha lists nor verified dish-ingredient rules flag "${item1.name} + ${item2.name}".`,
      relevantPrinciples: `Known profile summary: ${viryaNote1} alongside ${viryaNote2}. Suitability still depends on digestive capacity (Agni), freshness (Sampad), and portion (Matra).`,
      doshaAndAgniNote:
        'No Dosha-specific classical incompatibility rule exists for this pair in the current database.',
      classicalReference: 'Charaka Samhita — Sutra Sthana, Chapter 26',
      referenceUrl: 'https://www.carakasamhitaonline.com/index.php/Viruddha_Ahara',
    },
    modernScientificAssessment: {
      classification: modernClass,
      harmfulInteractionEstablished: anyCustom
        ? 'Insufficient clinical evidence (unknown custom dish composition).'
        : 'No established harmful interaction identified in the available sources.',
      scientificExplanation: anyCustom
        ? `Verified scientific findings for recognized foods are shown alongside this entry, while interaction data cannot be computed without knowing the ingredients of ${customNames.join(' / ')}.`
        : 'No established harmful biochemical or nutrient-blocking interaction is documented for these foods in ICMR-NIN / IFCT references, though absence of a documented hazard does not prove universal suitability.',
      evidenceLevel: anyCustom
        ? 'Partial Individual Data / Pair Insufficient Evidence'
        : 'No Established Harmful Interaction Found (Limited Pair-Specific Trials)',
      authoritativeSource: 'ICMR-NIN Dietary Guidelines for Indians (2024)',
      referenceUrl: 'https://www.nin.res.in/dietaryguidelines/',
    },
    whyCompatible,
    whyIncompatible: {
      ayurvedicConcerns: [],
      scientificAndSafetyConcerns: allergenNotices,
      evidenceLimitations,
    },
    suggestedModifications: modifications,
    noModificationJustification: null,
    references: VERIFIED_REFERENCE_SOURCES.slice(0, 4)
      .filter((_, idx) => idx === 0 || idx === 3)
      .map((ref) => ({
        name: ref.title,
        detail: ref.section,
        url: ref.url,
        scope:
          ref.scope === 'Ayurvedic Classical'
            ? 'Classical Ayurvedic'
            : 'Modern Nutritional Science',
      })),
    healthDisclaimer: HEALTH_DISCLAIMER_TEXT,
    analyzedAt,
  };
}

/**
 * Main Two-Food Compatibility Analysis Engine.
 */
export function analyzeTwoFoods(rawFood1: string, rawFood2: string): TwoFoodCompatibilityReport {
  const clean1 = rawFood1.trim();
  const clean2 = rawFood2.trim();

  if (!clean1 || !clean2) {
    throw new Error('Please enter both First Food / Dish and Second Food / Dish before checking compatibility.');
  }

  const item1 = resolveFoodOrDish(clean1);
  const item2 = resolveFoodOrDish(clean2);
  const sameItemSelected = item1.id === item2.id && !item1.isCustom;

  if (sameItemSelected || normalizeFoodQuery(clean1) === normalizeFoodQuery(clean2)) {
    throw new Error(
      `Both inputs refer to the same item ("${item1.name}"). Please enter two different foods or dishes to analyze their combination.`
    );
  }

  const analyzedAt = new Date().toISOString();
  const allergenNotices = collectAllergenNotes(item1, item2);
  const anyCustom = Boolean(item1.isCustom || item2.isCustom);

  if (anyCustom) {
    return buildPartialFindingsReport(clean1, clean2, item1, item2, allergenNotices, analyzedAt);
  }

  const { primaryRule, ingredientNotes } = resolveMatchedIngredientRules(item1, item2);

  if (primaryRule) {
    const score = calculateDocumentedRatio(primaryRule);
    const dishNotes = [...ingredientNotes];
    if (item1.isDish && item1.ingredientDisplayNames?.length) {
      dishNotes.unshift(`${item1.name} composition: ${item1.ingredientDisplayNames.join(', ')}.`);
    }
    if (item2.isDish && item2.ingredientDisplayNames?.length) {
      dishNotes.unshift(`${item2.name} composition: ${item2.ingredientDisplayNames.join(', ')}.`);
    }

    const traditionalLabelMap: Record<string, string> = {
      INCOMPATIBLE: 'Traditionally Considered Incompatible (Viruddha Ahara)',
      BENEFICIAL: 'Traditionally Supportive / Beneficial Pairing',
      COMPATIBLE: 'Traditionally Considered Compatible',
      UNVERIFIED: 'No Direct Classical Ayurvedic Classification Recorded',
    };

    const harmLabelMap: Record<ModernEvidenceClassification, string> = {
      ESTABLISHED_CONCERN: 'Yes — Established nutrient-absorption or safety consideration.',
      LIMITED_OR_EMERGING: 'Limited / Conditional consideration (no universal toxicity).',
      NO_ESTABLISHED_HARM: 'No — No established harmful interaction identified.',
      COMPLEMENTARY_BENEFIT: 'No harmful interaction; demonstrates complementary nutritional benefit.',
      INSUFFICIENT_EVIDENCE: 'No harmful interaction established; clinical pair data limited.',
    };

    const scientificConcerns = [...primaryRule.whyIncompatibleScientific];
    for (const notice of allergenNotices) {
      if (!scientificConcerns.some((c) => c.toLowerCase().includes(notice.split(':')[0].toLowerCase()))) {
        scientificConcerns.push(notice);
      }
    }

    const refs = [
      {
        name: primaryRule.sourceName,
        detail: primaryRule.sourceChapterOrSection,
        url: primaryRule.referenceUrl,
        scope: primaryRule.referenceUrl.includes('nin.res.in')
          ? ('Modern Nutritional Science' as const)
          : ('Classical Ayurvedic' as const),
      },
      {
        name: primaryRule.modernSourceName,
        detail: primaryRule.evidenceLevel,
        url: primaryRule.modernReferenceUrl,
        scope: primaryRule.modernReferenceUrl.includes('who.int')
          ? ('Food Safety' as const)
          : ('Modern Nutritional Science' as const),
      },
    ];

    return {
      food1Input: clean1,
      food2Input: clean2,
      food1Item: item1,
      food2Item: item2,
      resultCategories: buildResultCategories(
        primaryRule.ayurvedicStatus,
        primaryRule.modernEvidenceClassification,
        true
      ),
      dishIngredientAnalysisNotes: dishNotes,
      compatibilityRatio: score.total,
      ratioDisplayLabel: `${score.total} / 100`,
      ayurvedicComponentScore: score.ayurvedicScore,
      modernComponentScore: score.modernScore,
      ratioMethodologyExplanation:
        'Scored transparently on a documented 100-point scale: Modern Clinical Safety & Nutrition (up to 60 points) + Classical Ayurvedic Alignment (up to 40 points). Traditional Ayurvedic incompatibility never implies unproven medical danger.',
      ratioScoreMeaning: score.meaning,
      ayurvedicAssessment: {
        status: primaryRule.ayurvedicStatus,
        classification: primaryRule.ayurvedicClassification,
        traditionalCompatibilityLabel: traditionalLabelMap[primaryRule.ayurvedicStatus],
        reason: primaryRule.whyIncompatibleTraditional[0] || primaryRule.ayurvedicPrinciples,
        relevantPrinciples: primaryRule.ayurvedicPrinciples,
        doshaAndAgniNote: primaryRule.doshaAndAgniNote,
        classicalReference: `${primaryRule.sourceName} (${primaryRule.sourceChapterOrSection})`,
        referenceUrl: primaryRule.referenceUrl,
      },
      modernScientificAssessment: {
        classification: primaryRule.modernEvidenceClassification,
        harmfulInteractionEstablished: harmLabelMap[primaryRule.modernEvidenceClassification],
        scientificExplanation: primaryRule.modernScientificSummary,
        evidenceLevel: primaryRule.evidenceLevel,
        authoritativeSource: primaryRule.modernSourceName,
        referenceUrl: primaryRule.modernReferenceUrl,
      },
      whyCompatible: primaryRule.whyCompatible,
      whyIncompatible: {
        ayurvedicConcerns: primaryRule.whyIncompatibleTraditional,
        scientificAndSafetyConcerns: scientificConcerns,
        evidenceLimitations: [primaryRule.evidenceLimitations],
      },
      suggestedModifications: primaryRule.suggestedModifications,
      noModificationJustification:
        primaryRule.suggestedModifications.length === 0
          ? 'No specific modification is scientifically or traditionally justified beyond fresh preparation.'
          : null,
      references: refs,
      healthDisclaimer: HEALTH_DISCLAIMER_TEXT,
      analyzedAt,
    };
  }

  return buildPartialFindingsReport(clean1, clean2, item1, item2, allergenNotices, analyzedAt);
}
