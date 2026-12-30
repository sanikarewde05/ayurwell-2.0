import type { Recipe } from '../types';

interface IfctNutrientPer100g {
  weightGrams: number;
  kcalPer100g: number;
  proteinPer100g: number;
  carbsPer100g: number;
  fatPer100g: number;
  saturatedFatPer100g?: number;
  fiberPer100g: number;
  betaGlucanPer100g?: number;
  ironPer100g: number;
  calciumPer100g?: number;
  magnesiumPer100g?: number;
  vitaminDMcgPer100g?: number;
  vitaminB12McgPer100g?: number;
  folateMcgPer100g?: number;
  vitaminCMgPer100g?: number;
  sodiumMgPer100g?: number;
  retentionFactor?: number;
  fiberRetentionFactor?: number;
}

function calculateRecipeMacrosFromIfctWeights(
  ingredients: IfctNutrientPer100g[],
  strainedFiberRetention = 0.25
) {
  const r1 = (n: number) => Math.round(n * 10) / 10;
  let kcal = 0;
  let protein = 0;
  let carbs = 0;
  let fat = 0;
  let saturatedFat = 0;
  let fiber = 0;
  let betaGlucan = 0;
  let iron = 0;
  let calcium = 0;
  let magnesium = 0;
  let vitaminDMcg = 0;
  let vitaminB12Mcg = 0;
  let folateMcg = 0;
  let vitaminCMg = 0;
  let sodiumMg = 0;

  for (const item of ingredients) {
    const retention = item.retentionFactor ?? 1.0;
    const fiberRetention = item.fiberRetentionFactor ?? retention;
    const factor = (item.weightGrams / 100) * retention;
    const fiberFactor = (item.weightGrams / 100) * fiberRetention;
    kcal += item.kcalPer100g * factor;
    protein += item.proteinPer100g * factor;
    carbs += item.carbsPer100g * factor;
    fat += item.fatPer100g * factor;
    saturatedFat += (item.saturatedFatPer100g ?? 0) * factor;
    fiber += item.fiberPer100g * fiberFactor;
    betaGlucan += (item.betaGlucanPer100g ?? 0) * fiberFactor;
    iron += item.ironPer100g * factor;
    calcium += (item.calciumPer100g ?? 0) * factor;
    magnesium += (item.magnesiumPer100g ?? 0) * factor;
    vitaminDMcg += (item.vitaminDMcgPer100g ?? 0) * factor;
    vitaminB12Mcg += (item.vitaminB12McgPer100g ?? 0) * factor;
    folateMcg += (item.folateMcgPer100g ?? 0) * factor;
    vitaminCMg += (item.vitaminCMgPer100g ?? 0) * factor;
    sodiumMg += (item.sodiumMgPer100g ?? 0) * factor;
  }

  return {
    calories: r1(kcal),
    proteinGrams: r1(protein),
    carbsGrams: r1(carbs),
    fatGrams: r1(fat),
    saturatedFatGrams: r1(saturatedFat),
    fiberGrams: r1(fiber),
    betaGlucanGrams: r1(betaGlucan),
    strainedFiberGrams: r1(fiber * strainedFiberRetention),
    ironMg: r1(iron),
    calciumMg: r1(calcium),
    magnesiumMg: r1(magnesium),
    vitaminDMcg: r1(vitaminDMcg),
    vitaminB12Mcg: r1(vitaminB12Mcg),
    folateMcg: r1(folateMcg),
    vitaminCMg: r1(vitaminCMg),
    sodiumMg: r1(sodiumMg),
  };
}

// Dynamic calculation using ICMR-NIN IFCT 2017 per-100g records & actual ingredient weights
const AMLA_MINT_COMPUTED = calculateRecipeMacrosFromIfctWeights([
  { weightGrams: 35.0, kcalPer100g: 44.0, proteinPer100g: 0.9, carbsPer100g: 10.1, fatPer100g: 0.6, fiberPer100g: 4.3, ironPer100g: 1.2 }, // IFCT-D004: Fresh Amla
  { weightGrams: 2.0, kcalPer100g: 44.0, proteinPer100g: 3.3, carbsPer100g: 4.9, fatPer100g: 0.6, fiberPer100g: 5.9, ironPer100g: 8.6 },  // IFCT-C004: Fresh Mint Leaves (5-6 leaves)
  { weightGrams: 0.5, kcalPer100g: 375.0, proteinPer100g: 17.8, carbsPer100g: 44.2, fatPer100g: 22.3, fiberPer100g: 10.5, ironPer100g: 66.4 }, // IFCT-H001: Roasted Cumin
]);

// Dynamic calculation using IFCT 2017 Tender Coconut Water (250 ml) + Sabja Seeds nutrition data (4 g)
const COCONUT_SABJA_COMPUTED = calculateRecipeMacrosFromIfctWeights([
  { weightGrams: 250.0, kcalPer100g: 18.0, proteinPer100g: 0.3, carbsPer100g: 4.2, fatPer100g: 0.0, fiberPer100g: 0.0, ironPer100g: 0.1 }, // IFCT-D011: Tender Coconut Water
  { weightGrams: 4.0, kcalPer100g: 442.0, proteinPer100g: 14.8, carbsPer100g: 42.0, fatPer100g: 5.5, fiberPer100g: 38.0, ironPer100g: 15.0 }, // Reference: Sweet Basil (Sabja) Seeds
]);

// Dynamic calculation using IFCT 2017 Walnuts (4 g consumed) + strained 10% aqueous extract of cumin (1 g) & ajwain (0.5 g)
const JEERA_AJWAIN_WALNUT_COMPUTED = calculateRecipeMacrosFromIfctWeights([
  { weightGrams: 4.0, kcalPer100g: 671.0, proteinPer100g: 14.9, carbsPer100g: 10.1, fatPer100g: 64.3, fiberPer100g: 5.4, ironPer100g: 2.9, retentionFactor: 1.0, fiberRetentionFactor: 1.0 }, // IFCT-G006: Walnuts
  { weightGrams: 1.0, kcalPer100g: 375.0, proteinPer100g: 17.8, carbsPer100g: 44.2, fatPer100g: 22.3, fiberPer100g: 10.5, ironPer100g: 66.4, retentionFactor: 0.1, fiberRetentionFactor: 0.0 }, // IFCT-H001: Cumin Seeds (strained)
  { weightGrams: 0.5, kcalPer100g: 357.0, proteinPer100g: 15.9, carbsPer100g: 24.5, fatPer100g: 21.1, fiberPer100g: 20.6, ironPer100g: 12.5, retentionFactor: 0.1, fiberRetentionFactor: 0.0 }, // IFCT-H008: Ajwain / Omum (strained)
]);

// Dynamic calculation using IFCT 2017 edible pomegranate arils (100 g) + roasted cumin (0.5 g) + 1 fresh mint leaf (~0.5 g)
const POMEGRANATE_CUMIN_COMPUTED = calculateRecipeMacrosFromIfctWeights([
  { weightGrams: 100.0, kcalPer100g: 83.0, proteinPer100g: 1.7, carbsPer100g: 18.7, fatPer100g: 1.2, fiberPer100g: 4.0, ironPer100g: 0.3 }, // IFCT-D001: Edible Pomegranate Arils
  { weightGrams: 0.5, kcalPer100g: 375.0, proteinPer100g: 17.8, carbsPer100g: 44.2, fatPer100g: 22.3, fiberPer100g: 10.5, ironPer100g: 66.4 }, // IFCT-H001: Cumin Seeds
  { weightGrams: 0.5, kcalPer100g: 44.0, proteinPer100g: 3.3, carbsPer100g: 4.9, fatPer100g: 0.6, fiberPer100g: 5.9, ironPer100g: 8.6 }, // IFCT-C004: Fresh Mint Leaf (1 leaf)
]);

// Dynamic calculation: 10 g consumed unsalted pumpkin seeds + strained 10% aqueous extract of Tulsi (~3 g) & Ginger (~5 g) + 220 ml water (0 kcal)
const TULSI_GINGER_PUMPKIN_COMPUTED = calculateRecipeMacrosFromIfctWeights([
  { weightGrams: 10.0, kcalPer100g: 574.0, proteinPer100g: 29.8, carbsPer100g: 14.7, fatPer100g: 49.0, fiberPer100g: 6.5, ironPer100g: 8.1, retentionFactor: 1.0, fiberRetentionFactor: 1.0 }, // USDA Ref: Unsalted Pumpkin Seeds
  { weightGrams: 3.0, kcalPer100g: 23.0, proteinPer100g: 3.2, carbsPer100g: 2.7, fatPer100g: 0.6, fiberPer100g: 1.6, ironPer100g: 3.2, retentionFactor: 0.1, fiberRetentionFactor: 0.0 }, // Fresh Tulsi Leaves (strained)
  { weightGrams: 5.0, kcalPer100g: 67.0, proteinPer100g: 2.3, carbsPer100g: 12.3, fatPer100g: 0.9, fiberPer100g: 2.4, ironPer100g: 3.5, retentionFactor: 0.1, fiberRetentionFactor: 0.0 }, // IFCT-H005: Fresh Ginger (strained)
]);

// Dynamic calculation using IFCT 2017 records: 50g Barley + 60g Bottle Gourd + 30g Carrots + 2g Curry Leaves + 3g Ginger + 1.5g Mustard Seeds + optional 2.5g A2 Ghee (water & rock salt = 0 kcal)
const BARLEY_UPMA_COMPUTED = calculateRecipeMacrosFromIfctWeights([
  { weightGrams: 50.0, kcalPer100g: 354.0, proteinPer100g: 12.5, carbsPer100g: 73.5, fatPer100g: 2.3, fiberPer100g: 17.3, ironPer100g: 3.6 }, // IFCT-A008: Barley (Jav)
  { weightGrams: 60.0, kcalPer100g: 15.0, proteinPer100g: 0.6, carbsPer100g: 3.4, fatPer100g: 0.1, fiberPer100g: 0.6, ironPer100g: 0.2 }, // IFCT-C005: Bottle Gourd
  { weightGrams: 30.0, kcalPer100g: 48.0, proteinPer100g: 0.9, carbsPer100g: 10.6, fatPer100g: 0.2, fiberPer100g: 4.4, ironPer100g: 1.0 }, // IFCT-C015: Carrots
  { weightGrams: 2.0, kcalPer100g: 64.0, proteinPer100g: 7.4, carbsPer100g: 4.5, fatPer100g: 1.1, fiberPer100g: 16.8, ironPer100g: 0.9 }, // IFCT-C007: Curry Leaves
  { weightGrams: 3.0, kcalPer100g: 67.0, proteinPer100g: 2.3, carbsPer100g: 12.3, fatPer100g: 0.9, fiberPer100g: 2.4, ironPer100g: 3.5 }, // IFCT-H005: Fresh Ginger
  { weightGrams: 1.5, kcalPer100g: 510.0, proteinPer100g: 19.5, carbsPer100g: 16.8, fatPer100g: 40.2, fiberPer100g: 14.1, ironPer100g: 13.5 }, // IFCT-H009: Mustard Seeds
  { weightGrams: 2.5, kcalPer100g: 899.0, proteinPer100g: 0.0, carbsPer100g: 0.0, fatPer100g: 99.5, fiberPer100g: 0.0, ironPer100g: 0.0 }, // IFCT-F001: Optional A2 Cow Ghee (Â½ tsp)
]);

// Dynamic calculation for Warm Ragi Porridge across liquid base (Fortified Almond Milk vs Water) and optional ghee (2.5 g)
function buildRagiPorridgeVariant(label: string, almondMilkMl: number, gheeGrams: number) {
  const computed = calculateRecipeMacrosFromIfctWeights([
    { weightGrams: 30.0, kcalPer100g: 336.0, proteinPer100g: 7.3, carbsPer100g: 72.0, fatPer100g: 1.3, fiberPer100g: 11.5, ironPer100g: 3.9, calciumPer100g: 344.0, magnesiumPer100g: 146.0, vitaminDMcgPer100g: 0.0 }, // IFCT-A005: Sprouted Ragi Flour (3 tbsp)
    { weightGrams: 10.0, kcalPer100g: 579.0, proteinPer100g: 21.2, carbsPer100g: 21.6, fatPer100g: 49.9, fiberPer100g: 12.5, ironPer100g: 3.7, calciumPer100g: 269.0, magnesiumPer100g: 318.0, vitaminDMcgPer100g: 0.0 }, // IFCT-G002: Soaked & Peeled Almonds
    { weightGrams: 0.5, kcalPer100g: 311.0, proteinPer100g: 10.8, carbsPer100g: 68.5, fatPer100g: 6.7, fiberPer100g: 28.0, ironPer100g: 14.0, calciumPer100g: 383.0, magnesiumPer100g: 229.0, vitaminDMcgPer100g: 0.0 }, // IFCT-H010: Green Cardamom
    { weightGrams: almondMilkMl, kcalPer100g: 15.0, proteinPer100g: 0.6, carbsPer100g: 0.6, fatPer100g: 1.2, fiberPer100g: 0.2, ironPer100g: 0.3, calciumPer100g: 187.5, magnesiumPer100g: 6.5, vitaminDMcgPer100g: 1.04 }, // IFCT-E006: Unsweetened Fortified Almond Milk
    { weightGrams: gheeGrams, kcalPer100g: 899.0, proteinPer100g: 0.0, carbsPer100g: 0.0, fatPer100g: 99.5, fiberPer100g: 0.0, ironPer100g: 0.0, calciumPer100g: 2.0, magnesiumPer100g: 0.0, vitaminDMcgPer100g: 0.38 }, // IFCT-F001: Optional A2 Ghee
  ]);
  return { label, ...computed };
}

const RAGI_PORRIDGE_VARIANTS = [
  buildRagiPorridgeVariant('Fortified Almond Milk (240 ml) + Â½ tsp Ghee', 240.0, 2.5),
  buildRagiPorridgeVariant('Fortified Almond Milk (240 ml), No Ghee', 240.0, 0.0),
  buildRagiPorridgeVariant('Water (240 ml) + Â½ tsp Ghee', 0.0, 2.5),
  buildRagiPorridgeVariant('Water (240 ml), No Ghee', 0.0, 0.0),
];

// Dynamic calculation per serving (2 medium cheelas + coriander-mint chutney): 60g dry moong dal, 50g spinach, spices, chutney herbs, lemon juice & 4g measured ghee
const MOONG_SPINACH_CHEELA_COMPUTED = calculateRecipeMacrosFromIfctWeights([
  { weightGrams: 60.0, kcalPer100g: 348.0, proteinPer100g: 24.5, carbsPer100g: 59.9, fatPer100g: 1.2, fiberPer100g: 8.2, ironPer100g: 3.9, calciumPer100g: 75.0, magnesiumPer100g: 189.0, folateMcgPer100g: 140.0, vitaminCMgPer100g: 0.0 }, // IFCT-B001: Yellow Moong Dal (dry)
  { weightGrams: 50.0, kcalPer100g: 26.0, proteinPer100g: 2.0, carbsPer100g: 2.9, fatPer100g: 0.7, fiberPer100g: 2.5, ironPer100g: 1.1, calciumPer100g: 73.0, magnesiumPer100g: 87.0, folateMcgPer100g: 142.0, vitaminCMgPer100g: 28.0 }, // IFCT-C002: Fresh Spinach
  { weightGrams: 1.0, kcalPer100g: 375.0, proteinPer100g: 17.8, carbsPer100g: 44.2, fatPer100g: 22.3, fiberPer100g: 10.5, ironPer100g: 66.4, calciumPer100g: 931.0, magnesiumPer100g: 366.0, folateMcgPer100g: 10.0, vitaminCMgPer100g: 7.7 }, // IFCT-H001: Cumin Seeds
  { weightGrams: 3.0, kcalPer100g: 67.0, proteinPer100g: 2.3, carbsPer100g: 12.3, fatPer100g: 0.9, fiberPer100g: 2.4, ironPer100g: 3.5, calciumPer100g: 20.0, magnesiumPer100g: 43.0, folateMcgPer100g: 11.0, vitaminCMgPer100g: 6.0 }, // IFCT-H005: Fresh Ginger
  { weightGrams: 10.0, kcalPer100g: 44.0, proteinPer100g: 3.3, carbsPer100g: 4.9, fatPer100g: 0.6, fiberPer100g: 5.9, ironPer100g: 8.6, calciumPer100g: 200.0, magnesiumPer100g: 63.0, folateMcgPer100g: 114.0, vitaminCMgPer100g: 27.0 }, // IFCT-C004: Fresh Mint Leaves
  { weightGrams: 15.0, kcalPer100g: 31.0, proteinPer100g: 3.3, carbsPer100g: 3.7, fatPer100g: 0.6, fiberPer100g: 4.4, ironPer100g: 1.4, calciumPer100g: 91.0, magnesiumPer100g: 26.0, folateMcgPer100g: 95.0, vitaminCMgPer100g: 135.0 }, // IFCT-C003: Fresh Coriander Leaves
  { weightGrams: 5.0, kcalPer100g: 22.0, proteinPer100g: 0.4, carbsPer100g: 6.9, fatPer100g: 0.2, fiberPer100g: 0.3, ironPer100g: 0.1, calciumPer100g: 6.0, magnesiumPer100g: 6.0, folateMcgPer100g: 20.0, vitaminCMgPer100g: 48.2 }, // IFCT-D012: Optional Lemon Juice
  { weightGrams: 4.0, kcalPer100g: 899.0, proteinPer100g: 0.0, carbsPer100g: 0.0, fatPer100g: 99.5, fiberPer100g: 0.0, ironPer100g: 0.0, calciumPer100g: 2.0, magnesiumPer100g: 0.0, folateMcgPer100g: 0.0, vitaminCMgPer100g: 0.0 }, // IFCT-F001: Measured Ghee (~1 tsp)
]);

// Dynamic calculation for COMPLETE MEAL (3 Oats Methi Idlis + 1 katori 150 ml Vegetable Sambar): yogurt batter vs water-only batter
function buildMethiOatsIdliVariant(label: string, yogurtGrams: number) {
  const computed = calculateRecipeMacrosFromIfctWeights([
    { weightGrams: 40.0, kcalPer100g: 379.0, proteinPer100g: 13.5, carbsPer100g: 68.7, fatPer100g: 5.9, fiberPer100g: 10.4, betaGlucanPer100g: 3.82, ironPer100g: 4.34, calciumPer100g: 46.0, folateMcgPer100g: 32.0, sodiumMgPer100g: 1.0 }, // IFCT-A009 / USDA Rolled Oats
    { weightGrams: 20.0, kcalPer100g: 49.0, proteinPer100g: 4.4, carbsPer100g: 6.0, fatPer100g: 0.9, fiberPer100g: 4.9, ironPer100g: 6.5, calciumPer100g: 395.0, folateMcgPer100g: 84.0, sodiumMgPer100g: 76.0 }, // IFCT-C001: Fresh Methi Leaves
    { weightGrams: yogurtGrams, kcalPer100g: 98.0, proteinPer100g: 3.5, carbsPer100g: 4.7, fatPer100g: 4.3, fiberPer100g: 0.0, ironPer100g: 0.1, calciumPer100g: 121.0, folateMcgPer100g: 7.0, sodiumMgPer100g: 46.0 }, // IFCT-E003: Plain Unsweetened Yogurt
    { weightGrams: 1.0, kcalPer100g: 510.0, proteinPer100g: 19.5, carbsPer100g: 16.8, fatPer100g: 40.2, fiberPer100g: 14.1, ironPer100g: 13.5, calciumPer100g: 402.0, folateMcgPer100g: 162.0, sodiumMgPer100g: 5.0 }, // IFCT-H009: Mustard Seeds
    { weightGrams: 1.5, kcalPer100g: 64.0, proteinPer100g: 7.4, carbsPer100g: 4.5, fatPer100g: 1.1, fiberPer100g: 16.8, ironPer100g: 0.9, calciumPer100g: 659.0, folateMcgPer100g: 93.0, sodiumMgPer100g: 16.0 }, // IFCT-C007: Curry Leaves
    { weightGrams: 3.0, kcalPer100g: 899.0, proteinPer100g: 0.0, carbsPer100g: 0.0, fatPer100g: 99.5, fiberPer100g: 0.0, ironPer100g: 0.0, calciumPer100g: 2.0, folateMcgPer100g: 0.0, sodiumMgPer100g: 0.0 }, // IFCT-F001: Measured Ghee / Oil
    { weightGrams: 20.0, kcalPer100g: 335.0, proteinPer100g: 22.3, carbsPer100g: 62.1, fatPer100g: 1.7, fiberPer100g: 15.0, ironPer100g: 5.2, calciumPer100g: 73.0, folateMcgPer100g: 103.0, sodiumMgPer100g: 18.0 }, // IFCT-B004: Tur Dal (dry)
    { weightGrams: 50.0, kcalPer100g: 15.0, proteinPer100g: 0.6, carbsPer100g: 3.4, fatPer100g: 0.1, fiberPer100g: 0.6, ironPer100g: 0.2, calciumPer100g: 26.0, folateMcgPer100g: 6.0, sodiumMgPer100g: 2.0 }, // IFCT-C005: Bottle Gourd
    { weightGrams: 0.5, kcalPer100g: 349.0, proteinPer100g: 7.8, carbsPer100g: 69.9, fatPer100g: 9.9, fiberPer100g: 21.1, ironPer100g: 41.4, calciumPer100g: 183.0, folateMcgPer100g: 0.0, sodiumMgPer100g: 27.0 }, // IFCT-H004: Turmeric
    { weightGrams: 1.5, kcalPer100g: 340.0, proteinPer100g: 12.5, carbsPer100g: 50.0, fatPer100g: 14.0, fiberPer100g: 25.0, ironPer100g: 20.0, calciumPer100g: 450.0, folateMcgPer100g: 15.0, sodiumMgPer100g: 35.0 }, // IFCT-H011: Sambar Spice
    { weightGrams: 1.0, kcalPer100g: 0.0, proteinPer100g: 0.0, carbsPer100g: 0.0, fatPer100g: 0.0, fiberPer100g: 0.0, ironPer100g: 0.0, calciumPer100g: 0.0, folateMcgPer100g: 0.0, sodiumMgPer100g: 39300.0 }, // Added Salt (~1.0 g across idli + sambar)
  ]);
  return { label, ...computed };
}

const METHI_OATS_IDLI_VARIANTS = [
  buildMethiOatsIdliVariant('With Plain Unsweetened Yogurt (40 g)', 40.0),
  buildMethiOatsIdliVariant('With Water Only (Dairy-Free)', 0.0),
];

// Dynamic calculation for Red Rice Poha (1 bowl ~200 g cooked): 50 g red rice flakes, 40 g green peas, spices, 4.5 g (1 tsp) cold-pressed oil, optional 5 ml lemon juice, ~1 g limited pink salt
const RED_RICE_POHA_COMPUTED = calculateRecipeMacrosFromIfctWeights([
  { weightGrams: 50.0, kcalPer100g: 350.0, proteinPer100g: 7.4, carbsPer100g: 77.3, fatPer100g: 1.2, fiberPer100g: 3.5, ironPer100g: 4.5, calciumPer100g: 9.0, magnesiumPer100g: 78.0, sodiumMgPer100g: 3.0 }, // IFCT-A010: Red Rice Flakes (Poha)
  { weightGrams: 40.0, kcalPer100g: 81.0, proteinPer100g: 7.3, carbsPer100g: 11.9, fatPer100g: 0.4, fiberPer100g: 6.3, ironPer100g: 1.5, calciumPer100g: 25.0, magnesiumPer100g: 33.0, sodiumMgPer100g: 4.0 }, // IFCT-C016: Fresh Green Peas
  { weightGrams: 2.0, kcalPer100g: 64.0, proteinPer100g: 7.4, carbsPer100g: 4.5, fatPer100g: 1.1, fiberPer100g: 16.8, ironPer100g: 0.9, calciumPer100g: 659.0, magnesiumPer100g: 44.0, sodiumMgPer100g: 16.0 }, // IFCT-C007: Curry Leaves
  { weightGrams: 1.0, kcalPer100g: 375.0, proteinPer100g: 17.8, carbsPer100g: 44.2, fatPer100g: 22.3, fiberPer100g: 10.5, ironPer100g: 66.4, calciumPer100g: 931.0, magnesiumPer100g: 366.0, sodiumMgPer100g: 168.0 }, // IFCT-H001: Cumin Seeds
  { weightGrams: 1.0, kcalPer100g: 510.0, proteinPer100g: 19.5, carbsPer100g: 16.8, fatPer100g: 40.2, fiberPer100g: 14.1, ironPer100g: 13.5, calciumPer100g: 402.0, magnesiumPer100g: 370.0, sodiumMgPer100g: 5.0 }, // IFCT-H009: Mustard Seeds
  { weightGrams: 8.0, kcalPer100g: 31.0, proteinPer100g: 3.3, carbsPer100g: 3.7, fatPer100g: 0.6, fiberPer100g: 4.4, ironPer100g: 1.4, calciumPer100g: 91.0, magnesiumPer100g: 26.0, sodiumMgPer100g: 46.0 }, // IFCT-C003: Fresh Coriander
  { weightGrams: 0.5, kcalPer100g: 349.0, proteinPer100g: 7.8, carbsPer100g: 69.9, fatPer100g: 9.9, fiberPer100g: 21.1, ironPer100g: 41.4, calciumPer100g: 183.0, magnesiumPer100g: 193.0, sodiumMgPer100g: 27.0 }, // IFCT-H004: Turmeric
  { weightGrams: 4.5, kcalPer100g: 884.0, proteinPer100g: 0.0, carbsPer100g: 0.0, fatPer100g: 100.0, fiberPer100g: 0.0, ironPer100g: 0.0, calciumPer100g: 0.0, magnesiumPer100g: 0.0, sodiumMgPer100g: 0.0 }, // IFCT-F002: Cold-Pressed Oil (1 tsp)
  { weightGrams: 5.0, kcalPer100g: 22.0, proteinPer100g: 0.4, carbsPer100g: 6.9, fatPer100g: 0.2, fiberPer100g: 0.3, ironPer100g: 0.1, calciumPer100g: 6.0, magnesiumPer100g: 6.0, sodiumMgPer100g: 1.0 }, // IFCT-D012: Optional Lemon Juice
  { weightGrams: 1.0, kcalPer100g: 0.0, proteinPer100g: 0.0, carbsPer100g: 0.0, fatPer100g: 0.0, fiberPer100g: 0.0, ironPer100g: 0.0, calciumPer100g: 0.0, magnesiumPer100g: 0.0, sodiumMgPer100g: 39000.0 }, // Limited Pink Salt (~1.0 g)
]);

// Dynamic calculation for Besan & Lauki Missi Roti with Coriander Dip (2 medium rotis + dip)
const MISSI_ROTI_OPTIONAL_MINT = calculateRecipeMacrosFromIfctWeights([
  { weightGrams: 5.0, kcalPer100g: 44.0, proteinPer100g: 3.3, carbsPer100g: 4.9, fatPer100g: 0.6, saturatedFatPer100g: 0.1, fiberPer100g: 5.9, ironPer100g: 8.6, folateMcgPer100g: 114.0, magnesiumPer100g: 63.0, calciumPer100g: 200.0 }, // Optional Mint in dip
]);
const MISSI_ROTI_OPTIONAL_LEMON = calculateRecipeMacrosFromIfctWeights([
  { weightGrams: 5.0, kcalPer100g: 22.0, proteinPer100g: 0.4, carbsPer100g: 6.9, fatPer100g: 0.2, saturatedFatPer100g: 0.0, fiberPer100g: 0.3, ironPer100g: 0.1, folateMcgPer100g: 20.0, magnesiumPer100g: 6.0, calciumPer100g: 6.0 }, // Optional Lemon Juice in dip
]);
const MISSI_ROTI_REDUCED_AJWAIN = calculateRecipeMacrosFromIfctWeights([
  { weightGrams: 0.75, kcalPer100g: 357.0, proteinPer100g: 15.9, carbsPer100g: 24.5, fatPer100g: 21.1, saturatedFatPer100g: 3.6, fiberPer100g: 20.6, ironPer100g: 12.5, folateMcgPer100g: 0.0, magnesiumPer100g: 210.0, calciumPer100g: 1420.0 }, // Reduction when using mild 0.25 g vs 1.0 g Ajwain
]);

const MISSI_ROTI_COMPUTED = calculateRecipeMacrosFromIfctWeights([
  { weightGrams: 60.0, kcalPer100g: 329.0, proteinPer100g: 21.6, carbsPer100g: 46.7, fatPer100g: 5.3, saturatedFatPer100g: 0.6, fiberPer100g: 15.2, ironPer100g: 6.1, folateMcgPer100g: 182.0, magnesiumPer100g: 118.0, calciumPer100g: 46.0 }, // IFCT-B006: Besan (Bengal Gram Flour)
  { weightGrams: 60.0, kcalPer100g: 15.0, proteinPer100g: 0.6, carbsPer100g: 3.4, fatPer100g: 0.1, saturatedFatPer100g: 0.0, fiberPer100g: 0.6, ironPer100g: 0.2, folateMcgPer100g: 6.0, magnesiumPer100g: 11.0, calciumPer100g: 26.0 }, // IFCT-C005: Bottle Gourd (Lauki)
  { weightGrams: 1.0, kcalPer100g: 357.0, proteinPer100g: 15.9, carbsPer100g: 24.5, fatPer100g: 21.1, saturatedFatPer100g: 3.6, fiberPer100g: 20.6, ironPer100g: 12.5, folateMcgPer100g: 0.0, magnesiumPer100g: 210.0, calciumPer100g: 1420.0 }, // IFCT-H008: Ajwain Seeds
  { weightGrams: 20.0, kcalPer100g: 31.0, proteinPer100g: 3.3, carbsPer100g: 3.7, fatPer100g: 0.6, saturatedFatPer100g: 0.0, fiberPer100g: 4.4, ironPer100g: 1.4, folateMcgPer100g: 95.0, magnesiumPer100g: 26.0, calciumPer100g: 91.0 }, // IFCT-C003: Fresh Coriander (5 g dough + 15 g dip)
  { weightGrams: 0.5, kcalPer100g: 349.0, proteinPer100g: 7.8, carbsPer100g: 69.9, fatPer100g: 9.9, saturatedFatPer100g: 3.1, fiberPer100g: 21.1, ironPer100g: 41.4, folateMcgPer100g: 0.0, magnesiumPer100g: 193.0, calciumPer100g: 183.0 }, // IFCT-H004: Turmeric
  { weightGrams: 4.0, kcalPer100g: 899.0, proteinPer100g: 0.0, carbsPer100g: 0.0, fatPer100g: 99.5, saturatedFatPer100g: 71.0, fiberPer100g: 0.0, ironPer100g: 0.0, folateMcgPer100g: 0.0, magnesiumPer100g: 0.0, calciumPer100g: 2.0 }, // IFCT-F001: Measured Ghee (~4 g)
  { weightGrams: 5.0, kcalPer100g: 44.0, proteinPer100g: 3.3, carbsPer100g: 4.9, fatPer100g: 0.6, saturatedFatPer100g: 0.1, fiberPer100g: 5.9, ironPer100g: 8.6, folateMcgPer100g: 114.0, magnesiumPer100g: 63.0, calciumPer100g: 200.0 }, // IFCT-C004: Optional Mint in dip
  { weightGrams: 5.0, kcalPer100g: 22.0, proteinPer100g: 0.4, carbsPer100g: 6.9, fatPer100g: 0.2, saturatedFatPer100g: 0.0, fiberPer100g: 0.3, ironPer100g: 0.1, folateMcgPer100g: 20.0, magnesiumPer100g: 6.0, calciumPer100g: 6.0 }, // IFCT-D012: Optional Lemon Juice in dip
]);

// Dynamic calculation for Vegetable Quinoa & Sprouted Moong Poha (30 g quinoa, 30 g poha, 50 g sprouted moong, carrots, peas, spices, lemon, cilantro)
const QUINOA_MOONG_POHA_COMPUTED = calculateRecipeMacrosFromIfctWeights([
  { weightGrams: 30.0, kcalPer100g: 368.0, proteinPer100g: 14.1, carbsPer100g: 64.2, fatPer100g: 6.1, fiberPer100g: 7.0, ironPer100g: 4.6, calciumPer100g: 47.0, folateMcgPer100g: 184.0, vitaminCMgPer100g: 0.0 }, // IFCT-A011 / USDA Dry Quinoa
  { weightGrams: 30.0, kcalPer100g: 350.0, proteinPer100g: 7.4, carbsPer100g: 77.3, fatPer100g: 1.2, fiberPer100g: 3.5, ironPer100g: 4.5, calciumPer100g: 9.0, folateMcgPer100g: 10.0, vitaminCMgPer100g: 0.0 }, // IFCT-A010: Thick Flattened Rice (Poha)
  { weightGrams: 50.0, kcalPer100g: 30.0, proteinPer100g: 3.0, carbsPer100g: 5.9, fatPer100g: 0.2, fiberPer100g: 1.8, ironPer100g: 0.9, calciumPer100g: 13.0, folateMcgPer100g: 61.0, vitaminCMgPer100g: 13.2 }, // IFCT-B007 / USDA Sprouted Moong
  { weightGrams: 2.0, kcalPer100g: 64.0, proteinPer100g: 7.4, carbsPer100g: 4.5, fatPer100g: 1.1, fiberPer100g: 16.8, ironPer100g: 0.9, calciumPer100g: 659.0, folateMcgPer100g: 93.0, vitaminCMgPer100g: 4.0 }, // IFCT-C007: Curry Leaves
  { weightGrams: 10.0, kcalPer100g: 22.0, proteinPer100g: 0.4, carbsPer100g: 6.9, fatPer100g: 0.2, fiberPer100g: 0.3, ironPer100g: 0.1, calciumPer100g: 6.0, folateMcgPer100g: 20.0, vitaminCMgPer100g: 48.2 }, // IFCT-D012: Lemon Juice
  { weightGrams: 0.5, kcalPer100g: 349.0, proteinPer100g: 7.8, carbsPer100g: 69.9, fatPer100g: 9.9, fiberPer100g: 21.1, ironPer100g: 41.4, calciumPer100g: 183.0, folateMcgPer100g: 0.0, vitaminCMgPer100g: 25.9 }, // IFCT-H004: Turmeric
  { weightGrams: 1.0, kcalPer100g: 510.0, proteinPer100g: 19.5, carbsPer100g: 16.8, fatPer100g: 40.2, fiberPer100g: 14.1, ironPer100g: 13.5, calciumPer100g: 402.0, folateMcgPer100g: 162.0, vitaminCMgPer100g: 0.0 }, // IFCT-H009: Mustard Seeds
  { weightGrams: 25.0, kcalPer100g: 48.0, proteinPer100g: 0.9, carbsPer100g: 10.6, fatPer100g: 0.2, fiberPer100g: 4.4, ironPer100g: 1.0, calciumPer100g: 34.0, folateMcgPer100g: 19.0, vitaminCMgPer100g: 3.0 }, // IFCT-C015: Carrots
  { weightGrams: 25.0, kcalPer100g: 81.0, proteinPer100g: 7.3, carbsPer100g: 11.9, fatPer100g: 0.4, fiberPer100g: 6.3, ironPer100g: 1.5, calciumPer100g: 25.0, folateMcgPer100g: 65.0, vitaminCMgPer100g: 40.0 }, // IFCT-C016: Green Peas
  { weightGrams: 8.0, kcalPer100g: 31.0, proteinPer100g: 3.3, carbsPer100g: 3.7, fatPer100g: 0.6, fiberPer100g: 4.4, ironPer100g: 1.4, calciumPer100g: 91.0, folateMcgPer100g: 95.0, vitaminCMgPer100g: 135.0 }, // IFCT-C003: Cilantro
]);

// Dynamic calculation for Warm Broken Wheat (Dalia) & Carrot Porridge (55 g dalia, 40 g carrot, 3.5 g A2 ghee, 1 g jeera, 3 g ginger; water & rock salt/cardamom minimal)
const DALIA_CARROT_PORRIDGE_COMPUTED = calculateRecipeMacrosFromIfctWeights([
  { weightGrams: 55.0, kcalPer100g: 346.0, proteinPer100g: 11.8, carbsPer100g: 71.2, fatPer100g: 1.5, fiberPer100g: 12.5, ironPer100g: 5.3, calciumPer100g: 41.0, folateMcgPer100g: 36.6 }, // IFCT-A001: Whole Wheat Dalia
  { weightGrams: 40.0, kcalPer100g: 48.0, proteinPer100g: 0.9, carbsPer100g: 10.6, fatPer100g: 0.2, fiberPer100g: 4.4, ironPer100g: 1.0, calciumPer100g: 34.0, folateMcgPer100g: 19.0 }, // IFCT-C015: Carrot
  { weightGrams: 3.5, kcalPer100g: 899.0, proteinPer100g: 0.0, carbsPer100g: 0.0, fatPer100g: 99.5, fiberPer100g: 0.0, ironPer100g: 0.0, calciumPer100g: 2.0, folateMcgPer100g: 0.0 }, // IFCT-F001: A2 Cow Ghee
  { weightGrams: 1.0, kcalPer100g: 375.0, proteinPer100g: 17.8, carbsPer100g: 44.2, fatPer100g: 22.3, fiberPer100g: 10.5, ironPer100g: 66.4, calciumPer100g: 931.0, folateMcgPer100g: 10.0 }, // IFCT-H001: Jeera (Cumin)
  { weightGrams: 3.0, kcalPer100g: 67.0, proteinPer100g: 2.3, carbsPer100g: 12.3, fatPer100g: 0.9, fiberPer100g: 2.4, ironPer100g: 3.5, calciumPer100g: 20.0, folateMcgPer100g: 11.0 }, // IFCT-H005: Ginger
]);

// Dynamic calculation for Herb-Spiced Egg White & Spinach Bhurji with Jowar Toast (3 egg whites ~100g, 50g spinach, 40g jowar flour, 4g oil/ghee, 0.5g turmeric, 1g jeera)
const EGG_WHITE_BHURJI_COMPUTED = calculateRecipeMacrosFromIfctWeights([
  { weightGrams: 100.0, kcalPer100g: 52.0, proteinPer100g: 10.9, carbsPer100g: 0.7, fatPer100g: 0.2, fiberPer100g: 0.0, ironPer100g: 0.1, calciumPer100g: 7.0, folateMcgPer100g: 4.0, vitaminB12McgPer100g: 0.09 }, // IFCT-E007 / USDA Egg Whites (3 whites)
  { weightGrams: 50.0, kcalPer100g: 26.0, proteinPer100g: 2.0, carbsPer100g: 2.9, fatPer100g: 0.7, fiberPer100g: 2.5, ironPer100g: 1.1, calciumPer100g: 73.0, folateMcgPer100g: 142.0 }, // IFCT-C002: Fresh Spinach
  { weightGrams: 40.0, kcalPer100g: 349.0, proteinPer100g: 10.4, carbsPer100g: 72.6, fatPer100g: 1.9, fiberPer100g: 10.2, ironPer100g: 4.1, calciumPer100g: 25.0, folateMcgPer100g: 20.0 }, // IFCT-A004: Jowar Flour (1 bhakri)
  { weightGrams: 0.5, kcalPer100g: 349.0, proteinPer100g: 7.8, carbsPer100g: 69.9, fatPer100g: 9.9, fiberPer100g: 21.1, ironPer100g: 41.4, calciumPer100g: 183.0 }, // IFCT-H004: Turmeric
  { weightGrams: 1.0, kcalPer100g: 375.0, proteinPer100g: 17.8, carbsPer100g: 44.2, fatPer100g: 22.3, fiberPer100g: 10.5, ironPer100g: 66.4, calciumPer100g: 931.0, folateMcgPer100g: 10.0 }, // IFCT-H001: Jeera
  { weightGrams: 4.0, kcalPer100g: 884.0, proteinPer100g: 0.0, carbsPer100g: 0.0, fatPer100g: 100.0, fiberPer100g: 0.0, ironPer100g: 0.0, calciumPer100g: 0.0 }, // IFCT-F002: Cold-Pressed Oil or Ghee (~1 tsp)
]);

// Dynamic calculation for Moong & Egg White Omelette with Phulka (3 egg whites = 100 g, 25 g moong dal, 30 g whole wheat atta, 8 g coriander, 1 g cumin, 4.5 g oil/ghee)
const MOONG_EGG_OMELETTE_COMPUTED = calculateRecipeMacrosFromIfctWeights([
  { weightGrams: 100.0, kcalPer100g: 52.0, proteinPer100g: 10.9, carbsPer100g: 0.7, fatPer100g: 0.2, fiberPer100g: 0.0, ironPer100g: 0.1, calciumPer100g: 7.0, folateMcgPer100g: 4.0, vitaminB12McgPer100g: 0.09 }, // IFCT-E007: Egg Whites (3)
  { weightGrams: 25.0, kcalPer100g: 348.0, proteinPer100g: 24.5, carbsPer100g: 59.9, fatPer100g: 1.2, fiberPer100g: 8.2, ironPer100g: 3.9, calciumPer100g: 75.0, folateMcgPer100g: 140.0 }, // IFCT-B001: Yellow Moong Dal (2 tbsp)
  { weightGrams: 30.0, kcalPer100g: 346.0, proteinPer100g: 11.8, carbsPer100g: 71.2, fatPer100g: 1.5, fiberPer100g: 12.5, ironPer100g: 5.3, calciumPer100g: 41.0, folateMcgPer100g: 36.6 }, // IFCT-A001: Whole Wheat Atta (1 phulka)
  { weightGrams: 8.0, kcalPer100g: 31.0, proteinPer100g: 3.3, carbsPer100g: 3.7, fatPer100g: 0.6, fiberPer100g: 4.4, ironPer100g: 1.4, calciumPer100g: 91.0, folateMcgPer100g: 95.0 }, // IFCT-C003: Fresh Coriander
  { weightGrams: 1.0, kcalPer100g: 375.0, proteinPer100g: 17.8, carbsPer100g: 44.2, fatPer100g: 22.3, fiberPer100g: 10.5, ironPer100g: 66.4, calciumPer100g: 931.0, folateMcgPer100g: 10.0 }, // IFCT-H001: Cumin Powder
  { weightGrams: 4.5, kcalPer100g: 884.0, proteinPer100g: 0.0, carbsPer100g: 0.0, fatPer100g: 100.0, fiberPer100g: 0.0, ironPer100g: 0.0, calciumPer100g: 0.0 }, // IFCT-F002: Cooking Oil or Ghee (~1 tsp)
]);

// Dynamic calculation for Tridoshic Moong Dal Khichdi with Steamed Lauki & Cow Ghee (40 g moong dal + 40 g aged parboiled rice equal parts by dry weight + 100 g lauki + 5 g tempering ghee + 2.5 g topping ghee + 1.5 g cumin + 1 g turmeric + 0.2 g hing + 1 g rock salt)
const TRIDOSIC_KHICHDI_COMPUTED = calculateRecipeMacrosFromIfctWeights([
  { weightGrams: 40.0, kcalPer100g: 348.0, proteinPer100g: 24.5, carbsPer100g: 59.9, fatPer100g: 1.2, saturatedFatPer100g: 0.3, fiberPer100g: 8.2, ironPer100g: 3.9, calciumPer100g: 75.0, folateMcgPer100g: 140.0, sodiumMgPer100g: 16.0 }, // IFCT-B001: Split Yellow Moong Dal
  { weightGrams: 40.0, kcalPer100g: 350.0, proteinPer100g: 7.5, carbsPer100g: 78.2, fatPer100g: 0.5, saturatedFatPer100g: 0.1, fiberPer100g: 2.8, ironPer100g: 1.0, calciumPer100g: 10.0, folateMcgPer100g: 8.0, sodiumMgPer100g: 5.0 }, // IFCT-A002: Aged Parboiled Rice
  { weightGrams: 100.0, kcalPer100g: 15.0, proteinPer100g: 0.6, carbsPer100g: 3.4, fatPer100g: 0.1, saturatedFatPer100g: 0.0, fiberPer100g: 0.6, ironPer100g: 0.2, calciumPer100g: 26.0, folateMcgPer100g: 6.0, vitaminCMgPer100g: 10.1, sodiumMgPer100g: 2.0 }, // IFCT-C005: Bottle Gourd (Lauki)
  { weightGrams: 7.5, kcalPer100g: 899.0, proteinPer100g: 0.0, carbsPer100g: 0.0, fatPer100g: 99.5, saturatedFatPer100g: 61.9, fiberPer100g: 0.0, ironPer100g: 0.0, calciumPer100g: 2.0, sodiumMgPer100g: 0.0 }, // IFCT-F001: A2 Cow Ghee (5 g = 1 tsp tempering + 2.5 g = 1/2 tsp topping)
  { weightGrams: 1.5, kcalPer100g: 375.0, proteinPer100g: 17.8, carbsPer100g: 44.2, fatPer100g: 22.3, saturatedFatPer100g: 1.5, fiberPer100g: 10.5, ironPer100g: 66.4, calciumPer100g: 931.0, folateMcgPer100g: 10.0, vitaminCMgPer100g: 7.7, sodiumMgPer100g: 168.0 }, // IFCT-H001: Cumin Seeds
  { weightGrams: 1.0, kcalPer100g: 349.0, proteinPer100g: 7.8, carbsPer100g: 69.9, fatPer100g: 9.9, saturatedFatPer100g: 3.1, fiberPer100g: 21.1, ironPer100g: 41.4, calciumPer100g: 183.0, vitaminCMgPer100g: 25.9, sodiumMgPer100g: 38.0 }, // IFCT-H004: Turmeric
  { weightGrams: 0.2, kcalPer100g: 297.0, proteinPer100g: 4.0, carbsPer100g: 67.8, fatPer100g: 1.1, saturatedFatPer100g: 0.0, fiberPer100g: 4.1, ironPer100g: 39.4, calciumPer100g: 690.0, sodiumMgPer100g: 0.0 }, // Hing (Asafoetida)
  { weightGrams: 1.0, kcalPer100g: 0.0, proteinPer100g: 0.0, carbsPer100g: 0.0, fatPer100g: 0.0, saturatedFatPer100g: 0.0, fiberPer100g: 0.0, ironPer100g: 0.0, calciumPer100g: 0.0, sodiumMgPer100g: 38700.0 }, // Rock Salt (limited quantity ~1/5 tsp)
]);

// Dynamic calculation for Jowar (Sorghum) Bhakri with Sprouted Moong Usal & Takra (60 g jowar flour, 35 g dry yellow moong -> ~75 g sprouted, 50 g curd + 150 ml water for Takra, 3 g cooking oil, spices, 1 g rock salt)
const JOWAR_BHAKRI_USAL_COMPUTED = calculateRecipeMacrosFromIfctWeights([
  { weightGrams: 60.0, kcalPer100g: 349.0, proteinPer100g: 10.4, carbsPer100g: 72.6, fatPer100g: 1.9, saturatedFatPer100g: 0.3, fiberPer100g: 10.2, ironPer100g: 4.1, calciumPer100g: 25.0, folateMcgPer100g: 20.0, sodiumMgPer100g: 7.0 }, // IFCT-A004: Jowar Flour (2 bhakris)
  { weightGrams: 35.0, kcalPer100g: 348.0, proteinPer100g: 24.5, carbsPer100g: 59.9, fatPer100g: 1.2, saturatedFatPer100g: 0.3, fiberPer100g: 8.2, ironPer100g: 3.9, calciumPer100g: 75.0, folateMcgPer100g: 140.0, sodiumMgPer100g: 16.0 }, // IFCT-B001: Sprouted Yellow Moong (~75 g sprouted = 35 g dry)
  { weightGrams: 50.0, kcalPer100g: 98.0, proteinPer100g: 3.5, carbsPer100g: 4.7, fatPer100g: 4.3, saturatedFatPer100g: 2.7, fiberPer100g: 0.0, ironPer100g: 0.1, calciumPer100g: 121.0, folateMcgPer100g: 7.0, vitaminB12McgPer100g: 0.4, sodiumMgPer100g: 36.0 }, // IFCT-E003: Fresh Curd (for 1 glass Takra)
  { weightGrams: 3.0, kcalPer100g: 884.0, proteinPer100g: 0.0, carbsPer100g: 0.0, fatPer100g: 100.0, saturatedFatPer100g: 14.0, fiberPer100g: 0.0, ironPer100g: 0.0, calciumPer100g: 0.0, sodiumMgPer100g: 0.0 }, // IFCT-F002: Measured Cooking Oil (~2/3 tsp)
  { weightGrams: 1.0, kcalPer100g: 510.0, proteinPer100g: 19.5, carbsPer100g: 16.8, fatPer100g: 40.2, saturatedFatPer100g: 2.0, fiberPer100g: 14.1, ironPer100g: 13.5, calciumPer100g: 402.0, folateMcgPer100g: 162.0, sodiumMgPer100g: 13.0 }, // IFCT-H009: Mustard Seeds
  { weightGrams: 2.0, kcalPer100g: 64.0, proteinPer100g: 7.4, carbsPer100g: 4.5, fatPer100g: 1.1, saturatedFatPer100g: 0.2, fiberPer100g: 16.8, ironPer100g: 0.9, calciumPer100g: 659.0, folateMcgPer100g: 93.0, sodiumMgPer100g: 16.0 }, // IFCT-C007: Curry Leaves
  { weightGrams: 3.0, kcalPer100g: 67.0, proteinPer100g: 2.3, carbsPer100g: 12.3, fatPer100g: 0.9, saturatedFatPer100g: 0.2, fiberPer100g: 2.4, ironPer100g: 3.5, calciumPer100g: 20.0, folateMcgPer100g: 11.0, sodiumMgPer100g: 13.0 }, // IFCT-H005: Fresh Ginger
  { weightGrams: 0.5, kcalPer100g: 349.0, proteinPer100g: 7.8, carbsPer100g: 69.9, fatPer100g: 9.9, saturatedFatPer100g: 3.1, fiberPer100g: 21.1, ironPer100g: 41.4, calciumPer100g: 183.0, sodiumMgPer100g: 38.0 }, // IFCT-H004: Turmeric
  { weightGrams: 1.5, kcalPer100g: 375.0, proteinPer100g: 17.8, carbsPer100g: 44.2, fatPer100g: 22.3, saturatedFatPer100g: 1.5, fiberPer100g: 10.5, ironPer100g: 66.4, calciumPer100g: 931.0, folateMcgPer100g: 10.0, sodiumMgPer100g: 168.0 }, // IFCT-H001: Cumin Seeds & Roasted Cumin Powder
  { weightGrams: 3.0, kcalPer100g: 44.0, proteinPer100g: 3.3, carbsPer100g: 4.9, fatPer100g: 0.6, saturatedFatPer100g: 0.1, fiberPer100g: 5.9, ironPer100g: 8.6, calciumPer100g: 200.0, folateMcgPer100g: 114.0, sodiumMgPer100g: 31.0 }, // IFCT-C004: Mint Leaves
  { weightGrams: 1.0, kcalPer100g: 0.0, proteinPer100g: 0.0, carbsPer100g: 0.0, fatPer100g: 0.0, saturatedFatPer100g: 0.0, fiberPer100g: 0.0, ironPer100g: 0.0, calciumPer100g: 0.0, sodiumMgPer100g: 38700.0 }, // Rock Salt (limited quantity ~1/5 tsp)
]);

// Dynamic calculation for Whole Wheat Phulkas with Tur Dal, Karela Poriyal & Cucumber (60 g whole wheat atta = 2 phulkas, 35 g dry tur dal, 100 g karela, 60 g cucumber, 4.5 g cooking oil, spices, 1 g rock salt)
const PHULKA_DAL_KARELA_COMPUTED = calculateRecipeMacrosFromIfctWeights([
  { weightGrams: 60.0, kcalPer100g: 346.0, proteinPer100g: 11.8, carbsPer100g: 71.2, fatPer100g: 1.5, saturatedFatPer100g: 0.3, fiberPer100g: 12.5, ironPer100g: 5.3, calciumPer100g: 41.0, folateMcgPer100g: 36.6, sodiumMgPer100g: 2.0 }, // IFCT-A001: Whole Wheat Atta (2 phulkas)
  { weightGrams: 35.0, kcalPer100g: 335.0, proteinPer100g: 22.3, carbsPer100g: 62.1, fatPer100g: 1.7, saturatedFatPer100g: 0.3, fiberPer100g: 15.0, ironPer100g: 5.2, calciumPer100g: 73.0, folateMcgPer100g: 103.0, sodiumMgPer100g: 17.0 }, // IFCT-B004: Tur Dal (Pigeon Pea)
  { weightGrams: 100.0, kcalPer100g: 17.0, proteinPer100g: 1.0, carbsPer100g: 3.7, fatPer100g: 0.1, saturatedFatPer100g: 0.0, fiberPer100g: 2.8, ironPer100g: 0.4, calciumPer100g: 19.0, folateMcgPer100g: 72.0, vitaminCMgPer100g: 84.0, sodiumMgPer100g: 5.0 }, // IFCT-C009: Bitter Gourd (Karela)
  { weightGrams: 60.0, kcalPer100g: 15.0, proteinPer100g: 0.7, carbsPer100g: 3.6, fatPer100g: 0.1, saturatedFatPer100g: 0.0, fiberPer100g: 0.5, ironPer100g: 0.3, calciumPer100g: 16.0, folateMcgPer100g: 7.0, vitaminCMgPer100g: 2.8, sodiumMgPer100g: 2.0 }, // IFCT-C010: Fresh Cucumber
  { weightGrams: 4.5, kcalPer100g: 884.0, proteinPer100g: 0.0, carbsPer100g: 0.0, fatPer100g: 100.0, saturatedFatPer100g: 14.0, fiberPer100g: 0.0, ironPer100g: 0.0, calciumPer100g: 0.0, sodiumMgPer100g: 0.0 }, // IFCT-F002: Cooking Oil (~1 tsp)
  { weightGrams: 1.5, kcalPer100g: 375.0, proteinPer100g: 17.8, carbsPer100g: 44.2, fatPer100g: 22.3, saturatedFatPer100g: 1.5, fiberPer100g: 10.5, ironPer100g: 66.4, calciumPer100g: 931.0, folateMcgPer100g: 10.0, vitaminCMgPer100g: 7.7, sodiumMgPer100g: 168.0 }, // IFCT-H001: Cumin Seeds
  { weightGrams: 1.0, kcalPer100g: 510.0, proteinPer100g: 19.5, carbsPer100g: 16.8, fatPer100g: 40.2, saturatedFatPer100g: 2.0, fiberPer100g: 14.1, ironPer100g: 13.5, calciumPer100g: 402.0, folateMcgPer100g: 162.0, sodiumMgPer100g: 13.0 }, // IFCT-H009: Mustard Seeds
  { weightGrams: 2.0, kcalPer100g: 64.0, proteinPer100g: 7.4, carbsPer100g: 4.5, fatPer100g: 1.1, saturatedFatPer100g: 0.2, fiberPer100g: 16.8, ironPer100g: 0.9, calciumPer100g: 659.0, folateMcgPer100g: 93.0, vitaminCMgPer100g: 4.0, sodiumMgPer100g: 16.0 }, // IFCT-C007: Curry Leaves
  { weightGrams: 0.5, kcalPer100g: 349.0, proteinPer100g: 7.8, carbsPer100g: 69.9, fatPer100g: 9.9, saturatedFatPer100g: 3.1, fiberPer100g: 21.1, ironPer100g: 41.4, calciumPer100g: 183.0, vitaminCMgPer100g: 25.9, sodiumMgPer100g: 38.0 }, // IFCT-H004: Turmeric
  { weightGrams: 0.2, kcalPer100g: 297.0, proteinPer100g: 4.0, carbsPer100g: 67.8, fatPer100g: 1.1, saturatedFatPer100g: 0.0, fiberPer100g: 4.1, ironPer100g: 39.4, calciumPer100g: 690.0, sodiumMgPer100g: 0.0 }, // IFCT-H012: Hing (Asafoetida)
  { weightGrams: 1.0, kcalPer100g: 0.0, proteinPer100g: 0.0, carbsPer100g: 0.0, fatPer100g: 0.0, saturatedFatPer100g: 0.0, fiberPer100g: 0.0, ironPer100g: 0.0, calciumPer100g: 0.0, sodiumMgPer100g: 38700.0 }, // Rock Salt (limited quantity ~1/5 tsp)
]);

// Dynamic calculation for Bajra Roti with Palak Dal Tadka & Steamed Carrot Salad:
// Component breakdown -> Bajra Roti (60 g bajra flour): 216.6 kcal, 7.0 g P, 40.5 g C | Palak Dal Tadka (35 g dry moong dal + 75 g spinach + spices + 4 g oil): 186.0 kcal, 10.5 g P, 24.5 g C | Steamed Carrot Salad (60 g carrot + 5 g lemon juice): 29.9 kcal, 0.6 g P, 6.7 g C
const BAJRA_PALAK_DAL_COMPUTED = calculateRecipeMacrosFromIfctWeights([
  { weightGrams: 60.0, kcalPer100g: 361.0, proteinPer100g: 11.6, carbsPer100g: 67.5, fatPer100g: 5.0, saturatedFatPer100g: 0.9, fiberPer100g: 11.5, ironPer100g: 8.0, calciumPer100g: 42.0, folateMcgPer100g: 45.5, sodiumMgPer100g: 11.0 }, // IFCT-A003: Bajra Flour (2 rotis)
  { weightGrams: 35.0, kcalPer100g: 348.0, proteinPer100g: 24.5, carbsPer100g: 59.9, fatPer100g: 1.2, saturatedFatPer100g: 0.3, fiberPer100g: 8.2, ironPer100g: 3.9, calciumPer100g: 75.0, folateMcgPer100g: 140.0, sodiumMgPer100g: 16.0 }, // IFCT-B001: Yellow Moong Dal
  { weightGrams: 75.0, kcalPer100g: 26.0, proteinPer100g: 2.0, carbsPer100g: 2.9, fatPer100g: 0.7, saturatedFatPer100g: 0.1, fiberPer100g: 2.5, ironPer100g: 1.1, calciumPer100g: 73.0, folateMcgPer100g: 142.0, vitaminCMgPer100g: 28.0, sodiumMgPer100g: 58.0 }, // IFCT-C002: Fresh Spinach (Palak)
  { weightGrams: 60.0, kcalPer100g: 48.0, proteinPer100g: 0.9, carbsPer100g: 10.6, fatPer100g: 0.2, saturatedFatPer100g: 0.0, fiberPer100g: 4.4, ironPer100g: 1.0, calciumPer100g: 34.0, folateMcgPer100g: 19.0, vitaminCMgPer100g: 3.0, sodiumMgPer100g: 45.0 }, // IFCT-C015: Fresh Carrots
  { weightGrams: 5.0, kcalPer100g: 22.0, proteinPer100g: 0.4, carbsPer100g: 6.9, fatPer100g: 0.2, saturatedFatPer100g: 0.0, fiberPer100g: 0.3, ironPer100g: 0.1, calciumPer100g: 6.0, folateMcgPer100g: 20.0, vitaminCMgPer100g: 48.2, sodiumMgPer100g: 1.0 }, // IFCT-D012: Lemon Juice (~1 tsp)
  { weightGrams: 3.0, kcalPer100g: 67.0, proteinPer100g: 2.3, carbsPer100g: 12.3, fatPer100g: 0.9, saturatedFatPer100g: 0.2, fiberPer100g: 2.4, ironPer100g: 3.5, calciumPer100g: 20.0, folateMcgPer100g: 11.0, vitaminCMgPer100g: 6.0, sodiumMgPer100g: 13.0 }, // IFCT-H005: Fresh Ginger
  { weightGrams: 0.5, kcalPer100g: 349.0, proteinPer100g: 7.8, carbsPer100g: 69.9, fatPer100g: 9.9, saturatedFatPer100g: 3.1, fiberPer100g: 21.1, ironPer100g: 41.4, calciumPer100g: 183.0, vitaminCMgPer100g: 25.9, sodiumMgPer100g: 38.0 }, // IFCT-H004: Turmeric
  { weightGrams: 1.5, kcalPer100g: 375.0, proteinPer100g: 17.8, carbsPer100g: 44.2, fatPer100g: 22.3, saturatedFatPer100g: 1.5, fiberPer100g: 10.5, ironPer100g: 66.4, calciumPer100g: 931.0, folateMcgPer100g: 10.0, vitaminCMgPer100g: 7.7, sodiumMgPer100g: 168.0 }, // IFCT-H001: Cumin Seeds
  { weightGrams: 4.0, kcalPer100g: 884.0, proteinPer100g: 0.0, carbsPer100g: 0.0, fatPer100g: 100.0, saturatedFatPer100g: 14.0, fiberPer100g: 0.0, ironPer100g: 0.0, calciumPer100g: 0.0, sodiumMgPer100g: 0.0 }, // IFCT-F002: Cooking Oil or Ghee (~1 tsp)
  { weightGrams: 1.0, kcalPer100g: 0.0, proteinPer100g: 0.0, carbsPer100g: 0.0, fatPer100g: 0.0, saturatedFatPer100g: 0.0, fiberPer100g: 0.0, ironPer100g: 0.0, calciumPer100g: 0.0, sodiumMgPer100g: 38700.0 }, // Rock Salt (limited quantity ~1/5 tsp)
]);

// Dynamic calculation for Steamed Brown Rice with Pumpkin Moong Dal & Coriander Rasam (55 g unpolished brown rice, 35 g yellow moong dal, 100 g ash gourd, 15 g coriander stalks, 3 g oil, spices, 1 g rock salt)
const BROWN_RICE_RASAM_COMPUTED = calculateRecipeMacrosFromIfctWeights([
  { weightGrams: 55.0, kcalPer100g: 354.0, proteinPer100g: 7.9, carbsPer100g: 76.0, fatPer100g: 2.2, saturatedFatPer100g: 0.4, fiberPer100g: 3.5, ironPer100g: 1.5, calciumPer100g: 12.0, folateMcgPer100g: 20.0, sodiumMgPer100g: 5.0 }, // Unpolished Brown Rice (dry)
  { weightGrams: 35.0, kcalPer100g: 348.0, proteinPer100g: 24.5, carbsPer100g: 59.9, fatPer100g: 1.2, saturatedFatPer100g: 0.3, fiberPer100g: 8.2, ironPer100g: 3.9, calciumPer100g: 75.0, folateMcgPer100g: 140.0, sodiumMgPer100g: 16.0 }, // IFCT-B001: Yellow Moong Dal
  { weightGrams: 100.0, kcalPer100g: 13.0, proteinPer100g: 0.4, carbsPer100g: 3.0, fatPer100g: 0.1, saturatedFatPer100g: 0.0, fiberPer100g: 1.1, ironPer100g: 0.4, calciumPer100g: 19.0, folateMcgPer100g: 5.0, vitaminCMgPer100g: 13.0, sodiumMgPer100g: 11.0 }, // IFCT-C017: Ash Gourd (White Pumpkin)
  { weightGrams: 2.0, kcalPer100g: 375.0, proteinPer100g: 17.8, carbsPer100g: 44.2, fatPer100g: 22.3, saturatedFatPer100g: 1.5, fiberPer100g: 10.5, ironPer100g: 66.4, calciumPer100g: 931.0, folateMcgPer100g: 10.0, vitaminCMgPer100g: 7.7, sodiumMgPer100g: 168.0 }, // IFCT-H001: Cumin Seeds
  { weightGrams: 15.0, kcalPer100g: 31.0, proteinPer100g: 3.3, carbsPer100g: 3.7, fatPer100g: 0.6, saturatedFatPer100g: 0.0, fiberPer100g: 4.4, ironPer100g: 1.4, calciumPer100g: 91.0, folateMcgPer100g: 95.0, vitaminCMgPer100g: 135.0, sodiumMgPer100g: 46.0 }, // IFCT-C003: Coriander Stalks
  { weightGrams: 0.5, kcalPer100g: 349.0, proteinPer100g: 7.8, carbsPer100g: 69.9, fatPer100g: 9.9, saturatedFatPer100g: 3.1, fiberPer100g: 21.1, ironPer100g: 41.4, calciumPer100g: 183.0, vitaminCMgPer100g: 25.9, sodiumMgPer100g: 38.0 }, // IFCT-H004: Turmeric
  { weightGrams: 0.5, kcalPer100g: 251.0, proteinPer100g: 10.4, carbsPer100g: 64.0, fatPer100g: 3.3, saturatedFatPer100g: 1.0, fiberPer100g: 25.3, ironPer100g: 9.7, calciumPer100g: 443.0, folateMcgPer100g: 17.0, sodiumMgPer100g: 20.0 }, // Black Pepper
  { weightGrams: 2.0, kcalPer100g: 64.0, proteinPer100g: 7.4, carbsPer100g: 4.5, fatPer100g: 1.1, saturatedFatPer100g: 0.2, fiberPer100g: 16.8, ironPer100g: 0.9, calciumPer100g: 659.0, folateMcgPer100g: 93.0, vitaminCMgPer100g: 4.0, sodiumMgPer100g: 16.0 }, // IFCT-C007: Curry Leaves
  { weightGrams: 3.0, kcalPer100g: 884.0, proteinPer100g: 0.0, carbsPer100g: 0.0, fatPer100g: 100.0, saturatedFatPer100g: 14.0, fiberPer100g: 0.0, ironPer100g: 0.0, calciumPer100g: 0.0, sodiumMgPer100g: 0.0 }, // IFCT-F002: Cooking Oil (~2/3 tsp)
  { weightGrams: 1.0, kcalPer100g: 0.0, proteinPer100g: 0.0, carbsPer100g: 0.0, fatPer100g: 0.0, saturatedFatPer100g: 0.0, fiberPer100g: 0.0, ironPer100g: 0.0, calciumPer100g: 0.0, sodiumMgPer100g: 38700.0 }, // Rock Salt (limited quantity ~1/5 tsp)
]);

// Dynamic calculation for Steamed Fish vs Grilled Tofu Curry with Brown Rice & Ridge Gourd (explicit per-serving quantities)
function buildFishTofuVariant(variant: 'fish' | 'tofu') {
  const proteinIngredient =
    variant === 'fish'
      ? { weightGrams: 120.0, kcalPer100g: 97.0, proteinPer100g: 16.6, carbsPer100g: 0.0, fatPer100g: 1.4, saturatedFatPer100g: 0.4, fiberPer100g: 0.0, ironPer100g: 1.0, calciumPer100g: 45.0, magnesiumPer100g: 28.0, vitaminB12McgPer100g: 1.3, folateMcgPer100g: 10.0, sodiumMgPer100g: 52.0 } // IFCT-Q: Freshwater White Fish (120 g)
      : { weightGrams: 120.0, kcalPer100g: 83.0, proteinPer100g: 10.0, carbsPer100g: 1.2, fatPer100g: 5.3, saturatedFatPer100g: 0.8, fiberPer100g: 0.9, ironPer100g: 1.6, calciumPer100g: 201.0, magnesiumPer100g: 37.0, vitaminB12McgPer100g: 0.0, folateMcgPer100g: 15.0, sodiumMgPer100g: 7.0 }; // Soy Curd / Firm Tofu (120 g)

  const computed = calculateRecipeMacrosFromIfctWeights([
    proteinIngredient,
    { weightGrams: 55.0, kcalPer100g: 354.0, proteinPer100g: 7.9, carbsPer100g: 76.0, fatPer100g: 2.2, saturatedFatPer100g: 0.4, fiberPer100g: 3.5, ironPer100g: 1.5, calciumPer100g: 12.0, magnesiumPer100g: 115.0, folateMcgPer100g: 20.0, sodiumMgPer100g: 5.0 }, // Unpolished Brown Rice (55 g dry)
    { weightGrams: 100.0, kcalPer100g: 17.0, proteinPer100g: 0.5, carbsPer100g: 3.4, fatPer100g: 0.1, saturatedFatPer100g: 0.0, fiberPer100g: 0.5, ironPer100g: 0.4, calciumPer100g: 18.0, magnesiumPer100g: 14.0, folateMcgPer100g: 16.0, vitaminCMgPer100g: 12.0, sodiumMgPer100g: 5.0 }, // IFCT-C014: Ridge Gourd / Turai (100 g)
    { weightGrams: 10.0, kcalPer100g: 354.0, proteinPer100g: 3.3, carbsPer100g: 15.2, fatPer100g: 33.5, saturatedFatPer100g: 29.7, fiberPer100g: 9.0, ironPer100g: 2.4, calciumPer100g: 14.0, magnesiumPer100g: 32.0, folateMcgPer100g: 26.0, sodiumMgPer100g: 20.0 }, // Light Coconut Broth Base (10 g grated coconut simmered)
    { weightGrams: 10.0, kcalPer100g: 31.0, proteinPer100g: 3.3, carbsPer100g: 3.7, fatPer100g: 0.6, saturatedFatPer100g: 0.0, fiberPer100g: 4.4, ironPer100g: 1.4, calciumPer100g: 91.0, magnesiumPer100g: 26.0, folateMcgPer100g: 95.0, vitaminCMgPer100g: 135.0, sodiumMgPer100g: 46.0 }, // IFCT-C003: Fresh Coriander (10 g)
    { weightGrams: 2.0, kcalPer100g: 298.0, proteinPer100g: 12.4, carbsPer100g: 55.0, fatPer100g: 17.8, saturatedFatPer100g: 1.0, fiberPer100g: 41.9, ironPer100g: 16.3, calciumPer100g: 709.0, magnesiumPer100g: 330.0, vitaminCMgPer100g: 21.0, sodiumMgPer100g: 35.0 }, // IFCT-H002: Coriander Powder (2 g)
    { weightGrams: 1.0, kcalPer100g: 349.0, proteinPer100g: 7.8, carbsPer100g: 69.9, fatPer100g: 9.9, saturatedFatPer100g: 3.1, fiberPer100g: 21.1, ironPer100g: 41.4, calciumPer100g: 183.0, magnesiumPer100g: 193.0, vitaminCMgPer100g: 25.9, sodiumMgPer100g: 38.0 }, // IFCT-H004: Turmeric (1 g)
    { weightGrams: 1.0, kcalPer100g: 375.0, proteinPer100g: 17.8, carbsPer100g: 44.2, fatPer100g: 22.3, saturatedFatPer100g: 1.5, fiberPer100g: 10.5, ironPer100g: 66.4, calciumPer100g: 931.0, magnesiumPer100g: 366.0, folateMcgPer100g: 10.0, vitaminCMgPer100g: 7.7, sodiumMgPer100g: 168.0 }, // IFCT-H001: Cumin Seeds (1 g)
    { weightGrams: 2.0, kcalPer100g: 64.0, proteinPer100g: 7.4, carbsPer100g: 4.5, fatPer100g: 1.1, saturatedFatPer100g: 0.2, fiberPer100g: 16.8, ironPer100g: 0.9, calciumPer100g: 659.0, magnesiumPer100g: 44.0, folateMcgPer100g: 93.0, vitaminCMgPer100g: 4.0, sodiumMgPer100g: 16.0 }, // IFCT-C007: Curry Leaves (2 g)
    { weightGrams: 5.0, kcalPer100g: 22.0, proteinPer100g: 0.4, carbsPer100g: 6.9, fatPer100g: 0.2, saturatedFatPer100g: 0.0, fiberPer100g: 0.3, ironPer100g: 0.1, calciumPer100g: 6.0, magnesiumPer100g: 6.0, folateMcgPer100g: 20.0, vitaminCMgPer100g: 48.2, sodiumMgPer100g: 1.0 }, // IFCT-D012: Lemon Juice (5 g)
    { weightGrams: 3.0, kcalPer100g: 884.0, proteinPer100g: 0.0, carbsPer100g: 0.0, fatPer100g: 100.0, saturatedFatPer100g: 14.0, fiberPer100g: 0.0, ironPer100g: 0.0, calciumPer100g: 0.0, sodiumMgPer100g: 0.0 }, // IFCT-F002: Measured Cooking Oil (3 g)
  ]);

  if (variant === 'fish') {
    return {
      label: 'Variant A: Steamed Fish',
      dietType: 'Non-Vegetarian (Pescatarian)',
      keyIngredients: [
        'Freshwater Fish (120 g white fillet)',
        'Brown Rice (55 g dry)',
        'Ridge Gourd (100 g peeled & diced)',
        'Turmeric (1 g)',
        'Coriander (10 g fresh + 2 g powder)',
        'Lemon (5 g juice)',
        'Curry Leaves (2 g)',
        'Light Coconut Broth & Cumin (10 g coconut, 1 g cumin, 3 g oil)',
      ],
      instructions:
        '1. Marinate freshwater white fish with turmeric, coriander powder and lemon.\n2. Steam or gently simmer the fish until fully cooked.\n3. Prepare a light coconut-coriander broth with curry leaves.\n4. Cook peeled and diced ridge gourd with cumin.\n5. Serve alongside separately cooked brown rice.',
      ...computed,
    };
  }

  return {
    label: 'Variant B: Grilled Tofu',
    dietType: 'Vegan / Vegetarian (Plant-Based)',
    keyIngredients: [
      'Firm Tofu (120 g cubes)',
      'Brown Rice (55 g dry)',
      'Ridge Gourd (100 g peeled & diced)',
      'Turmeric (1 g)',
      'Coriander (10 g fresh + 2 g powder)',
      'Lemon (5 g juice)',
      'Curry Leaves (2 g)',
      'Light Coconut Broth & Cumin (10 g coconut, 1 g cumin, 3 g oil)',
    ],
    instructions:
      '1. Marinate firm tofu cubes with turmeric, coriander powder and lemon.\n2. Grill or lightly simmer tofu until heated through.\n3. Prepare a light coconut-coriander broth with curry leaves.\n4. Cook peeled and diced ridge gourd with cumin.\n5. Serve alongside separately cooked brown rice.',
    ...computed,
  };
}

const FISH_TOFU_VARIANTS = [buildFishTofuVariant('fish'), buildFishTofuVariant('tofu')];

// Dynamic species-specific calculations for Coconut-Coriander Freshwater Fish Curry (135 g fish, 20 g grated coconut, 55 g dry red rice, spices, 0 g added oil)
function buildFishCurrySpeciesVariant(
  label: string,
  fishName: string,
  fishMacros: {
    kcalPer100g: number;
    proteinPer100g: number;
    fatPer100g: number;
    saturatedFatPer100g: number;
    ironPer100g: number;
    calciumPer100g: number;
    magnesiumPer100g: number;
    vitaminB12McgPer100g: number;
  }
) {
  const computed = calculateRecipeMacrosFromIfctWeights([
    { weightGrams: 135.0, carbsPer100g: 0.0, fiberPer100g: 0.0, folateMcgPer100g: 10.0, sodiumMgPer100g: 52.0, ...fishMacros },
    { weightGrams: 20.0, kcalPer100g: 354.0, proteinPer100g: 3.3, carbsPer100g: 15.2, fatPer100g: 33.5, saturatedFatPer100g: 29.7, fiberPer100g: 9.0, ironPer100g: 2.4, calciumPer100g: 14.0, magnesiumPer100g: 32.0, folateMcgPer100g: 26.0, sodiumMgPer100g: 20.0 }, // IFCT: Fresh Grated Coconut (20 g)
    { weightGrams: 12.0, kcalPer100g: 31.0, proteinPer100g: 3.3, carbsPer100g: 3.7, fatPer100g: 0.6, saturatedFatPer100g: 0.0, fiberPer100g: 4.4, ironPer100g: 1.4, calciumPer100g: 91.0, magnesiumPer100g: 26.0, folateMcgPer100g: 95.0, vitaminCMgPer100g: 135.0, sodiumMgPer100g: 46.0 }, // IFCT-C003: Fresh Coriander (12 g)
    { weightGrams: 2.0, kcalPer100g: 64.0, proteinPer100g: 7.4, carbsPer100g: 4.5, fatPer100g: 1.1, saturatedFatPer100g: 0.2, fiberPer100g: 16.8, ironPer100g: 0.9, calciumPer100g: 659.0, magnesiumPer100g: 44.0, folateMcgPer100g: 93.0, vitaminCMgPer100g: 4.0, sodiumMgPer100g: 16.0 }, // IFCT-C007: Curry Leaves (2 g)
    { weightGrams: 55.0, kcalPer100g: 353.0, proteinPer100g: 7.5, carbsPer100g: 76.0, fatPer100g: 1.8, saturatedFatPer100g: 0.4, fiberPer100g: 3.5, ironPer100g: 2.0, calciumPer100g: 10.0, magnesiumPer100g: 78.0, folateMcgPer100g: 20.0, sodiumMgPer100g: 5.0 }, // IFCT: Unpolished Red Rice (55 g dry)
    { weightGrams: 1.0, kcalPer100g: 349.0, proteinPer100g: 7.8, carbsPer100g: 69.9, fatPer100g: 9.9, saturatedFatPer100g: 3.1, fiberPer100g: 21.1, ironPer100g: 41.4, calciumPer100g: 183.0, magnesiumPer100g: 193.0, vitaminCMgPer100g: 25.9, sodiumMgPer100g: 38.0 }, // IFCT-H004: Turmeric (1 g)
    { weightGrams: 1.5, kcalPer100g: 375.0, proteinPer100g: 17.8, carbsPer100g: 44.2, fatPer100g: 22.3, saturatedFatPer100g: 1.5, fiberPer100g: 10.5, ironPer100g: 66.4, calciumPer100g: 931.0, magnesiumPer100g: 366.0, folateMcgPer100g: 10.0, vitaminCMgPer100g: 7.7, sodiumMgPer100g: 168.0 }, // IFCT-H001: Cumin (1.5 g)
  ]);
  return {
    label,
    dietType: 'Non-Vegetarian',
    keyIngredients: [
      fishName,
      'Coconut (20 g grated)',
      'Fresh Coriander (12 g)',
      'Curry Leaves (2 g)',
      'Red Rice (55 g dry)',
      'Turmeric (1 g)',
      'Cumin (1.5 g)',
    ],
    ...computed,
  };
}

const FISH_CURRY_SPECIES_VARIANTS = [
  {
    label: 'Provisional Baseline Estimate',
    dietType: 'Non-Vegetarian',
    calories: 410.0,
    proteinGrams: 28.0,
    carbsGrams: 46.0,
    fatGrams: 10.5,
    saturatedFatGrams: 6.6,
    fiberGrams: 4.5,
    calciumMg: 68.0,
    ironMg: 2.6,
    magnesiumMg: 92.0,
    vitaminDMcg: 2.0,
    vitaminB12Mcg: 2.2,
    folateMcg: 48.0,
  },
  buildFishCurrySpeciesVariant('Rohu (135 g, Lean Carp)', 'Freshwater Fish â€” Rohu (135 g)', {
    kcalPer100g: 97.0, proteinPer100g: 16.6, fatPer100g: 1.4, saturatedFatPer100g: 0.4, ironPer100g: 1.0, calciumPer100g: 45.0, magnesiumPer100g: 28.0, vitaminB12McgPer100g: 1.5,
  }),
  buildFishCurrySpeciesVariant('Catla (135 g)', 'Freshwater Fish â€” Catla (135 g)', {
    kcalPer100g: 111.0, proteinPer100g: 19.5, fatPer100g: 2.4, saturatedFatPer100g: 0.7, ironPer100g: 1.2, calciumPer100g: 50.0, magnesiumPer100g: 30.0, vitaminB12McgPer100g: 1.8,
  }),
  buildFishCurrySpeciesVariant('Pangasius / Basa (135 g)', 'Freshwater Fish â€” Pangasius / Basa (135 g)', {
    kcalPer100g: 124.0, proteinPer100g: 15.0, fatPer100g: 6.8, saturatedFatPer100g: 2.2, ironPer100g: 0.7, calciumPer100g: 20.0, magnesiumPer100g: 24.0, vitaminB12McgPer100g: 1.2,
  }),
];

// Dynamic verification for CCF Digestive Elixir (strained 10% extract of Â½ tsp each cumin, coriander, fennel in 250 ml water) + 30 g unsalted roasted Bengal gram
const CCF_ELIXIR_CHANA_COMPUTED = calculateRecipeMacrosFromIfctWeights([
  { weightGrams: 30.0, kcalPer100g: 369.0, proteinPer100g: 19.2, carbsPer100g: 59.5, fatPer100g: 5.8, saturatedFatPer100g: 0.6, fiberPer100g: 16.8, ironPer100g: 7.2, calciumPer100g: 140.0, magnesiumPer100g: 115.0, folateMcgPer100g: 148.0, sodiumMgPer100g: 24.0 }, // IFCT: Unsalted Dry-Roasted Bengal Gram (30 g)
  { weightGrams: 1.2, kcalPer100g: 375.0, proteinPer100g: 17.8, carbsPer100g: 44.2, fatPer100g: 22.3, saturatedFatPer100g: 1.5, fiberPer100g: 10.5, ironPer100g: 66.4, calciumPer100g: 931.0, magnesiumPer100g: 366.0, folateMcgPer100g: 10.0, sodiumMgPer100g: 168.0, retentionFactor: 0.1, fiberRetentionFactor: 0.0 }, // IFCT-H001: Cumin Seeds (1/2 tsp strained)
  { weightGrams: 1.0, kcalPer100g: 298.0, proteinPer100g: 12.4, carbsPer100g: 55.0, fatPer100g: 17.8, saturatedFatPer100g: 1.0, fiberPer100g: 41.9, ironPer100g: 16.3, calciumPer100g: 709.0, magnesiumPer100g: 330.0, sodiumMgPer100g: 35.0, retentionFactor: 0.1, fiberRetentionFactor: 0.0 }, // IFCT-H002: Coriander Seeds (1/2 tsp strained)
  { weightGrams: 1.2, kcalPer100g: 345.0, proteinPer100g: 15.8, carbsPer100g: 52.3, fatPer100g: 14.9, saturatedFatPer100g: 0.5, fiberPer100g: 39.8, ironPer100g: 18.5, calciumPer100g: 1196.0, magnesiumPer100g: 385.0, folateMcgPer100g: 27.0, sodiumMgPer100g: 88.0, retentionFactor: 0.1, fiberRetentionFactor: 0.0 }, // IFCT-H006: Fennel Seeds (1/2 tsp strained)
]);

const CCF_ELIXIR_VARIANTS = [
  {
    label: 'Retained Estimate (120 kcal / 5.8 g P / 18 g C)',
    calories: 120.0,
    proteinGrams: 5.8,
    carbsGrams: 18.0,
    fatGrams: 2.2,
    saturatedFatGrams: CCF_ELIXIR_CHANA_COMPUTED.saturatedFatGrams,
    fiberGrams: CCF_ELIXIR_CHANA_COMPUTED.fiberGrams,
    calciumMg: CCF_ELIXIR_CHANA_COMPUTED.calciumMg,
    ironMg: CCF_ELIXIR_CHANA_COMPUTED.ironMg,
    magnesiumMg: CCF_ELIXIR_CHANA_COMPUTED.magnesiumMg,
    vitaminDMcg: 0.0,
    folateMcg: CCF_ELIXIR_CHANA_COMPUTED.folateMcg,
    sodiumMg: CCF_ELIXIR_CHANA_COMPUTED.sodiumMg,
  },
  {
    label: 'Verified Strained Calculation (30 g Chana + 10% Seed Extract)',
    ...CCF_ELIXIR_CHANA_COMPUTED,
  },
];

// Dynamic IFCT/USDA calculation for Roasted Phool Makhana (30 g foxnuts, 0.5 g turmeric, optional 2.5 g ghee, optional 0.3 g sendha namak)
function buildMakhanaVariant(label: string, gheeGrams: number, saltGrams: number, dietType: string) {
  const computed = calculateRecipeMacrosFromIfctWeights([
    { weightGrams: 30.0, kcalPer100g: 347.0, proteinPer100g: 9.7, carbsPer100g: 76.9, fatPer100g: 0.1, saturatedFatPer100g: 0.0, fiberPer100g: 14.5, ironPer100g: 1.4, calciumPer100g: 60.0, magnesiumPer100g: 210.0, sodiumMgPer100g: 4.0 }, // IFCT/NIN: Foxnuts / Phool Makhana (30 g)
    { weightGrams: 0.5, kcalPer100g: 349.0, proteinPer100g: 7.8, carbsPer100g: 69.9, fatPer100g: 9.9, saturatedFatPer100g: 3.1, fiberPer100g: 21.1, ironPer100g: 41.4, calciumPer100g: 183.0, magnesiumPer100g: 193.0, sodiumMgPer100g: 38.0 }, // IFCT-H004: Turmeric (0.5 g)
    { weightGrams: gheeGrams, kcalPer100g: 899.0, proteinPer100g: 0.0, carbsPer100g: 0.0, fatPer100g: 99.5, saturatedFatPer100g: 71.0, fiberPer100g: 0.0, ironPer100g: 0.0, calciumPer100g: 2.0, magnesiumPer100g: 0.0, sodiumMgPer100g: 0.0 }, // IFCT-F001: Optional A2 Ghee
    { weightGrams: saltGrams, kcalPer100g: 0.0, proteinPer100g: 0.0, carbsPer100g: 0.0, fatPer100g: 0.0, saturatedFatPer100g: 0.0, fiberPer100g: 0.0, ironPer100g: 0.0, calciumPer100g: 0.0, magnesiumPer100g: 0.0, sodiumMgPer100g: 38700.0 }, // Limited Sendha Namak (rock salt)
  ]);
  return { label, dietType, ...computed };
}

const MAKHANA_VARIANTS = [
  buildMakhanaVariant('With Â½ tsp Ghee (2.5 g) & Pinch Sendha Namak', 2.5, 0.3, 'Vegetarian'),
  buildMakhanaVariant('Dry-Roasted (No Ghee, Pinch Sendha Namak)', 0.0, 0.3, 'Vegetarian / Vegan (Dairy-Free)'),
  buildMakhanaVariant('Unsalted Dry-Roasted (No Ghee, No Added Salt)', 0.0, 0.0, 'Vegetarian / Vegan (Dairy-Free)'),
];

// Dynamic IFCT verification for Ginger-Tulsi Herbal Tea (10% strained aqueous extract of 6 tulsi leaves ~3 g + small ginger ~5 g in 200 ml water) + 2 soaked whole walnut kernels (4 halves ~12 g)
const GINGER_TULSI_WALNUT_COMPUTED = calculateRecipeMacrosFromIfctWeights([
  { weightGrams: 12.0, kcalPer100g: 671.0, proteinPer100g: 14.9, carbsPer100g: 10.1, fatPer100g: 64.3, saturatedFatPer100g: 6.1, fiberPer100g: 5.4, ironPer100g: 2.9, calciumPer100g: 98.0, magnesiumPer100g: 158.0, folateMcgPer100g: 98.0, sodiumMgPer100g: 2.0 }, // IFCT-G006: Walnuts â€” 2 whole kernels (4 halves, ~12 g)
  { weightGrams: 3.0, kcalPer100g: 23.0, proteinPer100g: 3.2, carbsPer100g: 2.7, fatPer100g: 0.6, saturatedFatPer100g: 0.1, fiberPer100g: 1.6, ironPer100g: 3.2, calciumPer100g: 177.0, magnesiumPer100g: 64.0, sodiumMgPer100g: 4.0, retentionFactor: 0.1, fiberRetentionFactor: 0.0 }, // Fresh Tulsi Leaves (6 leaves ~3 g, strained aqueous extract)
  { weightGrams: 5.0, kcalPer100g: 67.0, proteinPer100g: 2.3, carbsPer100g: 12.3, fatPer100g: 0.9, saturatedFatPer100g: 0.2, fiberPer100g: 2.4, ironPer100g: 3.5, calciumPer100g: 20.0, magnesiumPer100g: 43.0, sodiumMgPer100g: 13.0, retentionFactor: 0.1, fiberRetentionFactor: 0.0 }, // IFCT-H005: Fresh Ginger (small piece ~5 g, strained aqueous extract)
]);

const GINGER_TULSI_VARIANTS = [
  {
    label: 'Provisional Baseline Estimate (105 kcal / 2.6 g P / 6 g C)',
    calories: 105.0,
    proteinGrams: 2.6,
    carbsGrams: 6.0,
    fatGrams: 8.2,
    saturatedFatGrams: 0.8,
    fiberGrams: 1.1,
    calciumMg: 15.0,
    ironMg: 0.4,
    magnesiumMg: 20.0,
    vitaminDMcg: 0.0,
    folateMcg: 12.0,
    sodiumMg: 1.0,
  },
  {
    label: 'IFCT Strained Calculation (2 Whole Walnuts ~12 g + 10% Herb Extract)',
    ...GINGER_TULSI_WALNUT_COMPUTED,
  },
];

// Dynamic IFCT calculation for Roasted Chana Sattu Cooler (2 tbsp = 30 g sattu, 0.6 g roasted cumin, 3 g mint, optional 5 g lemon juice, 250 ml clean drinking water)
function buildSattuCoolerVariant(label: string, lemonGrams: number) {
  const computed = calculateRecipeMacrosFromIfctWeights([
    { weightGrams: 30.0, kcalPer100g: 369.0, proteinPer100g: 23.8, carbsPer100g: 60.5, fatPer100g: 5.8, saturatedFatPer100g: 0.6, fiberPer100g: 16.0, ironPer100g: 6.8, calciumPer100g: 95.0, magnesiumPer100g: 115.0, folateMcgPer100g: 130.0, sodiumMgPer100g: 15.0 }, // Roasted Chana Sattu (2 tbsp = 30 g)
    { weightGrams: 0.6, kcalPer100g: 375.0, proteinPer100g: 17.8, carbsPer100g: 44.2, fatPer100g: 22.3, saturatedFatPer100g: 1.5, fiberPer100g: 10.5, ironPer100g: 66.4, calciumPer100g: 931.0, magnesiumPer100g: 366.0, folateMcgPer100g: 10.0, vitaminCMgPer100g: 7.7, sodiumMgPer100g: 168.0 }, // IFCT-H001: Roasted Cumin Powder (1/4 tsp)
    { weightGrams: 3.0, kcalPer100g: 44.0, proteinPer100g: 3.3, carbsPer100g: 4.9, fatPer100g: 0.6, saturatedFatPer100g: 0.1, fiberPer100g: 5.9, ironPer100g: 8.6, calciumPer100g: 200.0, magnesiumPer100g: 63.0, folateMcgPer100g: 114.0, vitaminCMgPer100g: 27.0, sodiumMgPer100g: 31.0 }, // IFCT-C004: Fresh Mint Leaves (3 g)
    { weightGrams: lemonGrams, kcalPer100g: 22.0, proteinPer100g: 0.4, carbsPer100g: 6.9, fatPer100g: 0.2, saturatedFatPer100g: 0.0, fiberPer100g: 0.3, ironPer100g: 0.1, calciumPer100g: 6.0, magnesiumPer100g: 6.0, folateMcgPer100g: 20.0, vitaminCMgPer100g: 48.2, sodiumMgPer100g: 1.0 }, // IFCT-D012: Optional Fresh Lemon Juice (5 g)
  ]);
  return { label, ...computed };
}

const SATTU_WITH_LEMON_COMPUTED = buildSattuCoolerVariant('IFCT Calculation (30 g Sattu + Lemon & Mint)', 5.0);
const SATTU_NO_LEMON_COMPUTED = buildSattuCoolerVariant('GERD Option (30 g Sattu, Without Lemon)', 0.0);

const SATTU_COOLER_VARIANTS = [
  {
    label: 'Provisional Baseline Estimate (135 kcal / 7.2 g P / 21 g C)',
    calories: 135.0,
    proteinGrams: 7.2,
    carbsGrams: 21.0,
    fatGrams: 2.0,
    saturatedFatGrams: SATTU_WITH_LEMON_COMPUTED.saturatedFatGrams,
    fiberGrams: 4.8,
    calciumMg: 32.0,
    ironMg: 2.1,
    magnesiumMg: SATTU_WITH_LEMON_COMPUTED.magnesiumMg,
    vitaminDMcg: 0.0,
    folateMcg: 40.0,
    vitaminCMg: SATTU_WITH_LEMON_COMPUTED.vitaminCMg,
    sodiumMg: SATTU_WITH_LEMON_COMPUTED.sodiumMg,
  },
  SATTU_WITH_LEMON_COMPUTED,
  SATTU_NO_LEMON_COMPUTED,
];

// Provisional IFCT-aligned breakdown for Fresh Guava Slices (1 medium ripe guava = 140 g edible weight, ~0.3 g Ceylon cinnamon, optional ~0.3 g kala namak)
function buildGuavaVariant(label: string, blackSaltGrams: number) {
  const saltSodium = Math.round(blackSaltGrams * 380.0 * 10) / 10; // Kala namak ~38% sodium by weight
  return {
    label,
    calories: 95.0,
    proteinGrams: 2.6,
    carbsGrams: 19.0,
    fatGrams: 0.9,
    saturatedFatGrams: 0.3,
    fiberGrams: 7.5,
    calciumMg: 26.0,
    ironMg: 0.6,
    magnesiumMg: 30.8,
    vitaminDMcg: 0.0,
    folateMcg: 35.0,
    vitaminCMg: 296.8,
    sodiumMg: Math.round((2.8 + saltSodium) * 10) / 10,
  };
}

const GUAVA_VARIANTS = [
  buildGuavaVariant('With Tiny Pinch Kala Namak (~0.3 g) & Ceylon Cinnamon', 0.3),
  buildGuavaVariant('Without Kala Namak (Omitted Salt, Cinnamon Only)', 0.0),
];

// Dynamic IFCT calculation for Boiled Kala Chana Chaat (cooked kala chana + diced tomato + cucumber + coriander + roasted cumin + lemon juice + optional salt)
function buildKalaChanaVariant(label: string, cookedChanaGrams: number, saltGrams: number) {
  const computed = calculateRecipeMacrosFromIfctWeights([
    { weightGrams: cookedChanaGrams, kcalPer100g: 151.0, proteinPer100g: 8.1, carbsPer100g: 23.5, fatPer100g: 2.2, saturatedFatPer100g: 0.2, fiberPer100g: 7.0, ironPer100g: 2.9, calciumPer100g: 48.0, magnesiumPer100g: 48.0, folateMcgPer100g: 80.0, sodiumMgPer100g: 7.0 }, // Boiled Black Chickpeas (cooked drained weight)
    { weightGrams: 30.0, kcalPer100g: 18.0, proteinPer100g: 0.9, carbsPer100g: 3.9, fatPer100g: 0.2, saturatedFatPer100g: 0.0, fiberPer100g: 1.2, ironPer100g: 0.3, calciumPer100g: 10.0, magnesiumPer100g: 11.0, folateMcgPer100g: 15.0, vitaminCMgPer100g: 14.0, sodiumMgPer100g: 5.0 }, // IFCT-C019: Fresh Tomato (30 g)
    { weightGrams: 30.0, kcalPer100g: 13.0, proteinPer100g: 0.4, carbsPer100g: 2.5, fatPer100g: 0.1, saturatedFatPer100g: 0.0, fiberPer100g: 0.5, ironPer100g: 0.6, calciumPer100g: 10.0, magnesiumPer100g: 12.0, folateMcgPer100g: 7.0, vitaminCMgPer100g: 7.0, sodiumMgPer100g: 2.0 }, // IFCT-C008: Fresh Cucumber (30 g)
    { weightGrams: 8.0, kcalPer100g: 31.0, proteinPer100g: 3.3, carbsPer100g: 3.7, fatPer100g: 0.6, saturatedFatPer100g: 0.0, fiberPer100g: 4.4, ironPer100g: 1.4, calciumPer100g: 91.0, magnesiumPer100g: 26.0, folateMcgPer100g: 95.0, vitaminCMgPer100g: 135.0, sodiumMgPer100g: 46.0 }, // IFCT-C003: Fresh Coriander (8 g)
    { weightGrams: 0.6, kcalPer100g: 375.0, proteinPer100g: 17.8, carbsPer100g: 44.2, fatPer100g: 22.3, saturatedFatPer100g: 1.5, fiberPer100g: 10.5, ironPer100g: 66.4, calciumPer100g: 931.0, magnesiumPer100g: 366.0, folateMcgPer100g: 10.0, vitaminCMgPer100g: 7.7, sodiumMgPer100g: 168.0 }, // IFCT-H001: Roasted Cumin Powder (1/4 tsp)
    { weightGrams: 5.0, kcalPer100g: 22.0, proteinPer100g: 0.4, carbsPer100g: 6.9, fatPer100g: 0.2, saturatedFatPer100g: 0.0, fiberPer100g: 0.3, ironPer100g: 0.1, calciumPer100g: 6.0, magnesiumPer100g: 6.0, folateMcgPer100g: 20.0, vitaminCMgPer100g: 48.2, sodiumMgPer100g: 1.0 }, // IFCT-D012: Fresh Lemon Juice (5 ml)
    { weightGrams: saltGrams, kcalPer100g: 0.0, proteinPer100g: 0.0, carbsPer100g: 0.0, fatPer100g: 0.0, saturatedFatPer100g: 0.0, fiberPer100g: 0.0, ironPer100g: 0.0, calciumPer100g: 0.0, sodiumMgPer100g: 38700.0 }, // Optional Salt
  ]);
  return { label, ...computed };
}

const KALA_CHANA_90_COMPUTED = buildKalaChanaVariant('Verified Cooked Calculation (90 g Kala Chana, Unsalted)', 90.0, 0.0);
const KALA_CHANA_60_COMPUTED = buildKalaChanaVariant('Smaller Tolerance Serving (60 g Cooked Kala Chana, Unsalted)', 60.0, 0.0);

const KALA_CHANA_CHAAT_VARIANTS = [
  {
    label: 'Provisional Estimate (100 g Cooked Kala Chana, Small Pinch Salt)',
    calories: 150.0,
    proteinGrams: 8.4,
    carbsGrams: 24.0,
    fatGrams: 2.2,
    saturatedFatGrams: KALA_CHANA_90_COMPUTED.saturatedFatGrams,
    fiberGrams: 6.8,
    calciumMg: 45.0,
    ironMg: 3.1,
    magnesiumMg: KALA_CHANA_90_COMPUTED.magnesiumMg,
    vitaminDMcg: 0.0,
    folateMcg: 78.0,
    vitaminCMg: KALA_CHANA_90_COMPUTED.vitaminCMg,
    sodiumMg: 130.0,
  },
  KALA_CHANA_90_COMPUTED,
  KALA_CHANA_60_COMPUTED,
];

export const AYURVEDIC_RECIPES_CATALOG: Recipe[] = [
  // =========================================================================
  // EARLY MORNING / HYDRATION & TONICS (7)
  // =========================================================================
  {
    id: 1,
    title: 'Soaked Methi Seeds with Warm Water',
    description:
      'Overnight-soaked whole methi (fenugreek) seeds chewed thoroughly and taken with lukewarm clean drinking water.',
    mealType: 'EARLY_MORNING',
    suitableDosha: 'KAPHA',
    suitableSeason: 'VASANTA',
    prepTimeMins: 5,
    prepTimeNote: '5 minutes (excluding overnight soaking)',
    costPerServingInr: 10.0,
    calories: 12.0,
    proteinGrams: 0.9,
    carbsGrams: 2.2,
    fatGrams: 0.2,
    fiberGrams: 0.9,
    ironMg: 1.2,
    keyIngredients: ['Methi Seeds', 'Clean Drinking Water'],
    whyRecommended:
      'Methi seeds provide soluble fibre that supports digestion and balanced everyday nutrition.',
    instructions:
      '1. Rinse 1 tsp whole methi seeds and soak in 1 glass water overnight.\n2. Warm the soaking water gently until lukewarm (do not boil).\n3. Chew the softened seeds and drink the lukewarm water.',
    suitableDiseaseConditions: 'Diabetes (portion-monitored), PCOS, High Cholesterol, Obesity',
    suitableWomensHealthStage: 'PCOS, Menopause',
  },
  {
    id: 2,
    title: 'Overnight Soaked Black Raisins with Peeled Almonds',
    description:
      'Overnight soaked whole black raisins (Munakka, ~10 g) paired with peeled almonds (Vatama, ~5 g) prepared in clean drinking water.',
    mealType: 'EARLY_MORNING',
    suitableDosha: 'PITTA',
    suitableSeason: 'GRISHMA',
    prepTimeMins: 5,
    prepTimeNote: '5 minutes (excluding overnight soaking)',
    costPerServingInr: 18.0,
    calories: 60.0,
    proteinGrams: 1.4,
    carbsGrams: 8.8,
    fatGrams: 2.6,
    fiberGrams: 1.0,
    ironMg: 0.4,
    keyIngredients: ['Black Raisins', 'Almonds', 'Drinking Water'],
    whyRecommended:
      'Almonds provide healthy fats, plant protein and vitamin E, while black raisins offer natural energy and fibre.',
    instructions:
      '1. Wash 6 black raisins and 4 almonds separately in clean drinking water.\n2. Soak both overnight.\n3. Peel the almonds in the morning and eat slowly.',
    suitableDiseaseConditions: 'GERD, Hypertension, Constipation, Anemia (supportive)',
    suitableWomensHealthStage: 'Anemia, Pregnancy, Menstruation',
  },
  {
    id: 3,
    title: 'Fresh Amla & Mint Infusion',
    description:
      'Freshly blended Indian gooseberry (Amla ~35 g) with fresh mint leaves, a pinch of roasted cumin powder, and clean drinking water.',
    mealType: 'EARLY_MORNING',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'SHARAD',
    prepTimeMins: 10,
    costPerServingInr: 12.0,
    calories: AMLA_MINT_COMPUTED.calories,
    proteinGrams: AMLA_MINT_COMPUTED.proteinGrams,
    carbsGrams: AMLA_MINT_COMPUTED.carbsGrams,
    fatGrams: AMLA_MINT_COMPUTED.fatGrams,
    fiberGrams: AMLA_MINT_COMPUTED.fiberGrams,
    strainedFiberGrams: AMLA_MINT_COMPUTED.strainedFiberGrams,
    nutritionSourceNote:
      'Calculated from ICMR-NIN IFCT 2017 ingredient weights (~35 g Amla, ~2 g Mint, ~0.5 g Cumin; initial provisional baseline: ~12 kcal, ~0.2 g protein, ~2.5 g carbs, ~0.1 g fat, ~0.9 g fibre). Values are approximate estimates, not laboratory assays; straining removes roughly 75% of pulp fibre.',
    ironMg: AMLA_MINT_COMPUTED.ironMg,
    keyIngredients: ['Fresh Amla', 'Mint Leaves', 'Roasted Cumin', 'Water'],
    whyRecommended:
      'Fresh amla supplies natural vitamin C that supports immune health and helps absorb plant-based non-heme iron.',
    instructions:
      '1. Wash 1 medium fresh amla thoroughly and remove the seed.\n2. Blend with 5â€“6 fresh mint leaves and 1 glass clean water.\n3. Strain if preferred, add a pinch of roasted cumin, and serve fresh.',
    suitableDiseaseConditions: 'Anemia (Vitamin C support), Diabetes, High Cholesterol',
    suitableWomensHealthStage: 'Anemia, PCOS',
  },
  {
    id: 4,
    title: 'Tender Coconut Water with Soaked Sabja Seeds',
    description:
      'Fresh tender coconut water (250 ml) paired with thoroughly soaked sabja (sweet basil) seeds (~4 g) prepared in clean drinking water.',
    mealType: 'EARLY_MORNING',
    suitableDosha: 'PITTA',
    suitableSeason: 'GRISHMA',
    prepTimeMins: 8,
    prepTimeNote: '8 minutes (including seed soaking)',
    costPerServingInr: 35.0,
    calories: COCONUT_SABJA_COMPUTED.calories,
    proteinGrams: COCONUT_SABJA_COMPUTED.proteinGrams,
    carbsGrams: COCONUT_SABJA_COMPUTED.carbsGrams,
    fatGrams: COCONUT_SABJA_COMPUTED.fatGrams,
    fiberGrams: COCONUT_SABJA_COMPUTED.fiberGrams,
    nutritionSourceNote:
      'Calculated from ICMR-NIN IFCT 2017 Tender Coconut Water (250 ml) + Sweet Basil/Sabja Seed nutrition data (~4 g; provisional estimate: ~63 kcal, ~1.2 g protein, ~12 g carbs, ~0.2 g fat, ~1.5 g fibre). Approximate nutritional estimate, not an exact laboratory measurement.',
    ironMg: COCONUT_SABJA_COMPUTED.ironMg,
    keyIngredients: ['Tender Coconut Water', 'Sabja Seeds', 'Water'],
    whyRecommended:
      'Coconut water provides natural potassium electrolytes for hydration, while soaked sabja seeds add gentle dietary fibre.',
    instructions:
      '1. Soak 1 tsp sabja seeds in 3 tbsp water for 10â€“15 minutes until swollen.\n2. Pour 250 ml tender coconut water into a glass.\n3. Stir in the soaked sabja seeds and serve fresh.',
    suitableDiseaseConditions: 'Hypertension, GERD, Constipation (avoid in hyperkalemic CKD)',
    suitableWomensHealthStage: 'Pregnancy, Menopause, Menstruation',
  },
  {
    id: 5,
    title: 'Jeera-Ajwain Digestive Warm Elixir with 2 Soaked Walnuts',
    description:
      'Traditional warm infusion of Â½ tsp cumin (Jeera) and Â¼ tsp ajwain seeds simmered in 250 ml clean drinking water and strained, served alongside 2 overnight-soaked walnut halves (~4 g).',
    mealType: 'EARLY_MORNING',
    suitableDosha: 'VATA',
    suitableSeason: 'SHISHIRA',
    prepTimeMins: 8,
    prepTimeNote: '8 minutes (excluding overnight walnut soaking)',
    costPerServingInr: 20.0,
    calories: JEERA_AJWAIN_WALNUT_COMPUTED.calories,
    proteinGrams: JEERA_AJWAIN_WALNUT_COMPUTED.proteinGrams,
    carbsGrams: JEERA_AJWAIN_WALNUT_COMPUTED.carbsGrams,
    fatGrams: JEERA_AJWAIN_WALNUT_COMPUTED.fatGrams,
    fiberGrams: JEERA_AJWAIN_WALNUT_COMPUTED.fiberGrams,
    nutritionSourceNote:
      'Calculated from ICMR-NIN IFCT 2017 values for 2 consumed soaked walnut halves (~4 g) plus ~10% water-soluble extract from simmered cumin (1 g) and ajwain (0.5 g) after straining out the whole spices (insoluble spice fibre excluded; provisional baseline: ~30 kcal, ~0.8 g protein, ~1.4 g carbs, ~2.7 g fat, ~0.5 g fibre). Approximate estimate, not a laboratory measurement.',
    ironMg: JEERA_AJWAIN_WALNUT_COMPUTED.ironMg,
    keyIngredients: ['Cumin Seeds', 'Ajwain Seeds', 'Walnuts', 'Water'],
    whyRecommended:
      'Warm cumin-ajwain infusion offers traditional digestive comfort, while walnuts supply plant omega-3 (ALA) and healthy fats.',
    instructions:
      '1. Soak 2 walnut halves overnight in clean water and drain.\n2. Simmer Â½ tsp cumin and Â¼ tsp ajwain in 250 ml water for 4 minutes.\n3. Strain warm into a cup and eat with the soaked walnuts.',
    suitableDiseaseConditions: 'Thyroid, Hypertension (unsalted), IBS (individual tolerance)',
    suitableWomensHealthStage: 'PCOS, Menopause, Postpartum',
  },
  {
    id: 6,
    title: 'Pomegranate (Dadima) Pearls with Roasted Cumin',
    description:
      'Fresh edible ruby pomegranate arils (100 g) lightly seasoned with Â¼ teaspoon (~0.5 g) freshly roasted cumin powder and garnished with 1 fresh mint leaf.',
    mealType: 'EARLY_MORNING',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'SHARAD',
    prepTimeMins: 10,
    prepTimeNote: '10 minutes',
    costPerServingInr: 25.0,
    calories: POMEGRANATE_CUMIN_COMPUTED.calories,
    proteinGrams: POMEGRANATE_CUMIN_COMPUTED.proteinGrams,
    carbsGrams: POMEGRANATE_CUMIN_COMPUTED.carbsGrams,
    fatGrams: POMEGRANATE_CUMIN_COMPUTED.fatGrams,
    fiberGrams: POMEGRANATE_CUMIN_COMPUTED.fiberGrams,
    nutritionSourceNote:
      'Calculated from ICMR-NIN IFCT 2017 data using 100 g edible pomegranate arils (excluding peel), ~0.5 g roasted cumin powder, and ~0.5 g (1 leaf) fresh mint (provisional baseline: ~85 kcal, ~1.7 g protein, ~19.5 g carbs, ~1.3 g fat, ~4.0 g fibre). Approximate estimate, not a laboratory measurement.',
    ironMg: POMEGRANATE_CUMIN_COMPUTED.ironMg,
    keyIngredients: ['Pomegranate Arils', 'Roasted Cumin', 'Fresh Mint'],
    whyRecommended:
      'Pomegranate provides dietary fibre and natural polyphenols, paired with aromatic roasted cumin.',
    instructions:
      '1. Wash pomegranate and collect 100 g fresh arils in a clean bowl.\n2. Dry-roast cumin seeds briefly and crush coarsely.\n3. Sprinkle Â¼ tsp cumin over the arils with a mint leaf and serve fresh.',
    suitableDiseaseConditions: 'Hypertension, Heart Wellness, Anemia (supportive), GERD (tolerance varies)',
    suitableWomensHealthStage: 'Anemia, Pregnancy, Menstruation',
  },
  {
    id: 7,
    title: 'Tulsi-Ginger Morning Herbal Infusion with Pumpkin Seeds',
    description:
      'A warming herbal infusion prepared with fresh Tulsi leaves and ginger, served alongside lightly toasted pumpkin seeds. This combination provides hydration, plant-based protein, healthy fats and minerals.',
    mealType: 'EARLY_MORNING',
    suitableDosha: 'KAPHA',
    suitableSeason: 'HEMANTA',
    prepTimeMins: 10,
    prepTimeNote: '10 minutes',
    costPerServingInr: 22.0,
    calories: TULSI_GINGER_PUMPKIN_COMPUTED.calories,
    proteinGrams: TULSI_GINGER_PUMPKIN_COMPUTED.proteinGrams,
    carbsGrams: TULSI_GINGER_PUMPKIN_COMPUTED.carbsGrams,
    fatGrams: TULSI_GINGER_PUMPKIN_COMPUTED.fatGrams,
    fiberGrams: TULSI_GINGER_PUMPKIN_COMPUTED.fiberGrams,
    nutritionSourceNote:
      'Calculated dynamically from 10 g consumed unsalted pumpkin seeds (USDA pepita reference, since IFCT 2017 lacks pepitas) plus ~10% water-soluble extract from simmered fresh Tulsi (~3 g) and IFCT 2017 fresh ginger (~5 g) after straining out solids in 220 ml zero-calorie water (provisional baseline: ~60 kcal, ~3.2 g protein, ~2.5 g carbs, ~4.8 g fat, ~0.8 g fibre). Approximate estimate, not a laboratory measurement.',
    ironMg: TULSI_GINGER_PUMPKIN_COMPUTED.ironMg,
    keyIngredients: ['Tulsi Leaves', 'Fresh Ginger', 'Water', 'Pumpkin Seeds'],
    whyRecommended:
      'Warm tulsi-ginger infusion pairs with unsalted pumpkin seeds for plant protein, healthy fats and zinc.',
    instructions:
      '1. Wash and crush 6â€“8 fresh Tulsi leaves and Â½ inch ginger.\n2. Simmer in 220 ml water for 5 minutes and strain warm.\n3. Serve with 10 g lightly toasted unsalted pumpkin seeds.',
    suitableDiseaseConditions: 'Thyroid, Obesity, PCOS, Immunity',
    suitableWomensHealthStage: 'PCOS, Menopause',
  },

  // =========================================================================
  // BREAKFAST (10 Curated + Base Classics)
  // =========================================================================
  {
    id: 8,
    title: 'Steamed Barley (Jav) Vegetable Upma',
    description:
      'Roasted pearled barley cooked with bottle gourd, carrots, curry leaves, mustard seeds and fresh ginger for a fibre-rich, nutritious breakfast.',
    mealType: 'BREAKFAST',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'VASANTA',
    prepTimeMins: 23,
    prepTimeNote: '20â€“25 minutes',
    costPerServingInr: 28.0,
    calories: BARLEY_UPMA_COMPUTED.calories,
    proteinGrams: BARLEY_UPMA_COMPUTED.proteinGrams,
    carbsGrams: BARLEY_UPMA_COMPUTED.carbsGrams,
    fatGrams: BARLEY_UPMA_COMPUTED.fatGrams,
    fiberGrams: BARLEY_UPMA_COMPUTED.fiberGrams,
    nutritionSourceNote:
      'Calculated dynamically from ICMR-NIN IFCT 2017 weights per 1-bowl serving (~200 g cooked): 50 g pearled barley, 60 g bottle gourd, 30 g carrots, 2 g curry leaves, 3 g fresh ginger, 1.5 g mustard seeds, and optional 2.5 g (Â½ tsp) A2 cow ghee (~22.5 kcal, ~2.5 g fat incl. saturated fat; omit ghee for ~211.3 kcal and ~1.9 g fat). Water (125 ml) and limited rock salt add zero calories.',
    ironMg: BARLEY_UPMA_COMPUTED.ironMg,
    keyIngredients: [
      'Pearled Barley',
      'Bottle Gourd',
      'Carrots',
      'Curry Leaves',
      'Ginger',
      'Mustard Seeds',
      'A2 Ghee (optional)',
      'Rock Salt (limited)',
      'Water',
    ],
    whyRecommended:
      'Pearled barley provides beta-glucan soluble fibre for cholesterol and glycemic support, paired with fibre-rich vegetables.',
    instructions:
      '1. Dry roast cracked pearled barley until lightly aromatic.\n2. Heat a measured quantity of ghee and temper mustard seeds, curry leaves and grated ginger.\n3. Add finely chopped bottle gourd and carrots.\n4. Add roasted barley, water and a limited quantity of rock salt.\n5. Cover and cook until the barley becomes tender.\n6. Serve warm.',
    suitableDiseaseConditions: 'Diabetes (portion-monitored), Obesity, High Cholesterol, Hypertension (low-salt) [Contains Gluten]',
    suitableWomensHealthStage: 'PCOS, Menopause',
  },
  {
    id: 9,
    title: 'Calcium-Rich Warm Ragi (Finger Millet) Porridge',
    description:
      'Freshly prepared sprouted finger millet cooked gently with water or unsweetened fortified almond milk, aromatic green cardamom and soaked almonds.',
    mealType: 'BREAKFAST',
    suitableDosha: 'VATA',
    suitableSeason: 'HEMANTA',
    prepTimeMins: 15,
    prepTimeNote: '15 minutes',
    costPerServingInr: 25.0,
    calories: RAGI_PORRIDGE_VARIANTS[0].calories,
    proteinGrams: RAGI_PORRIDGE_VARIANTS[0].proteinGrams,
    carbsGrams: RAGI_PORRIDGE_VARIANTS[0].carbsGrams,
    fatGrams: RAGI_PORRIDGE_VARIANTS[0].fatGrams,
    fiberGrams: RAGI_PORRIDGE_VARIANTS[0].fiberGrams,
    calciumMg: RAGI_PORRIDGE_VARIANTS[0].calciumMg,
    ironMg: RAGI_PORRIDGE_VARIANTS[0].ironMg,
    magnesiumMg: RAGI_PORRIDGE_VARIANTS[0].magnesiumMg,
    vitaminDMcg: RAGI_PORRIDGE_VARIANTS[0].vitaminDMcg,
    nutritionVariants: RAGI_PORRIDGE_VARIANTS,
    nutritionSourceNote:
      'Calculated dynamically from ICMR-NIN IFCT 2017 & fortified plant-milk values: 30 g sprouted ragi flour, 10 g soaked peeled almonds, 0.5 g green cardamom, 240 ml unsweetened fortified almond milk (or water), and optional 2.5 g ghee. Select an option above to update Calcium, Vitamin D (Âµg), Fat, and Calories accordingly.',
    keyIngredients: [
      'Sprouted Ragi Flour',
      'Water or Unsweetened Almond Milk',
      'Soaked Almonds',
      'Green Cardamom',
      'Ghee (optional)',
    ],
    whyRecommended:
      'Ragi naturally provides calcium and fibre, while almonds add healthy fats and magnesium in a warming Vata-friendly porridge.',
    instructions:
      '1. Whisk 3 tablespoons of sprouted ragi flour in Â¼ cup water to create a lump-free slurry.\n2. Bring 1 cup of water or unsweetened fortified almond milk to a gentle boil with crushed green cardamom.\n3. Slowly add the ragi slurry while continuously whisking.\n4. Cook for 6â€“7 minutes on low heat until smooth, glossy and fully cooked.\n5. Top with sliced soaked and peeled almonds.\n6. Serve warm.',
    suitableDiseaseConditions: 'Hypertension, Anemia (supportive), Bone Health, Diabetes (portion-monitored)',
    suitableWomensHealthStage: 'Pregnancy, Menopause, Anemia, PCOS',
  },
  {
    id: 10,
    title: 'Yellow Moong Dal & Spinach Cheela with Mint Chutney',
    description:
      'Savory golden crepes prepared from soaked yellow moong dal batter, fresh spinach, ginger and cumin, served with refreshing coriander-mint chutney.',
    mealType: 'BREAKFAST',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'VASANTA',
    prepTimeMins: 20,
    prepTimeNote: '20 minutes (plus ~3 hours dal soaking)',
    costPerServingInr: 32.0,
    calories: MOONG_SPINACH_CHEELA_COMPUTED.calories,
    proteinGrams: MOONG_SPINACH_CHEELA_COMPUTED.proteinGrams,
    carbsGrams: MOONG_SPINACH_CHEELA_COMPUTED.carbsGrams,
    fatGrams: MOONG_SPINACH_CHEELA_COMPUTED.fatGrams,
    fiberGrams: MOONG_SPINACH_CHEELA_COMPUTED.fiberGrams,
    ironMg: MOONG_SPINACH_CHEELA_COMPUTED.ironMg,
    folateMcg: MOONG_SPINACH_CHEELA_COMPUTED.folateMcg,
    calciumMg: MOONG_SPINACH_CHEELA_COMPUTED.calciumMg,
    magnesiumMg: MOONG_SPINACH_CHEELA_COMPUTED.magnesiumMg,
    vitaminCMg: MOONG_SPINACH_CHEELA_COMPUTED.vitaminCMg,
    nutritionSourceNote:
      'Calculated per serving (2 cheelas + chutney) from IFCT 2017 ingredient weights: 60 g dry yellow moong dal, 50 g spinach, 1 g cumin seeds, 3 g ginger, 10 g mint leaves, 15 g coriander leaves, optional 5 ml lemon juice, and 4 g measured ghee (~1 tsp). Water and limited pink salt add zero calories.',
    keyIngredients: [
      'Yellow Moong Dal',
      'Fresh Spinach',
      'Cumin Seeds',
      'Fresh Ginger',
      'Mint & Coriander',
      'Lemon Juice (optional)',
      'Pink Salt (limited)',
      'Measured Ghee',
    ],
    whyRecommended:
      'Yellow moong dal provides plant protein and fibre, spinach adds folate and iron, and lemon vitamin C supports iron absorption.',
    instructions:
      '1. Soak yellow moong dal for approximately 3 hours and drain the water.\n2. Blend the soaked dal with fresh ginger, cumin seeds and water into a smooth, pourable batter.\n3. Fold in finely chopped spinach and a limited quantity of pink salt.\n4. Spread a thin layer of batter on a preheated skillet brushed lightly with ghee.\n5. Cook thoroughly on both sides until golden and fully set.\n6. Prepare coriander-mint chutney using fresh mint, coriander, lemon juice and a little water.\n7. Serve the cheela warm with fresh chutney.',
    suitableDiseaseConditions: 'Diabetes (portion-monitored), PCOS, Anemia, Obesity, Hypertension (low-salt)',
    suitableWomensHealthStage: 'PCOS, Anemia, Pregnancy',
  },
  {
    id: 11,
    title: 'Steamed Methi & Oats Idli with Vegetable Sambar',
    description:
      'Soft steamed cakes prepared using roasted rolled oats, fresh fenugreek leaves and plain yogurt, served with mild turmeric and bottle gourd lentil sambar.',
    mealType: 'BREAKFAST',
    suitableDosha: 'KAPHA',
    suitableSeason: 'VASANTA',
    prepTimeMins: 25,
    prepTimeNote: '25 minutes (+ 15 min batter rest)',
    costPerServingInr: 30.0,
    calories: METHI_OATS_IDLI_VARIANTS[0].calories,
    proteinGrams: METHI_OATS_IDLI_VARIANTS[0].proteinGrams,
    carbsGrams: METHI_OATS_IDLI_VARIANTS[0].carbsGrams,
    fatGrams: METHI_OATS_IDLI_VARIANTS[0].fatGrams,
    fiberGrams: METHI_OATS_IDLI_VARIANTS[0].fiberGrams,
    betaGlucanGrams: METHI_OATS_IDLI_VARIANTS[0].betaGlucanGrams,
    ironMg: METHI_OATS_IDLI_VARIANTS[0].ironMg,
    folateMcg: METHI_OATS_IDLI_VARIANTS[0].folateMcg,
    calciumMg: METHI_OATS_IDLI_VARIANTS[0].calciumMg,
    sodiumMg: METHI_OATS_IDLI_VARIANTS[0].sodiumMg,
    nutritionVariants: METHI_OATS_IDLI_VARIANTS,
    nutritionSourceNote:
      'Calculated per complete serving (3 Oats Methi Idlis + 1 katori Vegetable Sambar): 40 g rolled oats (incl. ~1.5 g beta-glucan), 20 g methi leaves, 40 g plain unsweetened yogurt (or water), 1 g mustard seeds, 1.5 g curry leaves, 3 g measured ghee/oil, 20 g tur dal, 50 g bottle gourd, 0.5 g turmeric, 1.5 g sambar spice, water, and 1.0 g limited salt (intrinsic food sodium ~39.6 mg + added salt ~393 mg).',
    keyIngredients: [
      'Rolled Oats',
      'Fresh Methi Leaves',
      'Plain Yogurt or Water',
      'Tur Dal',
      'Bottle Gourd',
      'Mustard & Curry Leaves',
      'Turmeric & Sambar Spice',
    ],
    whyRecommended:
      'Oats provide beta-glucan soluble fibre for LDL cholesterol support, while methi leaves and tur dal add folate and plant protein.',
    instructions:
      'Oats Methi Idli:\n1. Dry roast rolled oats and grind them coarsely.\n2. SautÃ© finely chopped methi leaves with mustard seeds and curry leaves using a small quantity of oil or ghee.\n3. Mix the oats, sautÃ©ed methi and plain yogurt or water to form a thick batter.\n4. Rest the batter for approximately 15 minutes.\n5. Pour into lightly greased idli moulds and steam for 10â€“12 minutes or until fully cooked.\n\nVegetable Sambar:\n6. Cook tur dal separately until soft.\n7. Simmer cooked dal with diced bottle gourd, turmeric and sambar spice until vegetables are tender.\n8. Serve hot with vegetable sambar.',
    suitableDiseaseConditions: 'Diabetes (portion-monitored), High Cholesterol, Obesity, PCOS',
    suitableWomensHealthStage: 'PCOS, Menopause',
  },
  {
    id: 12,
    title: 'Red Rice Poha with Steamed Peas & Curry Leaves',
    description:
      'Light and flavourful flattened red rice tempered with mustard seeds, cumin, green peas and fresh coriander using a measured quantity of cold-pressed oil.',
    mealType: 'BREAKFAST',
    suitableDosha: 'PITTA',
    suitableSeason: 'SHARAD',
    prepTimeMins: 15,
    prepTimeNote: '15 minutes',
    costPerServingInr: 24.0,
    calories: RED_RICE_POHA_COMPUTED.calories,
    proteinGrams: RED_RICE_POHA_COMPUTED.proteinGrams,
    carbsGrams: RED_RICE_POHA_COMPUTED.carbsGrams,
    fatGrams: RED_RICE_POHA_COMPUTED.fatGrams,
    fiberGrams: RED_RICE_POHA_COMPUTED.fiberGrams,
    ironMg: RED_RICE_POHA_COMPUTED.ironMg,
    calciumMg: RED_RICE_POHA_COMPUTED.calciumMg,
    magnesiumMg: RED_RICE_POHA_COMPUTED.magnesiumMg,
    sodiumMg: RED_RICE_POHA_COMPUTED.sodiumMg,
    isGlutenFree: true,
    isDairyFree: true,
    isNutFree: true,
    nutritionSourceNote:
      'Calculated per serving from IFCT 2017 weights: 50 g red rice flakes, 40 g steamed green peas, 4.5 g (1 tsp) measured cold-pressed oil, mustard seeds, cumin, curry leaves, turmeric, fresh coriander, optional 5 ml lemon juice (~1 kcal), and ~1.0 g limited pink salt (intrinsic food sodium ~9.0 mg + pink salt ~390 mg).',
    keyIngredients: [
      'Red Rice Flakes',
      'Green Peas',
      'Curry Leaves',
      'Cumin & Mustard Seeds',
      'Fresh Coriander & Turmeric',
      'Cold-Pressed Oil',
      'Pink Salt & Lemon (optional)',
    ],
    whyRecommended:
      'Red rice provides energy, green peas add plant protein and fibre, and traditional tempering herbs add gentle flavour.',
    instructions:
      '1. Rinse thick red rice poha briefly in a colander until moist and drain well.\n2. Heat 1 teaspoon of measured cold-pressed oil and temper mustard seeds, cumin seeds and curry leaves.\n3. Add steamed green peas and turmeric.\n4. Add the soaked poha and a limited quantity of pink salt.\n5. Toss gently on low heat for approximately 3 minutes until heated through.\n6. Finish with fresh coriander leaves.\n7. Add lemon juice only if tolerated and serve warm.',
    suitableDiseaseConditions: 'Celiac (certified GF), GERD (omit lemon), Hypertension (low-salt), General Wellness',
    suitableWomensHealthStage: 'General Wellness, Pregnancy',
  },
  {
    id: 13,
    title: 'Besan & Bottle Gourd (Lauki) Missi Roti with Coriander Dip',
    description:
      'Protein-rich chickpea flour flatbread blended with freshly grated bottle gourd, coriander and ajwain, served with a refreshing coriander dip.',
    mealType: 'BREAKFAST',
    suitableDosha: 'PITTA',
    suitableSeason: 'GRISHMA',
    prepTimeMins: 20,
    prepTimeNote: '20 minutes',
    costPerServingInr: 28.0,
    calories: MISSI_ROTI_COMPUTED.calories,
    proteinGrams: MISSI_ROTI_COMPUTED.proteinGrams,
    carbsGrams: MISSI_ROTI_COMPUTED.carbsGrams,
    fatGrams: MISSI_ROTI_COMPUTED.fatGrams,
    saturatedFatGrams: MISSI_ROTI_COMPUTED.saturatedFatGrams,
    fiberGrams: MISSI_ROTI_COMPUTED.fiberGrams,
    ironMg: MISSI_ROTI_COMPUTED.ironMg,
    folateMcg: MISSI_ROTI_COMPUTED.folateMcg,
    magnesiumMg: MISSI_ROTI_COMPUTED.magnesiumMg,
    calciumMg: MISSI_ROTI_COMPUTED.calciumMg,
    gerdCustomizations: [
      { key: 'excludeMint', label: 'Exclude Mint Leaves', ...MISSI_ROTI_OPTIONAL_MINT },
      { key: 'excludeLemon', label: 'Exclude Lemon Juice', ...MISSI_ROTI_OPTIONAL_LEMON },
      { key: 'reduceAjwain', label: 'Reduce Ajwain Spice (Â¼ vs 1 g)', ...MISSI_ROTI_REDUCED_AJWAIN },
    ],
    nutritionSourceNote:
      'Calculated per complete serving (2 medium Missi Rotis + Coriander Dip) from IFCT 2017 weights: 60 g besan, 60 g bottle gourd, 20 g coriander (5 g roti + 15 g dip), 1 g ajwain, 0.5 g turmeric, 4 g measured ghee (~2.8 g saturated fat from ghee), optional 5 g mint & 5 ml lemon juice, water (~65 ml) and limited salt (~1 g). Use the GERD-customizable toggles above to exclude mint, lemon juice, or reduce ajwain spice.',
    keyIngredients: [
      'Besan (Chickpea Flour)',
      'Bottle Gourd (Lauki)',
      'Ajwain & Turmeric',
      'Fresh Coriander',
      'Measured Ghee',
      'Mint & Lemon (optional)',
    ],
    whyRecommended:
      'Chickpea flour supplies plant protein and fibre while bottle gourd adds moisture and micronutrients.',
    instructions:
      'Missi Roti:\n1. Combine besan, finely grated and squeezed bottle gourd, crushed ajwain seeds, turmeric and chopped coriander.\n2. Add water gradually and knead into a soft dough.\n3. Divide the dough into portions and roll into medium-sized rotis.\n4. Cook on a preheated tawa until thoroughly cooked on both sides, brushing lightly with a measured quantity of ghee.\n\nCoriander Dip:\n5. Prepare a coriander dip using fresh coriander and a little water.\n6. Add optional mint and lemon juice only according to individual tolerance.\n7. Serve warm with the coriander dip.',
    suitableDiseaseConditions: 'Diabetes (portion-monitored), PCOS, GERD (adjust spices/mint), High Cholesterol',
    suitableWomensHealthStage: 'PCOS, Menopause',
  },
  {
    id: 14,
    title: 'Vegetable Quinoa & Sprouted Moong Poha',
    description:
      'Steamed quinoa and thick flattened rice tossed with sprouted moong, carrots, green peas, mustard seeds, curry leaves, turmeric, fresh lemon and cilantro.',
    mealType: 'BREAKFAST',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'VASANTA',
    prepTimeMins: 20,
    prepTimeNote: '20 minutes',
    costPerServingInr: 38.0,
    calories: QUINOA_MOONG_POHA_COMPUTED.calories,
    proteinGrams: QUINOA_MOONG_POHA_COMPUTED.proteinGrams,
    carbsGrams: QUINOA_MOONG_POHA_COMPUTED.carbsGrams,
    fatGrams: QUINOA_MOONG_POHA_COMPUTED.fatGrams,
    fiberGrams: QUINOA_MOONG_POHA_COMPUTED.fiberGrams,
    ironMg: QUINOA_MOONG_POHA_COMPUTED.ironMg,
    calciumMg: QUINOA_MOONG_POHA_COMPUTED.calciumMg,
    folateMcg: QUINOA_MOONG_POHA_COMPUTED.folateMcg,
    vitaminCMg: QUINOA_MOONG_POHA_COMPUTED.vitaminCMg,
    isGlutenFree: true,
    isDairyFree: true,
    isNutFree: true,
    nutritionSourceNote:
      'Recalculated dynamically per bowl (~200 g cooked) from actual ingredient weights: 30 g dry quinoa, 30 g thick poha, 50 g steamed sprouted moong, 25 g carrots, 25 g green peas, 10 ml lemon juice, 8 g cilantro, 2 g curry leaves, 1 g mustard seeds, and 0.5 g turmeric.',
    keyIngredients: [
      'Quinoa & Poha',
      'Sprouted Moong',
      'Carrots & Green Peas',
      'Curry Leaves & Mustard Seeds',
      'Turmeric, Lemon & Cilantro',
    ],
    whyRecommended:
      'Provides plant protein and dietary fibre, with vitamin C from lemon supporting non-heme iron absorption.',
    instructions:
      '1. Simmer rinsed quinoa in 2x water until fluffy and drain; lightly rinse thick flattened rice (poha).\n2. Warm a seasoned non-stick pan and temper mustard seeds and curry leaves, then add steamed sprouted moong, diced carrots, green peas and turmeric.\n3. Fold in cooked quinoa and thick poha; toss gently for 2 minutes until steaming.\n4. Squeeze fresh lemon juice, garnish with chopped cilantro, and serve warm.',
    suitableDiseaseConditions: 'Anemia, Diabetes (portion-monitored), PCOS, Celiac (certified GF), Obesity',
    suitableWomensHealthStage: 'Anemia, PCOS, Menstruation',
  },
  {
    id: 15,
    title: 'Warm Broken Wheat (Dalia) & Carrot Porridge',
    description:
      'Coarse whole wheat broken grains simmered in water with thoroughly washed grated carrots, A2 cow ghee, jeera, ginger, and minimal rock salt or cardamom.',
    mealType: 'BREAKFAST',
    suitableDosha: 'VATA',
    suitableSeason: 'HEMANTA',
    prepTimeMins: 20,
    prepTimeNote: '20 minutes',
    costPerServingInr: 22.0,
    calories: DALIA_CARROT_PORRIDGE_COMPUTED.calories,
    proteinGrams: DALIA_CARROT_PORRIDGE_COMPUTED.proteinGrams,
    carbsGrams: DALIA_CARROT_PORRIDGE_COMPUTED.carbsGrams,
    fatGrams: DALIA_CARROT_PORRIDGE_COMPUTED.fatGrams,
    fiberGrams: DALIA_CARROT_PORRIDGE_COMPUTED.fiberGrams,
    ironMg: DALIA_CARROT_PORRIDGE_COMPUTED.ironMg,
    calciumMg: DALIA_CARROT_PORRIDGE_COMPUTED.calciumMg,
    folateMcg: DALIA_CARROT_PORRIDGE_COMPUTED.folateMcg,
    isGlutenFree: false,
    isDairyFree: false,
    isNutFree: true,
    nutritionSourceNote:
      'Recalculated per warm bowl (~220 g cooked) from IFCT 2017 weights: 55 g whole wheat dalia, 40 g carrots, 3.5 g A2 cow ghee, 1 g jeera, 3 g ginger, ~300 ml water, and minimal 0.5 g rock salt or cardamom (replaces prior 240 kcal / 8 g P / 45 g C estimate).',
    keyIngredients: ['Whole Wheat Dalia', 'Carrot', 'Jeera', 'Ginger', 'A2 Cow Ghee', 'Rock Salt or Cardamom'],
    whyRecommended:
      'Warm whole-grain porridge offering dietary fibre and beta-carotene from carrots; supports bowel regularity with adequate fluids.',
    instructions:
      '1. Wash carrots thoroughly, grate finely (40 g), and roast whole wheat dalia (55 g) lightly in 3.5 g A2 cow ghee.\n2. Add grated carrots, jeera (1 g), grated ginger (3 g), and water (~300 ml).\n3. Simmer covered for 12â€“14 minutes until the dalia is soft, creamy, and thoroughly cooked.\n4. Season lightly with minimal rock salt or crushed cardamom as preferred and serve warm.',
    suitableDiseaseConditions: 'Constipation, Hypertension (low-salt), GERD / IBS (conditional) [Contains Gluten]',
    suitableWomensHealthStage: 'Pregnancy, Postpartum',
  },
  {
    id: 16,
    title: 'Herb-Spiced Egg White & Spinach Bhurji with Jowar Toast',
    description:
      'Fluffy scrambled egg whites with chopped fresh spinach, turmeric and jeera, served alongside warm jowar bhakri prepared using a measured teaspoon of cold-pressed cooking oil or ghee.',
    mealType: 'BREAKFAST',
    suitableDosha: 'KAPHA',
    suitableSeason: 'SHISHIRA',
    prepTimeMins: 15,
    prepTimeNote: '15 minutes',
    costPerServingInr: 40.0,
    calories: EGG_WHITE_BHURJI_COMPUTED.calories,
    proteinGrams: EGG_WHITE_BHURJI_COMPUTED.proteinGrams,
    carbsGrams: EGG_WHITE_BHURJI_COMPUTED.carbsGrams,
    fatGrams: EGG_WHITE_BHURJI_COMPUTED.fatGrams,
    fiberGrams: EGG_WHITE_BHURJI_COMPUTED.fiberGrams,
    ironMg: EGG_WHITE_BHURJI_COMPUTED.ironMg,
    calciumMg: EGG_WHITE_BHURJI_COMPUTED.calciumMg,
    folateMcg: EGG_WHITE_BHURJI_COMPUTED.folateMcg,
    vitaminB12Mcg: EGG_WHITE_BHURJI_COMPUTED.vitaminB12Mcg,
    dietType: 'Eggetarian',
    glutenStatusNote:
      'Naturally gluten-free ingredients, provided the jowar flour is pure and protected from cross-contamination.',
    isGlutenFree: true,
    isDairyFree: true,
    isNutFree: true,
    nutritionSourceNote:
      'Recalculated per serving (3 egg whites = 100 g, 50 g spinach, 40 g jowar flour / 1 medium bhakri, 0.5 g turmeric, 1 g jeera, 4 g oil/ghee): 245.5 kcal, 16.3 g protein, 32.0 g carbs. Note: Egg whites contain minimal Vitamin B12 (~0.1 Âµg per 3 whites; most egg B12 is in the yolk).',
    keyIngredients: ['Egg Whites (3)', 'Fresh Spinach', 'Jowar Flour / Bhakri', 'Turmeric', 'Jeera', 'Cooking Oil or Ghee'],
    whyRecommended:
      'Combines lean egg-white protein for muscle maintenance with spinach micronutrients and jowar complex carbohydrates.',
    instructions:
      '1. Whisk 3 egg whites with turmeric, roasted jeera (cumin powder), and chopped fresh spinach.\n2. Heat a pan lightly brushed with a measured teaspoon of cold-pressed cooking oil or ghee and softly scramble until fluffy and fully set.\n3. Warm a pre-cooked jowar bhakri (prepared from pure jowar flour) until crisp on edges.\n4. Plate the spinach bhurji alongside the jowar toast and serve warm.',
    suitableDiseaseConditions: 'Obesity, PCOS, Diabetes (portion-monitored), Thyroid (Eggetarian)',
    suitableWomensHealthStage: 'PCOS, Anemia (conditional)',
  },
  {
    id: 17,
    title: 'Moong & Egg White Omelette with Fresh Coriander & Phulka',
    description:
      'Protein-rich omelette whisked with 3 egg whites, soaked ground yellow moong dal batter, cumin powder and fresh coriander, prepared with measured oil or ghee alongside 1 soft whole wheat phulka.',
    mealType: 'BREAKFAST',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'VASANTA',
    prepTimeMins: 15,
    prepTimeNote: '15 minutes (excluding dal soaking)',
    costPerServingInr: 38.0,
    calories: MOONG_EGG_OMELETTE_COMPUTED.calories,
    proteinGrams: MOONG_EGG_OMELETTE_COMPUTED.proteinGrams,
    carbsGrams: MOONG_EGG_OMELETTE_COMPUTED.carbsGrams,
    fatGrams: MOONG_EGG_OMELETTE_COMPUTED.fatGrams,
    fiberGrams: MOONG_EGG_OMELETTE_COMPUTED.fiberGrams,
    ironMg: MOONG_EGG_OMELETTE_COMPUTED.ironMg,
    calciumMg: MOONG_EGG_OMELETTE_COMPUTED.calciumMg,
    folateMcg: MOONG_EGG_OMELETTE_COMPUTED.folateMcg,
    vitaminB12Mcg: MOONG_EGG_OMELETTE_COMPUTED.vitaminB12Mcg,
    dietType: 'Eggetarian',
    glutenStatusNote: 'Contains Gluten (Whole Wheat Phulka â€” Not for Celiac / Wheat Allergy / Strict Gluten-Free)',
    isGlutenFree: false,
    isDairyFree: true,
    isNutFree: true,
    nutritionSourceNote:
      'Recalculated per serving (3 egg whites = 100 g, 25 g dry yellow moong dal, 30 g whole wheat atta phulka, 8 g coriander, 1 g cumin, 4.5 g cooking oil/ghee, water): 288.8 kcal, 21.0 g protein, 37.8 g carbs. Main Protein Sources: Egg Whites and Yellow Moong Dal (replaces prior 255 kcal / 19 g P / 26 g C estimate).',
    keyIngredients: ['Egg Whites (3)', 'Yellow Moong Dal', 'Fresh Coriander', 'Cumin Powder', 'Whole Wheat Atta', 'Oil or Ghee'],
    whyRecommended:
      'Pairs egg-white and yellow moong plant protein with whole wheat phulka energy to support daily protein and nutrition needs.',
    instructions:
      '1. Soak 2 tbsp (25 g) yellow moong dal, drain, and grind with water (~20 ml) into a smooth batter.\n2. Whisk 3 egg whites with the moong batter, cumin powder, and chopped fresh coriander.\n3. Pour onto a warm skillet greased with measured cooking oil or ghee (~1 tsp) and cook gently on both sides until golden and fully set.\n4. Knead whole wheat atta (30 g) with water (~25 ml) into a soft dough, roll 1 phulka, and puff over dry heat.\n5. Serve warm.',
    suitableDiseaseConditions: 'Diabetes (portion-monitored), Obesity, Thyroid (Eggetarian) [Contains Gluten]',
    suitableWomensHealthStage: 'PCOS, Postpartum, Anemia (conditional)',
  },

  // =========================================================================
  // LUNCH (10)
  // =========================================================================
  {
    id: 18,
    title: 'Tridoshic Moong Dal Khichdi with Steamed Lauki & Cow Ghee',
    description:
      'A traditional khichdi prepared with equal parts (by dry weight) split yellow moong dal and aged parboiled rice cooked with bottle gourd (lauki), cumin seeds, turmeric, hing, limited rock salt, and measured A2 cow ghee.',
    mealType: 'LUNCH',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'VARSHA',
    prepTimeMins: 25,
    costPerServingInr: 45.0,
    calories: TRIDOSIC_KHICHDI_COMPUTED.calories,
    proteinGrams: TRIDOSIC_KHICHDI_COMPUTED.proteinGrams,
    carbsGrams: TRIDOSIC_KHICHDI_COMPUTED.carbsGrams,
    fatGrams: TRIDOSIC_KHICHDI_COMPUTED.fatGrams,
    saturatedFatGrams: TRIDOSIC_KHICHDI_COMPUTED.saturatedFatGrams,
    fiberGrams: TRIDOSIC_KHICHDI_COMPUTED.fiberGrams,
    ironMg: TRIDOSIC_KHICHDI_COMPUTED.ironMg,
    calciumMg: TRIDOSIC_KHICHDI_COMPUTED.calciumMg,
    folateMcg: TRIDOSIC_KHICHDI_COMPUTED.folateMcg,
    vitaminCMg: TRIDOSIC_KHICHDI_COMPUTED.vitaminCMg,
    vitaminB12Mcg: 0.0,
    sodiumMg: TRIDOSIC_KHICHDI_COMPUTED.sodiumMg,
    dietType: 'Vegetarian',
    isGlutenFree: true,
    isDairyFree: false,
    isNutFree: true,
    glutenStatusNote:
      'Gluten-Free (provided all ingredients, including hing/asafoetida, are uncontaminated and certified gluten-free)',
    keyIngredients: [
      'Split Yellow Moong Dal',
      'Aged Parboiled Rice',
      'Bottle Gourd (Lauki)',
      'A2 Cow Ghee',
      'Cumin, Turmeric & Hing',
      'Rock Salt (limited)',
    ],
    whyRecommended:
      'Traditional soft-cooked khichdi pairing yellow moong dal, rice and bottle gourd for balanced protein, carbs and gentle fibre.',
    instructions:
      '1. Measure equal parts by dry weight of split yellow moong dal (40 g) and aged parboiled rice (40 g), then wash thoroughly in clean water.\n2. Warm 1 tsp (5 g) A2 cow ghee in a pot; temper cumin seeds (1.5 g), a small pinch of hing (0.2 g), and turmeric (1 g).\n3. Stir in diced or grated bottle gourd (lauki, 100 g), washed split yellow moong dal, aged parboiled rice, limited rock salt (1 g), and 650 ml (~2.75 cups) water.\n4. Pressure cook 3â€“4 whistles until soft and thoroughly cooked; top with 1/2 tsp (2.5 g) A2 cow ghee and serve warm.',
    suitableDiseaseConditions: 'Hypertension (low-salt), GERD / IBS / Diabetes (portion-monitored)',
    suitableWomensHealthStage: 'Pregnancy, Postpartum, Menstruation',
  },
  {
    id: 19,
    title: 'Jowar (Sorghum) Bhakri with Sprouted Moong Usal & Takra',
    description:
      'Flatbreads prepared from sorghum flour served with thoroughly cooked sprouted yellow moong usal tempered with mustard seeds, curry leaves and ginger, paired with unsweetened mint-cumin buttermilk (Takra).',
    mealType: 'LUNCH',
    suitableDosha: 'PITTA',
    suitableSeason: 'GRISHMA',
    prepTimeMins: 30,
    costPerServingInr: 42.0,
    calories: JOWAR_BHAKRI_USAL_COMPUTED.calories,
    proteinGrams: JOWAR_BHAKRI_USAL_COMPUTED.proteinGrams,
    carbsGrams: JOWAR_BHAKRI_USAL_COMPUTED.carbsGrams,
    fatGrams: JOWAR_BHAKRI_USAL_COMPUTED.fatGrams,
    saturatedFatGrams: JOWAR_BHAKRI_USAL_COMPUTED.saturatedFatGrams,
    fiberGrams: JOWAR_BHAKRI_USAL_COMPUTED.fiberGrams,
    ironMg: JOWAR_BHAKRI_USAL_COMPUTED.ironMg,
    calciumMg: JOWAR_BHAKRI_USAL_COMPUTED.calciumMg,
    folateMcg: JOWAR_BHAKRI_USAL_COMPUTED.folateMcg,
    vitaminB12Mcg: JOWAR_BHAKRI_USAL_COMPUTED.vitaminB12Mcg,
    sodiumMg: JOWAR_BHAKRI_USAL_COMPUTED.sodiumMg,
    dietType: 'Vegetarian',
    isGlutenFree: true,
    isDairyFree: false,
    isNutFree: true,
    glutenStatusNote:
      'Naturally gluten-free ingredients, subject to cross-contamination control',
    nutritionSourceNote:
      'Calculated from IFCT 2017 composition of 60 g jowar flour (2 bhakris), ~75 g sprouted moong (35 g dry basis), 50 g curd in 1:3 Takra, 3 g cooking oil, spices, and 1 g limited rock salt. Using low-fat curd reduces total fat by ~1.4 g.',
    keyIngredients: [
      'Jowar Flour',
      'Sprouted Yellow Moong',
      'Fresh Curd (Takra)',
      'Mustard & Cumin Seeds',
      'Curry Leaves, Ginger & Mint',
      'Turmeric & Cooking Oil',
      'Rock Salt (limited)',
    ],
    whyRecommended:
      'Combines sorghum fibre, sprouted moong plant protein and calcium-containing buttermilk for balanced everyday nutrition.',
    instructions:
      '1. Knead jowar flour (60 g) with hot water (~55 ml) into a pliable dough; pat into 2 round bhakris and roast thoroughly on a hot iron or clay tawa.\n2. Boil sprouted yellow moong (~75 g sprouted) thoroughly in clean water (~120 ml) with turmeric (0.5 g) until completely tender (essential food safety step; avoid raw or lightly cooked sprouts).\n3. Warm measured cooking oil (3 g) in a pan; temper mustard seeds (1 g), cumin seeds (0.5 g), curry leaves (2 g), and grated fresh ginger (3 g), then fold in cooked moong and 0.5 g rock salt to simmer into usal.\n4. Whisk pasteurized or safely prepared unsweetened fresh curd (50 g; low-fat preferred for high cholesterol) with 150 ml clean water (1:3 ratio), roasted cumin powder (1 g), chopped mint leaves (3 g), and 0.5 g rock salt for unsweetened Takra.\n5. Serve hot jowar bhakris with thoroughly cooked moong usal and unsweetened Takra.',
    suitableDiseaseConditions: 'PCOS, Celiac (certified GF), Diabetes / High Cholesterol / Hypertension (conditional)',
    suitableWomensHealthStage: 'PCOS, Anemia (conditional)',
  },
  {
    id: 20,
    title: 'Whole Wheat Phulkas with Tur Dal, Karela Poriyal & Cucumber',
    description:
      'Two puffed whole wheat phulkas served with cumin-hing tempered pigeon pea dal (tur dal), sautÃ©ed bitter gourd (karela poriyal), and sliced fresh cucumber.',
    mealType: 'LUNCH',
    suitableDosha: 'KAPHA',
    suitableSeason: 'VASANTA',
    prepTimeMins: 30,
    costPerServingInr: 38.0,
    calories: PHULKA_DAL_KARELA_COMPUTED.calories,
    proteinGrams: PHULKA_DAL_KARELA_COMPUTED.proteinGrams,
    carbsGrams: PHULKA_DAL_KARELA_COMPUTED.carbsGrams,
    fatGrams: PHULKA_DAL_KARELA_COMPUTED.fatGrams,
    saturatedFatGrams: PHULKA_DAL_KARELA_COMPUTED.saturatedFatGrams,
    fiberGrams: PHULKA_DAL_KARELA_COMPUTED.fiberGrams,
    ironMg: PHULKA_DAL_KARELA_COMPUTED.ironMg,
    calciumMg: PHULKA_DAL_KARELA_COMPUTED.calciumMg,
    folateMcg: PHULKA_DAL_KARELA_COMPUTED.folateMcg,
    vitaminCMg: PHULKA_DAL_KARELA_COMPUTED.vitaminCMg,
    sodiumMg: PHULKA_DAL_KARELA_COMPUTED.sodiumMg,
    dietType: 'Vegetarian',
    isGlutenFree: false,
    isDairyFree: true,
    isNutFree: true,
    glutenStatusNote:
      'Contains Gluten (Whole Wheat Phulkas) â€” Excluded for Celiac Disease, Wheat Allergy & Strict Gluten-Free',
    nutritionSourceNote:
      'Calculated from IFCT 2017 composition of 60 g whole wheat atta (2 phulkas: 42.7 g carbs), 35 g dry tur dal (21.7 g carbs), 100 g karela, 60 g fresh cucumber, 4.5 g cooking oil (~1 tsp), spices, and 1 g limited rock salt.',
    keyIngredients: [
      'Whole Wheat Atta',
      'Tur Dal (Pigeon Pea)',
      'Bitter Gourd (Karela)',
      'Fresh Cucumber',
      'Cumin, Mustard & Curry Leaves',
      'Turmeric, Hing & Cooking Oil',
    ],
    whyRecommended:
      'Pairs plant protein from tur dal with whole wheat complex carbohydrates and dietary fibre from karela and cucumber.',
    instructions:
      '1. Rinse tur dal (35 g dry), soak briefly, and pressure-cook with ~200 ml water, turmeric (0.5 g), and half the limited rock salt (0.5 g); finish with a tempering of 1.5 g cooking oil, cumin seeds (1.5 g), and a pinch of hing (0.2 g).\n2. Heat 3 g cooking oil in a pan; temper mustard seeds (1 g) and curry leaves (2 g), add thinly sliced deseeded karela (100 g) with remaining rock salt (0.5 g), and sautÃ© gently until crisp-tender.\n3. Knead whole wheat atta (60 g) with warm water (~45 ml) into a soft dough, divide into 2 balls, roll thinly, and puff 2 light phulkas over dry heat.\n4. Wash and slice fresh cucumber (60 g) and serve warm alongside the 2 phulkas, tur dal, and karela poriyal.',
    suitableDiseaseConditions: 'Obesity, High Cholesterol, Diabetes (portion-monitored) [Contains Gluten]',
    suitableWomensHealthStage: 'PCOS, Menstruation',
  },
  {
    id: 21,
    title: 'Bajra Roti with Palak Dal Tadka & Steamed Carrot Salad',
    description:
      'Two warm pearl millet (bajra) flatbreads paired with cumin-tempered spinach and yellow moong dal, served alongside steamed grated carrot salad tossed with fresh lemon juice.',
    mealType: 'LUNCH',
    suitableDosha: 'VATA',
    suitableSeason: 'HEMANTA',
    prepTimeMins: 30,
    costPerServingInr: 40.0,
    calories: BAJRA_PALAK_DAL_COMPUTED.calories,
    proteinGrams: BAJRA_PALAK_DAL_COMPUTED.proteinGrams,
    carbsGrams: BAJRA_PALAK_DAL_COMPUTED.carbsGrams,
    fatGrams: BAJRA_PALAK_DAL_COMPUTED.fatGrams,
    saturatedFatGrams: BAJRA_PALAK_DAL_COMPUTED.saturatedFatGrams,
    fiberGrams: BAJRA_PALAK_DAL_COMPUTED.fiberGrams,
    ironMg: BAJRA_PALAK_DAL_COMPUTED.ironMg,
    calciumMg: BAJRA_PALAK_DAL_COMPUTED.calciumMg,
    folateMcg: BAJRA_PALAK_DAL_COMPUTED.folateMcg,
    vitaminCMg: BAJRA_PALAK_DAL_COMPUTED.vitaminCMg,
    sodiumMg: BAJRA_PALAK_DAL_COMPUTED.sodiumMg,
    dietType: 'Vegetarian',
    isGlutenFree: true,
    isDairyFree: true,
    isNutFree: true,
    glutenStatusNote:
      'Naturally Gluten-free, subject to ingredient purity and cross-contamination control',
    nutritionSourceNote:
      'IFCT 2017 component breakdown â€” 2 Bajra Rotis (60 g flour): 216.6 kcal, 7.0 g P, 40.5 g C | Palak Dal Tadka (35 g dry moong dal + 75 g spinach + 4 g cooking oil + spices): 186.0 kcal, 10.5 g P, 24.5 g C | Steamed Carrot Salad (60 g carrot + 5 g lemon juice): 29.9 kcal, 0.6 g P, 6.7 g C.',
    keyIngredients: [
      'Bajra Flour',
      'Yellow Moong Dal',
      'Fresh Spinach (Palak)',
      'Carrots & Lemon Juice',
      'Ginger, Cumin & Turmeric',
      'Cooking Oil or Ghee',
    ],
    whyRecommended:
      'Combines plant iron and folate from spinach and bajra with yellow moong protein and vitamin C from lemon for iron absorption.',
    instructions:
      '1. Rinse yellow moong dal (35 g dry) and simmer with ~200 ml water, finely chopped thoroughly washed spinach (75 g), turmeric (0.5 g), grated fresh ginger (3 g), and limited rock salt (1 g) until tender.\n2. Warm measured cooking oil or ghee (4 g, ~1 tsp) in a small tadka pan, splutter cumin seeds (1.5 g), and pour over the cooked palak dal.\n3. Knead bajra flour (60 g) with warm water (~60 ml) into a smooth dough, pat into 2 round rotis, and roast thoroughly on a hot tawa.\n4. Lightly steam washed, peeled grated carrots (60 g) until tender-crisp and toss with fresh lemon juice (5 g, ~1 tsp).\n5. Serve 2 hot bajra rotis with 1 katori palak dal tadka and steamed carrot salad.',
    suitableDiseaseConditions: 'Anemia, Hypertension (low-salt), Celiac (certified GF), Thyroid (supportive)',
    suitableWomensHealthStage: 'Anemia, Pregnancy, Menstruation',
  },
  {
    id: 22,
    title: 'Steamed Brown Rice with Pumpkin Moong Dal & Coriander Rasam',
    description:
      'Steamed unpolished brown rice served with yellow moong dal and diced ash gourd (white pumpkin) stew alongside spiced coriander stalk rasam (1 serving).',
    mealType: 'LUNCH',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'SHARAD',
    prepTimeMins: 30,
    costPerServingInr: 38.0,
    calories: BROWN_RICE_RASAM_COMPUTED.calories,
    proteinGrams: BROWN_RICE_RASAM_COMPUTED.proteinGrams,
    carbsGrams: BROWN_RICE_RASAM_COMPUTED.carbsGrams,
    fatGrams: BROWN_RICE_RASAM_COMPUTED.fatGrams,
    saturatedFatGrams: BROWN_RICE_RASAM_COMPUTED.saturatedFatGrams,
    fiberGrams: BROWN_RICE_RASAM_COMPUTED.fiberGrams,
    ironMg: BROWN_RICE_RASAM_COMPUTED.ironMg,
    calciumMg: BROWN_RICE_RASAM_COMPUTED.calciumMg,
    folateMcg: BROWN_RICE_RASAM_COMPUTED.folateMcg,
    vitaminCMg: BROWN_RICE_RASAM_COMPUTED.vitaminCMg,
    sodiumMg: BROWN_RICE_RASAM_COMPUTED.sodiumMg,
    dietType: 'Vegetarian',
    isGlutenFree: true,
    isDairyFree: true,
    isNutFree: true,
    glutenStatusNote:
      'Gluten-Free: Yes, subject to ingredient purity and cross-contamination control',
    nutritionSourceNote:
      'Calculated for 1 serving from IFCT 2017 composition: 55 g unpolished brown rice, 35 g dry yellow moong dal, 100 g ash gourd, 15 g coriander stalks, 3 g cooking oil, spices, and 1 g limited rock salt.',
    keyIngredients: [
      'Unpolished Brown Rice',
      'Yellow Moong Dal',
      'Ash Gourd (White Pumpkin)',
      'Coriander Stalks & Curry Leaves',
      'Cumin, Turmeric & Black Pepper',
      'Cooking Oil & Limited Rock Salt',
    ],
    whyRecommended:
      'Provides brown rice carbohydrates, yellow moong protein and ash gourd hydration in a gently spiced balanced meal.',
    instructions:
      '1. Rinse unpolished brown rice (55 g dry), soak 30 minutes in clean water (~120 ml), and steam thoroughly until tender (1 serving).\n2. Rinse yellow moong dal (35 g dry) and simmer with diced ash gourd (100 g), turmeric (0.5 g), cumin seeds (1 g), rock salt (0.5 g), and ~180 ml water until completely soft.\n3. Simmer ~200 ml water with washed coriander stalks (15 g), crushed black pepper (0.5 g; omit or reduce for a milder GERD preparation), and remaining rock salt (0.5 g) for 6â€“8 minutes for coriander rasam.\n4. Warm measured cooking oil (3 g), temper remaining cumin seeds (1 g) and curry leaves (2 g), pour over the dal and rasam, and serve warm alongside steamed brown rice.',
    suitableDiseaseConditions: 'Celiac (certified GF), Hypertension (low-salt), GERD / Diabetes (conditional)',
    suitableWomensHealthStage: 'General Wellness, Pregnancy (conditional)',
  },
  {
    id: 23,
    title: 'Foxtail Millet (Kangni) Pulao with Roasted Chana Dal & Lauki Raita',
    description:
      'Steamed foxtail millet cooked with green peas, cumin, and vegetables, topped with crisp roasted chana dal and served alongside cooling bottle gourd curd raita.',
    mealType: 'LUNCH',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'VASANTA',
    prepTimeMins: 25,
    costPerServingInr: 45.0,
    calories: 390.0,
    proteinGrams: 13.5,
    carbsGrams: 64.0,
    fatGrams: 7.0,
    ironMg: 4.1,
    nutritionSourceNote:
      'Approximate nutritional values per serving. Actual values may vary depending on ingredient quantities, preparation methods and serving size.',
    keyIngredients: [
      'Foxtail Millet (Kangni)',
      'Roasted Chana Dal',
      'Bottle Gourd (Lauki)',
      'Fresh Curd',
      'Green Peas & Mixed Vegetables',
      'Cumin Seeds / Roasted Jeera',
      'A2 Ghee (1 tsp)',
    ],
    whyRecommended:
      'Foxtail millet supplies complex carbs and fibre, chana dal adds plant protein, and curd offers protein and calcium for satiety.',
    instructions:
      '1. Rinse foxtail millet thoroughly and soak for 20 minutes.\n2. Temper cumin seeds, green peas, and chopped mixed vegetables in 1 tsp ghee; drain millet, add 2 parts water, and simmer covered until fluffy.\n3. Wash bottle gourd (lauki) thoroughly, peel and grate, then steam until cooked (~3â€“4 minutes); let it cool completely before folding into whisked, safely stored fresh curd with roasted jeera for raita.\n4. Finish the warm pulao by adding crisp roasted chana dal as a topping (rather than cooking it directly in the pulao) and serve alongside the freshly prepared lauki raita.',
    suitableDiseaseConditions: 'PCOS, Diabetes (portion-monitored), Obesity, Celiac (certified GF)',
    suitableWomensHealthStage: 'PCOS, Menopause',
  },
  {
    id: 24,
    title: 'Red Rice with Rajma Masala & Steamed French Beans',
    description:
      'Unpolished red rice paired with thoroughly cooked kidney bean (rajma) masala infused with ginger, cumin, coriander powder, and hing, served alongside steamed French beans.',
    mealType: 'LUNCH',
    suitableDosha: 'KAPHA',
    suitableSeason: 'HEMANTA',
    prepTimeMins: 35,
    costPerServingInr: 42.0,
    calories: 430.0,
    proteinGrams: 16.8,
    carbsGrams: 70.0,
    fatGrams: 5.5,
    ironMg: 5.4,
    nutritionSourceNote:
      'Estimated nutritional values per serving (1 cup red rice + 1 bowl rajma masala + steamed French beans); exact quantities vary by preparation.',
    keyIngredients: [
      'Red Rice',
      'Kidney Beans (Rajma)',
      'French Beans',
      'Ginger',
      'Cumin & Coriander Powder',
      'Hing',
      'Lemon (optional)',
    ],
    whyRecommended:
      'Red rice and kidney beans combine dietary fibre, plant protein and complex carbs to support satiety and heart-conscious nutrition.',
    instructions:
      '1. Soak kidney beans overnight, then discard the soaking water thoroughly.\n2. Pressure-cook kidney beans thoroughly until completely soft (never consume undercooked kidney beans).\n3. Prepare rajma masala using ginger, cumin, coriander powder, and hing, and simmer the cooked rajma until flavorful.\n4. Cook unpolished red rice separately and steam French beans until tender but not mushy.\n5. Serve together as one balanced meal; optionally serve with fresh lemon juice as a vitamin C source to support plant-based non-heme iron absorption.',
    suitableDiseaseConditions: 'High Cholesterol, Diabetes (portion-monitored), Anemia (supportive)',
    suitableWomensHealthStage: 'Anemia, PCOS',
  },
  {
    id: 25,
    title: 'Steamed Fish / Grilled Tofu Curry with Brown Rice & Ridge Gourd',
    description:
      'Gentle turmeric-coriander steamed freshwater fish or grilled firm tofu served in a light coconut-coriander broth alongside separately cooked unpolished brown rice and cumin-cooked ridge gourd.',
    mealType: 'LUNCH',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'VARSHA',
    prepTimeMins: 28,
    costPerServingInr: 65.0,
    calories: FISH_TOFU_VARIANTS[0].calories,
    proteinGrams: FISH_TOFU_VARIANTS[0].proteinGrams,
    carbsGrams: FISH_TOFU_VARIANTS[0].carbsGrams,
    fatGrams: FISH_TOFU_VARIANTS[0].fatGrams,
    saturatedFatGrams: FISH_TOFU_VARIANTS[0].saturatedFatGrams,
    fiberGrams: FISH_TOFU_VARIANTS[0].fiberGrams,
    calciumMg: FISH_TOFU_VARIANTS[0].calciumMg,
    ironMg: FISH_TOFU_VARIANTS[0].ironMg,
    magnesiumMg: FISH_TOFU_VARIANTS[0].magnesiumMg,
    vitaminB12Mcg: FISH_TOFU_VARIANTS[0].vitaminB12Mcg,
    folateMcg: FISH_TOFU_VARIANTS[0].folateMcg,
    vitaminCMg: FISH_TOFU_VARIANTS[0].vitaminCMg,
    sodiumMg: FISH_TOFU_VARIANTS[0].sodiumMg,
    dietType: FISH_TOFU_VARIANTS[0].dietType,
    isGlutenFree: true,
    isDairyFree: true,
    isNutFree: true,
    glutenStatusNote: 'Gluten-Free (verify ingredient purity)',
    nutritionVariants: FISH_TOFU_VARIANTS,
    nutritionSourceNote:
      'Approximate nutritional values per serving. Actual values may vary depending on ingredient quantities, protein source and preparation method. Select Variant A (Steamed Fish) or Variant B (Grilled Tofu) above to compare protein, fat, calcium, and vitamin B12.',
    keyIngredients: ['Freshwater Fish or Firm Tofu', 'Brown Rice', 'Ridge Gourd', 'Turmeric', 'Coriander', 'Lemon', 'Curry Leaves'],
    whyRecommended:
      'Fish offers high-quality protein and vitamin B12 while tofu provides plant protein, paired with brown rice and hydrating ridge gourd.',
    instructions: FISH_TOFU_VARIANTS[0].instructions,
    suitableDiseaseConditions: 'Thyroid, High Cholesterol, Hypertension (low-salt)',
    suitableWomensHealthStage: 'Postpartum, Menopause',
  },
  {
    id: 26,
    title: 'Pepper-Coriander Grilled Chicken with Jowar Roti & Mint Slaw',
    description:
      'Lean herb-grilled chicken strips seasoned with cracked black pepper, turmeric, ginger, lime and fresh coriander, paired with two jowar rotis and fresh shredded cucumber-mint slaw.',
    mealType: 'LUNCH',
    suitableDosha: 'KAPHA',
    suitableSeason: 'VASANTA',
    prepTimeMins: 25,
    costPerServingInr: 80.0,
    calories: 395.0,
    proteinGrams: 32.0,
    carbsGrams: 40.0,
    fatGrams: 8.0,
    fiberGrams: 7.5,
    calciumMg: 55.0,
    ironMg: 2.8,
    vitaminB12Mcg: 0.6,
    folateMcg: 42.0,
    dietType: 'Non-Vegetarian',
    isGlutenFree: true,
    isDairyFree: true,
    isNutFree: true,
    glutenStatusNote: 'Naturally Gluten-Free (use pure jowar flour & avoid cross-contamination)',
    nutritionSourceNote:
      'Approximate nutritional values per serving. Actual values may vary depending on chicken portion size, jowar flour quantity and preparation method.',
    keyIngredients: [
      'Chicken Breast',
      'Jowar Flour',
      'Black Pepper',
      'Fresh Coriander',
      'Turmeric',
      'Ginger',
      'Lime',
      'Cucumber',
      'Mint',
    ],
    whyRecommended:
      'Lean chicken breast delivers high-quality low-saturated-fat protein paired with jowar fibre and refreshing cucumber-mint slaw.',
    instructions:
      '1. Coat lean chicken strips with cracked black pepper, turmeric, coriander, ginger paste and lime. Rest for 15 minutes.\n2. Grill on a lightly greased hot pan until the chicken is fully cooked.\n3. Prepare two gluten-free jowar rotis using jowar flour and water.\n4. Prepare fresh shredded cucumber-mint slaw.\n5. Serve the grilled chicken with jowar rotis and mint slaw.',
    suitableDiseaseConditions: 'Obesity, Diabetes (portion-monitored), Thyroid (Non-Vegetarian)',
    suitableWomensHealthStage: 'PCOS, Anemia (supportive)',
  },
  {
    id: 27,
    title: 'Coconut-Coriander Freshwater Fish Curry with Steamed Red Rice',
    description:
      'Mild coconut-coriander simmered freshwater fish curry tempered with curry leaves, turmeric and cumin, served with separately steamed unpolished red rice.',
    mealType: 'LUNCH',
    suitableDosha: 'PITTA',
    suitableSeason: 'SHARAD',
    prepTimeMins: 30,
    costPerServingInr: 85.0,
    calories: 410.0,
    proteinGrams: 28.0,
    carbsGrams: 46.0,
    fatGrams: 10.5,
    saturatedFatGrams: 6.6,
    fiberGrams: 4.5,
    calciumMg: 68.0,
    ironMg: 2.6,
    magnesiumMg: 92.0,
    vitaminB12Mcg: 2.2,
    folateMcg: 48.0,
    dietType: 'Non-Vegetarian',
    isGlutenFree: true,
    isDairyFree: true,
    isNutFree: true,
    glutenStatusNote: 'Naturally Gluten-Free (verify purity & avoid cross-contamination)',
    nutritionVariants: FISH_CURRY_SPECIES_VARIANTS,
    nutritionSourceNote:
      'Approximate nutritional values per serving. Actual values may vary depending on fish species, ingredient quantities and preparation method.',
    keyIngredients: [
      'Freshwater Fish',
      'Coconut',
      'Fresh Coriander',
      'Curry Leaves',
      'Red Rice',
      'Turmeric',
      'Cumin',
    ],
    whyRecommended:
      'Freshwater fish provides protein and vitamin B12, coconut adds dietary fats, and red rice supplies complex carbs and fibre.',
    instructions:
      '1. Blend grated coconut, fresh coriander leaves, turmeric and cumin into a smooth mild paste.\n2. Simmer the curry base with curry leaves and water.\n3. Add freshwater fish pieces and gently cook until completely cooked through. Cooking time should depend on fish thickness.\n4. Prepare red rice separately until tender.\n5. Serve the fish curry warm with steamed red rice.',
    suitableDiseaseConditions: 'Hypertension (low-salt), Thyroid, Heart Wellness (Non-Vegetarian)',
    suitableWomensHealthStage: 'Postpartum, Menopause',
  },

  // =========================================================================
  // EVENING SNACK (8)
  // =========================================================================
  {
    id: 28,
    title: 'CCF Digestive Elixir (Cumin, Coriander, Fennel) with Roasted Chana',
    description: 'Warm strained herbal infusion of cumin, coriander, and fennel seeds paired with 30 g unsalted dry-roasted Bengal gram.',
    mealType: 'EVENING_SNACK',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'VARSHA',
    prepTimeMins: 10,
    costPerServingInr: 15.0,
    calories: 120.0,
    proteinGrams: 5.8,
    carbsGrams: 18.0,
    fatGrams: 2.2,
    saturatedFatGrams: CCF_ELIXIR_CHANA_COMPUTED.saturatedFatGrams,
    fiberGrams: CCF_ELIXIR_CHANA_COMPUTED.fiberGrams,
    calciumMg: CCF_ELIXIR_CHANA_COMPUTED.calciumMg,
    ironMg: CCF_ELIXIR_CHANA_COMPUTED.ironMg,
    magnesiumMg: CCF_ELIXIR_CHANA_COMPUTED.magnesiumMg,
    folateMcg: CCF_ELIXIR_CHANA_COMPUTED.folateMcg,
    sodiumMg: CCF_ELIXIR_CHANA_COMPUTED.sodiumMg,
    dietType: 'Vegetarian / Vegan',
    isGlutenFree: true,
    isDairyFree: true,
    isNutFree: true,
    glutenStatusNote: 'Naturally Gluten-Free (use uncontaminated chana & spices)',
    nutritionVariants: CCF_ELIXIR_VARIANTS,
    nutritionSourceNote:
      'Approximate nutritional values per serving. Actual values may vary depending on ingredient quantities and preparation. Verified from 30 g unsalted roasted Bengal gram plus ~10% aqueous extract of strained Â½ tsp each cumin, coriander, and fennel seeds in 250 ml water (~112 kcal, 5.8 g protein, 18 g carbs, 1.8 g fat, 5.0 g fibre), as seed residue is discarded when straining.',
    keyIngredients: ['Cumin Seeds', 'Coriander Seeds', 'Fennel Seeds', 'Roasted Bengal Gram', 'Water'],
    whyRecommended:
      'Traditional cumin-coriander-fennel infusion paired with protein- and fibre-rich unsalted roasted Bengal gram.',
    instructions:
      '1. Simmer Â½ teaspoon each of whole cumin, coriander and fennel seeds in 250 ml water for 5 minutes.\n2. Strain the infusion into a mug and serve warm.\n3. Enjoy alongside 30 g of unsalted dry-roasted Bengal gram.',
    suitableDiseaseConditions: 'GERD / IBS (tolerance varies), Diabetes (portion-monitored), Hypertension (unsalted)',
    suitableWomensHealthStage: 'PCOS, Menstruation',
  },
  {
    id: 29,
    title: 'Roasted Phool Makhana (Foxnuts) with Turmeric & Pink Salt',
    description:
      'Roasted lotus seeds (phool makhana) tossed with turmeric and a minimal pinch of sendha namak (rock salt), prepared dry-roasted or with optional Â½ tsp cow ghee.',
    mealType: 'EVENING_SNACK',
    suitableDosha: 'VATA',
    suitableSeason: 'HEMANTA',
    prepTimeMins: 10,
    costPerServingInr: 22.0,
    calories: MAKHANA_VARIANTS[0].calories,
    proteinGrams: MAKHANA_VARIANTS[0].proteinGrams,
    carbsGrams: MAKHANA_VARIANTS[0].carbsGrams,
    fatGrams: MAKHANA_VARIANTS[0].fatGrams,
    saturatedFatGrams: MAKHANA_VARIANTS[0].saturatedFatGrams,
    fiberGrams: MAKHANA_VARIANTS[0].fiberGrams,
    calciumMg: MAKHANA_VARIANTS[0].calciumMg,
    ironMg: MAKHANA_VARIANTS[0].ironMg,
    magnesiumMg: MAKHANA_VARIANTS[0].magnesiumMg,
    sodiumMg: MAKHANA_VARIANTS[0].sodiumMg,
    dietType: MAKHANA_VARIANTS[0].dietType,
    isGlutenFree: true,
    isDairyFree: false,
    isNutFree: true,
    glutenStatusNote: 'Naturally Gluten-Free (verify purity & avoid cross-contamination)',
    nutritionVariants: MAKHANA_VARIANTS,
    nutritionSourceNote:
      'Approximate nutritional values per serving (30 g phool makhana, 0.5 g turmeric, 0.3 g pinch sendha namak, and optional 2.5 g ghee). Rock salt still supplies sodium (~116 mg per 0.3 g pinch); select an option above to compare dry-roasted and unsalted preparations.',
    keyIngredients: ['Foxnuts (Makhana)', 'Turmeric', 'Sendha Namak (optional)', 'A2 Ghee (optional)'],
    whyRecommended:
      'Light roasted lotus seeds seasoned with turmeric, providing carbohydrates, fibre and minerals.',
    instructions:
      '1. Warm a heavy skillet on low flame; optionally add Â½ tsp (2.5 g) cow ghee, or leave the pan dry for a dairy-free roast.\n2. Add 1 bowl (30 g) phool makhana and roast on low heat for 6â€“7 minutes, stirring continuously until crisp.\n3. Remove from heat and toss lightly with Â¼ tsp turmeric and a minimal pinch of sendha namak (omit salt for strict hypertension or CKD sodium restriction).',
    suitableDiseaseConditions: 'Obesity, Diabetes (portion-monitored), Hypertension / CKD (unsalted)',
    suitableWomensHealthStage: 'Pregnancy, Menopause',
  },
  {
    id: 30,
    title: 'Sprouted Moong & Pomegranate Salad with Lemon Zest',
    description:
      'Thoroughly cooked sprouted green moong tossed with fresh pomegranate arils, chopped cucumber, fresh coriander, lemon juice, lemon zest and roasted cumin powder.',
    mealType: 'EVENING_SNACK',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'SHARAD',
    prepTimeMins: 10,
    costPerServingInr: 20.0,
    calories: 130.0,
    proteinGrams: 6.5,
    carbsGrams: 22.0,
    fatGrams: 1.0,
    fiberGrams: 5.2,
    calciumMg: 35.0,
    ironMg: 2.2,
    folateMcg: 85.0,
    dietType: 'Vegetarian / Vegan',
    isGlutenFree: true,
    isDairyFree: true,
    isNutFree: true,
    glutenStatusNote: 'Naturally Gluten-Free (use clean uncontaminated ingredients)',
    nutritionSourceNote:
      'Approximate nutritional values per serving. Actual values may vary depending on ingredient quantities, serving size and preparation method.',
    keyIngredients: [
      'Sprouted Green Moong',
      'Fresh Pomegranate Arils',
      'Fresh Cucumber',
      'Fresh Lemon Juice',
      'Fresh Lemon Zest',
      'Fresh Coriander',
      'Roasted Cumin Powder',
    ],
    whyRecommended:
      'Cooked sprouted moong provides plant protein, fibre and iron, paired with vitamin C from pomegranate and lemon.',
    instructions:
      '1. Wash the sprouted green moong thoroughly under clean running water.\n2. Steam or cook the sprouts until fully tender and steaming hot throughout. Do not rely on only three minutes of steaming as a guaranteed food-safety measure.\n3. Allow the cooked sprouts to cool slightly.\n4. Add fresh pomegranate arils, finely chopped cucumber and fresh coriander.\n5. Add fresh lemon juice, a little lemon zest and roasted cumin powder.\n6. Mix gently and serve fresh.',
    suitableDiseaseConditions: 'Anemia (supportive), Hypertension (no salt), Obesity, Diabetes (portion-monitored)',
    suitableWomensHealthStage: 'Anemia, PCOS',
  },
  {
    id: 31,
    title: 'Ginger-Tulsi Herbal Tea with 2 Soaked Walnuts',
    description:
      'Unsweetened strained herbal infusion of 6 fresh tulsi leaves and crushed ginger simmered in 200 ml water, served warm with 2 soaked whole walnut kernels (4 halves; peeling optional).',
    mealType: 'EVENING_SNACK',
    suitableDosha: 'KAPHA',
    suitableSeason: 'SHISHIRA',
    prepTimeMins: 10,
    costPerServingInr: 25.0,
    calories: 105.0,
    proteinGrams: 2.6,
    carbsGrams: 6.0,
    fatGrams: 8.2,
    saturatedFatGrams: 0.8,
    fiberGrams: 1.1,
    calciumMg: 15.0,
    ironMg: 0.4,
    magnesiumMg: 20.0,
    folateMcg: 12.0,
    sodiumMg: 1.0,
    dietType: 'Vegetarian / Vegan',
    isGlutenFree: true,
    isDairyFree: true,
    isNutFree: false,
    glutenStatusNote: 'Naturally Gluten-Free',
    nutritionVariants: GINGER_TULSI_VARIANTS,
    nutritionSourceNote:
      'Approximate nutritional values per serving. Actual values may vary depending on ingredient quantities, walnut size and preparation method. Clarifies 2 whole walnut kernels (4 halves) plus strained infusion of 6 tulsi leaves and ginger in 200 ml water (discarded herb solids are not consumed; IFCT calculation for ~12 g walnuts + 10% herb extract is ~80.9 kcal, 1.8 g protein, 1.3 g carbs, 7.7 g fat).',
    keyIngredients: ['Fresh Tulsi Leaves', 'Fresh Ginger', 'Water', 'Soaked Walnuts (2 kernels)'],
    whyRecommended:
      'Traditional warm tulsi-ginger infusion paired with soaked walnuts providing plant omega-3 (ALA) and unsaturated fats.',
    instructions:
      '1. Wash 6 fresh tulsi leaves and a small piece of fresh ginger thoroughly.\n2. Lightly crush the tulsi leaves and ginger.\n3. Add them to 200 ml water and simmer gently for approximately 5 minutes.\n4. Cover briefly and strain into a cup.\n5. Serve warm with 2 soaked whole walnut kernels (4 halves).',
    suitableDiseaseConditions: 'Thyroid, High Cholesterol, Immunity, Hypertension [Contains Walnuts]',
    suitableWomensHealthStage: 'PCOS, Menopause',
  },
  {
    id: 32,
    title: 'Roasted Chana Sattu Cooler with Roasted Jeera',
    description:
      'Nutritious unsweetened beverage prepared by whisking 2 tablespoons (30 g) roasted chana sattu into 250 ml clean drinking water with roasted cumin powder, chopped fresh mint and optional lemon juice.',
    mealType: 'EVENING_SNACK',
    suitableDosha: 'PITTA',
    suitableSeason: 'GRISHMA',
    prepTimeMins: 5,
    costPerServingInr: 15.0,
    calories: 135.0,
    proteinGrams: 7.2,
    carbsGrams: 21.0,
    fatGrams: 2.0,
    saturatedFatGrams: SATTU_WITH_LEMON_COMPUTED.saturatedFatGrams,
    fiberGrams: 4.8,
    calciumMg: 32.0,
    ironMg: 2.1,
    magnesiumMg: SATTU_WITH_LEMON_COMPUTED.magnesiumMg,
    folateMcg: 40.0,
    vitaminCMg: SATTU_WITH_LEMON_COMPUTED.vitaminCMg,
    sodiumMg: SATTU_WITH_LEMON_COMPUTED.sodiumMg,
    dietType: 'Vegetarian / Vegan (Beverage)',
    isGlutenFree: true,
    isDairyFree: true,
    isNutFree: true,
    glutenStatusNote: 'Naturally Gluten-Free (use pure chana sattu & avoid cross-contamination)',
    nutritionVariants: SATTU_COOLER_VARIANTS,
    nutritionSourceNote:
      'Approximate nutritional values per serving. Actual values may vary depending on ingredient quantities, serving size and preparation method. Based on 2 tablespoons (30 g) roasted chana sattu, Â¼ tsp roasted cumin powder, 3 g fresh mint leaves, and optional 5 ml fresh lemon juice in 250 ml drinking water (IFCT calculation: ~115.4 kcal, 7.4 g protein, 18.9 g carbs, 1.9 g fat, 5.0 g fibre).',
    keyIngredients: ['Roasted Chana Sattu', 'Drinking Water', 'Roasted Cumin', 'Fresh Mint', 'Lemon Juice (optional)'],
    whyRecommended:
      'Roasted chana sattu offers plant protein, fibre and complex carbs in a filling beverage flavoured with cumin, mint and lemon.',
    instructions:
      '1. Add 2 tablespoons (30 g) of roasted chana sattu to 250 ml of clean, room-temperature drinking water.\n2. Whisk thoroughly until smooth and free of lumps.\n3. Add Â¼ teaspoon roasted cumin powder, finely chopped fresh mint and fresh lemon juice (omit lemon if you experience acidity or reflux).\n4. Mix well and serve immediately without refined sugar.',
    suitableDiseaseConditions: 'Diabetes (portion-monitored), Obesity, GERD (omit lemon), Hypertension (no salt)',
    suitableWomensHealthStage: 'PCOS, Menopause',
  },
  {
    id: 33,
    title: 'Fresh Guava (Amrood) Slices with Cinnamon & Black Salt',
    description:
      'One medium ripe fresh guava (140 g edible weight) washed, sliced, and lightly sprinkled with Ceylon cinnamon powder and optional kala namak (black salt).',
    mealType: 'EVENING_SNACK',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'HEMANTA',
    prepTimeMins: 5,
    costPerServingInr: 18.0,
    calories: GUAVA_VARIANTS[0].calories,
    proteinGrams: GUAVA_VARIANTS[0].proteinGrams,
    carbsGrams: GUAVA_VARIANTS[0].carbsGrams,
    fatGrams: GUAVA_VARIANTS[0].fatGrams,
    saturatedFatGrams: GUAVA_VARIANTS[0].saturatedFatGrams,
    fiberGrams: GUAVA_VARIANTS[0].fiberGrams,
    calciumMg: GUAVA_VARIANTS[0].calciumMg,
    ironMg: GUAVA_VARIANTS[0].ironMg,
    magnesiumMg: GUAVA_VARIANTS[0].magnesiumMg,
    folateMcg: GUAVA_VARIANTS[0].folateMcg,
    vitaminCMg: GUAVA_VARIANTS[0].vitaminCMg,
    sodiumMg: GUAVA_VARIANTS[0].sodiumMg,
    dietType: 'Vegetarian / Vegan',
    isGlutenFree: true,
    isDairyFree: true,
    isNutFree: true,
    glutenStatusNote: 'Naturally Gluten-Free',
    nutritionVariants: GUAVA_VARIANTS,
    nutritionSourceNote:
      'Approximate nutritional values per serving. Actual values may vary depending on guava size, edible weight and ingredient quantities. Provisional estimate for 1 medium guava (140 g edible weight), ~0.3 g Ceylon cinnamon, and optional ~0.3 g kala namak (select Without Kala Namak above if restricting sodium).',
    keyIngredients: ['Fresh Guava (Amrood)', 'Ceylon Cinnamon', 'Kala Namak (optional)'],
    whyRecommended:
      'Fresh guava supplies dietary fibre and vitamin C, supporting digestive health and plant-based iron absorption in meals.',
    instructions:
      '1. Wash one medium ripe guava thoroughly under clean running water.\n2. Remove damaged portions and slice into bite-sized pieces.\n3. Lightly sprinkle a small pinch of Ceylon cinnamon powder.\n4. Add a tiny pinch of kala namak, or omit it if sodium intake needs to be restricted.\n5. Serve fresh and chew thoroughly.',
    suitableDiseaseConditions: 'Diabetes (portion-monitored), Anemia (Vitamin C support), Constipation, High Cholesterol',
    suitableWomensHealthStage: 'Anemia, PCOS',
  },
  {
    id: 34,
    title: 'Boiled Kala Chana (Black Chickpea) Chaat with Coriander',
    description:
      'Thoroughly cooked boiled black chickpeas (100 g cooked weight) tossed with diced fresh tomato and cucumber, finely chopped coriander, roasted cumin powder and fresh lemon juice.',
    mealType: 'EVENING_SNACK',
    suitableDosha: 'KAPHA',
    suitableSeason: 'VASANTA',
    prepTimeMins: 15,
    prepTimeNote: '15 mins (excl. soaking & cooking)',
    costPerServingInr: 18.0,
    calories: 150.0,
    proteinGrams: 8.4,
    carbsGrams: 24.0,
    fatGrams: 2.2,
    saturatedFatGrams: KALA_CHANA_90_COMPUTED.saturatedFatGrams,
    fiberGrams: 6.8,
    calciumMg: 45.0,
    ironMg: 3.1,
    magnesiumMg: KALA_CHANA_90_COMPUTED.magnesiumMg,
    folateMcg: 78.0,
    vitaminCMg: KALA_CHANA_90_COMPUTED.vitaminCMg,
    sodiumMg: 130.0,
    dietType: 'Vegetarian / Vegan',
    isGlutenFree: true,
    isDairyFree: true,
    isNutFree: true,
    glutenStatusNote: 'Naturally Gluten-Free (use clean uncontaminated ingredients)',
    nutritionVariants: KALA_CHANA_CHAAT_VARIANTS,
    nutritionSourceNote:
      'Approximate nutritional values per serving. Actual values may vary depending on ingredient quantities, cooked serving size and preparation method. Based on cooked black chickpea weight (100 g provisional / 90 g IFCT verified), tomato (30 g), cucumber (30 g), coriander (8 g), roasted cumin (0.6 g), lemon juice (5 ml), and optional small pinch salt; 15-minute prep excludes overnight soaking and pressure-cooking.',
    keyIngredients: [
      'Black Chickpeas (Cooked)',
      'Fresh Coriander',
      'Roasted Cumin Powder',
      'Fresh Lemon Juice',
      'Tomato & Cucumber',
      'Salt (optional)',
    ],
    whyRecommended:
      'Boiled black chickpeas offer plant protein, fibre and iron, with lemon vitamin C aiding iron absorption.',
    instructions:
      '1. Soak black chickpeas overnight in sufficient clean drinking water.\n2. Discard the soaking water, rinse the chickpeas thoroughly and pressure-cook in fresh water until completely soft and fully cooked.\n3. Drain the cooked chickpeas and allow them to cool slightly.\n4. Add finely chopped fresh coriander, diced tomato and cucumber.\n5. Sprinkle roasted cumin powder and add fresh lemon juice.\n6. Mix gently and serve fresh.',
    suitableDiseaseConditions: 'Anemia (supportive), Diabetes (portion-monitored), Obesity, PCOS',
    suitableWomensHealthStage: 'Anemia, PCOS, Menstruation',
  },
  {
    id: 35,
    title: 'Spiced Boiled Egg Whites with Roasted Cumin & Herbs',
    description: 'Halved boiled egg whites dusted with roasted jeera powder, rock salt, cracked pepper, and fresh coriander.',
    mealType: 'EVENING_SNACK',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'SHISHIRA',
    prepTimeMins: 12,
    costPerServingInr: 24.0,
    calories: 115.0,
    proteinGrams: 14.0,
    carbsGrams: 2.0,
    fatGrams: 1.5,
    ironMg: 0.6,
    keyIngredients: ['Egg Whites', 'Roasted Cumin', 'Fresh Coriander', 'Rock Salt'],
    whyRecommended: 'Pure low-glycemic lean egg protein curbs late-afternoon cravings without heaviness.',
    instructions:
      '1. Hard-boil 3 eggs, peel, halve, and separate the whites cleanly.\n2. Dust with roasted jeera powder, freshly cracked black pepper, and rock salt.\n3. Garnish with minced coriander and serve.',
    suitableDiseaseConditions: 'Diabetes, Obesity, Thyroid (Eggetarian)',
    suitableWomensHealthStage: 'PCOS, Postpartum',
  },

  // =========================================================================
  // DINNER (9)
  // =========================================================================
  {
    id: 36,
    title: 'Light Bottle Gourd (Lauki) & Moong Soup with 1 Phulka',
    description: 'Smooth heartwarming soup of steamed bottle gourd and yellow moong served with one soft phulka.',
    mealType: 'DINNER',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'VARSHA',
    prepTimeMins: 20,
    costPerServingInr: 28.0,
    calories: 260.0,
    proteinGrams: 9.5,
    carbsGrams: 45.0,
    fatGrams: 3.2,
    ironMg: 2.8,
    keyIngredients: ['Lauki (Alabu)', 'Yellow Moong', 'Whole Wheat Atta', 'Cumin', 'Rock Salt'],
    whyRecommended: 'Light alkaline evening meal prevents nocturnal acid reflux and digests effortlessly before sleep.',
    instructions:
      '1. Steam peeled diced bottle gourd and split yellow moong dal with turmeric and rock salt until soft.\n2. Blend into a comforting warm soup and finish with a 1/2 tsp ghee & roasted cumin tadka.\n3. Serve hot with 1 fresh soft whole wheat phulka.',
    suitableDiseaseConditions: 'GERD, Hypertension, Diabetes, Obesity',
    suitableWomensHealthStage: 'Pregnancy, Postpartum, Menstruation',
  },
  {
    id: 37,
    title: 'Barley (Jav) & Vegetable Dalia with Desi Cow Ghee',
    description: 'Broken roasted barley slow-simmered with diced carrots, green peas, and fragrant cumin tadka.',
    mealType: 'DINNER',
    suitableDosha: 'KAPHA',
    suitableSeason: 'VASANTA',
    prepTimeMins: 22,
    costPerServingInr: 30.0,
    calories: 275.0,
    proteinGrams: 8.8,
    carbsGrams: 49.0,
    fatGrams: 3.8,
    ironMg: 3.2,
    keyIngredients: ['Broken Barley (Jav)', 'Carrots', 'Green Peas', 'A2 Ghee', 'Coriander'],
    whyRecommended: 'Barley gently scrapes excess Kapha/lipids (Lekhana) and supports steady morning fasting blood glucose.',
    instructions:
      '1. Dry-roast broken barley (jav dalia) lightly.\n2. Heat 1 tsp A2 cow ghee; temper cumin and hing, then stir in diced carrots and green peas.\n3. Add roasted barley and 3 cups hot water; simmer covered 15 mins.\n4. Garnish with chopped coriander.',
    suitableDiseaseConditions: 'Diabetes, High Cholesterol, Obesity, PCOS',
    suitableWomensHealthStage: 'PCOS, Menopause',
  },
  {
    id: 38,
    title: 'Warm Vegetable Stew with Small Portion Steamed Basmati',
    description: 'Zucchini, carrots, and green beans stewed in mild coriander-cumin broth with fragrant aged basmati rice.',
    mealType: 'DINNER',
    suitableDosha: 'PITTA',
    suitableSeason: 'SHARAD',
    prepTimeMins: 25,
    costPerServingInr: 35.0,
    calories: 290.0,
    proteinGrams: 6.5,
    carbsGrams: 52.0,
    fatGrams: 5.5,
    ironMg: 2.1,
    keyIngredients: ['Zucchini', 'Carrots', 'Green Beans', 'Basmati Rice', 'Ginger'],
    whyRecommended: 'Cooling, hydrating vegetables soothe Pitta inflammation and promote restful nocturnal digestion.',
    instructions:
      '1. Lightly sautÃ© zucchini, carrots, and green beans with ginger and cumin in 1 tsp ghee.\n2. Simmer in mild vegetable stock with coriander powder until tender.\n3. Serve warm beside 1 small bowl steamed aged basmati rice.',
    suitableDiseaseConditions: 'GERD, Hypertension, IBS, Pitta Balance',
    suitableWomensHealthStage: 'Pregnancy, Menstruation',
  },
  {
    id: 39,
    title: 'Thin Moong Dal Soup with Soft Steamed Rice & Ghee',
    description: 'Clear yellow moong broth infused with hing and turmeric served over soft easily digested steamed rice.',
    mealType: 'DINNER',
    suitableDosha: 'VATA',
    suitableSeason: 'HEMANTA',
    prepTimeMins: 20,
    costPerServingInr: 26.0,
    calories: 240.0,
    proteinGrams: 8.0,
    carbsGrams: 43.0,
    fatGrams: 3.5,
    ironMg: 2.6,
    keyIngredients: ['Yellow Moong Dal', 'Rice', 'Hing', 'Turmeric', 'A2 Ghee'],
    whyRecommended: 'Hing and rock salt calm Apana Vata bloating and promote deep, uninterrupted restorative sleep.',
    instructions:
      '1. Cook 1/3 cup split yellow moong dal in plenty of water with turmeric until creamy and pourable.\n2. Temper a pinch of hing and cumin in 1 tsp A2 cow ghee and swirl into the broth.\n3. Ladle over soft steamed rice and eat warm.',
    suitableDiseaseConditions: 'IBS, Bloating, GERD, Post-Illness Recovery',
    suitableWomensHealthStage: 'Postpartum, Menstruation',
  },
  {
    id: 40,
    title: 'Steamed Ridge Gourd (Turai) & Moong Curry with 1 Ragi Roti',
    description: 'Tender stewed ridge gourd simmered with yellow moong dal and ginger alongside a thin finger millet roti.',
    mealType: 'DINNER',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'GRISHMA',
    prepTimeMins: 25,
    costPerServingInr: 32.0,
    calories: 285.0,
    proteinGrams: 11.2,
    carbsGrams: 44.0,
    fatGrams: 4.5,
    ironMg: 3.9,
    keyIngredients: ['Ridge Gourd (Turai)', 'Yellow Moong Dal', 'Ragi Flour', 'Ginger'],
    whyRecommended: 'Gluten-free, mineral-rich, light dinner supporting bone calcium, glycemic control, and gut rest.',
    instructions:
      '1. Peel and cube tender ridge gourd (turai); simmer with pre-soaked yellow moong dal, ginger, and turmeric.\n2. Knead finger millet (ragi) flour with warm water and roll out 1 thin roti; cook gently on a tawa.\n3. Serve warm.',
    suitableDiseaseConditions: 'Diabetes, Celiac, Osteoporosis, Hypertension',
    suitableWomensHealthStage: 'Menopause, Anemia, PCOS',
  },
  {
    id: 41,
    title: 'Clear Palak & Moong Broth with 1 Jowar Bhakri',
    description: 'Lightly blended spinach and split green gram broth seasoned with roasted jeera, served with sorghum flatbread.',
    mealType: 'DINNER',
    suitableDosha: 'KAPHA',
    suitableSeason: 'VASANTA',
    prepTimeMins: 22,
    costPerServingInr: 30.0,
    calories: 270.0,
    proteinGrams: 12.0,
    carbsGrams: 42.0,
    fatGrams: 3.8,
    ironMg: 4.6,
    keyIngredients: ['Spinach (Palak)', 'Yellow Moong Dal', 'Jowar Flour', 'Jeera'],
    whyRecommended: 'Delivers evening folate, iron, and high-fiber lightness without triggering insulin resistance.',
    instructions:
      '1. Cook yellow moong dal with fresh blanched spinach leaves; lightly puree and season with roasted cumin and black pepper.\n2. Serve hot in a bowl alongside 1 crisp gluten-free jowar bhakri.',
    suitableDiseaseConditions: 'Anemia, Diabetes, Obesity, PCOS, Celiac',
    suitableWomensHealthStage: 'Anemia, PCOS',
  },
  {
    id: 42,
    title: 'Grilled Paneer / Tofu & Zucchini Herb Bowl with Jeera Quinoa',
    description: 'Lightly pan-seared protein cubes with steamed zucchini and cumin-scented fluffy quinoa.',
    mealType: 'DINNER',
    suitableDosha: 'VATA',
    suitableSeason: 'SHISHIRA',
    prepTimeMins: 22,
    costPerServingInr: 55.0,
    calories: 310.0,
    proteinGrams: 16.5,
    carbsGrams: 34.0,
    fatGrams: 9.5,
    ironMg: 2.8,
    keyIngredients: ['Tofu', 'Zucchini', 'Quinoa', 'Jeera', 'Coriander'],
    whyRecommended: 'High-protein, low-carbohydrate evening option ideal for weight management, PCOS, and stable night glycemia.',
    instructions:
      '1. Toss tofu or fresh paneer cubes with turmeric, dried oregano/coriander, and pan-sear until golden.\n2. Lightly sautÃ© zucchini slices in the same skillet.\n3. Arrange over cumin-steamed quinoa with fresh herbs.',
    suitableDiseaseConditions: 'PCOS, Diabetes, Obesity, Celiac',
    suitableWomensHealthStage: 'PCOS, Menopause',
  },
  {
    id: 43,
    title: 'Warm Red Rice Kanji with Steamed Ridge Gourd (Turai)',
    description: 'Gentle evening rice gruel seasoned with cumin and black salt alongside tender steamed ridge gourd.',
    mealType: 'DINNER',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'SHARAD',
    prepTimeMins: 25,
    costPerServingInr: 25.0,
    calories: 245.0,
    proteinGrams: 6.8,
    carbsGrams: 48.0,
    fatGrams: 2.5,
    ironMg: 2.4,
    keyIngredients: ['Red Rice', 'Ridge Gourd (Turai)', 'Cumin', 'Black Salt'],
    whyRecommended: 'Light, cooling, and free from dairy, gluten, nuts, and nightshades for effortless nighttime digestion.',
    instructions:
      '1. Slow-cook soaked red rice in 4.5 cups water until soft comforting kanji consistency; season with roasted cumin and black salt.\n2. Lightly steam peeled ridge gourd cubes and serve alongside.',
    suitableDiseaseConditions: 'Allergy-Safe Wellness, GERD, IBS, Hypertension',
    suitableWomensHealthStage: 'Postpartum, Menstruation',
  },
  {
    id: 44,
    title: 'Warm Ginger-Turmeric Chicken Broth with Steamed Rice',
    description: 'Nourishing golden chicken broth infused with julienned fresh ginger, turmeric, and coriander leaves beside soft steamed rice.',
    mealType: 'DINNER',
    suitableDosha: 'VATA',
    suitableSeason: 'HEMANTA',
    prepTimeMins: 28,
    costPerServingInr: 65.0,
    calories: 285.0,
    proteinGrams: 22.0,
    carbsGrams: 36.0,
    fatGrams: 5.5,
    ironMg: 2.1,
    keyIngredients: ['Chicken Breast', 'Ginger', 'Turmeric', 'Coriander', 'Steamed Rice'],
    whyRecommended: 'Classical Mamsa Rasa warm poultry broth deeply grounds Vata, restores strength, and digests effortlessly at night.',
    instructions:
      '1. Simmer lean chicken pieces gently with julienned ginger, turmeric, black pepper, and rock salt for 20 minutes.\n2. Garnish the golden Mamsa Rasa broth with fresh coriander leaves.\n3. Serve hot beside a light portion of soft steamed rice.',
    suitableDiseaseConditions: 'Vata Weakness, Post-Illness Recovery, Thyroid (Non-Vegetarian)',
    suitableWomensHealthStage: 'Postpartum, Anemia',
  },

  // =========================================================================
  // CLASSIC AYURVEDIC RECIPE HUB ESSENTIALS (7)
  // =========================================================================
  {
    id: 45,
    title: 'Tridoshic Moong Dal Khichdi',
    description: 'Light, nourishing, and easily digestible dish made with split yellow moong, basmati rice, and medicinal spices.',
    mealType: 'LUNCH',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'VARSHA',
    prepTimeMins: 25,
    costPerServingInr: 45.0,
    calories: 320.0,
    proteinGrams: 14.0,
    carbsGrams: 54.0,
    fatGrams: 6.0,
    ironMg: 4.2,
    keyIngredients: ['Yellow Moong Dal', 'Basmati Rice', 'A2 Ghee', 'Cumin', 'Turmeric', 'Hing'],
    instructions:
      '1. Wash equal parts moong dal and rice.\n2. Heat 1 tbsp A2 Ghee, add cumin seeds, hing, and turmeric.\n3. Add dal, rice, 4 cups water, and rock salt.\n4. Pressure cook for 4 whistles and serve warm.',
    suitableDiseaseConditions: 'GERD, IBS, Diabetes, Hypertension',
    suitableWomensHealthStage: 'PCOS, Pregnancy, Menstruation, Menopause, Anemia',
  },
  {
    id: 46,
    title: 'Calcium-Rich Warm Ragi Porridge',
    description: 'Finger millet cooked in milk or water with cardamom and jaggery, ideal for bone density and iron boosting.',
    mealType: 'BREAKFAST',
    suitableDosha: 'VATA',
    suitableSeason: 'HEMANTA',
    prepTimeMins: 15,
    costPerServingInr: 25.0,
    calories: 220.0,
    proteinGrams: 7.0,
    carbsGrams: 42.0,
    fatGrams: 3.5,
    ironMg: 5.8,
    keyIngredients: ['Ragi Flour', 'Cardamom', 'Raw Jaggery', 'Water/Milk'],
    instructions:
      '1. Mix 3 tbsp ragi flour with water to make a smooth paste.\n2. Boil 1 cup water/milk, slowly pour the ragi paste while stirring constantly.\n3. Cook for 7 mins, sweeten with raw jaggery and cardamom.',
    suitableDiseaseConditions: 'Hypertension, Osteoporosis',
    suitableWomensHealthStage: 'Anemia, PCOS, Pregnancy, Menopause',
  },
  {
    id: 47,
    title: 'CCF Tea (Cumin, Coriander, Fennel)',
    description: 'Ayurvedic digestive elixir that balances all 3 doshas and promotes detox.',
    mealType: 'EVENING_SNACK',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'GRISHMA',
    prepTimeMins: 10,
    costPerServingInr: 10.0,
    calories: 15.0,
    proteinGrams: 0.2,
    carbsGrams: 2.0,
    fatGrams: 0.1,
    ironMg: 1.1,
    keyIngredients: ['Cumin Seeds', 'Coriander Seeds', 'Fennel Seeds'],
    instructions:
      '1. Boil 1/2 tsp each of whole cumin, coriander, and fennel seeds in 3 cups water for 5 minutes.\n2. Strain and sip warm.',
    suitableDiseaseConditions: 'GERD, IBS, Thyroid',
    suitableWomensHealthStage: 'PCOS, Menstruation',
  },
  {
    id: 48,
    title: 'Sprouted Moong & Vegetable Cheela with Mint Chutney',
    description: 'High-protein, low glycemic savory pancake made with soaked green gram, ginger, cumin, and grated vegetables.',
    mealType: 'BREAKFAST',
    suitableDosha: 'PITTA_KAPHA',
    suitableSeason: 'VASANTA',
    prepTimeMins: 20,
    costPerServingInr: 35.0,
    calories: 215.0,
    proteinGrams: 11.5,
    carbsGrams: 28.0,
    fatGrams: 4.5,
    ironMg: 3.4,
    keyIngredients: ['Sprouted Moong', 'Ginger', 'Cumin', 'Bottle Gourd/Spinach', 'Fresh Mint'],
    instructions:
      '1. Grind sprouted moong with ginger and green chili into a smooth batter.\n2. Fold in finely chopped bottle gourd or spinach.\n3. Pour on a warm iron tawa with minimal cold-pressed sesame oil or cow ghee.\n4. Cook both sides till golden crisp; serve with fresh mint chutney.',
    suitableDiseaseConditions: 'Diabetes, Obesity, Hypertension, PCOD',
    suitableWomensHealthStage: 'PCOS, Anemia',
  },
  {
    id: 49,
    title: 'Light Bottle Gourd (Lauki) & Yellow Moong Soup',
    description: 'Gentle, tridoshic alkaline dinner soup cooked with peeled tender lauki, split moong dal, ginger, and roasted cumin.',
    mealType: 'DINNER',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'VARSHA',
    prepTimeMins: 18,
    costPerServingInr: 25.0,
    calories: 145.0,
    proteinGrams: 8.0,
    carbsGrams: 22.0,
    fatGrams: 2.0,
    ironMg: 2.2,
    keyIngredients: ['Bottle Gourd (Lauki)', 'Yellow Moong Dal', 'Ginger', 'Roasted Cumin'],
    instructions:
      '1. Steam diced bottle gourd and washed moong dal together with turmeric and rock salt.\n2. Blend into a silky broth.\n3. Temper with 1/2 tsp cow ghee, roasted jeera, and fresh cilantro.\n4. Sip warm for effortless evening digestion.',
    suitableDiseaseConditions: 'GERD, Hypertension, CKD, Diabetes',
    suitableWomensHealthStage: 'Postpartum, Menstruation',
  },
  {
    id: 50,
    title: 'Roasted Phool Makhana with Turmeric & Pink Salt',
    description: 'Crisp roasted lotus foxnuts tossed with golden haldi and rock saltâ€”calcium-dense, kidney-friendly, and naturally low in sodium.',
    mealType: 'EVENING_SNACK',
    suitableDosha: 'VATA_PITTA',
    suitableSeason: 'HEMANTA',
    prepTimeMins: 10,
    costPerServingInr: 35.0,
    calories: 125.0,
    proteinGrams: 4.2,
    carbsGrams: 22.0,
    fatGrams: 1.8,
    ironMg: 1.8,
    keyIngredients: ['Phool Makhana (Foxnuts)', 'Turmeric', 'Sendha Namak'],
    instructions:
      '1. Heat a heavy-bottom pan on low flame.\n2. Add makhana and dry roast until crunchy.\n3. Sprinkle a pinch of turmeric powder, roasted jeera powder, and sendha namak.\n4. Cool and enjoy as a wholesome evening fuel.',
    suitableDiseaseConditions: 'Hypertension, Diabetes, Osteoporosis, Kidney Disease',
    suitableWomensHealthStage: 'Pregnancy, Menopause',
  },
  {
    id: 51,
    title: 'Jowar (Sorghum) Bhakri with Sprouted Moong Usal',
    description: 'Gluten-free traditional sorghum flatbread paired with warm, fiber-rich sprouted green gram stew seasoned with curry leaves and mustard.',
    mealType: 'LUNCH',
    suitableDosha: 'PITTA_KAPHA',
    suitableSeason: 'GRISHMA',
    prepTimeMins: 30,
    costPerServingInr: 40.0,
    calories: 360.0,
    proteinGrams: 15.0,
    carbsGrams: 58.0,
    fatGrams: 5.5,
    ironMg: 4.8,
    keyIngredients: ['Jowar Flour', 'Sprouted Moong', 'Curry Leaves', 'Mustard Seeds'],
    instructions:
      '1. Knead jowar flour with warm water into soft dough; pat out thin round bhakris and cook on a clay tawa.\n2. In a pan, temper mustard, hing, and turmeric; add par-boiled sprouted moong with ginger paste.\n3. Cook until tender and serve hot with fresh coriander.',
    suitableDiseaseConditions: 'Diabetes, Obesity, Hypertension, Celiac',
    suitableWomensHealthStage: 'PCOS, Anemia',
  },
  {
    id: 52,
    title: 'Warm Spiced A2 Golden Turmeric Milk with Soaked Walnuts',
    description: 'Rejuvenating Ojas-building bedtime restorative with active curcumin, green cardamom, and memory-nourishing soaked walnuts.',
    mealType: 'EVENING_SNACK',
    suitableDosha: 'VATA_PITTA',
    suitableSeason: 'SHISHIRA',
    prepTimeMins: 8,
    costPerServingInr: 40.0,
    calories: 160.0,
    proteinGrams: 6.8,
    carbsGrams: 12.0,
    fatGrams: 7.5,
    ironMg: 1.4,
    keyIngredients: ['A2 Milk', 'Turmeric', 'Cardamom', 'Soaked Walnuts'],
    instructions:
      '1. Simmer 1 cup A2 milk with 1/4 tsp pure turmeric and crushed cardamom for 4 minutes.\n2. Pour warm into a cup; sweeten lightly if desired.\n3. Pair with 2 peeled soaked walnuts for evening peace and tissue repair.',
    suitableDiseaseConditions: 'Joint Pain, Insomnia, Weak Immunity',
    suitableWomensHealthStage: 'Postpartum, Menopause',
  },

  // =========================================================================
  // ADDITIONAL EGGETARIAN & NON-VEGETARIAN AYURVEDIC RECIPES (12)
  // =========================================================================
  {
    id: 53,
    title: 'Poached Whole Eggs on Spiced Oats & Methi Porridge Bowl',
    description: 'Warm savory rolled oats simmered with chopped fenugreek leaves and cumin, topped with two freshly poached whole eggs and cracked pepper.',
    mealType: 'BREAKFAST',
    suitableDosha: 'VATA',
    suitableSeason: 'HEMANTA',
    prepTimeMins: 14,
    costPerServingInr: 42.0,
    calories: 335.0,
    proteinGrams: 18.5,
    carbsGrams: 31.0,
    fatGrams: 13.8,
    fiberGrams: 5.8,
    ironMg: 3.4,
    calciumMg: 85.0,
    vitaminB12Mcg: 1.1,
    folateMcg: 62.0,
    dietType: 'Eggetarian',
    keyIngredients: ['Whole Eggs (2)', 'Rolled Oats (40g)', 'Fresh Methi Leaves', 'Cumin', 'Black Pepper'],
    whyRecommended: 'Warm moist eggs paired with soluble oats fiber stabilize Vata digestion and supply choline and Vitamin B12.',
    instructions:
      '1. Simmer rolled oats with finely chopped fresh methi leaves and roasted cumin in 1.25 cups water for 5 minutes.\n2. Gently poach 2 whole eggs in simmering water until whites set cleanly.\n3. Serve poached eggs over the warm oats bowl with cracked black pepper and coriander.',
    suitableDiseaseConditions: 'Diabetes, Thyroid, Vata Balance (Eggetarian)',
    suitableWomensHealthStage: 'PCOS, Pregnancy',
  },
  {
    id: 54,
    title: 'Soft Boiled Eggs with Vegetable Ragi Idli & Coriander Chutney',
    description: 'Two soft-boiled whole eggs paired with light steamed finger-millet vegetable idlis and fresh coriander-mint chutney.',
    mealType: 'BREAKFAST',
    suitableDosha: 'KAPHA',
    suitableSeason: 'VASANTA',
    prepTimeMins: 20,
    costPerServingInr: 40.0,
    calories: 315.0,
    proteinGrams: 17.2,
    carbsGrams: 36.0,
    fatGrams: 10.8,
    fiberGrams: 5.2,
    ironMg: 3.1,
    calciumMg: 145.0,
    vitaminB12Mcg: 1.1,
    folateMcg: 54.0,
    dietType: 'Eggetarian',
    keyIngredients: ['Whole Eggs (2)', 'Ragi Flour', 'Oats', 'Fresh Coriander', 'Mint', 'Ginger'],
    whyRecommended: 'Steamed oil-free ragi idlis paired with lean boiled eggs stimulate Kapha metabolism cleanly.',
    instructions:
      '1. Steam ragi-oats vegetable idli batter in idli moulds for 10 minutes.\n2. Boil 2 whole eggs for 8 minutes, peel, and slice in half.\n3. Serve hot with fresh ginger-coriander-mint chutney.',
    suitableDiseaseConditions: 'Obesity, Diabetes, High Cholesterol (Eggetarian)',
    suitableWomensHealthStage: 'PCOS, Menopause',
  },
  {
    id: 55,
    title: 'Herb-Scramble Whole Egg & Bottle Gourd Pesarattu with Mint Dip',
    description: 'Crisp green moong pesarattu crÃªpe folded with lightly spiced whole egg scramble, grated lauki, and cooling mint chutney.',
    mealType: 'BREAKFAST',
    suitableDosha: 'PITTA',
    suitableSeason: 'GRISHMA',
    prepTimeMins: 18,
    costPerServingInr: 44.0,
    calories: 330.0,
    proteinGrams: 20.4,
    carbsGrams: 27.0,
    fatGrams: 13.5,
    fiberGrams: 5.6,
    ironMg: 3.5,
    calciumMg: 78.0,
    vitaminB12Mcg: 1.0,
    folateMcg: 76.0,
    dietType: 'Eggetarian',
    keyIngredients: ['Whole Eggs (2)', 'Green Moong Dal', 'Bottle Gourd (Lauki)', 'Fresh Mint', 'Coriander'],
    whyRecommended: 'Cooling moong dal and bottle gourd balance whole egg warmth for gentle Pitta-safe morning protein.',
    instructions:
      '1. Spread soaked green moong batter on a medium griddle and sprinkle grated lauki.\n2. Lightly scramble 2 eggs with coriander and fold inside the crisp pesarattu.\n3. Serve warm with fresh cooling mint chutney.',
    suitableDiseaseConditions: 'Diabetes, PCOS, High Cholesterol (Eggetarian)',
    suitableWomensHealthStage: 'PCOS, Anemia',
  },
  {
    id: 56,
    title: 'Mild Spiced Boiled Egg Curry (Anda Rassa) with Brown Rice & Salad',
    description: 'Whole boiled eggs simmered in light cumin-turmeric-coriander gravy served with steamed brown rice and cucumber slices.',
    mealType: 'LUNCH',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'SHARAD',
    prepTimeMins: 25,
    costPerServingInr: 55.0,
    calories: 425.0,
    proteinGrams: 20.5,
    carbsGrams: 48.0,
    fatGrams: 15.0,
    fiberGrams: 6.2,
    ironMg: 3.8,
    calciumMg: 92.0,
    vitaminB12Mcg: 1.2,
    folateMcg: 66.0,
    dietType: 'Eggetarian',
    keyIngredients: ['Boiled Whole Eggs (2)', 'Brown Rice', 'Cumin', 'Turmeric', 'Fresh Coriander', 'Cucumber'],
    whyRecommended: 'Complete egg amino acids, B12, and choline combined with high-fiber brown rice deliver steady afternoon energy.',
    instructions:
      '1. Prepare a light onion-tomato-cumin gravy seasoned with turmeric and coriander powder.\n2. Score 2 hard-boiled eggs lightly and simmer in the gravy for 6 minutes.\n3. Serve with 1 cup steamed brown rice and crisp cucumber slices.',
    suitableDiseaseConditions: 'Thyroid, PCOS, Anemia Support (Eggetarian)',
    suitableWomensHealthStage: 'PCOS, Postpartum',
  },
  {
    id: 57,
    title: 'Coconut-Fennel Poached Egg Stew (Mutta Kurma) with Red Rice',
    description: 'Mild Kerala-style stew of crushed fennel, curry leaves, green beans, and boiled eggs in light coconut milk with red rice.',
    mealType: 'LUNCH',
    suitableDosha: 'PITTA',
    suitableSeason: 'GRISHMA',
    prepTimeMins: 24,
    costPerServingInr: 58.0,
    calories: 435.0,
    proteinGrams: 19.8,
    carbsGrams: 49.0,
    fatGrams: 16.2,
    fiberGrams: 5.8,
    ironMg: 3.5,
    calciumMg: 84.0,
    vitaminB12Mcg: 1.1,
    folateMcg: 58.0,
    dietType: 'Eggetarian',
    keyIngredients: ['Whole Eggs (2)', 'Light Coconut Milk', 'Fennel Seeds', 'Curry Leaves', 'Green Beans', 'Red Rice'],
    whyRecommended: 'Cooling fennel and coconut milk prevent acid flare-ups while delivering rich egg protein and minerals.',
    instructions:
      '1. Simmer green beans with crushed fennel seeds, ginger slivers, and curry leaves.\n2. Stir in light coconut milk and halved boiled eggs on low flame for 3 minutes.\n3. Serve warm over unpolished red rice.',
    suitableDiseaseConditions: 'GERD, Thyroid, Pitta Balance (Eggetarian)',
    suitableWomensHealthStage: 'Pregnancy, Postpartum',
  },
  {
    id: 58,
    title: 'Ghee-Tempered Egg & Spinach Roast with 2 Jowar Bhakris',
    description: 'Boiled eggs halved and roasted in warm palak, ginger, and jeera masala alongside crisp gluten-free jowar bhakris.',
    mealType: 'LUNCH',
    suitableDosha: 'KAPHA',
    suitableSeason: 'VASANTA',
    prepTimeMins: 24,
    costPerServingInr: 52.0,
    calories: 430.0,
    proteinGrams: 21.2,
    carbsGrams: 50.0,
    fatGrams: 14.5,
    fiberGrams: 8.5,
    ironMg: 4.9,
    calciumMg: 142.0,
    vitaminB12Mcg: 1.1,
    folateMcg: 118.0,
    dietType: 'Eggetarian',
    keyIngredients: ['Whole Eggs (2)', 'Fresh Spinach', 'Jowar Flour', 'Roasted Cumin', 'Ginger', 'A2 Ghee'],
    whyRecommended: 'Folate-rich spinach plus warming ginger-egg protein energizes Kapha digestion cleanly.',
    instructions:
      '1. SautÃ© chopped spinach with ginger, roasted jeera, and turmeric in 1 tsp A2 ghee.\n2. Fold in halved boiled eggs until coated evenly.\n3. Serve hot with 2 freshly puffed jowar bhakris.',
    suitableDiseaseConditions: 'Obesity, PCOS, Celiac, Anemia (Eggetarian)',
    suitableWomensHealthStage: 'PCOS, Anemia',
  },
  {
    id: 59,
    title: 'Light Spiced Egg Drop & Yellow Moong Soup with 1 Phulka',
    description: 'Silky protein-rich yellow moong broth swirled with delicate egg drop ribbons, ginger, and cumin beside one soft phulka.',
    mealType: 'DINNER',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'VARSHA',
    prepTimeMins: 18,
    costPerServingInr: 42.0,
    calories: 290.0,
    proteinGrams: 17.5,
    carbsGrams: 37.0,
    fatGrams: 7.2,
    fiberGrams: 5.8,
    ironMg: 3.1,
    calciumMg: 62.0,
    vitaminB12Mcg: 0.6,
    folateMcg: 74.0,
    dietType: 'Eggetarian',
    keyIngredients: ['Whole Egg + Egg White', 'Yellow Moong Dal', 'Ginger', 'Roasted Cumin', 'Whole Wheat Phulka'],
    whyRecommended: 'Light evening egg-drop moong broth supports overnight muscle repair without gastric heaviness.',
    instructions:
      '1. Simmer washed yellow moong dal with grated ginger, turmeric, and rock salt until smooth.\n2. Slowly drizzle whisked egg in a thin stream while stirring gently.\n3. Garnish with roasted cumin and serve with 1 soft phulka.',
    suitableDiseaseConditions: 'Diabetes, Obesity, Digestive Recovery (Eggetarian)',
    suitableWomensHealthStage: 'Postpartum, Menopause',
  },
  {
    id: 60,
    title: 'Steamed Chicken Keema & Mint Stuffed Jowar Paratha',
    description: 'Gluten-free jowar flatbread filled with moist ginger-mint minced lean chicken keema and served with green mint chutney.',
    mealType: 'BREAKFAST',
    suitableDosha: 'VATA',
    suitableSeason: 'HEMANTA',
    prepTimeMins: 25,
    costPerServingInr: 68.0,
    calories: 360.0,
    proteinGrams: 25.5,
    carbsGrams: 38.0,
    fatGrams: 10.5,
    fiberGrams: 6.2,
    ironMg: 2.9,
    calciumMg: 48.0,
    vitaminB12Mcg: 0.6,
    dietType: 'Non-Vegetarian',
    keyIngredients: ['Minced Chicken Breast', 'Jowar Flour', 'Fresh Mint', 'Fresh Ginger', 'Cumin', 'A2 Ghee'],
    whyRecommended: 'Warming minced poultry with fresh ginger and jowar stabilizes morning blood sugar and Vata energy.',
    instructions:
      '1. Cook lean minced chicken breast with grated ginger, cumin, turmeric, and chopped mint until dry and aromatic.\n2. Stuff inside warm-water-kneaded jowar dough and roast with 1 tsp A2 ghee.\n3. Serve hot with fresh coriander-mint chutney.',
    suitableDiseaseConditions: 'Diabetes, Vata Weakness, Celiac (Non-Vegetarian)',
    suitableWomensHealthStage: 'Anemia, Postpartum',
  },
  {
    id: 61,
    title: 'Ayurvedic Turmeric-Ajwain Rohu Fish Curry with Steamed Basmati Rice',
    description: 'Fresh river Rohu steaks gently poached in warming ajwain, ginger, turmeric, and coriander broth served with aged basmati rice.',
    mealType: 'LUNCH',
    suitableDosha: 'VATA',
    suitableSeason: 'SHISHIRA',
    prepTimeMins: 28,
    costPerServingInr: 90.0,
    calories: 425.0,
    proteinGrams: 29.5,
    carbsGrams: 45.0,
    fatGrams: 12.2,
    fiberGrams: 3.4,
    ironMg: 2.8,
    calciumMg: 96.0,
    vitaminB12Mcg: 2.6,
    dietType: 'Non-Vegetarian',
    keyIngredients: ['Fresh Rohu Fish', 'Aged Basmati Rice', 'Ajwain', 'Fresh Ginger', 'Turmeric', 'Coriander'],
    whyRecommended: 'Bioavailable omega-3 fats and Vitamin B12 spiced with digestive ajwain nourish Vata nervous system and joints.',
    instructions:
      '1. Lightly marinate Rohu steaks with turmeric and lemon.\n2. Simmer ginger, ajwain, and coriander paste in light broth; gently poach fish for 8 minutes.\n3. Serve hot beside steamed aged basmati rice.',
    suitableDiseaseConditions: 'Thyroid, Joint Wellness, Vata Balance (Non-Vegetarian)',
    suitableWomensHealthStage: 'Pregnancy, Postpartum',
  },
  {
    id: 62,
    title: 'Home-Style Coriander Chicken & Bottle Gourd Curry with 2 Phulkas',
    description: 'Lean chicken pieces braised with alkaline bottle gourd (lauki), fresh coriander, and cumin served with two wheat phulkas.',
    mealType: 'LUNCH',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'VASANTA',
    prepTimeMins: 30,
    costPerServingInr: 85.0,
    calories: 415.0,
    proteinGrams: 30.5,
    carbsGrams: 44.0,
    fatGrams: 10.8,
    fiberGrams: 6.4,
    ironMg: 3.2,
    calciumMg: 64.0,
    vitaminB12Mcg: 0.7,
    dietType: 'Non-Vegetarian',
    keyIngredients: ['Chicken Breast', 'Bottle Gourd (Lauki)', 'Whole Wheat Atta', 'Fresh Coriander', 'Cumin'],
    whyRecommended: 'Balancing lean poultry with cooling watery bottle gourd makes midday protein effortlessly digestible.',
    instructions:
      '1. Simmer diced chicken breast with peeled bottle gourd cubes, cumin, turmeric, and ginger.\n2. Finish with generous chopped coriander leaves.\n3. Serve hot with 2 soft whole wheat phulkas.',
    suitableDiseaseConditions: 'PCOS, Obesity, Balanced Wellness (Non-Vegetarian)',
    suitableWomensHealthStage: 'PCOS, Postpartum',
  },
  {
    id: 63,
    title: 'Clear Spiced Chicken Shorba (Turmeric-Ginger Broth)',
    description: 'Restorative clear spiced chicken shorba infused with julienned fresh ginger, turmeric, black pepper, and fresh coriander.',
    mealType: 'EVENING_SNACK',
    suitableDosha: 'VATA',
    suitableSeason: 'HEMANTA',
    prepTimeMins: 22,
    costPerServingInr: 48.0,
    calories: 145.0,
    proteinGrams: 16.5,
    carbsGrams: 4.5,
    fatGrams: 5.8,
    fiberGrams: 0.8,
    ironMg: 1.2,
    calciumMg: 24.0,
    vitaminB12Mcg: 0.4,
    dietType: 'Non-Vegetarian',
    keyIngredients: ['Chicken Breast', 'Fresh Ginger', 'Turmeric', 'Cracked Black Pepper', 'Fresh Coriander'],
    whyRecommended: 'Warm soothing poultry shorba ignites evening digestion without heaviness.',
    instructions:
      '1. Simmer lean chicken pieces gently with smashed ginger, turmeric, bay leaf, and peppercorns for 18 minutes.\n2. Strain or serve with shredded chicken meat topped with fresh coriander.',
    suitableDiseaseConditions: 'Cold Recovery, Vata Balance, Diabetes (Non-Vegetarian)',
    suitableWomensHealthStage: 'Postpartum, Menstruation',
  },
  {
    id: 64,
    title: 'Slow-Simmered Mutton Yakhni (Fennel-Cardamom Broth) with Red Rice',
    description: 'Aromatic Kashmiri-style slow-simmered lean mutton yakhni spiced with fennel and dry ginger served over unpolished red rice.',
    mealType: 'DINNER',
    suitableDosha: 'VATA',
    suitableSeason: 'SHISHIRA',
    prepTimeMins: 35,
    costPerServingInr: 95.0,
    calories: 325.0,
    proteinGrams: 23.5,
    carbsGrams: 31.0,
    fatGrams: 10.5,
    fiberGrams: 4.2,
    ironMg: 3.8,
    calciumMg: 52.0,
    vitaminB12Mcg: 1.9,
    dietType: 'Non-Vegetarian',
    keyIngredients: ['Lean Mutton', 'Fennel Seeds', 'Dry Ginger', 'Green Cardamom', 'Red Rice', 'Coriander'],
    whyRecommended: 'Traditional Mamsa-Rasa preparation rebuilds strength, heme iron, and Vitamin B12 while calming Vata depletion.',
    instructions:
      '1. Slow-simmer trimmed lean mutton cuts with crushed fennel seeds, green cardamom, dry ginger powder, and rock salt.\n2. Serve the warm aromatic broth and tender pieces alongside 1/2 cup steamed red rice.',
    suitableDiseaseConditions: 'Anemia, Postpartum Recovery, Vata Balance (Non-Vegetarian)',
    suitableWomensHealthStage: 'Anemia, Postpartum',
  },
  {
    id: 65,
    title: 'Light Ginger-Garlic Shredded Chicken & Vegetable Dalia Bowl',
    description: 'Savory cracked-wheat dalia cooked with carrots, zucchini, turmeric, and tender shredded poached chicken breast.',
    mealType: 'BREAKFAST',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'VASANTA',
    prepTimeMins: 22,
    costPerServingInr: 65.0,
    calories: 340.0,
    proteinGrams: 24.0,
    carbsGrams: 39.0,
    fatGrams: 7.8,
    fiberGrams: 6.8,
    ironMg: 3.1,
    calciumMg: 52.0,
    vitaminB12Mcg: 0.5,
    folateMcg: 42.0,
    dietType: 'Non-Vegetarian',
    keyIngredients: ['Poached Chicken Breast', 'Broken Wheat (Dalia)', 'Carrots', 'Zucchini', 'Turmeric', 'Ginger'],
    whyRecommended: 'High-satiety morning poultry protein paired with slow-release dalia fiber supports stable glucose and muscle tone.',
    instructions:
      '1. Dry-roast broken wheat dalia with grated ginger and turmeric.\n2. Simmer with diced carrots and zucchini until tender, then fold in warm shredded poached chicken breast.\n3. Garnish with fresh coriander and serve warm.',
    suitableDiseaseConditions: 'Diabetes, Obesity, Tridoshic Morning Fuel (Non-Vegetarian)',
    suitableWomensHealthStage: 'PCOS, Anemia',
  },
  {
    id: 66,
    title: 'Warm Mustard-Ajwain Whole Egg & Moong Khichdi with Ghee',
    description: 'Soft comforting yellow moong and aged basmati khichdi folded with diced warm boiled egg, ajwain, and 1 tsp A2 ghee.',
    mealType: 'LUNCH',
    suitableDosha: 'VATA',
    suitableSeason: 'HEMANTA',
    prepTimeMins: 25,
    costPerServingInr: 50.0,
    calories: 440.0,
    proteinGrams: 22.0,
    carbsGrams: 52.0,
    fatGrams: 13.8,
    fiberGrams: 6.5,
    ironMg: 3.9,
    calciumMg: 88.0,
    vitaminB12Mcg: 1.1,
    folateMcg: 92.0,
    dietType: 'Eggetarian',
    keyIngredients: ['Whole Eggs (2)', 'Yellow Moong Dal', 'Basmati Rice', 'Ajwain', 'Turmeric', 'A2 Ghee'],
    whyRecommended: 'Unctuous moong khichdi enriched with warm eggs nourishes Mamsa Dhatu and calms Vata dryness cleanly.',
    instructions:
      '1. Pressure-cook soaked yellow moong dal and aged basmati rice with turmeric and rock salt until soft.\n2. Prepare a light tadka of A2 ghee and ajwain seeds.\n3. Fold in halved soft-boiled eggs and serve warm.',
    suitableDiseaseConditions: 'Vata Balance, Digestive Recovery, Thyroid (Eggetarian)',
    suitableWomensHealthStage: 'Postpartum, Anemia',
  },
  {
    id: 67,
    title: 'Peppered Egg White & Sprouted Moong Salad with Lemon-Coriander',
    description: 'Diced boiled egg whites tossed with lightly steamed sprouted green moong, crisp cucumber, fresh coriander, and lemon dressing.',
    mealType: 'EVENING_SNACK',
    suitableDosha: 'KAPHA',
    suitableSeason: 'GRISHMA',
    prepTimeMins: 12,
    costPerServingInr: 30.0,
    calories: 148.0,
    proteinGrams: 15.2,
    carbsGrams: 14.5,
    fatGrams: 1.8,
    fiberGrams: 4.2,
    ironMg: 1.9,
    calciumMg: 34.0,
    vitaminB12Mcg: 0.3,
    folateMcg: 48.0,
    dietType: 'Eggetarian',
    keyIngredients: ['Boiled Egg Whites (2)', 'Sprouted Moong', 'Cucumber', 'Fresh Coriander', 'Black Pepper', 'Lemon'],
    whyRecommended: 'Lean egg-white and moong protein stabilize late-evening appetite while stimulating sluggish Kapha digestion.',
    instructions:
      '1. Lightly steam sprouted green moong for 4 minutes so it stays crisp yet easy to digest.\n2. Toss with diced boiled egg whites, chopped cucumber, coriander, black pepper, and fresh lemon juice.',
    suitableDiseaseConditions: 'Obesity, PCOS, High Cholesterol (Eggetarian)',
    suitableWomensHealthStage: 'PCOS, Menopause',
  },
  {
    id: 68,
    title: 'Herb-Grilled Chicken Strips with Mint-Coriander Dip',
    description: 'Lightly seared boneless chicken breast strips marinated in turmeric, cumin, and lemon, served alongside cool mint-coriander dip.',
    mealType: 'EVENING_SNACK',
    suitableDosha: 'PITTA',
    suitableSeason: 'GRISHMA',
    prepTimeMins: 15,
    costPerServingInr: 55.0,
    calories: 162.0,
    proteinGrams: 21.5,
    carbsGrams: 3.2,
    fatGrams: 6.4,
    fiberGrams: 1.0,
    ironMg: 1.3,
    calciumMg: 26.0,
    vitaminB12Mcg: 0.4,
    folateMcg: 18.0,
    dietType: 'Non-Vegetarian',
    keyIngredients: ['Chicken Breast (85g)', 'Turmeric', 'Cumin', 'Fresh Mint', 'Fresh Coriander', 'Lemon'],
    whyRecommended: 'Clean high-protein chicken strips cooled with fresh mint-coriander dip curb cravings without overheating Pitta.',
    instructions:
      '1. Marinate lean chicken strips in turmeric, cumin powder, and lemon juice for 10 minutes.\n2. Sear on a dry cast-iron pan until juicy and golden.\n3. Serve with fresh mint-coriander chutney.',
    suitableDiseaseConditions: 'Diabetes, PCOS, Weight Management (Non-Vegetarian)',
    suitableWomensHealthStage: 'PCOS, Menopause',
  },
  {
    id: 69,
    title: 'Steamed Ridge Gourd (Turai) & Crumbled Egg Stir-Fry with 1 Jowar Roti',
    description: 'Lightly stewed ridge gourd tossed with crumbled boiled eggs, curry leaves, turmeric, and pepper alongside one soft jowar roti.',
    mealType: 'DINNER',
    suitableDosha: 'KAPHA',
    suitableSeason: 'VARSHA',
    prepTimeMins: 20,
    costPerServingInr: 45.0,
    calories: 305.0,
    proteinGrams: 17.8,
    carbsGrams: 32.0,
    fatGrams: 11.2,
    fiberGrams: 6.6,
    ironMg: 3.4,
    calciumMg: 78.0,
    vitaminB12Mcg: 1.0,
    folateMcg: 62.0,
    dietType: 'Eggetarian',
    keyIngredients: ['Boiled Eggs (2)', 'Ridge Gourd (Turai)', 'Jowar Flour', 'Turmeric', 'Black Pepper', 'Curry Leaves'],
    whyRecommended: 'High-water, low-carb ridge gourd with peppery egg protein keeps Kapha digestion light before bedtime.',
    instructions:
      '1. SautÃ© diced ridge gourd with curry leaves and turmeric until tender.\n2. Crumble boiled eggs over the cooked gourd, season with cracked pepper, and toss briefly.\n3. Serve hot with 1 fresh jowar roti.',
    suitableDiseaseConditions: 'Obesity, Diabetes, High Cholesterol (Eggetarian)',
    suitableWomensHealthStage: 'PCOS, Menopause',
  },
  {
    id: 70,
    title: 'Coriander-Coconut Poached Egg Stew with Small Steamed Basmati Rice',
    description: 'Soothing aromatic coriander, fennel, and light coconut broth with soft poached eggs over a light evening portion of aged basmati rice.',
    mealType: 'DINNER',
    suitableDosha: 'PITTA',
    suitableSeason: 'SHARAD',
    prepTimeMins: 20,
    costPerServingInr: 48.0,
    calories: 315.0,
    proteinGrams: 16.4,
    carbsGrams: 35.0,
    fatGrams: 11.8,
    fiberGrams: 3.5,
    ironMg: 2.8,
    calciumMg: 68.0,
    vitaminB12Mcg: 1.0,
    folateMcg: 52.0,
    dietType: 'Eggetarian',
    keyIngredients: ['Eggs (2)', 'Light Coconut Milk', 'Fresh Coriander', 'Fennel Seeds', 'Aged Basmati Rice'],
    whyRecommended: 'Gently cooling coriander and aged basmati make egg protein calming for warm Pitta evenings.',
    instructions:
      '1. Simmer crushed fennel seeds and fresh coriander in light diluted coconut milk.\n2. Crack or poach 2 eggs gently in the warm broth for 4 minutes.\n3. Serve over 3/4 cup steamed aged basmati rice.',
    suitableDiseaseConditions: 'GERD, Thyroid, Pitta Balance (Eggetarian)',
    suitableWomensHealthStage: 'Pregnancy, Menstruation',
  },
  {
    id: 71,
    title: 'Warm Ginger-Ajwain Egg Drop & Barley Soup Bowl',
    description: 'Restorative roasted barley broth finished with whisked whole egg ribbons, fresh ginger, ajwain, and 1/2 tsp A2 ghee.',
    mealType: 'DINNER',
    suitableDosha: 'VATA',
    suitableSeason: 'HEMANTA',
    prepTimeMins: 22,
    costPerServingInr: 44.0,
    calories: 295.0,
    proteinGrams: 18.0,
    carbsGrams: 30.0,
    fatGrams: 11.2,
    fiberGrams: 6.2,
    ironMg: 3.2,
    calciumMg: 64.0,
    vitaminB12Mcg: 1.0,
    folateMcg: 54.0,
    dietType: 'Eggetarian',
    keyIngredients: ['Eggs (2)', 'Barley (Jav)', 'Fresh Ginger', 'Ajwain', 'A2 Ghee'],
    whyRecommended: 'Warm spiced egg and barley soup deeply calms evening Vata without causing bloating or gas.',
    instructions:
      '1. Boil roasted broken barley with grated ginger, ajwain, and rock salt until tender.\n2. Whisk 2 eggs and swirl slowly into the simmering broth.\n3. Finish with 1/2 tsp A2 ghee and fresh coriander.',
    suitableDiseaseConditions: 'Vata Balance, Diabetes, Heart Wellness (Eggetarian)',
    suitableWomensHealthStage: 'Postpartum, Menopause',
  },
  {
    id: 72,
    title: 'Steamed Turmeric-Coriander White Fish with Light Lauki & 1 Phulka',
    description: 'Delicate white freshwater fish fillet steamed in fresh coriander, fennel, and turmeric with stewed bottle gourd and one wheat phulka.',
    mealType: 'DINNER',
    suitableDosha: 'PITTA',
    suitableSeason: 'GRISHMA',
    prepTimeMins: 22,
    costPerServingInr: 78.0,
    calories: 295.0,
    proteinGrams: 24.5,
    carbsGrams: 29.0,
    fatGrams: 7.5,
    fiberGrams: 4.8,
    ironMg: 2.4,
    calciumMg: 72.0,
    vitaminB12Mcg: 1.8,
    folateMcg: 46.0,
    dietType: 'Non-Vegetarian',
    keyIngredients: ['Freshwater White Fish', 'Bottle Gourd (Lauki)', 'Whole Wheat Phulka', 'Turmeric', 'Fresh Coriander'],
    whyRecommended: 'Cooling stewed bottle gourd and steamed white fish digest cleanly at night while nourishing omega-3 and Vitamin B12.',
    instructions:
      '1. Rub white fish fillets with turmeric, fennel, and coriander paste and steam for 8 minutes.\n2. Gently stew diced bottle gourd alongside.\n3. Serve warm with 1 thin whole wheat phulka.',
    suitableDiseaseConditions: 'Hypertension, GERD, Heart Wellness (Non-Vegetarian)',
    suitableWomensHealthStage: 'Menopause, Pregnancy',
  },
  {
    id: 73,
    title: 'Light Grilled Chicken & Zucchini Herb Bowl with Jeera Quinoa',
    description: 'Tender herb-marinated grilled chicken breast sliced over lightly sautÃ©ed zucchini ribbons and cumin-scented fluffy quinoa.',
    mealType: 'DINNER',
    suitableDosha: 'KAPHA',
    suitableSeason: 'VASANTA',
    prepTimeMins: 24,
    costPerServingInr: 75.0,
    calories: 320.0,
    proteinGrams: 28.5,
    carbsGrams: 26.0,
    fatGrams: 9.5,
    fiberGrams: 5.2,
    ironMg: 2.6,
    calciumMg: 48.0,
    vitaminB12Mcg: 0.6,
    folateMcg: 45.0,
    dietType: 'Non-Vegetarian',
    keyIngredients: ['Chicken Breast', 'Zucchini', 'Quinoa', 'Roasted Jeera', 'Black Pepper', 'Coriander'],
    whyRecommended: 'High-protein, low-starch evening poultry bowl prevents nocturnal insulin spikes and Kapha stagnation.',
    instructions:
      '1. Grill marinated chicken breast slices with roasted cumin and black pepper.\n2. Lightly sautÃ© zucchini ribbons and steam quinoa with toasted jeera seeds.\n3. Combine in a warm bowl with fresh coriander.',
    suitableDiseaseConditions: 'Obesity, PCOS, Diabetes (Non-Vegetarian)',
    suitableWomensHealthStage: 'PCOS, Menopause',
  },
  {
    id: 74,
    title: 'Clear Mutton Yakhni & Yellow Moong Broth with Steamed Red Rice',
    description: 'Slow-simmered golden mutton yakhni enriched with light yellow moong broth, dry ginger, and fennel alongside steamed red rice.',
    mealType: 'DINNER',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'SHISHIRA',
    prepTimeMins: 35,
    costPerServingInr: 95.0,
    calories: 325.0,
    proteinGrams: 23.5,
    carbsGrams: 31.0,
    fatGrams: 10.5,
    fiberGrams: 4.2,
    ironMg: 3.8,
    calciumMg: 52.0,
    vitaminB12Mcg: 1.9,
    folateMcg: 42.0,
    dietType: 'Non-Vegetarian',
    keyIngredients: ['Lean Mutton Broth', 'Yellow Moong Dal', 'Red Rice', 'Fennel Seeds', 'Ginger', 'Coriander'],
    whyRecommended: 'Mineral-rich traditional evening broth provides natural collagen, heme iron, and Vitamin B12 with gentle digestibility.',
    instructions:
      '1. Simmer lean mutton cuts with yellow moong dal, fennel seeds, and dry ginger until broth is golden and deeply nourishing.\n2. Strain or serve warm with tender pieces beside 1/2 cup steamed red rice.',
    suitableDiseaseConditions: 'Anemia, Postpartum Recovery, General Weakness (Non-Vegetarian)',
    suitableWomensHealthStage: 'Anemia, Postpartum',
  },
  {
    id: 75,
    title: 'Ayurvedic Spiced Masala Tea (Adrak Elaichi Chai)',
    description:
      'Traditional warming Indian milk tea brewed with crushed fresh ginger, green cardamom, Ceylon cinnamon, and organic jaggery.',
    mealType: 'EVENING_SNACK',
    suitableDosha: 'KAPHA',
    suitableSeason: 'SHISHIRA',
    prepTimeMins: 8,
    prepTimeNote: '8 minutes',
    costPerServingInr: 18.0,
    calories: 86.0,
    proteinGrams: 3.3,
    carbsGrams: 9.8,
    fatGrams: 4.1,
    fiberGrams: 0.2,
    ironMg: 0.6,
    calciumMg: 125.0,
    dietType: 'Vegetarian',
    isGlutenFree: true,
    isDairyFree: false,
    isNutFree: true,
    keyIngredients: [
      'A2 Cow Milk â€“ 100 ml',
      'Clean Drinking Water â€“ 100 ml',
      'Assam Black Tea Leaves â€“ 1 tsp (strained)',
      'Fresh Ginger (Adrak) â€“ 4 g (crushed)',
      'Green Cardamom (Elaichi) â€“ 2 crushed pods',
      'Ceylon Cinnamon â€“ small pinch',
      'Organic Jaggery â€“ 1 tsp (5 g)',
    ],
    whyRecommended:
      'Fresh ginger and cardamom temper the astringency of black tea while kindling digestive fire (Agni) and relieving Kapha sluggishness in cool weather.',
    safetyInformation:
      'Limit to 1â€“2 small cups daily and avoid on an empty stomach if prone to acidity/GERD. Use A2 dairy or unsweetened almond/oat milk if dairy-sensitive.',
    instructions:
      '1. Simmer crushed fresh ginger, cardamom pods, and cinnamon in 100 ml water for 3 minutes until aromatic.\n2. Add 1 tsp black tea leaves and simmer gently for 1â€“2 minutes.\n3. Pour in 100 ml A2 milk, bring to one gentle boil, remove from heat, stir in jaggery, strain, and serve warm.',
    suitableDiseaseConditions: 'Low Energy, Cold & Congestion, Mild Kapha Sluggishness',
    suitableWomensHealthStage: 'Menstruation, Menopause',
  },
  {
    id: 76,
    title: 'Warm Cardamom & Cinnamon Hot Coffee',
    description:
      'Aromatic hot coffee decoction blended with steamed milk, crushed green cardamom, and Ceylon cinnamon for balanced warmth.',
    mealType: 'EVENING_SNACK',
    suitableDosha: 'KAPHA',
    suitableSeason: 'HEMANTA',
    prepTimeMins: 6,
    prepTimeNote: '6 minutes',
    costPerServingInr: 25.0,
    calories: 120.0,
    proteinGrams: 4.9,
    carbsGrams: 12.2,
    fatGrams: 6.2,
    fiberGrams: 0.3,
    ironMg: 0.5,
    calciumMg: 182.0,
    dietType: 'Vegetarian',
    isGlutenFree: true,
    isDairyFree: false,
    isNutFree: true,
    keyIngredients: [
      'Roasted Coffee Decoction / Powder â€“ 1 tsp (2.5 g)',
      'Steamed A2 Cow Milk â€“ 150 ml',
      'Hot Water â€“ 50 ml',
      'Green Cardamom Powder â€“ Â¼ tsp',
      'Ceylon Cinnamon â€“ 1 pinch',
      'Organic Jaggery / Coconut Sugar â€“ 1 tsp (5 g)',
    ],
    whyRecommended:
      'Traditional Middle Eastern and South Indian spice pairing: green cardamom helps buffer caffeine acidity and keeps the brew warming yet gentle for Kapha mornings or afternoons.',
    safetyInformation:
      'Consume in moderation (1 cup daily before 4 PM to protect sleep). Avoid on an empty stomach or during active GERD, severe Pitta aggravation, or anxiety.',
    instructions:
      '1. Brew 1 tsp coffee powder in 50 ml hot water (or prepare fresh filter decoction).\n2. Warm 150 ml milk with crushed cardamom and a pinch of cinnamon.\n3. Combine the warm spiced milk, coffee decoction, and 1 tsp jaggery; whisk lightly and serve hot.',
    suitableDiseaseConditions: 'Mild Fatigue, Kapha Lethargy, Focus Support',
    suitableWomensHealthStage: 'Menopause',
  },
  {
    id: 77,
    title: 'Chilled Cardamom & Jaggery Cold Coffee',
    description:
      'Smooth cold coffee blended with chilled milk, aromatic green cardamom, and unrefined jaggery syrup for cooling summer refreshment.',
    mealType: 'EVENING_SNACK',
    suitableDosha: 'PITTA',
    suitableSeason: 'GRISHMA',
    prepTimeMins: 5,
    prepTimeNote: '5 minutes',
    costPerServingInr: 32.0,
    calories: 148.0,
    proteinGrams: 5.9,
    carbsGrams: 15.6,
    fatGrams: 7.4,
    fiberGrams: 0.2,
    ironMg: 0.7,
    calciumMg: 218.0,
    dietType: 'Vegetarian',
    isGlutenFree: true,
    isDairyFree: false,
    isNutFree: true,
    keyIngredients: [
      'Cooled Coffee Decoction â€“ 30 ml',
      'Chilled A2 Cow Milk â€“ 180 ml',
      'Green Cardamom Powder â€“ Â¼ tsp',
      'Organic Jaggery / Date Syrup â€“ 1.5 tsp (7 g)',
      'Ice Cubes â€“ 2â€“3 cubes (optional)',
    ],
    whyRecommended:
      'Sweet milk, cardamom, and unrefined jaggery cool summer Pitta heat better than refined sugar syrups while providing calcium and afternoon refreshment.',
    safetyInformation:
      'Best enjoyed moderately chilled (rather than ice-cold) in warm summer afternoons. Avoid if experiencing Kapha congestion, weak digestion (Mandagni), or GERD.',
    instructions:
      '1. Dissolve jaggery syrup and cardamom powder into 30 ml cooled coffee decoction.\n2. Blend briefly with 180 ml chilled milk until frothy.\n3. Pour over 2â€“3 ice cubes in a tall glass and sip slowly.',
    suitableDiseaseConditions: 'Summer Heat Fatigue (Pitta), Occasional Refreshment',
    suitableWomensHealthStage: 'Menopause',
  },
  // =========================================================================
  // WOMEN'S HEALTH MODULE RECIPES (Menstruation, PCOS, Pregnancy, Postpartum, Menopause)
  // =========================================================================
  {
    id: 101,
    title: 'Warm Sprouted Ragi & Jaggery Porridge with Soaked Almonds',
    description: 'Iron- and calcium-rich sprouted finger millet porridge lightly sweetened with organic jaggery and topped with peeled soaked almonds for gentle menstrual nourishment.',
    mealType: 'BREAKFAST',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'HEMANTA',
    prepTimeMins: 10,
    costPerServingInr: 35.0,
    calories: 280.0,
    proteinGrams: 7.8,
    carbsGrams: 50.4,
    fatGrams: 5.5,
    ironMg: 4.5,
    keyIngredients: ['Sprouted Ragi Flour', 'Organic Jaggery', 'Soaked Almonds', 'Cardamom'],
    instructions:
      '1. Whisk 3 tbsp sprouted ragi flour in 1 cup water or milk without lumps.\n2. Cook on low heat for 5â€“6 minutes while stirring until smooth and glossy.\n3. Stir in 1 tbsp grated jaggery, a pinch of cardamom, and top with 5 peeled sliced almonds.',
    suitableDiseaseConditions: 'Anemia, Iron Deficiency, Bone Weakness',
    suitableWomensHealthStage: 'Menstruation, Menopause',
  },
  {
    id: 102,
    title: 'Soaked Black Raisin (Munakka) & Warm Cumin-Fennel Infusion',
    description: 'Traditional Rakta-Poshan morning elixir combining iron-rich soaked black raisins with a soothing warm cumin and fennel seed infusion.',
    mealType: 'EARLY_MORNING',
    suitableDosha: 'VATA_PITTA',
    suitableSeason: 'SHARAD',
    prepTimeMins: 5,
    costPerServingInr: 25.0,
    calories: 105.0,
    proteinGrams: 1.3,
    carbsGrams: 26.0,
    fatGrams: 0.2,
    ironMg: 2.1,
    keyIngredients: ['Black Raisins (Munakka)', 'Cumin Seeds', 'Fennel Seeds', 'Warm Water'],
    instructions:
      '1. Soak 10 black raisins (munakka) overnight in 1/2 cup clean water.\n2. In the morning, boil 1/2 tsp cumin seeds and 1/2 tsp fennel seeds in 1 cup water for 3 minutes and strain.\n3. Chew the soaked raisins well and sip the warm cumin-fennel infusion.',
    suitableDiseaseConditions: 'Anemia, Menstrual Cramps, Bloating',
    suitableWomensHealthStage: 'Menstruation, Pregnancy',
  },
  {
    id: 103,
    title: 'Palak Moong Dal with Cumin Ghee Tadka & Red Rice / Jowar Roti',
    description: 'Bioavailable plant-iron spinach and yellow moong dal finished with cumin-ghee tadka, paired with red rice or jowar roti and lemon kachumber.',
    mealType: 'LUNCH',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'VASANTA',
    prepTimeMins: 25,
    costPerServingInr: 55.0,
    calories: 440.0,
    proteinGrams: 16.8,
    carbsGrams: 67.2,
    fatGrams: 9.8,
    ironMg: 6.2,
    keyIngredients: ['Yellow Moong Dal', 'Fresh Spinach (Palak)', 'A2 Cow Ghee', 'Cumin Seeds', 'Red Rice or Jowar Roti'],
    instructions:
      '1. Pressure cook 1/2 cup yellow moong dal with turmeric and chopped spinach until soft.\n2. Prepare a light tadka in 1 tsp A2 cow ghee with cumin seeds and a pinch of hing.\n3. Serve warm with steamed red rice or 2 jowar rotis and fresh lemon-dressed cucumber salad.',
    suitableDiseaseConditions: 'Anemia, Fatigue, Digestive Sensitivity',
    suitableWomensHealthStage: 'Menstruation, Postpartum',
  },
  {
    id: 104,
    title: 'Roasted Makhana (Foxnuts) with Turmeric & Himalayan Pink Salt',
    description: 'Light, crisp dry-roasted lotus seeds seasoned with anti-inflammatory turmeric and mineral-rich Himalayan pink salt.',
    mealType: 'EVENING_SNACK',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'SHISHIRA',
    prepTimeMins: 8,
    costPerServingInr: 30.0,
    calories: 145.0,
    proteinGrams: 3.9,
    carbsGrams: 28.9,
    fatGrams: 1.5,
    ironMg: 1.2,
    keyIngredients: ['Phool Makhana (Foxnuts)', 'A2 Cow Ghee', 'Turmeric', 'Himalayan Pink Salt'],
    instructions:
      '1. Heat 1/2 tsp ghee in a heavy pan on low flame.\n2. Add 1 bowl (30g) makhana and dry-roast for 5â€“6 minutes until crunchy.\n3. Sprinkle 1/4 tsp turmeric and a pinch of pink salt; toss well and serve warm.',
    suitableDiseaseConditions: 'PCOS, Diabetes, Weight Management',
    suitableWomensHealthStage: 'Menstruation, Pregnancy, Menopause',
  },
  {
    id: 105,
    title: 'Comforting Moong Dal & Bottle Gourd (Lauki) Khichdi with Pure Cow Ghee',
    description: 'Gentle, easily digestible one-pot moong dal and bottle gourd khichdi tempered with cumin and pure cow ghee.',
    mealType: 'DINNER',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'VARSHA',
    prepTimeMins: 20,
    costPerServingInr: 45.0,
    calories: 325.0,
    proteinGrams: 12.6,
    carbsGrams: 54.0,
    fatGrams: 6.0,
    ironMg: 2.8,
    keyIngredients: ['Split Moong Dal', 'Rice', 'Bottle Gourd (Lauki)', 'A2 Cow Ghee', 'Cumin'],
    instructions:
      '1. Rinse 1/3 cup rice and 1/3 cup yellow moong dal.\n2. Cook with 1 cup diced bottle gourd, turmeric, and 2.5 cups water until soft.\n3. Finish with 1 tsp pure cow ghee and roasted cumin.',
    suitableDiseaseConditions: 'GERD, Bloating, Indigestion',
    suitableWomensHealthStage: 'Menstruation, Postpartum, Pregnancy',
  },
  {
    id: 106,
    title: 'Sprouted Moong & Methi Chilla with Fresh Mint Coriander Chutney',
    description: 'High-protein, low-glycemic savory crepes made from sprouted green moong and fenugreek leaves.',
    mealType: 'BREAKFAST',
    suitableDosha: 'PITTA_KAPHA',
    suitableSeason: 'VASANTA',
    prepTimeMins: 15,
    costPerServingInr: 40.0,
    calories: 250.0,
    proteinGrams: 14.5,
    carbsGrams: 34.0,
    fatGrams: 5.5,
    ironMg: 3.4,
    keyIngredients: ['Sprouted Green Moong', 'Fresh Methi Leaves', 'Ginger', 'Mint-Coriander Chutney'],
    instructions:
      '1. Blend soaked/sprouted green moong with ginger, green chili, and water into a smooth batter.\n2. Fold in finely chopped fresh methi leaves and salt.\n3. Cook thin chillas on a lightly greased tawa and serve with fresh mint-coriander chutney.',
    suitableDiseaseConditions: 'PCOS, Insulin Resistance, Diabetes',
    suitableWomensHealthStage: 'PCOS',
  },
  {
    id: 107,
    title: 'Warm Ceylon Cinnamon Infusion with 4 Soaked Walnuts & 1 tbsp Flaxseed Powder',
    description: 'Metabolic-supportive mid-morning infusion paired with omega-3 rich soaked walnuts and freshly ground flaxseed.',
    mealType: 'EARLY_MORNING',
    suitableDosha: 'VATA_KAPHA',
    suitableSeason: 'HEMANTA',
    prepTimeMins: 5,
    costPerServingInr: 35.0,
    calories: 135.0,
    proteinGrams: 3.8,
    carbsGrams: 4.5,
    fatGrams: 11.5,
    ironMg: 1.1,
    keyIngredients: ['Ceylon Cinnamon Stick', 'Soaked Walnuts', 'Ground Flaxseed', 'Warm Water'],
    instructions:
      '1. Steep 1 small Ceylon cinnamon stick in 1 cup hot water for 5 minutes.\n2. Stir in 1 tbsp freshly ground flaxseed powder or take alongside.\n3. Pair with 4 peeled soaked walnut halves.',
    suitableDiseaseConditions: 'PCOS, Insulin Resistance, High Cholesterol',
    suitableWomensHealthStage: 'PCOS',
  },
  {
    id: 108,
    title: 'Ancient Barley (Jav) & Mixed Vegetable Khichdi with Low-Fat Curd',
    description: 'Low-GI, beta-glucan rich barley khichdi cooked with seasonal vegetables and served with probiotic low-fat curd.',
    mealType: 'LUNCH',
    suitableDosha: 'PITTA_KAPHA',
    suitableSeason: 'VASANTA',
    prepTimeMins: 25,
    costPerServingInr: 50.0,
    calories: 380.0,
    proteinGrams: 14.2,
    carbsGrams: 62.0,
    fatGrams: 7.0,
    ironMg: 3.1,
    keyIngredients: ['Pearl Barley (Jav)', 'Yellow Moong Dal', 'Carrots & Peas', 'Low-Fat Curd'],
    instructions:
      '1. Soak 1/2 cup barley for 30 minutes, then pressure cook with 1/4 cup moong dal, diced vegetables, turmeric, and cumin.\n2. Cook until tender and fluffy.\n3. Serve warm alongside a small bowl of fresh low-fat curd.',
    suitableDiseaseConditions: 'PCOS, Diabetes, Obesity',
    suitableWomensHealthStage: 'PCOS',
  },
  {
    id: 109,
    title: 'Boiled Kala Chana Chaat with Cucumber, Tomato & Lemon Juice',
    description: 'High-fibre, slow-digesting black chickpea chaat tossed with crisp cucumber, tomato, roasted cumin, and lemon juice.',
    mealType: 'EVENING_SNACK',
    suitableDosha: 'PITTA_KAPHA',
    suitableSeason: 'HEMANTA',
    prepTimeMins: 10,
    costPerServingInr: 30.0,
    calories: 175.0,
    proteinGrams: 9.2,
    carbsGrams: 28.0,
    fatGrams: 2.5,
    ironMg: 3.2,
    keyIngredients: ['Boiled Kala Chana', 'Cucumber', 'Tomato', 'Lemon Juice', 'Roasted Cumin'],
    instructions:
      '1. Toss 1 cup boiled black chickpeas with finely chopped cucumber, tomato, and fresh coriander.\n2. Season with roasted cumin powder, black salt, and fresh lemon juice.\n3. Serve immediately as a protein-rich snack.',
    suitableDiseaseConditions: 'PCOS, Diabetes, Anemia',
    suitableWomensHealthStage: 'PCOS',
  },
  {
    id: 110,
    title: 'Steamed Tofu / Paneer Tikka with SautÃ©ed French Beans & Carrots',
    description: 'Light, high-protein evening meal of herb-marinated grilled tofu or paneer paired with lightly sautÃ©ed green beans and carrots.',
    mealType: 'DINNER',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'SHARAD',
    prepTimeMins: 20,
    costPerServingInr: 65.0,
    calories: 310.0,
    proteinGrams: 21.0,
    carbsGrams: 18.0,
    fatGrams: 16.5,
    ironMg: 2.6,
    keyIngredients: ['Tofu or Low-Fat Paneer', 'French Beans', 'Carrots', 'Turmeric & Ajwain'],
    instructions:
      '1. Marinate tofu or paneer cubes with yogurt/lemon, turmeric, cumin, and ajwain for 10 minutes.\n2. Pan-sear or steam-grill until lightly golden.\n3. Serve with French beans and carrots sautÃ©ed lightly with garlic and black pepper.',
    suitableDiseaseConditions: 'PCOS, Diabetes, High Protein Need',
    suitableWomensHealthStage: 'PCOS, Menopause',
  },
  {
    id: 111,
    title: 'Warm Cardamom Milk with Dry Roasted Poha / Suji Upma & Steamed Peas',
    description: 'Gentle prenatal breakfast pairing warm cardamom-infused milk with light, easy-to-digest roasted poha or suji upma and green peas.',
    mealType: 'BREAKFAST',
    suitableDosha: 'VATA_PITTA',
    suitableSeason: 'SHARAD',
    prepTimeMins: 15,
    costPerServingInr: 45.0,
    calories: 340.0,
    proteinGrams: 11.2,
    carbsGrams: 54.0,
    fatGrams: 8.5,
    ironMg: 2.4,
    keyIngredients: ['Flattened Rice (Poha) or Suji', 'Green Peas', 'Pasteurized Milk', 'Cardamom'],
    instructions:
      '1. Dry roast poha or suji lightly; temper mustard seeds, curry leaves, and steamed green peas in 1 tsp ghee.\n2. Simmer briefly with warm water until soft.\n3. Serve alongside 1 cup warm pasteurized milk flavored with crushed green cardamom.',
    suitableDiseaseConditions: 'Pregnancy Nausea, Mild Acidity',
    suitableWomensHealthStage: 'Pregnancy',
  },
  {
    id: 112,
    title: 'Fresh Coconut Water & Sweet Seasonal Fruit Plate (Pomegranate & Sweet Lime)',
    description: 'Hydrating electrolyte-rich coconut water paired with vitamin C and folate-rich pomegranate and sweet lime.',
    mealType: 'EARLY_MORNING',
    suitableDosha: 'VATA_PITTA',
    suitableSeason: 'GRISHMA',
    prepTimeMins: 5,
    costPerServingInr: 50.0,
    calories: 145.0,
    proteinGrams: 2.4,
    carbsGrams: 34.0,
    fatGrams: 0.5,
    ironMg: 0.8,
    keyIngredients: ['Tender Coconut Water', 'Pomegranate Arils', 'Sweet Lime (Mosambi)'],
    instructions:
      '1. Peel and segment fresh sweet lime and deseed 1/2 cup pomegranate arils.\n2. Serve fresh alongside 1 glass of natural tender coconut water.',
    suitableDiseaseConditions: 'Dehydration, Morning Sickness',
    suitableWomensHealthStage: 'Pregnancy',
  },
  {
    id: 113,
    title: 'Wholesome Moong Dal Khichdi with Mixed Veggies, Desi Ghee & Fresh Curd',
    description: 'Balanced maternal lunch combining complete grain-legume amino acids, seasonal vegetables, A2 ghee, and probiotic curd.',
    mealType: 'LUNCH',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'VARSHA',
    prepTimeMins: 25,
    costPerServingInr: 55.0,
    calories: 460.0,
    proteinGrams: 16.5,
    carbsGrams: 72.0,
    fatGrams: 11.2,
    ironMg: 3.5,
    keyIngredients: ['Rice', 'Yellow Moong Dal', 'Carrots & Bottle Gourd', 'Desi Ghee', 'Fresh Curd'],
    instructions:
      '1. Pressure cook rice, yellow moong dal, and finely chopped carrots and bottle gourd with turmeric.\n2. Top with 1 tsp pure desi ghee and cumin.\n3. Serve warm with 1 small bowl of fresh homemade curd.',
    suitableDiseaseConditions: 'Pregnancy Nutrition, Gentle Digestion',
    suitableWomensHealthStage: 'Pregnancy, Postpartum',
  },
  {
    id: 114,
    title: 'Roasted Makhana with 5 Soaked Almonds & 2 Soft Medjool Dates',
    description: 'Nourishing afternoon snack delivering natural iron, potassium, vitamin E, and clean energy.',
    mealType: 'EVENING_SNACK',
    suitableDosha: 'VATA_PITTA',
    suitableSeason: 'HEMANTA',
    prepTimeMins: 8,
    costPerServingInr: 45.0,
    calories: 215.0,
    proteinGrams: 5.1,
    carbsGrams: 36.0,
    fatGrams: 6.0,
    ironMg: 1.8,
    keyIngredients: ['Phool Makhana', 'Soaked Almonds', 'Medjool Dates'],
    instructions:
      '1. Dry-roast 1 bowl makhana until crisp.\n2. Pair with 5 peeled soaked almonds and 2 soft pitted Medjool dates.',
    suitableDiseaseConditions: 'Fatigue, Anemia',
    suitableWomensHealthStage: 'Pregnancy, Menstruation',
  },
  {
    id: 115,
    title: 'Soft Whole Wheat Chapati with Mild Lauki-Chana Dal Curry',
    description: 'Soothing evening meal pairing soft whole wheat phulkas with hydrating bottle gourd and protein-rich chana dal curry.',
    mealType: 'DINNER',
    suitableDosha: 'VATA_PITTA',
    suitableSeason: 'SHARAD',
    prepTimeMins: 25,
    costPerServingInr: 45.0,
    calories: 375.0,
    proteinGrams: 13.8,
    carbsGrams: 62.0,
    fatGrams: 7.5,
    ironMg: 3.4,
    keyIngredients: ['Whole Wheat Flour', 'Bottle Gourd (Lauki)', 'Chana Dal', 'Cumin & Coriander'],
    instructions:
      '1. Pressure cook soaked chana dal with cubed bottle gourd, turmeric, and mild coriander powder.\n2. Temper lightly with cumin and ghee.\n3. Serve hot with 2 soft whole wheat chapatis.',
    suitableDiseaseConditions: 'Acidity, Constipation',
    suitableWomensHealthStage: 'Pregnancy',
  },
  {
    id: 116,
    title: 'Warm Spiced Broken Wheat (Dalia) Porridge with A2 Ghee & Crushed Almonds',
    description: 'Restorative Sutika breakfast porridge cooked gently with broken wheat, A2 ghee, cardamom, and crushed almonds.',
    mealType: 'BREAKFAST',
    suitableDosha: 'VATA',
    suitableSeason: 'HEMANTA',
    prepTimeMins: 18,
    costPerServingInr: 40.0,
    calories: 330.0,
    proteinGrams: 9.2,
    carbsGrams: 52.0,
    fatGrams: 9.5,
    ironMg: 2.5,
    keyIngredients: ['Broken Wheat (Dalia)', 'A2 Cow Ghee', 'Crushed Almonds', 'Cardamom'],
    instructions:
      '1. Roast 1/2 cup broken wheat in 1 tsp A2 ghee for 3 minutes until fragrant.\n2. Add 2 cups water or milk and simmer until soft.\n3. Garnish with crushed soaked almonds and a pinch of cardamom.',
    suitableDiseaseConditions: 'Postpartum Recovery, Vata Imbalance',
    suitableWomensHealthStage: 'Postpartum',
  },
  {
    id: 117,
    title: 'Warm Roasted Cumin & Fennel Seed Water with 1 Small Traditional Gond Ladoo',
    description: 'Digestive-supporting warm cumin-fennel water paired with a small portion-controlled traditional edible-gum and nut ladoo.',
    mealType: 'EARLY_MORNING',
    suitableDosha: 'VATA',
    suitableSeason: 'SHISHIRA',
    prepTimeMins: 5,
    costPerServingInr: 40.0,
    calories: 170.0,
    proteinGrams: 3.1,
    carbsGrams: 22.0,
    fatGrams: 7.8,
    ironMg: 1.4,
    keyIngredients: ['Roasted Cumin', 'Fennel Seeds', 'Gond Ladoo (Edible Gum, Wheat, Nuts, Ghee)'],
    instructions:
      '1. Steep 1/2 tsp roasted cumin and 1/2 tsp fennel in 1 cup hot water for 4 minutes and strain.\n2. Enjoy warm alongside 1 small homemade gond ladoo.',
    suitableDiseaseConditions: 'Postpartum Recovery, Lactation Support',
    suitableWomensHealthStage: 'Postpartum',
  },
  {
    id: 118,
    title: 'Soft Moong Dal & Rice Khichdi with Boiled Garlic Tadka & Stewed Bottle Gourd',
    description: 'Warm, gentle postpartum lunch supporting gut comfort and steady maternal energy.',
    mealType: 'LUNCH',
    suitableDosha: 'VATA',
    suitableSeason: 'VARSHA',
    prepTimeMins: 25,
    costPerServingInr: 50.0,
    calories: 430.0,
    proteinGrams: 15.2,
    carbsGrams: 70.0,
    fatGrams: 9.2,
    ironMg: 3.2,
    keyIngredients: ['Yellow Moong Dal', 'Rice', 'Garlic', 'Bottle Gourd', 'A2 Cow Ghee'],
    instructions:
      '1. Cook soft moong dal and rice khichdi with stewed bottle gourd and turmeric.\n2. Prepare a mild ghee tadka with crushed garlic and cumin.\n3. Drizzle over khichdi and serve warm.',
    suitableDiseaseConditions: 'Postpartum Recovery, Bloating',
    suitableWomensHealthStage: 'Postpartum',
  },
  {
    id: 119,
    title: 'Warm Turmeric Spiced Milk with Pinch of Nutmeg & Roasted Makhana',
    description: 'Calming evening nourishment with warm turmeric-nutmeg milk and crisp roasted foxnuts.',
    mealType: 'EVENING_SNACK',
    suitableDosha: 'VATA_PITTA',
    suitableSeason: 'SHISHIRA',
    prepTimeMins: 8,
    costPerServingInr: 40.0,
    calories: 210.0,
    proteinGrams: 8.4,
    carbsGrams: 24.0,
    fatGrams: 8.5,
    ironMg: 1.0,
    keyIngredients: ['Milk or Almond Milk', 'Turmeric', 'Nutmeg Pinch', 'Roasted Makhana'],
    instructions:
      '1. Simmer 1 cup milk with 1/4 tsp turmeric and a tiny pinch of nutmeg for 3 minutes.\n2. Serve warm with a small bowl of dry-roasted makhana.',
    suitableDiseaseConditions: 'Sleep Continuity, Postpartum Fatigue',
    suitableWomensHealthStage: 'Postpartum, Menopause',
  },
  {
    id: 126,
    title: 'Light Masoor Dal Soup with Steamed Carrots & Soft Phulka with Ghee',
    description: 'Iron-rich red lentil soup paired with tender steamed carrots and soft ghee-brushed phulkas.',
    mealType: 'DINNER',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'HEMANTA',
    prepTimeMins: 20,
    costPerServingInr: 45.0,
    calories: 340.0,
    proteinGrams: 14.5,
    carbsGrams: 54.0,
    fatGrams: 6.8,
    ironMg: 4.1,
    keyIngredients: ['Red Lentils (Masoor Dal)', 'Carrots', 'Whole Wheat Phulka', 'A2 Cow Ghee'],
    instructions:
      '1. Simmer 1/2 cup masoor dal with diced carrots, ginger, and turmeric until smooth.\n2. Season with roasted cumin and black pepper.\n3. Serve hot with 1â€“2 soft phulkas brushed with ghee.',
    suitableDiseaseConditions: 'Anemia, Postpartum Recovery',
    suitableWomensHealthStage: 'Postpartum',
  },
  {
    id: 120,
    title: 'Sprouted Ragi & Sesame (Til) Dosa with Fresh Coconut Coriander Chutney',
    description: 'Calcium-dense breakfast crepes made from sprouted finger millet and white sesame seeds for bone mineral density.',
    mealType: 'BREAKFAST',
    suitableDosha: 'VATA_PITTA',
    suitableSeason: 'HEMANTA',
    prepTimeMins: 15,
    costPerServingInr: 40.0,
    calories: 260.0,
    proteinGrams: 7.2,
    carbsGrams: 42.0,
    fatGrams: 6.5,
    ironMg: 3.6,
    keyIngredients: ['Sprouted Ragi Flour', 'White Sesame Seeds', 'Fresh Coconut', 'Coriander'],
    instructions:
      '1. Whisk sprouted ragi flour with water, cumin, and 1 tbsp lightly toasted sesame seeds into a thin dosa batter.\n2. Cook crisp dosas on a hot tawa with a few drops of sesame oil or ghee.\n3. Serve with fresh coconut-coriander chutney.',
    suitableDiseaseConditions: 'Osteoporosis Risk, Bone Health',
    suitableWomensHealthStage: 'Menopause',
  },
  {
    id: 121,
    title: 'Cooling Fennel (Saunf) & Coriander Seed Infusion with 5 Soaked Almonds',
    description: 'Pitta-soothing herbal seed infusion paired with vitamin E-rich peeled soaked almonds.',
    mealType: 'EARLY_MORNING',
    suitableDosha: 'PITTA',
    suitableSeason: 'GRISHMA',
    prepTimeMins: 5,
    costPerServingInr: 25.0,
    calories: 60.0,
    proteinGrams: 1.8,
    carbsGrams: 3.5,
    fatGrams: 4.5,
    ironMg: 0.6,
    keyIngredients: ['Fennel Seeds (Saunf)', 'Coriander Seeds', 'Soaked Almonds'],
    instructions:
      '1. Steep 1/2 tsp crushed fennel and 1/2 tsp coriander seeds in 200ml warm or room-temperature water.\n2. Strain and sip alongside 5 peeled soaked almonds.',
    suitableDiseaseConditions: 'Hot Flashes, Acidity',
    suitableWomensHealthStage: 'Menopause',
  },
  {
    id: 122,
    title: 'Tofu / Paneer Curry with SautÃ©ed Palak & 2 Multigrain Jowar Rotis',
    description: 'Protein- and calcium-rich tofu or paneer curry with iron-dense spinach and 2 fiber-rich jowar rotis.',
    mealType: 'LUNCH',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'SHARAD',
    prepTimeMins: 25,
    costPerServingInr: 65.0,
    calories: 390.0,
    proteinGrams: 17.5,
    carbsGrams: 48.0,
    fatGrams: 12.0,
    ironMg: 4.8,
    keyIngredients: ['Tofu or Paneer', 'Spinach (Palak)', 'Jowar Flour', 'Cumin & Garlic'],
    instructions:
      '1. SautÃ© chopped spinach with garlic and cumin, then simmer with cubed tofu or paneer in a light tomato-herb gravy.\n2. Prepare 2 fresh jowar rotis on a tawa.\n3. Serve hot with crisp cucumber slices.',
    suitableDiseaseConditions: 'Osteoporosis Risk, Sarcopenia Prevention',
    suitableWomensHealthStage: 'Menopause, PCOS',
  },
  {
    id: 123,
    title: 'Fresh Pomegranate & Roasted Pumpkin/Sunflower Seed Trail Bowl',
    description: 'Antioxidant-rich pomegranate arils paired with zinc- and magnesium-dense roasted pumpkin and sunflower seeds.',
    mealType: 'EVENING_SNACK',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'VASANTA',
    prepTimeMins: 5,
    costPerServingInr: 40.0,
    calories: 165.0,
    proteinGrams: 5.4,
    carbsGrams: 18.0,
    fatGrams: 8.2,
    ironMg: 2.0,
    keyIngredients: ['Pomegranate Arils', 'Roasted Pumpkin Seeds', 'Sunflower Seeds'],
    instructions:
      '1. Combine 1 cup fresh pomegranate arils with 1 tbsp roasted pumpkin and sunflower seeds.\n2. Toss lightly with a pinch of black salt or chaat masala if desired.',
    suitableDiseaseConditions: 'Heart Health, Bone Health',
    suitableWomensHealthStage: 'Menopause, Menstruation',
  },
  {
    id: 124,
    title: 'Light Vegetable & Moong Dal Soup with 1 Soft Besan Chilla',
    description: 'Easy-to-digest evening soup packed with seasonal vegetables and yellow moong, paired with a savory besan chilla.',
    mealType: 'DINNER',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'VARSHA',
    prepTimeMins: 20,
    costPerServingInr: 40.0,
    calories: 295.0,
    proteinGrams: 14.0,
    carbsGrams: 42.0,
    fatGrams: 7.2,
    ironMg: 3.1,
    keyIngredients: ['Yellow Moong Dal', 'Mixed Vegetables', 'Besan (Gram Flour)', 'Ajwain'],
    instructions:
      '1. Simmer 1/3 cup yellow moong dal with carrots, bottle gourd, and ginger into a warm soup.\n2. Whisk besan with ajwain, turmeric, and water to cook 1 thin savory chilla.\n3. Serve warm together for a light dinner.',
    suitableDiseaseConditions: 'Sleep Continuity, Gentle Digestion',
    suitableWomensHealthStage: 'Menopause, PCOS',
  },
];
