import React, { useState, useMemo } from 'react';
import type { WomensHealthStage } from '../../types';
import { WOMENS_HEALTH_JOURNEYS, type JourneyMealItem } from '../../data/womensHealthData';
import {
  Utensils,
  Flame,
  Wheat,
  Activity,
  CheckCircle2,
  RefreshCw,
  Info,
  Clock,
  Sparkles,
  ShieldCheck,
  ChevronDown,
  Filter,
} from 'lucide-react';

interface WomensMealPlannerProps {
  currentStage: WomensHealthStage;
  dietaryPreference?: string;
}

// Healthy swap alternatives for Indian meals
const MEAL_SWAP_ALTERNATIVES: Record<string, JourneyMealItem[]> = {
  Breakfast: [
    {
      type: 'Breakfast',
      title: 'Sprouted Methi & Moong Chilla with Fresh Pudina Chutney',
      servingSize: '2 chillas (160g)',
      calories: 225,
      proteinG: 12.0,
      carbsG: 30.0,
      fatG: 4.5,
      fiberG: 7.2,
      keyNutrientHighlights: 'Protein: 12g, Low GI, Folate: 80mcg',
      dietarySuitability: ['Vegetarian', 'Vegan', 'Lactose-Free'],
      whyRecommended: 'Low glycemic start with sustained plant protein and blood sugar stability.',
      ayurvedicNote: 'Deepana (kindles Agni) and reduces Kapha sluggishness.',
    },
    {
      type: 'Breakfast',
      title: 'Steamed Vegetable Idlis (3 pcs) with Drumstick Sambhar',
      servingSize: '3 idlis + 1 bowl sambhar (200g)',
      calories: 260,
      proteinG: 9.0,
      carbsG: 48.0,
      fatG: 2.5,
      fiberG: 5.5,
      keyNutrientHighlights: 'Easily Digested, Fermented Probiotics, Iron: 2.1mg',
      dietarySuitability: ['Vegetarian', 'Vegan', 'Lactose-Free'],
      whyRecommended: 'Fermented batter is gentle on maternal and menstrual digestion.',
      ayurvedicNote: 'Laghu (light) and Sattvic; promotes easy downward movement.',
    },
    {
      type: 'Breakfast',
      title: 'Two Scrambled Organic Eggs with Spinach & 1 Multi-Grain Toast',
      servingSize: '1 plate (180g)',
      calories: 275,
      proteinG: 16.0,
      carbsG: 22.0,
      fatG: 12.0,
      fiberG: 3.5,
      keyNutrientHighlights: 'Choline: 250mg, Vitamin B12: 1.2mcg, High Bioavailable Protein',
      dietarySuitability: ['Eggetarian', 'Non-Vegetarian', 'Lactose-Free'],
      whyRecommended: 'Excellent bioavailable choline and B12 essential for fetal brain and neuro-recovery.',
      ayurvedicNote: 'Balya and Brimhana (strengthens deep tissues); pair with black pepper.',
    },
  ],
  'Mid-Morning': [
    {
      type: 'Mid-Morning',
      title: 'Amla (Indian Gooseberry) Juice & Handful of Soaked Walnuts',
      servingSize: '1 glass juice (150ml) + 4 walnut halves (15g)',
      calories: 120,
      proteinG: 2.5,
      carbsG: 10.0,
      fatG: 9.0,
      fiberG: 2.5,
      keyNutrientHighlights: 'Vitamin C: 120mg, Plant Omega-3 ALA: 1.5g',
      dietarySuitability: ['Vegetarian', 'Vegan', 'Lactose-Free'],
      whyRecommended: 'Concentrated natural Vitamin C primes the gut for optimal non-heme iron absorption at lunch.',
      ayurvedicNote: 'Rasayana (rejuvenator) and Tridosha-shamaka.',
    },
    {
      type: 'Mid-Morning',
      title: 'Tender Coconut Water with 1 tsp Soaked Sabja (Sweet Basil) Seeds',
      servingSize: '1 glass (220ml)',
      calories: 70,
      proteinG: 1.5,
      carbsG: 12.0,
      fatG: 0.8,
      fiberG: 3.0,
      keyNutrientHighlights: 'Potassium: 400mg, Electrolyte Balance, High Soluble Fiber',
      dietarySuitability: ['Vegetarian', 'Vegan', 'Lactose-Free'],
      whyRecommended: 'Rapid hydration and natural electrolytes to soothe bloating and water retention.',
      ayurvedicNote: 'Sheeta (cooling) Virya, calms aggravated Pitta and burning sensation.',
    },
  ],
  Lunch: [
    {
      type: 'Lunch',
      title: 'Steamed Fish Curry (Pomfret/Rohu) with Brown Rice & Raw Papaya Salad',
      servingSize: '1 fillet (120g) + 1 cup rice (150g)',
      calories: 410,
      proteinG: 26.0,
      carbsG: 45.0,
      fatG: 9.5,
      fiberG: 4.0,
      keyNutrientHighlights: 'EPA+DHA Omega-3: 850mg, Vitamin B12: 2.4mcg, Complete Protein: 26g',
      dietarySuitability: ['Non-Vegetarian', 'Lactose-Free'],
      whyRecommended: 'Marine omega-3 fatty acids strongly suppress inflammatory prostaglandins in dysmenorrhea and PCOS.',
      ayurvedicNote: 'Matsya (fish) increases Agni and strengthens Rakta-Mamsa Dhatus.',
    },
    {
      type: 'Lunch',
      title: 'Kala Chana (Black Chickpea) Masala with 2 Jowar Rotis & Cucumber Salad',
      servingSize: '1 katori chana (160g) + 2 jowar rotis (80g)',
      calories: 395,
      proteinG: 15.0,
      carbsG: 62.0,
      fatG: 6.5,
      fiberG: 11.5,
      keyNutrientHighlights: 'High Fibre: 11.5g, Iron: 4.8mg, Magnesium: 95mg',
      dietarySuitability: ['Vegetarian', 'Vegan', 'Lactose-Free'],
      whyRecommended: 'Extremely high in resistant starch and prebiotic fibre for hormone clearance in the gut.',
      ayurvedicNote: 'Kashaya (astringent) taste clears sluggish Kapha and balances Pitta.',
    },
  ],
  'Evening Snack': [
    {
      type: 'Evening Snack',
      title: 'Sprouted Horsegram (Kulattha) Salad with Pomegranate & Lemon',
      servingSize: '1 bowl (120g)',
      calories: 140,
      proteinG: 8.0,
      carbsG: 22.0,
      fatG: 1.5,
      fiberG: 5.5,
      keyNutrientHighlights: 'Iron: 3.5mg, Protein: 8g, Vitamin C: 25mg',
      dietarySuitability: ['Vegetarian', 'Vegan', 'Lactose-Free'],
      whyRecommended: 'Horsegram is exceptionally high in bioavailable iron and traditional pelvic circulation support.',
      ayurvedicNote: 'Supreme Medohara (fat-metabolizing) and Artava-clearing pulse in Charaka Samhita.',
    },
    {
      type: 'Evening Snack',
      title: 'Steamed Edamame / Boiled Green Peas with Chaat Masala & Lemon',
      servingSize: '1 bowl (130g)',
      calories: 150,
      proteinG: 11.0,
      carbsG: 14.0,
      fatG: 5.0,
      fiberG: 5.0,
      keyNutrientHighlights: 'Isoflavones: 35mg, Folate: 180mcg, Protein: 11g',
      dietarySuitability: ['Vegetarian', 'Vegan', 'Lactose-Free'],
      whyRecommended: 'Natural phytoestrogens provide gentle endocrine receptivity support during menopause transitions.',
      ayurvedicNote: 'Madhura-Kashaya; balances Pitta and Vata.',
    },
  ],
  Dinner: [
    {
      type: 'Dinner',
      title: 'Palak Paneer with 2 Whole Wheat Phulkas & Steamed Carrots',
      servingSize: '1 katori paneer (150g) + 2 phulkas',
      calories: 380,
      proteinG: 16.5,
      carbsG: 40.0,
      fatG: 14.0,
      fiberG: 5.8,
      keyNutrientHighlights: 'Calcium: 380mg, Protein: 16.5g, Folate: 120mcg',
      dietarySuitability: ['Vegetarian'],
      whyRecommended: 'Dense calcium and nocturnal protein synthesis for bone mineral support.',
      ayurvedicNote: 'Brimhana (tissue nourishing); best cooked with cumin and hing to ensure easy digestion.',
    },
    {
      type: 'Dinner',
      title: 'Clear Chicken & Bottle Gourd Broth with Boiled Rice & Turmeric',
      servingSize: '1 large bowl broth (250ml) + 1/2 cup rice',
      calories: 310,
      proteinG: 22.0,
      carbsG: 32.0,
      fatG: 6.0,
      fiberG: 2.5,
      keyNutrientHighlights: 'Easily Absorbed Collagen, Zinc: 3.8mg, Iron: 2.5mg',
      dietarySuitability: ['Non-Vegetarian', 'Lactose-Free'],
      whyRecommended: 'Ultra-light animal protein and collagen to repair postpartum perineal or surgical incisions.',
      ayurvedicNote: 'Mamsa Rasa (meat soup) is classical Ayurvedic nutrition for deep convalescence and tissue loss.',
    },
  ],
};

export const WomensMealPlanner: React.FC<WomensMealPlannerProps> = ({
  currentStage,
  dietaryPreference = 'All',
}) => {
  const journey = WOMENS_HEALTH_JOURNEYS[currentStage] || WOMENS_HEALTH_JOURNEYS.MENSTRUATION;
  
  // State for meals (allow swapping)
  const [currentMeals, setCurrentMeals] = useState<JourneyMealItem[]>(journey.sampleMeals);
  const [completedMeals, setCompletedMeals] = useState<Record<string, boolean>>({});
  const [activeDietFilter, setActiveDietFilter] = useState<string>(dietaryPreference || 'All');
  const [swappingMealType, setSwappingMealType] = useState<string | null>(null);

  // Sync meals when journey changes
  React.useEffect(() => {
    if (journey?.sampleMeals) {
      setCurrentMeals(journey.sampleMeals);
      setCompletedMeals({});
    }
  }, [currentStage]);

  // Daily totals calculation
  const dailyTotals = useMemo(() => {
    return currentMeals.reduce(
      (acc, meal) => {
        acc.calories += meal.calories;
        acc.protein += meal.proteinG;
        acc.carbs += meal.carbsG;
        acc.fat += meal.fatG;
        acc.fiber += meal.fiberG;
        return acc;
      },
      { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
    );
  }, [currentMeals]);

  const toggleMealCompleted = (type: string) => {
    setCompletedMeals((prev) => ({
      ...prev,
      [type]: !prev[type],
    }));
  };

  const handleSwapMeal = (mealType: string, newMeal: JourneyMealItem) => {
    setCurrentMeals((prev) =>
      prev.map((m) => (m.type === mealType ? newMeal : m))
    );
    setSwappingMealType(null);
  };

  // Filter suitability check
  const isMealVisible = (meal: JourneyMealItem) => {
    if (activeDietFilter === 'All') return true;
    return meal.dietarySuitability.includes(activeDietFilter as any);
  };

  return (
    <div className="space-y-6">
      {/* SECTION HEADER */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-ivory-dark shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-ivory-dark pb-6">
          <div>
            <div className="flex items-center space-x-2 text-xs font-bold text-forest uppercase tracking-widest mb-1">
              <Utensils className="w-4 h-4 text-gold" />
              <span>Evidence-Based Indian Ahara Plan</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-forest-dark">
              5-Meal Daily Nutrition Schedule
            </h2>
            <p className="text-xs sm:text-sm text-charcoal/70 mt-1 max-w-2xl">
              Calibrated for <strong className="text-forest font-semibold">{journey.title} ({journey.sanskritSubtitle})</strong> in alignment with ICMR-NIN 2024 dietary guidelines and classical Ayurvedic Ahara principles.
            </p>
          </div>

          {/* DIETARY FILTER PILLS */}
          <div className="flex flex-wrap items-center gap-1.5 self-start md:self-auto bg-ivory p-1.5 rounded-2xl border border-ivory-dark">
            <span className="text-[11px] font-bold text-charcoal/60 px-2 flex items-center gap-1">
              <Filter className="w-3 h-3" /> Filter:
            </span>
            {['All', 'Vegetarian', 'Vegan', 'Eggetarian', 'Non-Vegetarian', 'Lactose-Free'].map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveDietFilter(filter)}
                className={`text-xs px-3 py-1 rounded-xl font-bold transition-all ${
                  activeDietFilter === filter
                    ? 'bg-forest text-white shadow-sm'
                    : 'text-charcoal/70 hover:text-forest hover:bg-white'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {/* DAILY MACRO SUMMARY CARDS */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4 mt-6">
          <div className="bg-gradient-to-br from-amber-50/80 to-amber-100/40 p-4 rounded-2xl border border-amber-200/70">
            <div className="flex items-center justify-between text-amber-800 text-xs font-bold mb-1">
              <span>Energy</span>
              <Flame className="w-4 h-4" />
            </div>
            <div className="text-2xl font-serif font-bold text-amber-950">
              {Math.round(dailyTotals.calories)}
            </div>
            <div className="text-[11px] text-amber-700/80 font-medium">kcal daily total</div>
          </div>

          <div className="bg-gradient-to-br from-emerald-50/80 to-emerald-100/40 p-4 rounded-2xl border border-emerald-200/70">
            <div className="flex items-center justify-between text-emerald-800 text-xs font-bold mb-1">
              <span>Protein</span>
              <Activity className="w-4 h-4" />
            </div>
            <div className="text-2xl font-serif font-bold text-emerald-950">
              {dailyTotals.protein.toFixed(1)}g
            </div>
            <div className="text-[11px] text-emerald-700/80 font-medium">ICMR RDA target ~46–65g</div>
          </div>

          <div className="bg-gradient-to-br from-sky-50/80 to-sky-100/40 p-4 rounded-2xl border border-sky-200/70">
            <div className="flex items-center justify-between text-sky-800 text-xs font-bold mb-1">
              <span>Carbohydrates</span>
              <Wheat className="w-4 h-4" />
            </div>
            <div className="text-2xl font-serif font-bold text-sky-950">
              {dailyTotals.carbs.toFixed(1)}g
            </div>
            <div className="text-[11px] text-sky-700/80 font-medium">Complex low-GI grains</div>
          </div>

          <div className="bg-gradient-to-br from-purple-50/80 to-purple-100/40 p-4 rounded-2xl border border-purple-200/70">
            <div className="flex items-center justify-between text-purple-800 text-xs font-bold mb-1">
              <span>Dietary Fibre</span>
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="text-2xl font-serif font-bold text-purple-950">
              {dailyTotals.fiber.toFixed(1)}g
            </div>
            <div className="text-[11px] text-purple-700/80 font-medium">Min 30g daily goal</div>
          </div>

          <div className="col-span-2 sm:col-span-1 bg-gradient-to-br from-rose-50/80 to-rose-100/40 p-4 rounded-2xl border border-rose-200/70">
            <div className="flex items-center justify-between text-rose-800 text-xs font-bold mb-1">
              <span>Healthy Fats</span>
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div className="text-2xl font-serif font-bold text-rose-950">
              {dailyTotals.fat.toFixed(1)}g
            </div>
            <div className="text-[11px] text-rose-700/80 font-medium">Desi ghee, nuts & seeds</div>
          </div>
        </div>
      </div>

      {/* 5-MEAL CARDS LIST */}
      <div className="space-y-4">
        {currentMeals.map((meal, index) => {
          const isCompleted = !!completedMeals[meal.type];
          const isCompatible = isMealVisible(meal);

          return (
            <div
              key={meal.type}
              className={`bg-white rounded-3xl p-5 sm:p-6 border transition-all duration-300 ${
                isCompleted
                  ? 'border-emerald-300 bg-emerald-50/20 shadow-sm'
                  : 'border-ivory-dark hover:border-forest/40 hover:shadow-md'
              } ${!isCompatible ? 'opacity-50' : ''}`}
            >
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                
                {/* Left: Meal badge & Description */}
                <div className="flex-1 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-forest text-white">
                      <Clock className="w-3.5 h-3.5 text-gold" />
                      <span>Meal {index + 1}: {meal.type}</span>
                    </span>

                    <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold bg-ivory text-charcoal border border-ivory-dark">
                      Portion: {meal.servingSize}
                    </span>

                    {meal.dietarySuitability.map((suit) => (
                      <span
                        key={suit}
                        className="text-[11px] px-2 py-0.5 rounded-full font-bold bg-emerald-100 text-emerald-800"
                      >
                        {suit}
                      </span>
                    ))}

                    {isCompleted && (
                      <span className="inline-flex items-center space-x-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Logged Today</span>
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg sm:text-xl font-serif font-bold text-charcoal">
                    {meal.title}
                  </h3>

                  {/* Highlights Pill */}
                  <div className="inline-block bg-gold/10 text-forest-dark border border-gold/30 px-3 py-1 rounded-xl text-xs font-bold">
                    Key Highlights: {meal.keyNutrientHighlights}
                  </div>

                  {/* Dual Rationale Cards (Clinical + Ayurvedic) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                    <div className="bg-blue-50/60 border border-blue-200/70 p-3.5 rounded-2xl text-xs">
                      <div className="font-bold text-blue-900 mb-1 flex items-center gap-1.5">
                        <Info className="w-3.5 h-3.5 text-blue-700" />
                        <span>Evidence-Based Nutrition Rationale</span>
                      </div>
                      <p className="text-blue-950/80 leading-relaxed font-sans">
                        {meal.whyRecommended}
                      </p>
                    </div>

                    <div className="bg-amber-50/60 border border-amber-200/70 p-3.5 rounded-2xl text-xs">
                      <div className="font-bold text-amber-900 mb-1 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-amber-700" />
                        <span>Ayurvedic Ahara Principle</span>
                      </div>
                      <p className="text-amber-950/80 leading-relaxed font-sans">
                        {meal.ayurvedicNote}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Right: Macro Pill + Action Buttons */}
                <div className="lg:w-64 flex flex-col items-stretch justify-between bg-ivory/60 p-4 rounded-2xl border border-ivory-dark space-y-4">
                  <div>
                    <div className="text-xs font-bold text-charcoal/60 uppercase tracking-wider mb-2">
                      Meal Macronutrients
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-white p-2 rounded-xl border border-ivory-dark">
                        <span className="text-[10px] text-charcoal/60 block">Calories</span>
                        <span className="font-bold text-charcoal text-sm">{meal.calories} kcal</span>
                      </div>
                      <div className="bg-white p-2 rounded-xl border border-ivory-dark">
                        <span className="text-[10px] text-charcoal/60 block">Protein</span>
                        <span className="font-bold text-emerald-800 text-sm">{meal.proteinG}g</span>
                      </div>
                      <div className="bg-white p-2 rounded-xl border border-ivory-dark">
                        <span className="text-[10px] text-charcoal/60 block">Carbs</span>
                        <span className="font-bold text-sky-800 text-sm">{meal.carbsG}g</span>
                      </div>
                      <div className="bg-white p-2 rounded-xl border border-ivory-dark">
                        <span className="text-[10px] text-charcoal/60 block">Fibre</span>
                        <span className="font-bold text-purple-800 text-sm">{meal.fiberG}g</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col space-y-2 pt-2 border-t border-ivory-dark">
                    <button
                      onClick={() => toggleMealCompleted(meal.type)}
                      className={`w-full py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center space-x-1.5 transition-all ${
                        isCompleted
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'bg-white text-forest border border-forest/30 hover:bg-forest/5'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{isCompleted ? 'Marked Consumed' : 'Mark as Eaten'}</span>
                    </button>

                    <button
                      onClick={() => setSwappingMealType(meal.type)}
                      className="w-full py-2 px-3 rounded-xl font-bold text-xs bg-white text-charcoal/80 border border-ivory-dark hover:bg-ivory hover:text-charcoal flex items-center justify-center space-x-1.5"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-gold" />
                      <span>Swap Alternative</span>
                    </button>
                  </div>
                </div>

              </div>
            </div>
          );
        })}
      </div>

      {/* MEAL SWAP MODAL */}
      {swappingMealType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto border border-ivory-dark shadow-2xl">
            <div className="flex items-center justify-between border-b border-ivory-dark pb-4 mb-6">
              <div>
                <span className="text-xs font-bold text-forest uppercase tracking-wider">
                  Interactive Nutrition Swapping
                </span>
                <h3 className="text-2xl font-serif font-bold text-forest-dark">
                  Alternative Dishes for {swappingMealType}
                </h3>
              </div>
              <button
                onClick={() => setSwappingMealType(null)}
                className="p-2 rounded-full hover:bg-ivory text-charcoal/60 hover:text-charcoal"
              >
                ✕
              </button>
            </div>

            <p className="text-xs sm:text-sm text-charcoal/70 mb-6">
              Select an evidence-based Indian dish alternative. Each option maintains nutrient parity and supports metabolic health for your selected journey.
            </p>

            <div className="space-y-4">
              {(MEAL_SWAP_ALTERNATIVES[swappingMealType] || []).map((altMeal, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl border border-ivory-dark hover:border-forest/50 bg-ivory/30 hover:bg-white transition-all space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-serif font-bold text-charcoal text-base">
                      {altMeal.title}
                    </h4>
                    <span className="text-xs font-bold bg-forest/10 text-forest px-3 py-1 rounded-full">
                      {altMeal.calories} kcal | {altMeal.proteinG}g Protein
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {altMeal.dietarySuitability.map((suit) => (
                      <span
                        key={suit}
                        className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800"
                      >
                        {suit}
                      </span>
                    ))}
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-ivory text-charcoal/70 border border-ivory-dark">
                      Portion: {altMeal.servingSize}
                    </span>
                  </div>

                  <p className="text-xs text-charcoal/80 leading-relaxed font-sans">
                    <strong>Why:</strong> {altMeal.whyRecommended}
                  </p>

                  <div className="flex items-center justify-between pt-2 border-t border-ivory-dark">
                    <span className="text-[11px] text-amber-800 font-medium">
                      🪷 {altMeal.ayurvedicNote}
                    </span>
                    <button
                      onClick={() => handleSwapMeal(swappingMealType, altMeal)}
                      className="px-4 py-1.5 rounded-xl bg-forest hover:bg-forest-light text-white font-bold text-xs shadow-sm transition-all"
                    >
                      Use This Meal
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-ivory-dark text-right">
              <button
                onClick={() => setSwappingMealType(null)}
                className="px-5 py-2 rounded-xl border border-ivory-dark font-bold text-xs text-charcoal hover:bg-ivory"
              >
                Close Without Swapping
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
