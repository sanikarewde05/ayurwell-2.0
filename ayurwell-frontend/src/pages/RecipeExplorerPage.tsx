import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../store';
import { BookOpen, Search, Clock, X, Utensils, ChefHat } from 'lucide-react';
import { getFoodImage } from '../utils/foodImages';
import { setSearchQuery } from '../store/slices/recipeSlice';
import type { Recipe } from '../types';

export const RecipeExplorerPage: React.FC = () => {
  const dispatch = useDispatch();
  const { recipes, searchQuery } = useSelector((state: RootState) => state.recipes);
  const [searchTerm, setSearchTerm] = useState(() => {
    return searchQuery || sessionStorage.getItem('ayurwell_recipe_search') || '';
  });
  const [selectedDosha, setSelectedDosha] = useState('ALL');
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
    if (!searchTerm.trim()) {
      return selectedDosha === 'ALL' || r.suitableDosha === selectedDosha;
    }
    const cleanSearch = searchTerm.toLowerCase();
    const searchWords = cleanSearch.split(/\s+/).filter((w) => w.length > 2);

    const matchesDirect =
      r.title.toLowerCase().includes(cleanSearch) ||
      r.description.toLowerCase().includes(cleanSearch) ||
      r.suitableDiseaseConditions.toLowerCase().includes(cleanSearch);

    const matchesWord = searchWords.some((word) =>
      r.title.toLowerCase().includes(word) ||
      r.description.toLowerCase().includes(word)
    );

    const matchesSearch = matchesDirect || matchesWord;
    const matchesDosha = selectedDosha === 'ALL' || r.suitableDosha === selectedDosha;
    return matchesSearch && matchesDosha;
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="bg-white p-6 sm:p-7 rounded-3xl border border-ivory-dark shadow-ayur flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 bg-sage-light text-forest px-3.5 py-1 rounded-full text-xs font-semibold mb-2">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Ayurvedic Culinary Treasury</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-forest">Ayurvedic Recipe Hub</h1>
          <p className="text-sm text-charcoal-muted mt-1 max-w-2xl">
            Therapeutic Ayurvedic recipes formulated with authentic Rasas, dosha pacification, clinical disease suitability, and exact preparation steps.
          </p>
        </div>

        {searchTerm && (
          <button
            type="button"
            onClick={handleClearSearch}
            className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 flex items-center gap-1.5 transition-colors cursor-pointer self-start md:self-auto"
          >
            <X className="w-3.5 h-3.5" />
            <span>Clear Filter ({searchTerm})</span>
          </button>
        )}
      </div>

      {/* Controls */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-ivory-dark shadow-ayur flex flex-col sm:flex-row items-center justify-between gap-4">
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
            onClick={handleClearSearch}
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
                className="bg-white rounded-3xl border border-ivory-dark shadow-ayur hover:shadow-xl hover:border-emerald-300 transition-all duration-300 overflow-hidden flex flex-col justify-between group cursor-pointer"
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
                  <div className="absolute bottom-3 right-3 bg-forest/90 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1 rounded-lg flex items-center space-x-1 shadow-sm">
                    <span>₹{recipe.costPerServingInr} / serving</span>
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
                      className="w-full py-2 rounded-xl text-xs font-bold bg-[#FAF7F2] hover:bg-forest hover:text-white text-forest border border-[#E7E0D3] transition-all flex items-center justify-center gap-1.5"
                    >
                      <ChefHat className="w-3.5 h-3.5" />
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
