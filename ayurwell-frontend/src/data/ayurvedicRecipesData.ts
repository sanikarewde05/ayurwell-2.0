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
  { weightGrams: 2.5, kcalPer100g: 899.0, proteinPer100g: 0.0, carbsPer100g: 0.0, fatPer100g: 99.5, fiberPer100g: 0.0, ironPer100g: 0.0 }, // IFCT-F001: Optional A2 Cow Ghee (½ tsp)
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
  buildRagiPorridgeVariant('Fortified Almond Milk (240 ml) + ½ tsp Ghee', 240.0, 2.5),
  buildRagiPorridgeVariant('Fortified Almond Milk (240 ml), No Ghee', 240.0, 0.0),
  buildRagiPorridgeVariant('Water (240 ml) + ½ tsp Ghee', 0.0, 2.5),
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
    keyIngredients: [
      '1 teaspoon (approximately 3.7 g) whole methi seeds',
      '1 glass of clean drinking water',
    ],
    whyRecommended:
      'Traditionally used in Ayurveda, methi seeds are valued for their warming properties and digestive support. They contain soluble fibre that may support digestion and healthy blood glucose levels. Some studies suggest potential benefits for blood sugar and cholesterol management, although further research is needed.',
    safetyInformation:
      'People taking diabetes medication should consult a healthcare professional before consuming fenugreek regularly, as it may lower blood glucose. Avoid medicinal quantities during pregnancy.',
    instructions:
      '1. Rinse 1 teaspoon of whole methi seeds and soak them in one glass of clean drinking water overnight.\n2. In the morning, gently warm the soaking water until lukewarm. Do not boil it.\n3. Chew the softened seeds thoroughly and drink the lukewarm soaking water.',
    suitableDiseaseConditions:
      'Type 2 Diabetes – potential dietary support, not treatment; PCOS – limited evidence for specific benefits; High Cholesterol – preliminary evidence suggests potential benefits; Obesity – may be included in a balanced diet but is not a weight-loss treatment.',
    suitableWomensHealthStage:
      'PCOS – limited evidence; Menopause – insufficient evidence for specific benefits.',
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
    keyIngredients: [
      '6 black raisins (Munakka) – approximately 10 g',
      '4 whole almonds (Vatama) – approximately 5 g',
      'Clean drinking water',
    ],
    whyRecommended:
      'Traditionally used in Ayurveda, Draksha (raisins) is valued for its nourishing and cooling properties. Almonds provide healthy fats, plant-based protein and vitamin E. Together, they offer energy and some dietary fibre as part of a balanced diet.',
    safetyInformation:
      'This recipe is a general nutritional snack and is not a substitute for medical treatment. People with almond allergies should avoid it. Individuals with diabetes should consider the carbohydrate content when planning their meals.',
    instructions:
      '1. Wash 6 black raisins (Munakka) and 4 whole almonds separately using clean drinking water.\n2. Soak both separately in clean drinking water overnight.\n3. In the morning, peel the almond skins if preferred.\n4. Consume the softened raisins and almonds slowly. Drinking the raisin-soaking water is optional.',
    suitableDiseaseConditions:
      'Anaemia – Provides a small amount of dietary iron but is not an anaemia treatment; GERD – Individual tolerance varies; avoid if it triggers symptoms; Hypertension – Can fit into a balanced diet; Constipation – Provides a small amount of dietary fibre.',
    suitableWomensHealthStage:
      'Anaemia – General nutritional support only; Pregnancy – Can be consumed as ordinary food if tolerated and there are no allergies; Menstruation – General nutritional snack; no proven specific menstrual benefit.',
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
    keyIngredients: [
      '1 medium fresh Indian gooseberry (Amla/Amalaki), approximately 35 g',
      '5–6 fresh mint leaves (Pudina)',
      '1 pinch roasted cumin powder (Jeera)',
      '1 glass clean drinking water',
    ],
    whyRecommended:
      'Fresh Amla (Amalaki) is traditionally valued in Ayurveda for its cooling and rejuvenating properties. It is naturally rich in Vitamin C, which supports immune function and helps the body absorb non-haem iron from plant-based foods. Mint provides freshness, while roasted cumin adds flavour and is traditionally used in digestive preparations.',
    safetyInformation:
      'People with acid reflux may find amla or mint irritating. Individuals taking glucose-lowering medication should consult a healthcare professional before regularly using amla in medicinal quantities.',
    instructions:
      '1. Wash one medium fresh amla thoroughly and remove its seed.\n2. Add the deseeded amla, 5–6 fresh mint leaves and one glass of clean drinking water to a blender.\n3. Blend until smooth.\n4. Strain if preferred and add a small pinch of roasted cumin powder (note: keeping the pulp preserves full dietary fibre, whereas straining reduces fibre).\n5. Serve fresh. Avoid using boiling water.',
    suitableDiseaseConditions:
      'Anaemia – Vitamin C supports the absorption of non-haem iron from plant-based foods; Diabetes – Can be included in a balanced diet but is not a diabetes treatment; High Cholesterol – Preliminary research exists on amla supplements, but benefits from this drink are not established; Fatty Liver – Insufficient evidence to claim a treatment benefit.',
    suitableWomensHealthStage:
      'Anaemia – Supports dietary iron absorption; PCOS – Can be included in a balanced diet; specific benefits are not established.',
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
    keyIngredients: [
      '250 ml fresh tender coconut water',
      '1 teaspoon sabja (sweet basil) seeds – approximately 4 g',
      '3 tablespoons clean drinking water for soaking',
    ],
    whyRecommended:
      'Tender coconut water is traditionally valued for its refreshing and cooling properties. It contains natural electrolytes, including potassium, which support normal fluid balance. Sabja seeds provide dietary fibre and form a gel-like texture when soaked, making this a refreshing hydration drink.',
    safetyInformation:
      'People with chronic kidney disease, high blood potassium or those taking certain potassium-affecting medications should consult a healthcare professional before regularly consuming tender coconut water. Always soak sabja seeds completely before consumption.',
    instructions:
      '1. Add 1 teaspoon (approximately 4 g) sabja seeds to 3 tablespoons of clean drinking water.\n2. Soak for approximately 10–15 minutes until the seeds are fully swollen and gel-coated.\n3. Pour 250 ml fresh tender coconut water into a clean glass.\n4. Add the fully bloomed sabja seeds.\n5. Stir gently and serve fresh. Important: Sabja seeds must be completely soaked before consumption; do not add dry seeds directly to the drink.',
    suitableDiseaseConditions:
      'GERD – Individual tolerance varies; this drink is not a treatment; Hypertension – Can fit into a balanced diet but is not a blood-pressure treatment; Constipation – Provides some dietary fibre but is not a constipation treatment.',
    suitableWomensHealthStage:
      'Pregnancy – Can be consumed as an ordinary beverage if tolerated; Menopause – General hydration support; Menstruation – General hydration support.',
  },
  {
    id: 5,
    title: 'Jeera-Ajwain Digestive Warm Elixir with 2 Soaked Walnuts',
    description:
      'Traditional warm infusion of ½ tsp cumin (Jeera) and ¼ tsp ajwain seeds simmered in 250 ml clean drinking water and strained, served alongside 2 overnight-soaked walnut halves (~4 g).',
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
    keyIngredients: [
      'Cumin seeds (Jeera): ½ teaspoon (approximately 1 g)',
      'Ajwain (Carom seeds): ¼ teaspoon (approximately 0.5 g)',
      'Walnut halves (Akhrot): 2 halves (approximately 4 g)',
      'Clean drinking water: 250 ml',
    ],
    whyRecommended:
      'Traditionally used in Ayurveda, cumin (Jeera) and ajwain are valued for their warming properties and digestive support. Walnuts provide plant-based omega-3 fatty acids (ALA), healthy fats and antioxidants, contributing to a balanced diet. This combination can be enjoyed as a light traditional digestive beverage with a nutritious serving of walnuts.',
    safetyInformation:
      'People with walnut allergies should avoid this recipe. Individuals with IBS or sensitive digestion should monitor their tolerance to cumin and ajwain. This recipe is a general dietary beverage and is not a substitute for medical treatment.',
    instructions:
      '1. Take 2 walnut halves and soak them overnight in clean drinking water.\n2. In the morning, drain the soaked walnuts.\n3. Add ½ teaspoon cumin seeds and ¼ teaspoon ajwain seeds to 250 ml clean drinking water.\n4. Simmer gently for approximately 4 minutes.\n5. Strain the warm infusion into a cup.\n6. Eat the soaked walnuts alongside the warm drink.',
    suitableDiseaseConditions:
      'Thyroid – General nutritional support only; no proven thyroid benefit; Bloating – Traditionally used digestive spices; individual tolerance varies; IBS – Individual tolerance varies; spices may trigger symptoms in some people; Hypertension – Unsalted walnuts can fit into a balanced diet but are not a blood-pressure treatment.',
    suitableWomensHealthStage:
      'PCOS – Walnuts provide healthy fats; specific benefits from this serving are not established; Menopause – General nutritional support; Postpartum – Can be included in a balanced diet if tolerated and there is no walnut allergy.',
  },
  {
    id: 6,
    title: 'Pomegranate (Dadima) Pearls with Roasted Cumin',
    description:
      'Fresh edible ruby pomegranate arils (100 g) lightly seasoned with ¼ teaspoon (~0.5 g) freshly roasted cumin powder and garnished with 1 fresh mint leaf.',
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
    keyIngredients: [
      'Fresh pomegranate arils (Dadima): 100 g',
      'Roasted cumin powder (Jeera): ¼ teaspoon (approximately 0.5 g)',
      'Fresh mint leaf (Pudina): 1 leaf',
    ],
    whyRecommended:
      'Traditionally known as Dadima in Ayurveda, pomegranate is valued for its nourishing properties and is associated with Rakta Dhatu (blood tissue) in Ayurvedic literature. It contains natural antioxidants, polyphenols and dietary fibre. Roasted cumin adds flavour and is traditionally used in digestive preparations. Pomegranate can contribute to a balanced, heart-conscious diet.',
    safetyInformation:
      'This recipe is a general nutritional snack and is not a substitute for medical treatment. People with acid reflux should monitor their tolerance to pomegranate. Wash the fruit thoroughly before consumption.',
    instructions:
      '1. Wash the pomegranate thoroughly.\n2. Remove the seeds and collect approximately 100 g of fresh ruby-red arils in a clean ceramic bowl.\n3. Dry-roast cumin seeds briefly on low heat until aromatic.\n4. Allow the roasted cumin to cool and crush it into a coarse powder.\n5. Sprinkle ¼ teaspoon roasted cumin powder over the pomegranate arils.\n6. Add one fresh mint leaf and consume slowly.',
    suitableDiseaseConditions:
      'Anaemia – Provides some nutrients but is not an iron-deficiency treatment; GERD – Individual tolerance varies; pomegranate may trigger acidity in some people; Hypertension – Can fit into a heart-conscious balanced diet but is not a blood-pressure treatment; Heart Wellness – Provides antioxidants and polyphenols; no guaranteed cardiovascular benefit.',
    suitableWomensHealthStage:
      'Anaemia – General nutritional support, not an iron treatment; Pregnancy – Suitable as washed, fresh fruit if tolerated; Menstruation – Provides fibre and antioxidants as part of a balanced diet.',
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
    keyIngredients: [
      'Fresh Tulsi leaves – 6–8 leaves',
      'Fresh ginger – ½ inch',
      'Water – 220 ml',
      'Unsalted pumpkin seeds – 10 g (approximately 1 tablespoon)',
    ],
    whyRecommended:
      'Traditionally used in Ayurveda, Tulsi (Holy Basil) is valued for its warming and wellness-supporting properties. Ginger is traditionally used to support digestion and adds a warming flavour. Pumpkin seeds provide plant-based protein, healthy fats, zinc and other minerals that contribute to normal immune function and overall nutritional health.',
    safetyInformation:
      'Use unsalted pumpkin seeds. People taking blood-thinning or glucose-lowering medication should consult their healthcare professional before using Tulsi or ginger regularly in medicinal quantities. Avoid medicinal quantities of Tulsi during pregnancy unless approved by a healthcare professional.',
    instructions:
      '1. Wash and lightly crush 6–8 fresh Tulsi leaves and ½ inch of ginger.\n2. Add them to 220 ml water and simmer gently for 5 minutes.\n3. Strain the infusion and serve warm.\n4. Lightly toast 10 g of unsalted pumpkin seeds and serve them alongside the infusion.',
    suitableDiseaseConditions:
      'Thyroid – Pumpkin seeds provide some zinc, but this recipe does not treat thyroid disorders; Obesity – Can fit into a balanced diet when consumed in a controlled portion; PCOS – Provides plant-based protein and healthy fats (no direct PCOS treatment claim); Immunity – Contains nutrients that contribute to normal immune function.',
    suitableWomensHealthStage:
      'PCOS – General nutritional support through protein and healthy fats; Menopause – Provides plant-based protein, healthy fats and minerals as part of a balanced diet.',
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
    prepTimeNote: '20–25 minutes',
    costPerServingInr: 28.0,
    calories: BARLEY_UPMA_COMPUTED.calories,
    proteinGrams: BARLEY_UPMA_COMPUTED.proteinGrams,
    carbsGrams: BARLEY_UPMA_COMPUTED.carbsGrams,
    fatGrams: BARLEY_UPMA_COMPUTED.fatGrams,
    fiberGrams: BARLEY_UPMA_COMPUTED.fiberGrams,
    nutritionSourceNote:
      'Calculated dynamically from ICMR-NIN IFCT 2017 weights per 1-bowl serving (~200 g cooked): 50 g pearled barley, 60 g bottle gourd, 30 g carrots, 2 g curry leaves, 3 g fresh ginger, 1.5 g mustard seeds, and optional 2.5 g (½ tsp) A2 cow ghee (~22.5 kcal, ~2.5 g fat incl. saturated fat; omit ghee for ~211.3 kcal and ~1.9 g fat). Water (125 ml) and limited rock salt add zero calories.',
    ironMg: BARLEY_UPMA_COMPUTED.ironMg,
    keyIngredients: [
      'Pearled barley (Jav) – 50 g',
      'Bottle gourd – 60 g',
      'Carrots – 30 g',
      'Curry leaves – 2 g',
      'Fresh ginger – 3 g',
      'Mustard seeds – 1.5 g',
      'A2 cow ghee (optional) – 2.5 g (½ tsp)',
      'Rock salt (limited quantity) – ~1.5 g',
      'Water – 125 ml',
    ],
    whyRecommended:
      'Pearled barley provides beta-glucan soluble fibre, which supports healthy cholesterol levels and may help moderate post-meal blood glucose. Bottle gourd and carrots contribute dietary fibre and micronutrients.',
    safetyInformation:
      'Contains gluten: pearled barley contains gluten and should not be consumed by people with celiac disease or gluten sensitivity. Rock salt still contains sodium—use in a limited quantity for blood pressure management. A2 cow ghee is optional and contributes saturated fat.',
    instructions:
      '1. Dry roast cracked pearled barley until lightly aromatic.\n2. Heat a measured quantity of ghee and temper mustard seeds, curry leaves and grated ginger.\n3. Add finely chopped bottle gourd and carrots.\n4. Add roasted barley, water and a limited quantity of rock salt.\n5. Cover and cook until the barley becomes tender.\n6. Serve warm.',
    suitableDiseaseConditions:
      'Diabetes (with carbohydrate and portion monitoring); Obesity (as part of a calorie-controlled diet); High Cholesterol; Hypertension (with restricted sodium)',
    suitableWomensHealthStage:
      'PCOS – Balanced whole-grain meal option (does not independently treat hormonal imbalance or PCOS); Menopause – Fibre-rich balanced breakfast.',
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
      'Calculated dynamically from ICMR-NIN IFCT 2017 & fortified plant-milk values: 30 g sprouted ragi flour, 10 g soaked peeled almonds, 0.5 g green cardamom, 240 ml unsweetened fortified almond milk (or water), and optional 2.5 g ghee. Select an option above to update Calcium, Vitamin D (µg), Fat, and Calories accordingly.',
    keyIngredients: [
      'Sprouted Ragi Flour – 30 g (3 tablespoons)',
      'Water or unsweetened fortified almond milk – 240 ml (+ 60 ml water for slurry)',
      'Soaked and peeled almonds – 10 g',
      'Green Cardamom – 0.5 g',
      'Optional small quantity of A2 ghee – 2.5 g (½ tsp)',
    ],
    whyRecommended:
      'Ragi naturally provides calcium and dietary fibre, while almonds contribute healthy fats, magnesium and additional nutrients. Warm preparation and aromatic cardamom complement traditional Vata-friendly dietary principles.',
    safetyInformation:
      'Not automatically low glycemic: monitor portion size and total carbohydrate intake, especially for diabetes. Ragi contains natural phytates that may reduce mineral absorption; sprouting lowers but does not completely eliminate phytates. Use unsweetened fortified almond milk where plant milk is chosen (plain water contains 0 µg Vitamin D). Avoid almonds and almond milk if you have a tree-nut allergy.',
    instructions:
      '1. Whisk 3 tablespoons of sprouted ragi flour in ¼ cup water to create a lump-free slurry.\n2. Bring 1 cup of water or unsweetened fortified almond milk to a gentle boil with crushed green cardamom.\n3. Slowly add the ragi slurry while continuously whisking.\n4. Cook for 6–7 minutes on low heat until smooth, glossy and fully cooked.\n5. Top with sliced soaked and peeled almonds.\n6. Serve warm.',
    suitableDiseaseConditions:
      'Hypertension; Anemia (as a supplementary source of nutrients); Bone Health; Diabetes (with portion and carbohydrate monitoring)',
    suitableWomensHealthStage:
      'Pregnancy – Balanced breakfast option (does not treat pregnancy deficiencies); Menopause – Calcium & magnesium dietary support; Anemia – Supplementary iron source; PCOS – Portion-monitored whole-grain breakfast.',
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
      'Yellow Moong Dal – 60 g (dry weight, soaked 3 hrs)',
      'Fresh Spinach (Palak) – 50 g',
      'Cumin Seeds (Jeera) – 1 g',
      'Fresh Ginger – 3 g',
      'Fresh Mint Leaves – 10 g',
      'Fresh Coriander Leaves – 15 g',
      'Lemon Juice (optional) – 5 ml',
      'Water – ~105 ml (batter & chutney)',
      'Pink Salt (limited quantity) – ~1.5 g',
      'Measured Ghee – 4 g (~1 tsp)',
    ],
    whyRecommended:
      'Yellow moong dal provides plant-based protein and dietary fibre. Spinach contributes folate, non-heme iron and other micronutrients. Fresh lemon juice provides vitamin C, which can improve non-heme iron absorption.',
    safetyInformation:
      'Pink salt still contains sodium—limit quantity in hypertension. Use measured ghee (~4 g). Cook the cheela thoroughly on both sides until fully set. Wash spinach, mint and coriander leaves thoroughly before preparation, especially during pregnancy. Do not automatically assume the meal is diabetes-safe; consider serving size and total carbohydrate intake.',
    instructions:
      '1. Soak yellow moong dal for approximately 3 hours and drain the water.\n2. Blend the soaked dal with fresh ginger, cumin seeds and water into a smooth, pourable batter.\n3. Fold in finely chopped spinach and a limited quantity of pink salt.\n4. Spread a thin layer of batter on a preheated skillet brushed lightly with ghee.\n5. Cook thoroughly on both sides until golden and fully set.\n6. Prepare coriander-mint chutney using fresh mint, coriander, lemon juice and a little water.\n7. Serve the cheela warm with fresh chutney.',
    suitableDiseaseConditions:
      'Diabetes (with carbohydrate and portion monitoring); PCOS; Anemia (as a supplementary source of nutrients); Obesity (as part of a calorie-controlled diet); Hypertension (with restricted sodium)',
    suitableWomensHealthStage:
      'PCOS – Balanced plant-protein breakfast (not a PCOS treatment); Anemia – Supplementary non-heme iron & folate source (not an anemia treatment); Pregnancy – Hygienically prepared meal with thoroughly washed leafy greens.',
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
      'Idli: Rolled Oats – 40 g',
      'Idli: Fresh Methi Leaves – 20 g',
      'Idli: Plain Unsweetened Yogurt (40 g) or Water',
      'Idli: Mustard Seeds – 1 g & Curry Leaves – 1.5 g',
      'Idli: Measured Ghee or Oil – 3 g',
      'Sambar: Tur Dal – 20 g (dry)',
      'Sambar: Bottle Gourd – 50 g',
      'Sambar: Turmeric – 0.5 g & Sambar Spice – 1.5 g',
      'Water (~140 ml total) & Limited Salt (~1.0 g split)',
    ],
    whyRecommended:
      'Oats provide beta-glucan soluble fibre, which can support healthy LDL cholesterol levels. Fenugreek leaves contribute dietary fibre, folate and micronutrients, while tur dal provides plant-based protein.',
    safetyInformation:
      'Use plain, unsweetened yogurt (or water for dairy-free). Keep added salt limited—total sodium (~432.6 mg/serving) accounts for both added salt (~1 g) and intrinsic sodium from yogurt and vegetables. Use measured ghee/oil (~3 g) and ensure idlis and sambar are thoroughly cooked. Do not automatically assume diabetes-safe; consider portion size and total carbohydrate content.',
    instructions:
      'Oats Methi Idli:\n1. Dry roast rolled oats and grind them coarsely.\n2. Sauté finely chopped methi leaves with mustard seeds and curry leaves using a small quantity of oil or ghee.\n3. Mix the oats, sautéed methi and plain yogurt or water to form a thick batter.\n4. Rest the batter for approximately 15 minutes.\n5. Pour into lightly greased idli moulds and steam for 10–12 minutes or until fully cooked.\n\nVegetable Sambar:\n6. Cook tur dal separately until soft.\n7. Simmer cooked dal with diced bottle gourd, turmeric and sambar spice until vegetables are tender.\n8. Serve hot with vegetable sambar.',
    suitableDiseaseConditions:
      'Diabetes (with carbohydrate and portion monitoring); High Cholesterol; Obesity (as part of a calorie-controlled diet); PCOS',
    suitableWomensHealthStage:
      'PCOS (dietary compatibility label, not a medical treatment); Menopause (dietary compatibility label, not a medical treatment).',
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
      'Red Rice Flakes – 50 g',
      'Green Peas – 40 g',
      'Curry Leaves – 2 g',
      'Cumin Seeds – 1 g',
      'Mustard Seeds – 1 g',
      'Fresh Coriander – 8 g',
      'Turmeric – 0.5 g',
      'Cold-Pressed Oil – 4.5 g (1 tsp)',
      'Pink Salt (limited quantity) – ~1.0 g',
      'Lemon Juice (optional) – 5 ml',
    ],
    whyRecommended:
      'Red rice flakes provide carbohydrates for energy, while green peas contribute plant protein, fibre and micronutrients. Curry leaves, cumin and coriander add flavour and complement traditional Ayurvedic meal preparation.',
    safetyInformation:
      'Pink salt still contains sodium—keep added salt limited. Use measured cold-pressed oil (1 tsp / 4.5 g) and omit optional lemon juice if you experience GERD or acid reflux symptoms. Consider individual digestive tolerance and note that no recipe is universally allergy-safe. Although red rice does not contain wheat gluten, commercial flattened rice may face cross-contamination during milling; people with celiac disease must use certified gluten-free poha and dedicated clean cookware.',
    instructions:
      '1. Rinse thick red rice poha briefly in a colander until moist and drain well.\n2. Heat 1 teaspoon of measured cold-pressed oil and temper mustard seeds, cumin seeds and curry leaves.\n3. Add steamed green peas and turmeric.\n4. Add the soaked poha and a limited quantity of pink salt.\n5. Toss gently on low heat for approximately 3 minutes until heated through.\n6. Finish with fresh coriander leaves.\n7. Add lemon juice only if tolerated and serve warm.',
    suitableDiseaseConditions:
      'Celiac Disease (only with certified gluten-free ingredients and cross-contamination controls); GERD (individual tolerance; omit lemon if it triggers symptoms); Hypertension (with restricted sodium); General Wellness',
    suitableWomensHealthStage:
      'General Wellness; Pregnancy (as part of a balanced diet)',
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
      { key: 'reduceAjwain', label: 'Reduce Ajwain Spice (¼ vs 1 g)', ...MISSI_ROTI_REDUCED_AJWAIN },
    ],
    nutritionSourceNote:
      'Calculated per complete serving (2 medium Missi Rotis + Coriander Dip) from IFCT 2017 weights: 60 g besan, 60 g bottle gourd, 20 g coriander (5 g roti + 15 g dip), 1 g ajwain, 0.5 g turmeric, 4 g measured ghee (~2.8 g saturated fat from ghee), optional 5 g mint & 5 ml lemon juice, water (~65 ml) and limited salt (~1 g). Use the GERD-customizable toggles above to exclude mint, lemon juice, or reduce ajwain spice.',
    keyIngredients: [
      'Missi Roti: Besan (Chickpea Flour) – 60 g',
      'Missi Roti: Fresh Bottle Gourd (Lauki) – 60 g',
      'Missi Roti: Ajwain Seeds – 1 g & Turmeric – 0.5 g',
      'Missi Roti: Fresh Coriander – 5 g & Measured Ghee – 4 g',
      'Missi Roti: Water (~45 ml) & Limited Salt (~1.0 g)',
      'Coriander Dip: Fresh Coriander – 15 g & Water (~20 ml)',
      'Coriander Dip: Fresh Mint Leaves (optional) – 5 g',
      'Coriander Dip: Lemon Juice (optional) – 5 ml',
    ],
    whyRecommended:
      'Chickpea flour provides plant-based protein, fibre and minerals, while bottle gourd contributes moisture and additional nutrients. Coriander and ajwain add flavour and complement traditional Ayurvedic meal preparation.',
    safetyInformation:
      'For GERD sensitivity, individual triggers vary: adjust ajwain spice quantity and exclude optional mint or lemon juice as needed. Control saturated fat by measuring ghee (~4 g provides ~2.8 g saturated fat) and keep added salt limited. Monitor carbohydrate portions if managing diabetes.',
    instructions:
      'Missi Roti:\n1. Combine besan, finely grated and squeezed bottle gourd, crushed ajwain seeds, turmeric and chopped coriander.\n2. Add water gradually and knead into a soft dough.\n3. Divide the dough into portions and roll into medium-sized rotis.\n4. Cook on a preheated tawa until thoroughly cooked on both sides, brushing lightly with a measured quantity of ghee.\n\nCoriander Dip:\n5. Prepare a coriander dip using fresh coriander and a little water.\n6. Add optional mint and lemon juice only according to individual tolerance.\n7. Serve warm with the coriander dip.',
    suitableDiseaseConditions:
      'Diabetes (with carbohydrate and portion monitoring); PCOS; GERD (individual tolerance; adjust spices and avoid mint if it triggers reflux); High Cholesterol (with controlled saturated fat intake)',
    suitableWomensHealthStage:
      'PCOS (dietary compatibility category, not a medical treatment); Menopause (dietary compatibility category, not a medical treatment).',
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
      'Quinoa – 30 g',
      'Thick flattened rice (Poha) – 30 g',
      'Sprouted moong – 50 g',
      'Curry leaves – 2 g',
      'Lemon – 10 ml',
      'Turmeric – 0.5 g',
      'Mustard seeds – 1 g',
      'Carrots – 25 g',
      'Green peas – 25 g',
      'Cilantro – 8 g',
    ],
    whyRecommended:
      'Provides plant-based protein, dietary fiber and essential nutrients. Lemon contributes vitamin C, which supports the absorption of non-heme iron from plant-based foods.',
    safetyInformation:
      'For celiac disease, use certified gluten-free quinoa, poha, and spices and prevent kitchen cross-contamination. Monitor carbohydrate portion sizes (~52.6 g carbs/serving) if managing diabetes.',
    instructions:
      '1. Simmer rinsed quinoa in 2x water until fluffy and drain; lightly rinse thick flattened rice (poha).\n2. Warm a seasoned non-stick pan and temper mustard seeds and curry leaves, then add steamed sprouted moong, diced carrots, green peas and turmeric.\n3. Fold in cooked quinoa and thick poha; toss gently for 2 minutes until steaming.\n4. Squeeze fresh lemon juice, garnish with chopped cilantro, and serve warm.',
    suitableDiseaseConditions:
      'Anemia: Suitable as supportive nutrition (lemon’s vitamin C helps non-heme iron absorption); Diabetes: Suitable with appropriate carbohydrate portions; PCOS: Suitable as part of a balanced, fiber-rich diet; Celiac Disease: Suitable only when all ingredients are gluten-free certified and cross-contamination is prevented; Obesity: Suitable as part of a calorie-controlled diet.',
    suitableWomensHealthStage:
      'Anemia; PCOS; Menstruation',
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
    keyIngredients: [
      'Whole Wheat Dalia – 55 g',
      'Carrot – 40 g',
      'Jeera (Cumin) – 1 g',
      'Ginger – 3 g',
      'A2 Cow Ghee – 3.5 g',
      'Rock Salt or Cardamom – 0.5 g',
      'Water – ~300 ml',
    ],
    whyRecommended:
      'A warm whole-grain porridge providing dietary fiber and carbohydrates. Carrots contribute beta-carotene, while ginger and cumin add flavor. Its fiber content may support bowel regularity when accompanied by adequate fluid intake.',
    safetyInformation:
      'Dietary Restrictions: Not suitable for Celiac Disease, Wheat Allergy, or Gluten-Free diets because whole wheat contains gluten. For IBS, whole wheat contains fructans that may trigger symptoms in some individuals. For Pregnancy & hygiene safety: wash carrots thoroughly, ensure broken wheat dalia is thoroughly cooked, and prepare all ingredients hygienically. Pair high-fiber intake with adequate drinking water.',
    instructions:
      '1. Wash carrots thoroughly, grate finely (40 g), and roast whole wheat dalia (55 g) lightly in 3.5 g A2 cow ghee.\n2. Add grated carrots, jeera (1 g), grated ginger (3 g), and water (~300 ml).\n3. Simmer covered for 12–14 minutes until the dalia is soft, creamy, and thoroughly cooked.\n4. Season lightly with minimal rock salt or crushed cardamom as preferred and serve warm.',
    suitableDiseaseConditions:
      'Suitable: Constipation (dietary fiber may support bowel regularity); Hypertension (balanced diet with minimal added salt) | Conditional: GERD (mild preparation may be tolerated, triggers vary); IBS (wheat contains fructans; not universally suitable)',
    suitableWomensHealthStage:
      'Pregnancy (wash carrots thoroughly and cook dalia completely; supportive nutrition, not a treatment); Postpartum (warm hygienic meal; not a postpartum treatment)',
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
      'Recalculated per serving (3 egg whites = 100 g, 50 g spinach, 40 g jowar flour / 1 medium bhakri, 0.5 g turmeric, 1 g jeera, 4 g oil/ghee): 245.5 kcal, 16.3 g protein, 32.0 g carbs. Note: Egg whites contain minimal Vitamin B12 (~0.1 µg per 3 whites; most egg B12 is in the yolk).',
    keyIngredients: [
      'Egg Whites (3) – 100 g',
      'Fresh Spinach – 50 g',
      'Jowar Flour / Pre-cooked Jowar Bhakri – 40 g (1 medium bhakri)',
      'Turmeric – 0.5 g',
      'Jeera (Cumin Powder) – 1 g',
      'Cold-Pressed Cooking Oil or Ghee – 4 g (~1 tsp)',
    ],
    whyRecommended:
      'Provides high-quality egg-white protein to support muscle maintenance and satiety. Spinach contributes folate, iron and other micronutrients, while jowar provides complex carbohydrates and dietary fiber. This balanced combination can support overall nutritional needs.',
    safetyInformation:
      'Diet Type: Eggetarian (not suitable for vegetarian or vegan diets). Gluten Status: Naturally gluten-free ingredients only if jowar flour is certified pure and protected from cross-contamination. Egg whites provide very little Vitamin B12 (~0.1 µg) and very little iron (~0.1 mg); spinach and jowar supply the plant iron.',
    instructions:
      '1. Whisk 3 egg whites with turmeric, roasted jeera (cumin powder), and chopped fresh spinach.\n2. Heat a pan lightly brushed with a measured teaspoon of cold-pressed cooking oil or ghee and softly scramble until fluffy and fully set.\n3. Warm a pre-cooked jowar bhakri (prepared from pure jowar flour) until crisp on edges.\n4. Plate the spinach bhurji alongside the jowar toast and serve warm.',
    suitableDiseaseConditions:
      'Suitable: Obesity (high-protein meal for calorie-controlled diets); PCOS (protein and balanced nutrients); Diabetes (balanced pattern with appropriate jowar portions) | Conditional: Thyroid Disorders (protein & micronutrients; not a thyroid treatment)',
    suitableWomensHealthStage:
      'Primary: PCOS | Conditional: Anemia (spinach provides some non-heme iron and folate; egg whites contain very little iron—not an anemia treatment)',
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
    glutenStatusNote: 'Contains Gluten (Whole Wheat Phulka — Not for Celiac / Wheat Allergy / Strict Gluten-Free)',
    isGlutenFree: false,
    isDairyFree: true,
    isNutFree: true,
    nutritionSourceNote:
      'Recalculated per serving (3 egg whites = 100 g, 25 g dry yellow moong dal, 30 g whole wheat atta phulka, 8 g coriander, 1 g cumin, 4.5 g cooking oil/ghee, water): 288.8 kcal, 21.0 g protein, 37.8 g carbs. Main Protein Sources: Egg Whites and Yellow Moong Dal (replaces prior 255 kcal / 19 g P / 26 g C estimate).',
    keyIngredients: [
      'Egg Whites (3) – 100 g',
      'Yellow Moong Dal (2 tbsp, soaked and ground into batter) – 25 g dry',
      'Fresh Coriander – 8 g',
      'Cumin Powder – 1 g',
      'Whole Wheat Atta (1 medium phulka) – 30 g',
      'Cooking Oil or Ghee – 4.5 g (~1 tsp)',
      'Water (for preparing dough and batter) – ~45 ml',
    ],
    whyRecommended:
      'Combines high-quality egg-white protein with plant-based protein from yellow moong dal. Fresh coriander and cumin add flavor, while whole wheat phulka provides carbohydrates and energy. This balanced combination can support muscle maintenance and overall nutritional needs.',
    safetyInformation:
      'Diet Type: Eggetarian (Main Protein Sources: Egg Whites and Yellow Moong Dal; not vegetarian or vegan). Gluten Status: Contains Gluten (whole wheat phulka) — unsuitable for Celiac Disease, Wheat Allergy, or strict Gluten-Free diets. Note: If using ghee instead of plant cooking oil, dish contains dairy fat.',
    instructions:
      '1. Soak 2 tbsp (25 g) yellow moong dal, drain, and grind with water (~20 ml) into a smooth batter.\n2. Whisk 3 egg whites with the moong batter, cumin powder, and chopped fresh coriander.\n3. Pour onto a warm skillet greased with measured cooking oil or ghee (~1 tsp) and cook gently on both sides until golden and fully set.\n4. Knead whole wheat atta (30 g) with water (~25 ml) into a soft dough, roll 1 phulka, and puff over dry heat.\n5. Serve warm.',
    suitableDiseaseConditions:
      'Suitable: Diabetes (balanced diabetes-friendly diet with appropriate phulka portion); Obesity (high-protein calorie-controlled meal) | Conditional: Thyroid Disorders (provides protein; does not improve thyroid function); Anemia (moong provides some plant iron; not an anemia-focused meal)',
    suitableWomensHealthStage:
      'Primary: PCOS; Postpartum (conditional on individual nutritional requirements) | Conditional: Anemia',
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
      'Split Yellow Moong Dal – 40 g dry (equal part by dry weight; Main Protein Source)',
      'Aged Parboiled Rice – 40 g dry (equal part by dry weight)',
      'Bottle Gourd (Lauki) – 100 g (washed, diced or grated)',
      'A2 Cow Ghee (for tempering) – 5 g (1 tsp)',
      'A2 Cow Ghee (for topping) – 2.5 g (1/2 tsp)',
      'Cumin Seeds – 1.5 g (~1/2 tsp)',
      'Turmeric – 1 g (~1/3 tsp)',
      'Hing (Asafoetida) – 0.2 g (1 small pinch; verify pure/gluten-free)',
      'Rock Salt – 1 g (~1/5 tsp, limited quantity)',
      'Water – 650 ml (~2.75 cups clean drinking water)',
    ],
    whyRecommended:
      'A traditional Ayurvedic-style khichdi combining yellow moong dal, rice and bottle gourd. Provides plant-based protein, carbohydrates and some dietary fiber. Its soft, thoroughly cooked texture may be easier to tolerate for some individuals. Ghee adds flavor and fat, while portion size should be considered for blood glucose management.',
    safetyInformation:
      'Diet Type: Vegetarian (contains dairy fat from A2 cow ghee; Main Protein Source: Yellow Moong Dal). Gluten Status: Gluten-free, provided all ingredients (including commercial hing/asafoetida, which may be compounded with wheat flour) are uncontaminated and gluten-free. Monitor portion size for diabetes (~60.1 g carbs) and limit added rock salt for hypertension.',
    instructions:
      '1. Measure equal parts by dry weight of split yellow moong dal (40 g) and aged parboiled rice (40 g), then wash thoroughly in clean water.\n2. Warm 1 tsp (5 g) A2 cow ghee in a pot; temper cumin seeds (1.5 g), a small pinch of hing (0.2 g), and turmeric (1 g).\n3. Stir in diced or grated bottle gourd (lauki, 100 g), washed split yellow moong dal, aged parboiled rice, limited rock salt (1 g), and 650 ml (~2.75 cups) water.\n4. Pressure cook 3–4 whistles until soft and thoroughly cooked; top with 1/2 tsp (2.5 g) A2 cow ghee and serve warm.',
    suitableDiseaseConditions:
      'Suitable: Hypertension (can fit into a balanced lower-sodium diet when added salt is limited) | Conditional: GERD (a mild preparation may be tolerated, but ghee and individual food triggers should be considered); IBS (individual tolerance to moong dal and portion sizes varies); Diabetes (rice contributes carbohydrates, so serving size and blood glucose response must be considered); Digestive Recovery (soft texture may be suitable during some recovery periods, depending on the underlying condition and dietary requirements)',
    suitableWomensHealthStage:
      'Primary: Pregnancy (conditional on food hygiene and individual nutritional needs); Postpartum (as part of a varied balanced diet); Menstruation (as a general balanced meal) | Conditional: Anemia (moong provides some non-heme iron, but this recipe should not be marketed as an anemia treatment or a particularly iron-rich meal)',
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
      'Jowar Flour – 60 g (for 2 bhakris)',
      'Sprouted Yellow Moong – ~75 g sprouted (from 35 g dry moong)',
      'Mustard Seeds – 1 g (~1/3 tsp)',
      'Curry Leaves – 2 g (8–10 leaves)',
      'Fresh Ginger – 3 g (~1/2 tsp grated)',
      'Turmeric – 0.5 g (~1/4 tsp)',
      'Cumin Seeds / Roasted Cumin Powder – 1.5 g (~1/2 tsp total)',
      'Fresh Curd (for Takra) – 50 g (~1/4 cup pasteurized unsweetened curd)',
      'Mint Leaves – 3 g (~8 leaves, chopped for Takra)',
      'Cooking Oil – 3 g (~2/3 tsp measured)',
      'Rock Salt – 1 g (~1/5 tsp, limited quantity)',
      'Water – ~325 ml total (55 ml dough + 120 ml usal + 150 ml Takra)',
    ],
    whyRecommended:
      'Combines fiber-containing sorghum, plant-based protein from sprouted moong, and calcium-containing buttermilk. Sorghum provides complex carbohydrates and beneficial plant compounds, while moong contributes protein and fiber. This balanced meal can support overall nutritional needs when consumed in appropriate portions.',
    safetyInformation:
      'Diet Type: Vegetarian | Dosha Compatibility: Pitta-friendly (traditional Ayurvedic classification; does not determine medical suitability). Food Safety: Thoroughly cook sprouted moong; never recommend raw or lightly cooked sprouts to pregnant users. Use pasteurized or safely prepared unsweetened curd for Takra (prefer low-fat for High Cholesterol). Ensure strict gluten cross-contamination control for Celiac Disease.',
    instructions:
      '1. Knead jowar flour (60 g) with hot water (~55 ml) into a pliable dough; pat into 2 round bhakris and roast thoroughly on a hot iron or clay tawa.\n2. Boil sprouted yellow moong (~75 g sprouted) thoroughly in clean water (~120 ml) with turmeric (0.5 g) until completely tender (essential food safety step; avoid raw or lightly cooked sprouts).\n3. Warm measured cooking oil (3 g) in a pan; temper mustard seeds (1 g), cumin seeds (0.5 g), curry leaves (2 g), and grated fresh ginger (3 g), then fold in cooked moong and 0.5 g rock salt to simmer into usal.\n4. Whisk pasteurized or safely prepared unsweetened fresh curd (50 g; low-fat preferred for high cholesterol) with 150 ml clean water (1:3 ratio), roasted cumin powder (1 g), chopped mint leaves (3 g), and 0.5 g rock salt for unsweetened Takra.\n5. Serve hot jowar bhakris with thoroughly cooked moong usal and unsweetened Takra.',
    suitableDiseaseConditions:
      'Suitable: PCOS (can fit into a balanced, fiber-containing dietary pattern); Celiac Disease (suitable only when all ingredients are gluten-free and cross-contamination is prevented) | Conditional: Diabetes (consider total carbohydrate content ~68.7 g and individual portion requirements); High Cholesterol (prefer low-fat, unsweetened buttermilk and limit added fat); Hypertension (limit added rock salt and consider sodium requirements)',
    suitableWomensHealthStage:
      'Primary: PCOS | Conditional: Anemia (sprouted moong provides some non-heme iron, but this meal should not automatically be classified as an anemia-focused meal and does not improve hemoglobin or treat anemia)',
  },
  {
    id: 20,
    title: 'Whole Wheat Phulkas with Tur Dal, Karela Poriyal & Cucumber',
    description:
      'Two puffed whole wheat phulkas served with cumin-hing tempered pigeon pea dal (tur dal), sautéed bitter gourd (karela poriyal), and sliced fresh cucumber.',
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
      'Contains Gluten (Whole Wheat Phulkas) — Excluded for Celiac Disease, Wheat Allergy & Strict Gluten-Free',
    nutritionSourceNote:
      'Calculated from IFCT 2017 composition of 60 g whole wheat atta (2 phulkas: 42.7 g carbs), 35 g dry tur dal (21.7 g carbs), 100 g karela, 60 g fresh cucumber, 4.5 g cooking oil (~1 tsp), spices, and 1 g limited rock salt.',
    keyIngredients: [
      'Whole Wheat Atta – 60 g (2 medium phulkas)',
      'Tur Dal (Pigeon Pea) – 35 g dry (~150 g cooked; Main Protein Source)',
      'Bitter Gourd (Karela) – 100 g (deseeded & thinly sliced)',
      'Fresh Cucumber – 60 g (washed & sliced)',
      'Cumin Seeds – 1.5 g (~1/2 tsp)',
      'Mustard Seeds – 1 g (~1/3 tsp)',
      'Curry Leaves – 2 g (8–10 leaves)',
      'Turmeric – 0.5 g (~1/4 tsp)',
      'Hing (Asafoetida) – 0.2 g (1 small pinch)',
      'Rock Salt – 1 g (~1/5 tsp, limited quantity)',
      'Cooking Oil – 4.5 g (~1 tsp measured: 1.5 g dal + 3 g karela)',
      'Water – ~245 ml total (~45 ml warm dough + ~200 ml soaking/cooking dal)',
    ],
    whyRecommended:
      'Combines plant-based protein from tur dal, complex carbohydrates from whole wheat phulkas and fiber from karela and cucumber. Bitter gourd contains bioactive plant compounds, while the combination of pulses, whole grains and vegetables contributes to a balanced meal. Portion size should be considered for blood glucose management.',
    safetyInformation:
      'Diet Type: Vegetarian | Gluten Status: Contains Gluten (Whole Wheat Atta) — not suitable for Celiac Disease, Wheat Allergy, or strict Gluten-Free diets. Main Protein Source: Tur Dal. Ayurvedic Taste: Tikta Rasa (Bitter Taste) from Karela (traditional classification separate from clinical evidence). Karela does not replace diabetes medication; account for total carbohydrates (~71.7 g from 2 phulkas + dal + vegetables).',
    instructions:
      '1. Rinse tur dal (35 g dry), soak briefly, and pressure-cook with ~200 ml water, turmeric (0.5 g), and half the limited rock salt (0.5 g); finish with a tempering of 1.5 g cooking oil, cumin seeds (1.5 g), and a pinch of hing (0.2 g).\n2. Heat 3 g cooking oil in a pan; temper mustard seeds (1 g) and curry leaves (2 g), add thinly sliced deseeded karela (100 g) with remaining rock salt (0.5 g), and sauté gently until crisp-tender.\n3. Knead whole wheat atta (60 g) with warm water (~45 ml) into a soft dough, divide into 2 balls, roll thinly, and puff 2 light phulkas over dry heat.\n4. Wash and slice fresh cucumber (60 g) and serve warm alongside the 2 phulkas, tur dal, and karela poriyal.',
    suitableDiseaseConditions:
      'Suitable: Obesity (can fit into a calorie-controlled eating pattern); High Cholesterol (pulses and vegetables contribute dietary fiber; prefer limited-oil preparation) | Conditional: Diabetes (consider total carbohydrates ~71.7 g from phulkas and dal, individual portion requirements and blood glucose response; not a treatment) | Restricted: Excludes Celiac Disease, Wheat Allergy, and strict Gluten-Free diets',
    suitableWomensHealthStage:
      'Primary: PCOS (balanced whole-grain, pulse and vegetable meal; does not treat PCOS or improve hormonal balance) | General Nutritional Category: Menstruation (can be included as part of a balanced diet, without claiming specific menstrual-health benefits)',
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
      'IFCT 2017 component breakdown — 2 Bajra Rotis (60 g flour): 216.6 kcal, 7.0 g P, 40.5 g C | Palak Dal Tadka (35 g dry moong dal + 75 g spinach + 4 g cooking oil + spices): 186.0 kcal, 10.5 g P, 24.5 g C | Steamed Carrot Salad (60 g carrot + 5 g lemon juice): 29.9 kcal, 0.6 g P, 6.7 g C.',
    keyIngredients: [
      'Bajra Flour (Pearl Millet) – 60 g (2 medium rotis; Iron Source)',
      'Yellow Moong Dal – 35 g dry (~150 g cooked; Main Protein Source)',
      'Fresh Spinach (Palak) – 75 g (washed & finely chopped; Iron & Folate Source)',
      'Fresh Carrots – 60 g (peeled, grated & steamed)',
      'Lemon Juice – 5 g (~1 tsp; Vitamin C Source)',
      'Fresh Ginger – 3 g (~1/2 tsp grated)',
      'Turmeric – 0.5 g (~1/4 tsp)',
      'Cumin Seeds – 1.5 g (~1/2 tsp)',
      'Cooking Oil or Ghee – 4 g (~1 tsp measured; use plant oil for dairy-free)',
      'Rock Salt – 1 g (~1/5 tsp, limited quantity)',
      'Water – ~260 ml total (~60 ml warm dough + ~200 ml dal & steaming)',
    ],
    whyRecommended:
      'Combines plant-based iron and folate from spinach and bajra with protein from yellow moong dal. Lemon provides vitamin C, which helps enhance the absorption of non-heme iron. Bajra and vegetables also contribute dietary fiber and minerals, supporting a balanced and varied diet.',
    safetyInformation:
      'Diet Type: Vegetarian | Main Nutritional Highlights: Plant-based Iron (8.9 mg), Folate (195.7 µg), Protein (18.0 g) and Fiber (14.6 g) | Main Protein Source: Yellow Moong Dal | Iron Sources: Spinach & Bajra | Vitamin C Source: Lemon. Food Safety: Wash spinach and carrots thoroughly and cook dal/rotis completely (essential during pregnancy); does not cure anemia or replace prescribed iron/folate supplements. Naturally gluten-free only with pure bajra flour and strict cross-contamination control.',
    instructions:
      '1. Rinse yellow moong dal (35 g dry) and simmer with ~200 ml water, finely chopped thoroughly washed spinach (75 g), turmeric (0.5 g), grated fresh ginger (3 g), and limited rock salt (1 g) until tender.\n2. Warm measured cooking oil or ghee (4 g, ~1 tsp) in a small tadka pan, splutter cumin seeds (1.5 g), and pour over the cooked palak dal.\n3. Knead bajra flour (60 g) with warm water (~60 ml) into a smooth dough, pat into 2 round rotis, and roast thoroughly on a hot tawa.\n4. Lightly steam washed, peeled grated carrots (60 g) until tender-crisp and toss with fresh lemon juice (5 g, ~1 tsp).\n5. Serve 2 hot bajra rotis with 1 katori palak dal tadka and steamed carrot salad.',
    suitableDiseaseConditions:
      'Suitable: Anemia (provides plant-based iron and folate; lemon vitamin C supports non-heme iron absorption—not a medical treatment); Hypertension (can fit into a balanced, DASH-style eating pattern when prepared with limited added salt); Celiac Disease (suitable only when all ingredients are gluten-free and cross-contamination is prevented) | Conditional: Thyroid Disorders (provides nutrients but should not be marketed as a thyroid treatment or thyroid-supporting food)',
    suitableWomensHealthStage:
      'Primary: Anemia (nutritional support only; does not cure iron-deficiency anemia); Pregnancy (conditional on individual nutritional needs and safe preparation: wash spinach/carrots thoroughly and cook completely; does not replace prescribed iron or folate supplementation); Menstruation (general nutritional support as part of a balanced diet)',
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
      'Unpolished Brown Rice – 55 g dry (Main Carbohydrate Source)',
      'Yellow Moong Dal – 35 g dry (Main Protein Source)',
      'Ash Gourd (White Pumpkin) – 100 g diced',
      'Cumin Seeds – 2 g (~2/3 tsp)',
      'Coriander Stalks – 15 g (washed & chopped)',
      'Turmeric – 0.5 g (~1/4 tsp)',
      'Black Pepper – 0.5 g (~1/4 tsp crushed; omit/reduce for GERD)',
      'Curry Leaves – 2 g (8–10 leaves)',
      'Cooking Oil – 3 g (~2/3 tsp measured)',
      'Rock Salt – 1 g (~1/5 tsp, limited quantity)',
      'Water – ~500 ml total (120 ml rice + 180 ml dal + 200 ml rasam)',
    ],
    whyRecommended:
      'Provides carbohydrates from brown rice, plant-based protein and fiber from yellow moong dal, and additional fiber and water content from ash gourd. Cumin, coriander and other mild spices add traditional flavor. This nourishing combination can contribute to a varied and balanced diet.',
    safetyInformation:
      'Diet Type: Vegetarian | Dairy-Free: Yes (prepared with plant cooking oil; no dairy ingredients) | Gluten-Free: Yes, subject to ingredient purity and cross-contamination control | Nut-Free: Yes, subject to ingredient sourcing and preparation practices | Main Protein Source: Yellow Moong Dal | Main Carbohydrate Source: Brown Rice | Additional Sources: Ash Gourd, Cumin & Coriander. Not universally allergen-free; individual legume/moong dal tolerance varies. For GERD, omit or reduce black pepper.',
    instructions:
      '1. Rinse unpolished brown rice (55 g dry), soak 30 minutes in clean water (~120 ml), and steam thoroughly until tender (1 serving).\n2. Rinse yellow moong dal (35 g dry) and simmer with diced ash gourd (100 g), turmeric (0.5 g), cumin seeds (1 g), rock salt (0.5 g), and ~180 ml water until completely soft.\n3. Simmer ~200 ml water with washed coriander stalks (15 g), crushed black pepper (0.5 g; omit or reduce for a milder GERD preparation), and remaining rock salt (0.5 g) for 6–8 minutes for coriander rasam.\n4. Warm measured cooking oil (3 g), temper remaining cumin seeds (1 g) and curry leaves (2 g), pour over the dal and rasam, and serve warm alongside steamed brown rice.',
    suitableDiseaseConditions:
      'Suitable with preparation: Celiac Disease (only when all ingredients are gluten-free and cross-contamination is prevented); Hypertension (can fit into a balanced diet when prepared with limited added salt) | Conditional: GERD (pepper and spices may trigger symptoms; allow a milder preparation); Diabetes (consider total carbohydrates ~68.0 g and serving size); Digestive Sensitivity (moong dal may cause gas or bloating in some individuals)',
    suitableWomensHealthStage:
      'General Wellness (broad nutritional suitability); Pregnancy (Conditional: requires hygienic preparation, thoroughly cooked ingredients and alignment with individual nutritional needs; does not treat pregnancy conditions or provide all required pregnancy nutrients)',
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
      'Estimated nutritional values per serving (1 plate pulao + 1 small bowl lauki raita); exact quantities vary by preparation.',
    keyIngredients: [
      'Foxtail Millet (Kangni)',
      'Roasted Chana Dal',
      'Bottle Gourd (Lauki)',
      'Fresh Curd (for Raita)',
      'Green Peas & Mixed Vegetables',
      'Cumin Seeds / Roasted Jeera',
      'A2 Ghee (1 tsp)',
    ],
    whyRecommended:
      'Foxtail millet provides complex carbohydrates and dietary fibre, chana dal contributes plant-based protein, and curd provides protein and calcium. Together with vegetables and mild spices, this balanced combination supports everyday nutrition and satiety.',
    instructions:
      '1. Rinse foxtail millet thoroughly and soak for 20 minutes.\n2. Temper cumin seeds, green peas, and chopped vegetables in 1 tsp ghee; drain millet, add 2 parts water, and simmer covered until fluffy.\n3. Lightly steam grated bottle gourd (lauki) for 3 minutes, cool, and fold into whisked fresh curd with roasted jeera for raita.\n4. Finish the warm pulao with crisp roasted chana dal as a topping and serve alongside cooling lauki raita.',
    suitableDiseaseConditions:
      'PCOS; Diabetes (conditional: individual carbohydrate portions and glucose response should be considered); Obesity (suitable within an appropriate calorie-controlled diet); Celiac Disease (only use certified gluten-free ingredients and avoid cross-contamination)',
    suitableWomensHealthStage:
      'PCOS, Menopause (nutritional suitability only; does not treat hormonal disorders or menopause symptoms)',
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
      'Red rice and kidney beans provide dietary fibre, plant protein and complex carbohydrates. Their combination supports digestive health, satiety and heart-conscious nutrition. Fibre-rich meals may also help support healthy cholesterol and post-meal glucose management.',
    instructions:
      '1. Soak kidney beans overnight, then discard the soaking water thoroughly.\n2. Pressure-cook kidney beans thoroughly until completely soft (never consume undercooked kidney beans).\n3. Prepare rajma masala using ginger, cumin, coriander powder, and hing, and simmer the cooked rajma until flavorful.\n4. Cook unpolished red rice separately and steam French beans until tender but not mushy.\n5. Serve together as one balanced meal; optionally serve with fresh lemon juice as a vitamin C source to support plant-based non-heme iron absorption.',
    suitableDiseaseConditions:
      'High Cholesterol (suitable as part of a fibre-rich, heart-conscious diet) | Conditional: Diabetes (consider rice portions and individual post-meal glucose response); Anemia (provides some plant-based iron but is not a treatment for anemia)',
    suitableWomensHealthStage:
      'Anemia, PCOS (contributes dietary iron, fibre and plant protein as part of a balanced diet, but does not treat anemia or hormonal disorders)',
  },
  {
    id: 25,
    title: 'Steamed Fish / Grilled Tofu Curry with Brown Rice & Ridge Gourd',
    description: 'Gentle turmeric-coriander steamed protein paired with unpolished brown rice and soft stewed turai.',
    mealType: 'LUNCH',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'VARSHA',
    prepTimeMins: 28,
    costPerServingInr: 65.0,
    calories: 405.0,
    proteinGrams: 22.0,
    carbsGrams: 52.0,
    fatGrams: 8.5,
    ironMg: 3.2,
    keyIngredients: ['Freshwater Fish', 'Brown Rice', 'Ridge Gourd', 'Turmeric', 'Coriander'],
    whyRecommended: 'Bioavailable omega-3, Vitamin B12, and selenium support cardiac health and thyroid hormone conversion.',
    instructions:
      '1. Marinate freshwater white fish fillet or firm tofu cubes with turmeric, coriander powder, and lemon.\n2. Gently steam or simmer in a light coconut-coriander broth with curry leaves.\n3. Sauté peeled diced ridge gourd lightly with cumin; serve alongside steamed brown rice.',
    suitableDiseaseConditions: 'Thyroid, High Cholesterol, Hypertension',
    suitableWomensHealthStage: 'Postpartum, Menopause',
  },
  {
    id: 26,
    title: 'Pepper-Coriander Grilled Chicken with Jowar Roti & Mint Slaw',
    description: 'Lean herb-grilled chicken slices seasoned with cracked black pepper, turmeric, and fresh coriander paired with jowar rotis and cooling cucumber-mint slaw.',
    mealType: 'LUNCH',
    suitableDosha: 'KAPHA',
    suitableSeason: 'VASANTA',
    prepTimeMins: 25,
    costPerServingInr: 80.0,
    calories: 395.0,
    proteinGrams: 32.0,
    carbsGrams: 40.0,
    fatGrams: 8.0,
    ironMg: 2.8,
    keyIngredients: ['Chicken Breast', 'Jowar Flour', 'Black Pepper', 'Fresh Coriander', 'Cucumber-Mint'],
    whyRecommended: 'High-protein, low-fat poultry gently stimulates Kapha metabolism without heavy saturated fat or sluggishness.',
    instructions:
      '1. Coat lean chicken strips with cracked black pepper, turmeric, coriander, ginger paste, and lime; rest 15 mins.\n2. Grill on a hot pan until tender and juicy.\n3. Serve with two gluten-free jowar rotis and shredded cucumber-mint slaw.',
    suitableDiseaseConditions: 'Obesity, Diabetes, Thyroid (Non-Vegetarian)',
    suitableWomensHealthStage: 'PCOS, Anemia',
  },
  {
    id: 27,
    title: 'Coconut-Coriander Freshwater Fish Curry with Steamed Red Rice',
    description: 'Mild coconut-coriander poached white freshwater fish fillet simmered with curry leaves and served with unpolished red rice.',
    mealType: 'LUNCH',
    suitableDosha: 'PITTA',
    suitableSeason: 'SHARAD',
    prepTimeMins: 30,
    costPerServingInr: 85.0,
    calories: 410.0,
    proteinGrams: 28.0,
    carbsGrams: 46.0,
    fatGrams: 10.5,
    ironMg: 2.6,
    keyIngredients: ['Freshwater Fish', 'Coconut', 'Fresh Coriander', 'Curry Leaves', 'Red Rice'],
    whyRecommended: 'Cooling coconut and fresh coriander balance Pitta heat while providing omega-3 fats and Vitamin B12.',
    instructions:
      '1. Blend grated coconut, fresh coriander leaves, turmeric, and cumin into a smooth mild paste.\n2. Simmer the curry base with curry leaves and water; slide in freshwater fish pieces and poach gently 6-7 mins.\n3. Serve warm over unpolished red rice.',
    suitableDiseaseConditions: 'Hypertension, Thyroid, Heart Wellness (Non-Vegetarian)',
    suitableWomensHealthStage: 'Postpartum, Menopause',
  },

  // =========================================================================
  // EVENING SNACK (8)
  // =========================================================================
  {
    id: 28,
    title: 'CCF Digestive Elixir (Cumin, Coriander, Fennel) with Roasted Chana',
    description: 'Warm herbal decoction of cumin, coriander, and fennel paired with crisp roasted Bengal gram.',
    mealType: 'EVENING_SNACK',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'VARSHA',
    prepTimeMins: 10,
    costPerServingInr: 15.0,
    calories: 120.0,
    proteinGrams: 5.8,
    carbsGrams: 18.0,
    fatGrams: 2.2,
    ironMg: 2.4,
    keyIngredients: ['Cumin', 'Coriander', 'Fennel Seeds', 'Roasted Bengal Gram'],
    whyRecommended: 'Rekindles digestive fire (Deepana-Pachana) safely without provoking gastric acid or hypertension.',
    instructions:
      '1. Simmer 1/2 tsp each whole cumin, coriander, and fennel seeds in 250 ml water for 5 minutes.\n2. Strain warm into a mug.\n3. Enjoy alongside 30g unsalted dry-roasted Bengal gram (chana).',
    suitableDiseaseConditions: 'GERD, IBS, Diabetes, Hypertension',
    suitableWomensHealthStage: 'PCOS, Menstruation',
  },
  {
    id: 29,
    title: 'Roasted Phool Makhana (Foxnuts) with Turmeric & Pink Salt',
    description: 'Puffed lotus seeds dry-roasted with wild turmeric and digestive rock salt.',
    mealType: 'EVENING_SNACK',
    suitableDosha: 'VATA',
    suitableSeason: 'HEMANTA',
    prepTimeMins: 10,
    costPerServingInr: 22.0,
    calories: 110.0,
    proteinGrams: 3.2,
    carbsGrams: 20.0,
    fatGrams: 1.5,
    ironMg: 1.1,
    keyIngredients: ['Foxnuts (Makhana)', 'Turmeric', 'Sendha Namak'],
    whyRecommended: 'Ultra-low sodium, heart-protective potassium, and calming lightness for evening hunger control.',
    instructions:
      '1. Warm a heavy skillet on low flame with 1/2 tsp A2 cow ghee.\n2. Add 1 bowl phool makhana and dry-roast 6-7 mins stirring constantly until crisp.\n3. Dust lightly with turmeric and sendha namak.',
    suitableDiseaseConditions: 'Hypertension, Diabetes, CKD, Obesity',
    suitableWomensHealthStage: 'Pregnancy, Menopause',
  },
  {
    id: 30,
    title: 'Sprouted Moong & Pomegranate Salad with Lemon Zest',
    description: 'Lightly steamed sprouted moong tossed with pomegranate arils, cilantro, and fresh lemon juice.',
    mealType: 'EVENING_SNACK',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'SHARAD',
    prepTimeMins: 10,
    costPerServingInr: 20.0,
    calories: 130.0,
    proteinGrams: 6.5,
    carbsGrams: 22.0,
    fatGrams: 1.0,
    ironMg: 2.2,
    keyIngredients: ['Sprouted Moong', 'Pomegranate', 'Fresh Lemon', 'Coriander'],
    whyRecommended: 'Active enzymes and Vitamin C optimize iron uptake and reduce vascular inflammation.',
    instructions:
      '1. Lightly steam sprouted green moong for 3 minutes (for easy digestion) and let cool.\n2. Toss with fresh pomegranate arils, finely chopped cucumber, and cilantro.\n3. Dress with fresh lemon zest/juice and roasted cumin.',
    suitableDiseaseConditions: 'Anemia, Hypertension, Obesity, Diabetes',
    suitableWomensHealthStage: 'Anemia, PCOS',
  },
  {
    id: 31,
    title: 'Ginger-Tulsi Herbal Tea with 2 Soaked Walnuts',
    description: 'Holy basil leaves and crushed ginger simmered in water, paired with omega-3 soaked walnuts.',
    mealType: 'EVENING_SNACK',
    suitableDosha: 'KAPHA',
    suitableSeason: 'SHISHIRA',
    prepTimeMins: 10,
    costPerServingInr: 25.0,
    calories: 105.0,
    proteinGrams: 2.6,
    carbsGrams: 6.0,
    fatGrams: 8.2,
    ironMg: 1.0,
    keyIngredients: ['Tulsi Leaves', 'Fresh Ginger', 'Walnuts (Akshota)'],
    whyRecommended: 'Tulsi adaptogens and walnut ALA omega-3 support endocrine, thyroid, and lipid balance.',
    instructions:
      '1. Crush 6 fresh Tulsi leaves and a small knob of ginger.\n2. Boil in 200 ml water for 5 minutes, cover briefly, and strain.\n3. Sip warm with 2 soaked peeled walnut halves.',
    suitableDiseaseConditions: 'Thyroid, High Cholesterol, Immunity, Hypertension',
    suitableWomensHealthStage: 'PCOS, Menopause',
  },
  {
    id: 32,
    title: 'Roasted Chana Sattu Cooler with Roasted Jeera',
    description: 'Roasted Bengal gram flour whisked in water with toasted cumin powder and fresh lemon.',
    mealType: 'EVENING_SNACK',
    suitableDosha: 'PITTA',
    suitableSeason: 'GRISHMA',
    prepTimeMins: 5,
    costPerServingInr: 15.0,
    calories: 135.0,
    proteinGrams: 7.2,
    carbsGrams: 21.0,
    fatGrams: 2.0,
    ironMg: 2.1,
    keyIngredients: ['Chana Sattu', 'Roasted Cumin', 'Lemon Juice'],
    whyRecommended: 'High-satiety plant protein stabilizes afternoon glucose dips without aggravating Pitta heat.',
    instructions:
      '1. Whisk 2 tbsp fine roasted chana sattu into 250 ml room-temperature water until completely smooth.\n2. Stir in 1/4 tsp roasted cumin powder, chopped mint, and fresh lemon juice.\n3. Drink freshly mixed without refined sugar.',
    suitableDiseaseConditions: 'Diabetes, Obesity, GERD, Hypertension',
    suitableWomensHealthStage: 'PCOS, Menopause',
  },
  {
    id: 33,
    title: 'Fresh Guava (Amrood) Slices with Cinnamon & Black Salt',
    description: 'Crisp ripe guava sprinkled with Ceylon cinnamon powder and a pinch of digestive kala namak.',
    mealType: 'EVENING_SNACK',
    suitableDosha: 'TRIDOSHA',
    suitableSeason: 'HEMANTA',
    prepTimeMins: 5,
    costPerServingInr: 18.0,
    calories: 95.0,
    proteinGrams: 2.6,
    carbsGrams: 19.0,
    fatGrams: 0.9,
    ironMg: 0.6,
    keyIngredients: ['Guava (Amrood)', 'Ceylon Cinnamon', 'Kala Namak'],
    whyRecommended: 'Extraordinary soluble fiber + Vitamin C lowers postprandial glucose and promotes non-heme iron uptake.',
    instructions:
      '1. Wash 1 medium crisp-ripe Indian guava and slice neatly.\n2. Lightly dust with a pinch of Ceylon cinnamon powder and kala namak (black salt).\n3. Chew thoroughly before late evening.',
    suitableDiseaseConditions: 'Diabetes, Anemia, Constipation, High Cholesterol',
    suitableWomensHealthStage: 'Anemia, PCOS',
  },
  {
    id: 34,
    title: 'Boiled Kala Chana (Black Chickpea) Chaat with Coriander',
    description: 'Protein-packed boiled black chickpeas seasoned with roasted cumin, fresh coriander, and lemon.',
    mealType: 'EVENING_SNACK',
    suitableDosha: 'KAPHA',
    suitableSeason: 'VASANTA',
    prepTimeMins: 15,
    costPerServingInr: 18.0,
    calories: 150.0,
    proteinGrams: 8.4,
    carbsGrams: 24.0,
    fatGrams: 2.2,
    ironMg: 3.1,
    keyIngredients: ['Black Chickpeas', 'Coriander', 'Roasted Jeera', 'Lemon'],
    whyRecommended: 'Iron-rich, high-satiety snack that supports hemoglobin and prevents evening glycemic crashes.',
    instructions:
      '1. Boil overnight-soaked kala chana in salted water until soft and drain.\n2. Toss warm chickpeas with finely chopped fresh coriander, diced tomato/cucumber, and roasted cumin.\n3. Squeeze fresh lemon juice for enhanced iron absorption.',
    suitableDiseaseConditions: 'Anemia, Diabetes, Obesity, PCOS',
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
      '1. Lightly sauté zucchini, carrots, and green beans with ginger and cumin in 1 tsp ghee.\n2. Simmer in mild vegetable stock with coriander powder until tender.\n3. Serve warm beside 1 small bowl steamed aged basmati rice.',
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
      '1. Toss tofu or fresh paneer cubes with turmeric, dried oregano/coriander, and pan-sear until golden.\n2. Lightly sauté zucchini slices in the same skillet.\n3. Arrange over cumin-steamed quinoa with fresh herbs.',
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
    description: 'Crisp roasted lotus foxnuts tossed with golden haldi and rock salt—calcium-dense, kidney-friendly, and naturally low in sodium.',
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
];
