import React, { useState, useEffect } from 'react';
import {
  X,
  CheckCircle2,
  PieChart,
  Ban,
  UtensilsCrossed,
  Search,
  Plus,
  Trash2,
  RotateCcw,
  Sparkles,
  Flame,
  Check,
  Clock,
} from 'lucide-react';
import type { MealItemTemplate } from '../../data/diseaseDietData';
import type { MealLogItem, FoodSearchItem, ConsumptionStatus } from '../../types/foodTracking';
import { axiosClient } from '../../api/axiosClient';

// Pre-indexed quick Indian foods for immediate offline selection if search query is empty
const POPULAR_COMMON_FOODS: FoodSearchItem[] = [
  { id: 101, foodName: 'Yellow Moong Dal (Cooked)', category: 'Pulse', servingSize: '1 Bowl (150g)', energyKcal: 165, proteinGrams: 9.5, carbsGrams: 24.0, fatGrams: 2.5, fiberGrams: 4.8 },
  { id: 102, foodName: 'Whole Wheat Roti / Chapati', category: 'Cereal', servingSize: '1 Roti (35g)', energyKcal: 85, proteinGrams: 3.1, carbsGrams: 17.5, fatGrams: 0.5, fiberGrams: 2.8 },
  { id: 103, foodName: 'Steamed Brown Rice', category: 'Cereal', servingSize: '1 Cup (150g)', energyKcal: 168, proteinGrams: 3.8, carbsGrams: 35.0, fatGrams: 1.2, fiberGrams: 2.5 },
  { id: 104, foodName: 'Oats Vegetable Porridge / Khichdi', category: 'Cereal', servingSize: '1 Bowl (200g)', energyKcal: 195, proteinGrams: 7.2, carbsGrams: 32.0, fatGrams: 3.8, fiberGrams: 5.5 },
  { id: 105, foodName: 'Fresh Curd / Plain Dahi (Low Fat)', category: 'Dairy', servingSize: '1 Small Bowl (100g)', energyKcal: 60, proteinGrams: 4.2, carbsGrams: 5.0, fatGrams: 2.2, fiberGrams: 0.0 },
  { id: 106, foodName: 'Palak Paneer (Light Ghee)', category: 'Vegetable/Dairy', servingSize: '1 Medium Bowl (150g)', energyKcal: 210, proteinGrams: 11.5, carbsGrams: 7.5, fatGrams: 14.0, fiberGrams: 3.8 },
  { id: 107, foodName: 'Sprouted Moong Salad', category: 'Pulse/Salad', servingSize: '1 Cup (120g)', energyKcal: 125, proteinGrams: 8.4, carbsGrams: 18.0, fatGrams: 1.0, fiberGrams: 6.2 },
  { id: 108, foodName: 'Boiled Egg (Large)', category: 'Egg/Protein', servingSize: '1 Egg (50g)', energyKcal: 74, proteinGrams: 6.3, carbsGrams: 0.4, fatGrams: 5.0, fiberGrams: 0.0 },
  { id: 109, foodName: 'Tender Coconut Water', category: 'Beverage', servingSize: '1 Glass (200ml)', energyKcal: 38, proteinGrams: 1.4, carbsGrams: 8.2, fatGrams: 0.2, fiberGrams: 1.1 },
  { id: 110, foodName: 'Fresh Papaya Slices', category: 'Fruit', servingSize: '1 Cup (140g)', energyKcal: 55, proteinGrams: 0.9, carbsGrams: 13.5, fatGrams: 0.2, fiberGrams: 2.4 },
  { id: 111, foodName: 'Soaked Almonds (Badam)', category: 'Nut/Seed', servingSize: '6 Kernels (15g)', energyKcal: 88, proteinGrams: 3.2, carbsGrams: 3.0, fatGrams: 7.5, fiberGrams: 1.8 },
  { id: 112, foodName: 'Idli with Sambar (2 pcs)', category: 'Breakfast', servingSize: '2 Idlis + Sambar', energyKcal: 190, proteinGrams: 6.5, carbsGrams: 36.0, fatGrams: 1.8, fiberGrams: 4.2 },
];

interface CustomFoodSelected {
  food: FoodSearchItem;
  quantityGrams: number;
}

function formatTimeTo12Hour(time24: string): string {
  if (!time24) return '';
  if (time24.toUpperCase().includes('AM') || time24.toUpperCase().includes('PM')) {
    return time24;
  }
  const [hStr, mStr] = time24.split(':');
  let h = parseInt(hStr, 10);
  const m = mStr || '00';
  if (isNaN(h)) return time24;
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  if (h === 0) h = 12;
  return `${h}:${m} ${ampm}`;
}

function parseTo24Hour(timeStr: string): string {
  if (!timeStr) return '';
  if (/^\d{2}:\d{2}$/.test(timeStr)) return timeStr;
  const match = timeStr.match(/(\d+):(\d+)\s*(AM|PM)?/i);
  if (match) {
    let h = parseInt(match[1], 10);
    const m = match[2].padStart(2, '0');
    const ampm = match[3] ? match[3].toUpperCase() : '';
    if (ampm === 'PM' && h < 12) h += 12;
    if (ampm === 'AM' && h === 12) h = 0;
    return `${String(h).padStart(2, '0')}:${m}`;
  }
  return '';
}

function getCurrentTimeFormatted(): string {
  const now = new Date();
  let h = now.getHours();
  const m = String(now.getMinutes()).padStart(2, '0');
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  if (h === 0) h = 12;
  return `${h}:${m} ${ampm}`;
}

function getDefaultTimeFromWindow(windowStr: string): string {
  if (!windowStr) return '8:00 AM';
  const parts = windowStr.split('-');
  if (parts.length > 0) {
    const raw = parts[0].trim();
    if (raw.toUpperCase().includes('AM') || raw.toUpperCase().includes('PM')) {
      return raw;
    }
    if (parts.length > 1) {
      const secondPart = parts[1].trim();
      const ampmMatch = secondPart.match(/(AM|PM)/i);
      if (ampmMatch) {
        return `${raw} ${ampmMatch[1].toUpperCase()}`;
      }
    }
    return `${raw} AM`;
  }
  return windowStr;
}

interface MealTrackingModalProps {
  isOpen: boolean;
  onClose: () => void;
  mealSlotKey: string; // BREAKFAST, MID_MORNING, LUNCH, EVENING_SNACK, DINNER
  mealSlotName: string; // "Breakfast", "Lunch", etc.
  timeWindow: string;
  plannedMeal: MealItemTemplate;
  existingLog?: MealLogItem;
  targetMacros: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
  };
  onSaveLog: (logData: {
    mealSlot: string;
    consumptionStatus: ConsumptionStatus;
    plannedFoodTitle: string;
    plannedFoodDescription?: string;
    actualFoodTitle: string;
    actualFoodDescription?: string;
    consumptionPercentage: number;
    quantityConsumed: string;
    consumedAtTime?: string;
    calories: number;
    proteinGrams: number;
    carbsGrams: number;
    fatGrams: number;
    fiberGrams: number;
  }) => Promise<void>;
  onDeleteLog?: (mealSlot: string) => Promise<void>;
}

export const MealTrackingModal: React.FC<MealTrackingModalProps> = ({
  isOpen,
  onClose,
  mealSlotKey,
  mealSlotName,
  timeWindow,
  plannedMeal,
  existingLog,
  targetMacros: _targetMacros,
  onSaveLog,
  onDeleteLog,
}) => {
  const [selectedStatus, setSelectedStatus] = useState<ConsumptionStatus>('ATE_FULL_MEAL');
  const [partialPercentage, setPartialPercentage] = useState<number>(50);
  const [consumedTime, setConsumedTime] = useState<string>('');

  // Different Food State
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchResults, setSearchResults] = useState<FoodSearchItem[]>(POPULAR_COMMON_FOODS);
  const [selectedDifferentFoods, setSelectedDifferentFoods] = useState<CustomFoodSelected[]>([]);
  const [searching, setSearching] = useState<boolean>(false);

  const [saving, setSaving] = useState<boolean>(false);

  // Initialize from existing log if present
  useEffect(() => {
    if (existingLog && existingLog.consumptionStatus !== 'NOT_TRACKED') {
      setSelectedStatus(existingLog.consumptionStatus);
      if (existingLog.consumptionStatus === 'ATE_PARTIAL_MEAL') {
        setPartialPercentage(existingLog.consumptionPercentage || 50);
      }
      setConsumedTime(existingLog.consumedAtTime || getDefaultTimeFromWindow(timeWindow));
    } else {
      setSelectedStatus('ATE_FULL_MEAL');
      setPartialPercentage(50);
      setSelectedDifferentFoods([]);
      setConsumedTime(getCurrentTimeFormatted());
    }
  }, [existingLog, isOpen, timeWindow]);

  // Debounced search for Option D
  useEffect(() => {
    if (selectedStatus !== 'ATE_DIFFERENT_FOOD') return;

    if (!searchQuery.trim()) {
      setSearchResults(POPULAR_COMMON_FOODS);
      return;
    }

    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await axiosClient.get(`/food-tracking/search?query=${encodeURIComponent(searchQuery)}`);
        if (res.data && Array.isArray(res.data) && res.data.length > 0) {
          setSearchResults(res.data);
        } else {
          // Fallback to local filter
          const filtered = POPULAR_COMMON_FOODS.filter(
            (f) =>
              f.foodName.toLowerCase().includes(searchQuery.toLowerCase()) ||
              f.category.toLowerCase().includes(searchQuery.toLowerCase())
          );
          setSearchResults(filtered);
        }
      } catch {
        const filtered = POPULAR_COMMON_FOODS.filter((f) =>
          f.foodName.toLowerCase().includes(searchQuery.toLowerCase())
        );
        setSearchResults(filtered);
      } finally {
        setSearching(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [searchQuery, selectedStatus]);

  if (!isOpen) return null;

  // Calculate nutrients based on current option
  const computeCurrentNutrients = () => {
    if (selectedStatus === 'SKIPPED_MEAL') {
      return {
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0,
        fiber: 0,
        title: 'Skipped Meal',
        desc: 'Meal was skipped by user',
        qty: '0% (Skipped)',
        pct: 0,
      };
    }

    if (selectedStatus === 'ATE_FULL_MEAL') {
      return {
        calories: plannedMeal.calories,
        protein: plannedMeal.protein,
        carbs: plannedMeal.carbs,
        fat: plannedMeal.fat,
        fiber: plannedMeal.fiber,
        title: plannedMeal.title,
        desc: plannedMeal.description,
        qty: 'Full Portion (100%)',
        pct: 100,
      };
    }

    if (selectedStatus === 'ATE_PARTIAL_MEAL') {
      const factor = partialPercentage / 100.0;
      return {
        calories: Math.round(plannedMeal.calories * factor),
        protein: Math.round(plannedMeal.protein * factor * 10) / 10,
        carbs: Math.round(plannedMeal.carbs * factor * 10) / 10,
        fat: Math.round(plannedMeal.fat * factor * 10) / 10,
        fiber: Math.round(plannedMeal.fiber * factor * 10) / 10,
        title: `${plannedMeal.title} (${partialPercentage}%)`,
        desc: `Ate ${partialPercentage}% of planned ${plannedMeal.portion}`,
        qty: `${partialPercentage}% of planned portion`,
        pct: partialPercentage,
      };
    }

    // ATE_DIFFERENT_FOOD
    if (selectedDifferentFoods.length === 0) {
      return {
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0,
        fiber: 0,
        title: 'Different Food (None selected)',
        desc: 'Please select what you ate below',
        qty: '0g',
        pct: 100,
      };
    }

    let c = 0;
    let p = 0;
    let cb = 0;
    let ft = 0;
    let fb = 0;
    const titles: string[] = [];

    selectedDifferentFoods.forEach((item) => {
      const mult = item.quantityGrams / 100.0;
      c += (item.food.energyKcal || 0) * mult;
      p += (item.food.proteinGrams || 0) * mult;
      cb += (item.food.carbsGrams || 0) * mult;
      ft += (item.food.fatGrams || 0) * mult;
      fb += (item.food.fiberGrams || 0) * mult;
      titles.push(`${item.food.foodName} (${item.quantityGrams}g)`);
    });

    return {
      calories: Math.round(c),
      protein: Math.round(p * 10) / 10,
      carbs: Math.round(cb * 10) / 10,
      fat: Math.round(ft * 10) / 10,
      fiber: Math.round(fb * 10) / 10,
      title: titles.join(', '),
      desc: `Logged ${selectedDifferentFoods.length} alternate food item(s)`,
      qty: `${selectedDifferentFoods.reduce((acc, i) => acc + i.quantityGrams, 0)}g total`,
      pct: 100,
    };
  };

  const currentValues = computeCurrentNutrients();

  const handleConfirm = async () => {
    setSaving(true);
    try {
      await onSaveLog({
        mealSlot: mealSlotKey,
        consumptionStatus: selectedStatus,
        plannedFoodTitle: plannedMeal.title,
        plannedFoodDescription: plannedMeal.description,
        actualFoodTitle: currentValues.title,
        actualFoodDescription: currentValues.desc,
        consumptionPercentage: currentValues.pct,
        quantityConsumed: currentValues.qty,
        consumedAtTime: selectedStatus !== 'SKIPPED_MEAL' ? consumedTime : undefined,
        calories: currentValues.calories,
        proteinGrams: currentValues.protein,
        carbsGrams: currentValues.carbs,
        fatGrams: currentValues.fat,
        fiberGrams: currentValues.fiber,
      });
      onClose();
    } catch (err) {
      console.error('Failed to log meal:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!onDeleteLog) return;
    setSaving(true);
    try {
      await onDeleteLog(mealSlotKey);
      onClose();
    } catch (err) {
      console.error('Failed to reset log:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="bg-[#FAF8F5] rounded-[32px] border border-[#E7E0D3] max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 sm:p-7 border-b border-[#EBE4D8] bg-white flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-3 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-900 border border-emerald-300">
                {mealSlotName} ({timeWindow})
              </span>
              <span className="text-xs text-gray-400">• Verified Nutrition Tracking</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-serif font-bold text-gray-900">
              Update Meal Consumption Status
            </h3>
            <p className="text-xs text-gray-600">
              Planned: <strong className="text-gray-900">{plannedMeal.title}</strong> ({plannedMeal.portion})
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 sm:p-7 overflow-y-auto space-y-6 flex-1">
          {/* Core 4 Choice Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Option 1: Ate Full Meal */}
            <button
              type="button"
              onClick={() => setSelectedStatus('ATE_FULL_MEAL')}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3 relative ${
                selectedStatus === 'ATE_FULL_MEAL'
                  ? 'bg-emerald-50/90 border-emerald-500 shadow-xs ring-2 ring-emerald-500/20'
                  : 'bg-white border-[#E7E0D3] hover:border-emerald-300'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  selectedStatus === 'ATE_FULL_MEAL' ? 'bg-emerald-600 text-white' : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-gray-900">1. Ate Full Meal</span>
                <span className="block text-[11px] text-gray-500 mt-0.5">
                  Consumed 100% of planned portion ({plannedMeal.calories} kcal)
                </span>
              </div>
              {selectedStatus === 'ATE_FULL_MEAL' && (
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-600 absolute right-3 top-3" />
              )}
            </button>

            {/* Option 2: Ate Partial Meal */}
            <button
              type="button"
              onClick={() => setSelectedStatus('ATE_PARTIAL_MEAL')}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3 relative ${
                selectedStatus === 'ATE_PARTIAL_MEAL'
                  ? 'bg-amber-50/90 border-amber-500 shadow-xs ring-2 ring-amber-500/20'
                  : 'bg-white border-[#E7E0D3] hover:border-amber-300'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  selectedStatus === 'ATE_PARTIAL_MEAL' ? 'bg-amber-600 text-white' : 'bg-amber-100 text-amber-800'
                }`}
              >
                <PieChart className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-gray-900">2. Ate Partial Meal</span>
                <span className="block text-[11px] text-gray-500 mt-0.5">
                  Adjust portion percentage (25%, 50%, 75%)
                </span>
              </div>
              {selectedStatus === 'ATE_PARTIAL_MEAL' && (
                <div className="w-2.5 h-2.5 rounded-full bg-amber-600 absolute right-3 top-3" />
              )}
            </button>

            {/* Option 3: Skipped Meal */}
            <button
              type="button"
              onClick={() => setSelectedStatus('SKIPPED_MEAL')}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3 relative ${
                selectedStatus === 'SKIPPED_MEAL'
                  ? 'bg-rose-50/90 border-rose-500 shadow-xs ring-2 ring-rose-500/20'
                  : 'bg-white border-[#E7E0D3] hover:border-rose-300'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  selectedStatus === 'SKIPPED_MEAL' ? 'bg-rose-600 text-white' : 'bg-rose-100 text-rose-800'
                }`}
              >
                <Ban className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-gray-900">3. Skipped Meal</span>
                <span className="block text-[11px] text-gray-500 mt-0.5">
                  Did not eat this meal (0 kcal recorded)
                </span>
              </div>
              {selectedStatus === 'SKIPPED_MEAL' && (
                <div className="w-2.5 h-2.5 rounded-full bg-rose-600 absolute right-3 top-3" />
              )}
            </button>

            {/* Option 4: Ate Something Different */}
            <button
              type="button"
              onClick={() => setSelectedStatus('ATE_DIFFERENT_FOOD')}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3 relative ${
                selectedStatus === 'ATE_DIFFERENT_FOOD'
                  ? 'bg-blue-50/90 border-blue-500 shadow-xs ring-2 ring-blue-500/20'
                  : 'bg-white border-[#E7E0D3] hover:border-blue-300'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  selectedStatus === 'ATE_DIFFERENT_FOOD' ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-800'
                }`}
              >
                <UtensilsCrossed className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-gray-900">4. Ate Something Different</span>
                <span className="block text-[11px] text-gray-500 mt-0.5">
                  Search & log alternative foods eaten
                </span>
              </div>
              {selectedStatus === 'ATE_DIFFERENT_FOOD' && (
                <div className="w-2.5 h-2.5 rounded-full bg-blue-600 absolute right-3 top-3" />
              )}
            </button>
          </div>

          {/* DYNAMIC CONFIGURATION ACCORDING TO SELECTION */}

          {/* Option A View: Full Meal Summary */}
          {selectedStatus === 'ATE_FULL_MEAL' && (
            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs space-y-2">
              <span className="font-bold text-emerald-950 block">✓ Planned Meal Fully Confirmed</span>
              <p className="text-emerald-900 leading-relaxed">
                Full planned nutritional values will be credited to your verified daily intake:{' '}
                <strong>{plannedMeal.calories} kcal</strong>, <strong>{plannedMeal.protein}g protein</strong>,{' '}
                <strong>{plannedMeal.carbs}g carbs</strong>, <strong>{plannedMeal.fat}g fat</strong>,{' '}
                <strong>{plannedMeal.fiber}g fiber</strong>.
              </p>
            </div>
          )}

          {/* Option B View: Partial Meal Controls */}
          {selectedStatus === 'ATE_PARTIAL_MEAL' && (
            <div className="p-5 rounded-2xl bg-white border border-[#E7E0D3] space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-800 uppercase tracking-wider">
                  Select Consumption Percentage:
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
                  {partialPercentage}% Consumed
                </span>
              </div>

              {/* Slider */}
              <input
                type="range"
                min="10"
                max="90"
                step="5"
                value={partialPercentage}
                onChange={(e) => setPartialPercentage(Number(e.target.value))}
                className="w-full accent-amber-600 cursor-pointer h-2 bg-gray-200 rounded-lg"
              />

              {/* Quick Preset Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                {[25, 33, 50, 66, 75].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setPartialPercentage(preset)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      partialPercentage === preset
                        ? 'bg-amber-600 text-white shadow-xs'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {preset === 25 ? '¼ (25%)' : preset === 33 ? '⅓ (33%)' : preset === 50 ? '½ (50%)' : preset === 66 ? '⅔ (66%)' : '¾ (75%)'}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Option C View: Skipped Meal Notice */}
          {selectedStatus === 'SKIPPED_MEAL' && (
            <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-200 text-xs space-y-2">
              <span className="font-bold text-rose-950 block">⚠️ Meal Will Be Marked As Skipped</span>
              <p className="text-rose-900 leading-relaxed">
                Zero calories and nutrients will be added for this meal slot. You can edit this entry anytime if your schedule changes later.
              </p>
            </div>
          )}

          {/* Option D View: Search & Add Alternative Foods */}
          {selectedStatus === 'ATE_DIFFERENT_FOOD' && (
            <div className="p-5 rounded-2xl bg-white border border-[#E7E0D3] space-y-4">
              <div className="space-y-1">
                <span className="text-xs font-bold text-gray-800 uppercase tracking-wider block">
                  Search & Add What You Ate:
                </span>
                <p className="text-[11px] text-gray-500">
                  Select items from our verified Indian & Ayurvedic nutritional dataset.
                </p>
              </div>

              {/* Search Bar */}
              <div className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search dal, roti, rice, eggs, salad, fruit..."
                  className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-gray-50/50"
                />
              </div>

              {/* Selected Foods Pill List */}
              {selectedDifferentFoods.length > 0 && (
                <div className="space-y-2 pt-1 border-t border-gray-100">
                  <span className="text-[11px] font-bold text-gray-600 uppercase tracking-wider block">
                    Selected Items ({selectedDifferentFoods.length}):
                  </span>
                  <div className="space-y-2">
                    {selectedDifferentFoods.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-blue-50/60 border border-blue-200 text-xs"
                      >
                        <div className="min-w-0 flex-1">
                          <span className="font-bold text-blue-950 block truncate">{item.food.foodName}</span>
                          <span className="text-[10px] text-blue-700">
                            {Math.round((item.food.energyKcal * item.quantityGrams) / 100)} kcal •{' '}
                            {Math.round(((item.food.proteinGrams * item.quantityGrams) / 100) * 10) / 10}g protein
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="10"
                            max="800"
                            step="10"
                            value={item.quantityGrams}
                            onChange={(e) => {
                              const val = Math.max(10, Number(e.target.value));
                              setSelectedDifferentFoods((prev) =>
                                prev.map((f, i) => (i === idx ? { ...f, quantityGrams: val } : f))
                              );
                            }}
                            className="w-16 p-1 border border-blue-300 rounded-lg text-center font-bold text-xs bg-white"
                          />
                          <span className="text-[10px] text-gray-500">g</span>
                          <button
                            type="button"
                            onClick={() => setSelectedDifferentFoods((prev) => prev.filter((_, i) => i !== idx))}
                            className="text-rose-500 hover:text-rose-700 p-1"
                            title="Remove"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Search Result Grid */}
              <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                {searching ? (
                  <div className="text-center py-4 text-xs text-gray-400">Searching dataset...</div>
                ) : searchResults.length === 0 ? (
                  <div className="text-center py-4 text-xs text-gray-400">No foods found. Try a different keyword.</div>
                ) : (
                  searchResults.map((food) => {
                    const isAlreadyAdded = selectedDifferentFoods.some((f) => f.food.foodName === food.foodName);
                    return (
                      <div
                        key={food.id}
                        className="flex items-center justify-between p-2 rounded-xl hover:bg-gray-100 text-xs transition-colors"
                      >
                        <div className="min-w-0 flex-1 pr-2">
                          <span className="font-semibold text-gray-800 block truncate">{food.foodName}</span>
                          <span className="text-[10px] text-gray-500">
                            {food.category} • {food.energyKcal} kcal / 100g • {food.proteinGrams}g prot
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (isAlreadyAdded) return;
                            setSelectedDifferentFoods([...selectedDifferentFoods, { food, quantityGrams: 100 }]);
                          }}
                          disabled={isAlreadyAdded}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all ${
                            isAlreadyAdded
                              ? 'bg-emerald-100 text-emerald-800 cursor-default'
                              : 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer'
                          }`}
                        >
                          {isAlreadyAdded ? (
                            <>
                              <Check className="w-3 h-3" /> Added
                            </>
                          ) : (
                            <>
                              <Plus className="w-3 h-3" /> Add
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* ACTUAL TIME OF CONSUMPTION */}
          {selectedStatus !== 'SKIPPED_MEAL' && (
            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E7E0D3] space-y-3 shadow-2xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-800 shrink-0">
                    <Clock className="w-4 h-4 text-emerald-800" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-gray-900 block">
                      When did you have this meal?
                    </span>
                    <span className="text-[11px] text-gray-500">
                      Planned time: <strong className="text-emerald-900">{timeWindow}</strong>
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConsumedTime(getCurrentTimeFormatted())}
                    className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-900 transition-colors shadow-2xs"
                  >
                    ⚡ Right Now ({getCurrentTimeFormatted()})
                  </button>
                  <button
                    type="button"
                    onClick={() => setConsumedTime(getDefaultTimeFromWindow(timeWindow))}
                    className="px-2.5 py-1 rounded-xl text-[11px] font-semibold bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 transition-colors shadow-2xs"
                  >
                    🕒 On Schedule ({getDefaultTimeFromWindow(timeWindow)})
                  </button>
                </div>
              </div>

              {/* Time Input / Adjuster */}
              <div className="flex items-center gap-3 pt-1">
                <div className="flex items-center gap-2 bg-[#F7F5F0] border border-gray-300 rounded-xl px-3 py-1.5 focus-within:ring-2 focus-within:ring-emerald-500/20 focus-within:border-emerald-600">
                  <span className="text-xs font-bold text-gray-600">Actual Time:</span>
                  <input
                    type="time"
                    value={parseTo24Hour(consumedTime)}
                    onChange={(e) => {
                      if (e.target.value) {
                        setConsumedTime(formatTimeTo12Hour(e.target.value));
                      }
                    }}
                    className="text-xs font-bold text-gray-900 bg-transparent outline-none cursor-pointer"
                  />
                </div>

                {consumedTime && (
                  <span className="text-xs text-emerald-800 font-semibold flex items-center gap-1">
                    <Check className="w-3.5 h-3.5 text-emerald-600" /> Recorded at: <strong>{consumedTime}</strong>
                  </span>
                )}
              </div>
            </div>
          )}

          {/* PREVIEW OF ACTUAL CALCULATED INTAKE */}
          <div className="p-4 rounded-2xl bg-[#F0EDE6] border border-[#E0D9CB] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-700 flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-amber-600" /> Intake Preview for this Meal:
              </span>
              <span className="text-xs font-bold text-gray-900">
                {currentValues.calories} kcal ({currentValues.qty})
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2 pt-1 text-center text-xs">
              <div className="p-2 rounded-xl bg-white border border-gray-200">
                <span className="block text-[10px] text-gray-400 font-bold uppercase">Protein</span>
                <span className="font-bold text-emerald-800">{currentValues.protein}g</span>
              </div>
              <div className="p-2 rounded-xl bg-white border border-gray-200">
                <span className="block text-[10px] text-gray-400 font-bold uppercase">Carbs</span>
                <span className="font-bold text-amber-800">{currentValues.carbs}g</span>
              </div>
              <div className="p-2 rounded-xl bg-white border border-gray-200">
                <span className="block text-[10px] text-gray-400 font-bold uppercase">Fats</span>
                <span className="font-bold text-blue-800">{currentValues.fat}g</span>
              </div>
              <div className="p-2 rounded-xl bg-white border border-gray-200">
                <span className="block text-[10px] text-gray-400 font-bold uppercase">Fiber</span>
                <span className="font-bold text-teal-800">{currentValues.fiber}g</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-5 sm:p-6 border-t border-[#EBE4D8] bg-white flex flex-wrap items-center justify-between gap-3">
          <div>
            {existingLog && existingLog.consumptionStatus !== 'NOT_TRACKED' && onDeleteLog && (
              <button
                type="button"
                onClick={handleReset}
                disabled={saving}
                className="text-xs text-rose-600 hover:text-rose-800 font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset / Clear Status</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2.5 rounded-xl border border-gray-300 hover:bg-gray-100 text-xs font-semibold text-gray-700 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-[#1B4D3E] hover:bg-[#143E32] text-white text-xs font-bold shadow-sm hover:shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>{saving ? 'Saving...' : 'Confirm Meal Status'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
