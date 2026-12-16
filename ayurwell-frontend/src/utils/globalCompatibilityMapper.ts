import type {
  CompatibilityCategoryFlag,
  CompatibilityFoodItem,
  TwoFoodCompatibilityReport,
} from '../types';

export interface BackendRecognizedIngredient {
  name: string;
  category?: string;
  quantity?: number;
  unit?: string;
  optionalIngredient?: boolean;
  verificationStatus?: string;
}

export interface BackendRecognizedFood {
  inputName: string;
  canonicalName: string;
  entityType: 'INGREDIENT' | 'DISH' | 'PACKAGED_PRODUCT' | 'UNKNOWN';
  category: string;
  cuisine?: string;
  alternativeNames?: string;
  preparationMethod?: string;
  rasa?: string;
  guna?: string;
  virya?: string;
  vipaka?: string;
  doshaEffect?: string;
  nutritionalInformation?: string;
  allergenInfo?: string;
  evidenceSource?: string;
  verificationStatus?: string;
  dish: boolean;
  ambiguousRecipe: boolean;
  ingredients: BackendRecognizedIngredient[];
}

export interface GlobalCompatibilityBackendResponse {
  insufficientEvidence: boolean;
  requiresIngredientConfirmation: boolean;
  confirmationPrompt?: string;
  food1: BackendRecognizedFood;
  food2: BackendRecognizedFood;
  compatibilityScore: number | null;
  ayurvedicScore: number | null;
  nutritionalScore: number | null;
  preparationScore: number | null;
  scoreFormulaNote?: string;
  assessmentLabel?: string;
  evidenceConfidence?: string;
  resultCategories?: string[];
  dishIngredientAnalysisNotes?: string[];
  ayurvedicStatus: 'INCOMPATIBLE' | 'COMPATIBLE' | 'BENEFICIAL' | 'INSUFFICIENT_EVIDENCE';
  ayurvedicClassification?: string;
  traditionalCompatibilityLabel?: string;
  ayurvedicReasoning?: string;
  classicalPrinciples?: string;
  doshaAndAgniNote?: string;
  modernClassification: 'ESTABLISHED_CONCERN' | 'COMPLEMENTARY_BENEFIT' | 'NO_ESTABLISHED_HARM' | 'INSUFFICIENT_EVIDENCE';
  harmfulInteractionEstablished?: string;
  scientificExplanation?: string;
  evidenceLevel?: string;
  positiveInteractions?: string[];
  ayurvedicConcerns?: string[];
  scientificAndSafetyConcerns?: string[];
  missingInformation?: string[];
  suggestedModifications?: Array<{
    title: string;
    recommendation: string;
    reasonWhyItHelps: string;
  }>;
  noModificationJustification?: string | null;
  references?: Array<{
    name: string;
    detail: string;
    url: string;
    scope: 'Classical Ayurvedic' | 'Modern Nutritional Science' | 'Food Safety';
  }>;
  healthDisclaimer?: string;
  analyzedAt?: string;
}

function mapFoodItem(f: BackendRecognizedFood): CompatibilityFoodItem {
  const ingNames = (f.ingredients || []).map((i) => i.name);
  return {
    id: f.canonicalName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    name: f.canonicalName || f.inputName,
    alternativeNames: f.alternativeNames
      ? f.alternativeNames.split(',').map((s) => s.trim()).filter(Boolean)
      : [],
    category: (f.category || 'Food') as CompatibilityFoodItem['category'],
    foodType: f.dish ? 'Dish' : 'Food',
    dataSource: f.evidenceSource || 'AyurWell Global Knowledge Base',
    isDish: Boolean(f.dish),
    ingredients: ingNames.map((n) => n.toLowerCase()),
    ingredientDisplayNames: ingNames,
    rasa: f.rasa,
    guna: f.guna,
    virya: f.virya,
    vipaka: f.vipaka,
    nutritionalInfo: f.nutritionalInformation,
    allergenInfo: f.allergenInfo,
  };
}

export function mapBackendCompatibilityToReport(
  res: GlobalCompatibilityBackendResponse
): TwoFoodCompatibilityReport {
  const ayurStatusMap: Record<string, TwoFoodCompatibilityReport['ayurvedicAssessment']['status']> = {
    INCOMPATIBLE: 'INCOMPATIBLE',
    COMPATIBLE: 'COMPATIBLE',
    BENEFICIAL: 'BENEFICIAL',
    INSUFFICIENT_EVIDENCE: 'UNVERIFIED',
  };

  const modernClassMap: Record<string, TwoFoodCompatibilityReport['modernScientificAssessment']['classification']> = {
    ESTABLISHED_CONCERN: 'ESTABLISHED_CONCERN',
    COMPLEMENTARY_BENEFIT: 'COMPLEMENTARY_BENEFIT',
    NO_ESTABLISHED_HARM: 'NO_ESTABLISHED_HARM',
    INSUFFICIENT_EVIDENCE: 'INSUFFICIENT_EVIDENCE',
  };

  const primaryRef = res.references && res.references.length > 0 ? res.references[0] : null;
  const sciRef =
    (res.references || []).find((r) => r.scope === 'Modern Nutritional Science') || primaryRef;

  const normalizedAyur40 =
    res.ayurvedicScore !== null && res.ayurvedicScore !== undefined
      ? Math.round((res.ayurvedicScore / 100) * 40)
      : null;
  const normalizedModern60 =
    res.nutritionalScore !== null && res.preparationScore !== null
      ? Math.round(((res.nutritionalScore * 0.35 + res.preparationScore * 0.25) / 0.6) * 0.6)
      : null;

  return {
    food1Input: res.food1?.inputName || '',
    food2Input: res.food2?.inputName || '',
    food1Item: mapFoodItem(res.food1),
    food2Item: mapFoodItem(res.food2),
    resultCategories: (res.resultCategories || ['Insufficient evidence']) as CompatibilityCategoryFlag[],
    dishIngredientAnalysisNotes: res.dishIngredientAnalysisNotes || [],
    compatibilityRatio: res.compatibilityScore,
    ratioDisplayLabel: res.compatibilityScore !== null ? `${res.compatibilityScore}/100` : 'Insufficient Evidence',
    ayurvedicComponentScore: normalizedAyur40,
    modernComponentScore: normalizedModern60,
    ratioMethodologyExplanation:
      res.scoreFormulaNote ||
      'Weighted prototype score: 40% Ayurvedic + 35% Nutritional + 25% Preparation.',
    ratioScoreMeaning: `${res.assessmentLabel || 'Assessment'} • Confidence: ${res.evidenceConfidence || 'Moderate'}`,
    ayurvedicAssessment: {
      status: ayurStatusMap[res.ayurvedicStatus] || 'UNVERIFIED',
      classification: res.ayurvedicClassification || 'Ayurvedic Evaluation',
      traditionalCompatibilityLabel:
        res.traditionalCompatibilityLabel || 'Evaluated using curated Ayurvedic principles',
      reason: res.ayurvedicReasoning || 'No verified Ayurvedic conflict identified.',
      relevantPrinciples: res.classicalPrinciples || 'Rasa, Guna, Virya, Vipaka & Agni',
      doshaAndAgniNote: res.doshaAndAgniNote || 'Consume warm and freshly prepared.',
      classicalReference: primaryRef?.name || 'Charaka Samhita & Classical Nighantu',
      referenceUrl: primaryRef?.url || 'https://ccras.res.in/ccras_ebooks/',
    },
    modernScientificAssessment: {
      classification: modernClassMap[res.modernClassification] || 'INSUFFICIENT_EVIDENCE',
      harmfulInteractionEstablished: res.harmfulInteractionEstablished || 'Insufficient Evidence',
      scientificExplanation:
        res.scientificExplanation || 'No established harmful biochemical interaction found.',
      evidenceLevel: res.evidenceLevel || 'Moderate',
      authoritativeSource: sciRef?.name || 'ICMR-NIN & USDA FoodData Central',
      referenceUrl: sciRef?.url || 'https://www.nin.res.in/dietaryguidelines/',
    },
    whyCompatible: res.positiveInteractions || [],
    whyIncompatible: {
      ayurvedicConcerns: res.ayurvedicConcerns || [],
      scientificAndSafetyConcerns: res.scientificAndSafetyConcerns || [],
      evidenceLimitations: res.missingInformation || [],
    },
    suggestedModifications: res.suggestedModifications || [],
    noModificationJustification: res.noModificationJustification || null,
    references: res.references || [],
    healthDisclaimer: res.healthDisclaimer || '',
    analyzedAt: res.analyzedAt || new Date().toISOString(),
  };
}
