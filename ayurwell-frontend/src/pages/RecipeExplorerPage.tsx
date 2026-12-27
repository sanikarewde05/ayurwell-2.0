import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../store';
import { BookOpen, Search, Clock, X, Utensils, ChefHat, Leaf, Sparkles } from 'lucide-react';
import { getFoodImage } from '../utils/foodImages';
import { setSearchQuery } from '../store/slices/recipeSlice';
import ayurvedicHerbsBg from '../assets/ayurvedic_herbs_bg.jpg';
import type { Recipe } from '../types';

const MEAL_SLOT_FILTERS: Array<{ id: string; label: string }> = [
  { id: 'ALL', label: 'All Meals' },
  { id: 'EARLY_MORNING', label: 'Early Morning' },
  { id: 'BREAKFAST', label: 'Breakfast' },
  { id: 'LUNCH', label: 'Lunch' },
  { id: 'EVENING_SNACK', label: 'Evening Snack' },
  { id: 'DINNER', label: 'Dinner' },
];

export const RecipeExplorerPage: React.FC = () => {
  const dispatch = useDispatch();
  const { recipes, searchQuery } = useSelector((state: RootState) => state.recipes);
  const [searchTerm, setSearchTerm] = useState(() => {
    return searchQuery || sessionStorage.getItem('ayurwell_recipe_search') || '';
  });
  const [selectedDosha, setSelectedDosha] = useState('ALL');
  const [selectedMealSlot, setSelectedMealSlot] = useState('ALL');
  const [activeModalRecipe, setActiveModalRecipe] = useState<Recipe | null>(null);

  useEffect(() => {
    const query = searchQuery || sessionStorage.getItem('ayurwell_recipe_search');
    if (query) {
      setSearchTerm(query);
    }
  }, [searchQuery]);

  const handleClearSearch = () => {
    setSearchTerm('');
    dispatch(setSearchQuery(''));
    sessionStorage.removeItem('ayurwell_recipe_search');
  };

  const filtered = recipes.filter((r) => {
    const matchesDosha =
      selectedDosha === 'ALL' ||
      r.suitableDosha.toUpperCase().includes(selectedDosha);
    const matchesSlot =
      selectedMealSlot === 'ALL' ||
      r.mealType === selectedMealSlot ||
      (selectedMealSlot === 'EARLY_MORNING' && r.mealType === 'MID_MORNING');

    if (!searchTerm.trim()) {
      return matchesDosha && matchesSlot;
    }
    const cleanSearch = searchTerm.toLowerCase();
    const stopWords = new Set(['with', 'and', 'for', 'the', 'from', 'over', 'into', 'warm', 'fresh', 'light', 'bowl', 'cup', 'tsp', 'tbsp']);
    const searchWords = cleanSearch
      .split(/[\s,&/+()-]+/)
      .filter((w) => w.length > 2 && !stopWords.has(w));
    const ingredientsHay = (r.keyIngredients || []).join(' ').toLowerCase();

    const matchesDirect =
      r.title.toLowerCase().includes(cleanSearch) ||
      r.description.toLowerCase().includes(cleanSearch) ||
      r.suitableDiseaseConditions.toLowerCase().includes(cleanSearch) ||
      ingredientsHay.includes(cleanSearch);

    const matchesWord =
      searchWords.length > 0 &&
      searchWords.some(
        (word) =>
          r.title.toLowerCase().includes(word) ||
          r.suitableDiseaseConditions.toLowerCase().includes(word) ||
          ingredientsHay.includes(word)
      );

    const matchesSearch = matchesDirect || matchesWord;
    return matchesSearch && matchesDosha && matchesSlot;
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header Banner with Culinary Spice Backdrop & Fluid Animations */}
      <div className="group relative overflow-hidden rounded-[32px] border border-[#1E5643]/60 shadow-lg hover:shadow-2xl transition-all duration-500">
        {/* Animated Culinary Background Image */}
        <div
          className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 ease-out group-hover:scale-105 animate-ambient-zoom"
          style={{ backgroundImage: `url(${ayurvedicHerbsBg})` }}
        />

        {/* Deep Botanical Forest Gradient Scrim for Crisp Readability + Visible Spice Artwork */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B291E]/95 via-[#123D2E]/88 to-[#123D2E]/55 pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(245,158,11,0.16),transparent_55%)] pointer-events-none" />

        {/* Subtle Top Luminous Hairline */}
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-400/70 via-amber-300/70 to-emerald-400/20 pointer-events-none" />

        {/* Animated Ambient Light Orbs */}
        <div className="absolute -left-16 -bottom-16 w-64 h-64 bg-emerald-400/20 rounded-full blur-3xl pointer-events-none animate-soft-pulse" />
        <div className="absolute right-8 -top-12 w-52 h-52 bg-amber-400/15 rounded-full blur-3xl pointer-events-none animate-soft-pulse" />

        {/* Foreground Content */}
        <div className="relative z-10 p-6 sm:p-8 md:p-9 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            {/* Shimmering Badge */}
            <div className="relative overflow-hidden inline-flex items-center gap-2 bg-white/15 backdrop-blur-md text-emerald-100 border border-white/25 px-4 py-1.5 rounded-full text-xs font-bold tracking-wide shadow-sm">
              <span className="absolute inset-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none animate-shimmer-sweep" />
              <BookOpen className="w-3.5 h-3.5 text-amber-300 relative z-10" />
              <span className="relative z-10">Ayurvedic Culinary Treasury</span>
              <Sparkles className="w-3.5 h-3.5 text-emerald-300 animate-gentle-float relative z-10" />
            </div>

            <h1 className="text-2xl sm:text-4xl font-serif font-bold text-white tracking-tight drop-shadow-xs">
              Ayurvedic Recipe Hub
            </h1>
          </div>

          {/* Right Side Interactive Frosted Stats & Filter Reset */}
          <div className="flex flex-col sm:flex-row md:flex-col items-start sm:items-center md:items-end gap-3 shrink-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  handleClearSearch();
                  setSelectedDosha('ALL');
                  setSelectedMealSlot('ALL');
                }}
                title="Show all curated recipes"
                className="px-4 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white text-left transition-all duration-300 hover:-translate-y-0.5 cursor-pointer shadow-sm"
              >
                <span className="text-[10px] uppercase tracking-wider font-bold text-emerald-200 block">
                  Treasury Collection
                </span>
                <span className="text-sm font-extrabold flex items-center gap-1.5 mt-0.5">
                  <ChefHat className="w-4 h-4 text-amber-300" />
                  <span>{recipes.length} Curated Dishes</span>
                </span>
              </button>

              <div className="px-4 py-2.5 rounded-2xl bg-white/12 backdrop-blur-md border border-white/20 text-white shadow-sm">
                <span className="text-[10px] uppercase tracking-wider font-bold text-amber-200 block">
                  Dosha &amp; Clinical
                </span>
                <span className="text-sm font-extrabold flex items-center gap-1.5 mt-0.5">
                  <Leaf className="w-4 h-4 text-emerald-300 animate-gentle-float" />
                  <span>All 5 Meal Slots</span>
                </span>
              </div>
            </div>

            {searchTerm && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-300 hover:bg-amber-200 text-[#0B291E] shadow-md flex items-center gap-1.5 transition-all hover:-translate-y-0.5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Clear Filter ({searchTerm})</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-ivory-dark shadow-ayur space-y-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-96">
            <Search className="w-4 h-4 text-charcoal-muted absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search recipe title, disease, herb, or ingredient..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                dispatch(setSearchQuery(e.target.value));
              }}
              className="w-full pl-10 pr-9 py-2 rounded-xl border border-ivory-dark bg-ivory text-xs font-medium focus:outline-none focus:border-forest"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600 text-xs cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>

          <div className="flex items-center space-x-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
            {['ALL', 'TRIDOSHA', 'VATA', 'PITTA', 'KAPHA'].map((dosha) => (
              <button
                key={dosha}
                type="button"
                onClick={() => setSelectedDosha(dosha)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  selectedDosha === dosha ? 'bg-forest text-white shadow-2xs' : 'bg-ivory text-charcoal hover:bg-sage-light'
                }`}
              >
                {dosha}
              </button>
            ))}
          </div>
        </div>

        {/* Meal Slot Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-ivory-dark/70">
          {MEAL_SLOT_FILTERS.map((slot) => (
            <button
              key={slot.id}
              type="button"
              onClick={() => setSelectedMealSlot(slot.id)}
              className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                selectedMealSlot === slot.id
                  ? 'bg-emerald-100 text-emerald-950 border border-emerald-300'
                  : 'bg-[#FAF7F2] text-charcoal-muted hover:text-forest border border-transparent'
              }`}
            >
              {slot.label}
            </button>
          ))}
        </div>
      </div>

      {/* Recipe Cards Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-ivory-dark p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-800 flex items-center justify-center mx-auto">
            <Utensils className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-serif font-bold text-gray-900">No Matching Recipe Found</h3>
          <p className="text-xs text-gray-500 max-w-md mx-auto">
            We couldn't find a recipe matching &ldquo;{searchTerm}&rdquo;. Try browsing all recipes or clearing the search.
          </p>
          <button
            type="button"
            onClick={() => {
              handleClearSearch();
              setSelectedDosha('ALL');
              setSelectedMealSlot('ALL');
            }}
            className="px-5 py-2 rounded-xl bg-forest text-white text-xs font-bold hover:bg-emerald-900 transition-colors cursor-pointer"
          >
            Show All Recipes
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((recipe) => {
            const imgUrl = getFoodImage(recipe.title);
            return (
              <div
                key={recipe.id}
                onClick={() => setActiveModalRecipe(recipe)}
                className="bg-white rounded-3xl border border-ivory-dark shadow-ayur hover:shadow-xl hover:-translate-y-1.5 hover:border-emerald-300 transition-all duration-300 overflow-hidden flex flex-col justify-between group cursor-pointer"
              >
                {/* Image Frame */}
                <div className="relative h-48 w-full overflow-hidden bg-ivory">
                  <img
                    src={imgUrl}
                    alt={recipe.title}
                    className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-bold text-forest uppercase tracking-wider border border-white/40 shadow-sm">
                    {recipe.suitableDosha}
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-serif font-bold text-forest text-base group-hover:text-emerald-700 transition-colors">
                      {recipe.title}
                    </h3>
                    <p className="text-xs text-charcoal-muted mt-1 leading-relaxed line-clamp-2">
                      {recipe.description}
                    </p>
                  </div>

                  {/* Macro & Time Bar */}
                  <div className="pt-3 border-t border-ivory-dark space-y-2 text-xs">
                    <div className="flex items-center justify-between text-charcoal font-medium">
                      <span className="flex items-center space-x-1 text-charcoal-muted">
                        <Clock className="w-3.5 h-3.5 text-sage" />
                        <span>{recipe.prepTimeMins} mins</span>
                      </span>
                      <span className="font-bold text-forest">{recipe.calories} kcal</span>
                    </div>

                    <div className="grid grid-cols-3 gap-1 text-[11px] text-center font-mono pt-1">
                      <div className="bg-ivory p-1.5 rounded-lg border border-ivory-dark">
                        <span className="block text-[9px] text-charcoal-muted uppercase font-bold">Protein</span>
                        <span className="font-bold text-forest">{recipe.proteinGrams}g</span>
                      </div>
                      <div className="bg-ivory p-1.5 rounded-lg border border-ivory-dark">
                        <span className="block text-[9px] text-charcoal-muted uppercase font-bold">Carbs</span>
                        <span className="font-bold text-forest">{recipe.carbsGrams}g</span>
                      </div>
                      <div className="bg-ivory p-1.5 rounded-lg border border-ivory-dark">
                        <span className="block text-[9px] text-charcoal-muted uppercase font-bold">Iron</span>
                        <span className="font-bold text-amber-800">{recipe.ironMg}mg</span>
                      </div>
                    </div>
                  </div>

                  {/* Suitable Conditions */}
                  <div className="pt-2 text-[10px] space-y-1">
                    <span className="text-charcoal-muted font-bold block">Suitable Diseases:</span>
                    <span className="px-2.5 py-1 rounded-lg bg-sage-light/70 text-forest font-semibold block truncate border border-emerald-200/50">
                      {recipe.suitableDiseaseConditions}
                    </span>
                  </div>

                  {/* Action Link */}
                  <div className="pt-2">
                    <button
                      type="button"
                      className="w-full py-2 rounded-xl text-xs font-bold bg-[#FAF7F2] text-[#1B4D3E] group-hover:bg-[#1B4D3E] group-hover:text-white hover:bg-[#1B4D3E] hover:text-white border border-[#E7E0D3] group-hover:border-[#1B4D3E] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <ChefHat className="w-3.5 h-3.5 shrink-0" />
                      <span>View Preparation Steps</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* RECIPE DETAILS & PREPARATION MODAL */}
      {activeModalRecipe && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl border border-[#E7E0D3] max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header Frame */}
            <div className="relative h-48 w-full overflow-hidden bg-ivory shrink-0">
              <img
                src={getFoodImage(activeModalRecipe.title)}
                alt={activeModalRecipe.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              <button
                type="button"
                onClick={() => setActiveModalRecipe(null)}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/80 hover:bg-white text-gray-800 flex items-center justify-center shadow cursor-pointer transition-colors"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="absolute bottom-4 left-6 right-6 text-white">
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-600/90 text-white mb-1 shadow-xs">
                  {activeModalRecipe.suitableDosha} Dosha Friendly
                </span>
                <h2 className="text-xl sm:text-2xl font-serif font-bold text-white drop-shadow">
                  {activeModalRecipe.title}
                </h2>
              </div>
            </div>

            {/* Modal Scrollable Content */}
            <div className="p-6 sm:p-7 overflow-y-auto space-y-5 flex-1 text-xs">
              <p className="text-sm text-gray-700 leading-relaxed font-medium">
                {activeModalRecipe.description}
              </p>

              {/* Nutrition Quick Specs */}
              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="p-2.5 rounded-2xl bg-[#FAF7F2] border border-[#E7E0D3]">
                  <span className="text-[10px] text-gray-400 font-bold uppercase block">Calories</span>
                  <span className="text-sm font-bold text-gray-900">{activeModalRecipe.calories} kcal</span>
                </div>
                <div className="p-2.5 rounded-2xl bg-emerald-50 border border-emerald-200">
                  <span className="text-[10px] text-emerald-800 font-bold uppercase block">Protein</span>
                  <span className="text-sm font-bold text-emerald-950">{activeModalRecipe.proteinGrams}g</span>
                </div>
                <div className="p-2.5 rounded-2xl bg-amber-50 border border-amber-200">
                  <span className="text-[10px] text-amber-800 font-bold uppercase block">Carbs</span>
                  <span className="text-sm font-bold text-amber-950">{activeModalRecipe.carbsGrams}g</span>
                </div>
                <div className="p-2.5 rounded-2xl bg-blue-50 border border-blue-200">
                  <span className="text-[10px] text-blue-800 font-bold uppercase block">Time</span>
                  <span className="text-sm font-bold text-blue-950">{activeModalRecipe.prepTimeMins} min</span>
                </div>
              </div>

              {/* Key Ingredients & Ayurvedic Rationale */}
              {activeModalRecipe.keyIngredients && activeModalRecipe.keyIngredients.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-3">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1B4D3E] mr-1">
                    <Leaf className="w-3.5 h-3.5 text-emerald-700" />
                    Ingredients:
                  </span>
                  {activeModalRecipe.keyIngredients.map((ing, iIdx) => (
                    <span
                      key={iIdx}
                      className="text-[11px] font-medium text-emerald-950 bg-white border border-emerald-200/80 px-2.5 py-0.5 rounded-lg shadow-2xs"
                    >
                      {ing}
                    </span>
                  ))}
                </div>
              )}

              {activeModalRecipe.whyRecommended && (
                <div className="p-3.5 rounded-2xl bg-emerald-50/50 border border-emerald-200/70 flex items-start gap-2 text-emerald-950">
                  <Sparkles className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <p className="text-xs leading-relaxed">
                    <strong>Ayurvedic &amp; Clinical Benefit:</strong> {activeModalRecipe.whyRecommended}
                  </p>
                </div>
              )}

              {/* Cooking Instructions */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
                  <ChefHat className="w-4 h-4 text-emerald-700" />
                  <span>Ayurvedic Preparation Steps & Instructions</span>
                </h4>
                <div className="bg-[#FAF7F2] border border-[#E7E0D3] rounded-2xl p-4 sm:p-5 space-y-2">
                  {activeModalRecipe.instructions.split('\n').map((step, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-gray-800 leading-relaxed">
                      <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span>{step.replace(/^\d+\.\s*/, '')}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Suitable Conditions & Women's Health Stage */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="p-3.5 rounded-2xl bg-white border border-gray-200 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
                    Suitable Health Conditions:
                  </span>
                  <span className="text-xs font-semibold text-emerald-900 block">
                    {activeModalRecipe.suitableDiseaseConditions}
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-white border border-gray-200 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
                    Women&apos;s Health Alignment:
                  </span>
                  <span className="text-xs font-semibold text-teal-900 block">
                    {activeModalRecipe.suitableWomensHealthStage || 'General Wellness & Hormone Harmony'}
                  </span>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 sm:p-5 border-t border-[#EBE4D8] bg-white flex items-center justify-end">
              <button
                type="button"
                onClick={() => setActiveModalRecipe(null)}
                className="px-6 py-2.5 rounded-xl bg-forest text-white text-xs font-bold hover:bg-emerald-900 transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
