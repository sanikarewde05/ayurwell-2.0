import React, { useState, useEffect, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../store';
import { setCurrentPlan } from '../store/slices/dietSlice';
import {
  Sparkles,
  Bell,
  BellOff,
  Utensils,
  BarChart3,
  AlertTriangle,
  X,
  CloudSun,
  Search,
  RefreshCw,
  ExternalLink,
  ArrowRight,
} from 'lucide-react';
import { axiosClient } from '../api/axiosClient';
import { SeasonalFoodReplacementAnalysis, type WomensMedicalPlanProp } from '../components/seasonal/SeasonalFoodReplacementAnalysis';

const FALLBACK_IMAGE = '/images/ayurvedic_wisdom.jpg';

const SEASON_NATURE_IMAGES: Record<string, string> = {
  VASANTA: '/images/seasons/vasanta.jpg',
  GRISHMA: '/images/seasons/grishma.jpg',
  VARSHA: '/images/seasons/varsha.jpg',
  SHARAD: '/images/seasons/sharad.jpg',
  HEMANTA: '/images/seasons/hemanta.jpg',
  SHISHIRA: '/images/seasons/shishira.jpg',
};

const CLIMATE_OPTIONS = [
  'Auto',
  'Spring / Mild',
  'Hot & Dry',
  'Rainy / Monsoon',
  'Autumn / Warm',
  'Cool & Crisp',
  'Cold & Dry',
];

export const SeasonalRitucharyaPage: React.FC = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);
  const dietPlan = useSelector((state: RootState) => state.diet.currentPlan);
  const [selectedSeason, setSelectedSeason] = useState<string>('');
  const [climateOverride, setClimateOverride] = useState<string>('Auto');
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'discover' | 'replacement' | 'swap'>('discover');

  // Data & Modals
  const [data, setData] = useState<any | null>(null);
  const [womensPlan, setWomensPlan] = useState<WomensMedicalPlanProp | null>(null);
  const [, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedFoodModal, setSelectedFoodModal] = useState<any | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Food Discovery Filters
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [catFilter, setCatFilter] = useState<string>('All');
  const [doshaFilter, setDoshaFilter] = useState<string>('All');
  const [nutrientFilter, setNutrientFilter] = useState<string>('All');

  // Smart Food Swap State
  const [swapFoodId, setSwapFoodId] = useState<number | null>(null);
  const [swapReason, setSwapReason] = useState<string>('Not available locally');
  const [swapResult, setSwapResult] = useState<any | null>(null);

  const notify = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  const fetchRitucharya = async (seasonArg?: string, climateArg?: string, notifArg?: boolean) => {
    setLoading(true);
    setError(null);
    try {
      const res = await axiosClient.get('/ritucharya/personalized', {
        params: {
          season: seasonArg || undefined,
          climate: climateArg && climateArg !== 'Auto' ? climateArg : undefined,
          notificationsEnabled: notifArg ?? notificationsEnabled,
        },
      });
      setData(res.data);
      if (!seasonArg && res.data?.selectedSeasonCode) {
        setSelectedSeason(res.data.selectedSeasonCode);
      }
      const firstFood = res.data?.recommendedFoods?.[0];
      if (firstFood && !swapFoodId) {
        setSwapFoodId(firstFood.id);
      }
    } catch {
      setError('Unable to load Ritucharya intelligence. Please ensure the backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRitucharya();
    if (!dietPlan) {
      axiosClient
        .get('/diet/latest')
        .then((res) => {
          if (res.data) dispatch(setCurrentPlan(res.data));
        })
        .catch(() => {});
    }
    axiosClient
      .get('/womens-health/profile')
      .then((whRes) => {
        if (whRes.data?.stage) {
          return axiosClient.post('/womens-health/medical-plan', {
            stage: whRes.data.stage,
            dietaryPreference: whRes.data.dietaryPreference,
            age: whRes.data.age,
            heightCm: whRes.data.heightCm,
            weightKg: whRes.data.weightKg,
            activityLevel: whRes.data.activityLevel,
          });
        }
        return null;
      })
      .then((planRes) => {
        if (planRes?.data) setWomensPlan(planRes.data);
      })
      .catch(() => {});
  }, []);

  const handleSelectSeason = (code: string) => {
    setSelectedSeason(code);
    setCatFilter('All');
    fetchRitucharya(code, climateOverride, notificationsEnabled);
  };

  const handleClimateChange = (val: string) => {
    setClimateOverride(val);
    setCatFilter('All');
    fetchRitucharya(val === 'Auto' ? '' : undefined, val, notificationsEnabled);
  };

  const handleRunSwap = async (targetFoodId?: number, reasonOverride?: string) => {
    const id = targetFoodId ?? swapFoodId;
    if (!id) return;
    setSwapFoodId(id);
    setActiveTab('swap');
    try {
      const res = await axiosClient.get('/ritucharya/swap', {
        params: { foodId: id, reason: reasonOverride ?? swapReason },
      });
      setSwapResult(res.data);
    } catch {
      notify('Could not find swap options right now.');
    }
  };

  const allFoods = data?.recommendedFoods || [];
  const categories = useMemo(
    () => ['All', ...Array.from(new Set<string>(allFoods.map((f: any) => f.category)))],
    [allFoods]
  );
  const nutrientFocuses = useMemo(
    () => ['All', ...Array.from(new Set<string>(allFoods.map((f: any) => f.nutrientFocus).filter(Boolean)))],
    [allFoods]
  );

  const filteredFoods = useMemo(() => {
    return allFoods.filter((f: any) => {
      if (catFilter !== 'All' && f.category !== catFilter) return false;
      if (doshaFilter !== 'All' && !(f.suitableDoshas || '').toUpperCase().includes(doshaFilter) && !(f.suitableDoshas || '').includes('Tridoshic')) return false;
      if (nutrientFilter !== 'All' && f.nutrientFocus !== nutrientFilter) return false;
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        return (
          f.foodName.toLowerCase().includes(q) ||
          (f.vitaminsMinerals || '').toLowerCase().includes(q) ||
          (f.category || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [allFoods, catFilter, doshaFilter, nutrientFilter, searchTerm]);

  const seasonInfo = data?.seasonInfo;
  const allSeasons = data?.allSeasons || [];
  const dosha = data?.doshaPersonalization;

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-14">
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl bg-[#174B3A] text-white text-xs sm:text-sm font-bold shadow-xl border border-[#F3B94F]">
          {toastMsg}
        </div>
      )}

      {/* 1. SEASONAL HERO SECTION */}
      <div className="group rounded-3xl border border-white/25 ring-1 ring-[#F3B94F]/35 shadow-xl relative overflow-hidden p-6 sm:p-8">
        <div
          className="absolute inset-0 bg-cover bg-center animate-ambient-zoom transition-transform duration-1000 group-hover:scale-105"
          style={{
            backgroundImage: `url(${
              SEASON_NATURE_IMAGES[(seasonInfo?.seasonCode || selectedSeason || data?.selectedSeasonCode || '').toUpperCase()] ||
              seasonInfo?.heroImageUrl ||
              '/images/ayurvedic_wisdom.jpg'
            })`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0E3629]/94 via-[#174B3A]/85 to-[#1D543D]/68 backdrop-blur-[2px] pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-[#A7F3D0] text-xs font-extrabold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-[#F3B94F]" />
                <span>Namaste {user?.fullName?.split(' ')[0] || 'Shivani'} • {data?.appliedClimateContext || 'Current Season'}</span>
              </span>
              {dosha && (
                <span className="px-3 py-1 rounded-full bg-[#F3B94F] text-[#174B3A] text-xs font-extrabold">
                  Recommended for {dosha.prakriti}
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-4xl font-serif font-bold text-white tracking-tight">
              {seasonInfo?.name || 'Seasonal Ritucharya'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start lg:self-center">
            <div className="flex items-center space-x-2 bg-white/15 backdrop-blur-md border border-white/25 rounded-2xl px-3 py-2 text-white">
              <CloudSun className="w-4 h-4 text-[#F3B94F]" />
              <select
                aria-label="Regional climate"
                value={climateOverride}
                onChange={(e) => handleClimateChange(e.target.value)}
                className="bg-transparent text-xs sm:text-sm font-bold text-white focus:outline-none cursor-pointer [&>option]:text-[#174B3A]"
              >
                {CLIMATE_OPTIONS.map((c) => (
                  <option key={c} value={c}>Climate: {c}</option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => setNotificationsEnabled((p) => !p)}
              className={`px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-bold border flex items-center space-x-1.5 cursor-pointer ${
                notificationsEnabled ? 'bg-[#F3B94F] text-[#174B3A] border-[#F3B94F]' : 'bg-white/15 text-white border-white/25'
              }`}
            >
              {notificationsEnabled ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
              <span>{notificationsEnabled ? 'Alerts On' : 'Alerts Off'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. SIX-SEASON INTERACTIVE EXPLORER (Animated Duolingo + Ayurvedic Cards) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {allSeasons.map((s: any) => {
          const isSelected = (selectedSeason || data?.selectedSeasonCode) === s.seasonCode;
          const isCurrent = data?.detectedCurrentSeasonCode === s.seasonCode;
          return (
            <button
              type="button"
              key={s.seasonCode}
              onClick={() => handleSelectSeason(s.seasonCode)}
              className={`group rounded-2xl border-2 text-left transition-all duration-300 ease-out overflow-hidden cursor-pointer flex flex-col ${
                isSelected
                  ? 'border-[#0E2921] border-b-[6px] bg-gradient-to-br from-[#1B4D3E] to-[#12352B] text-white shadow-[0_12px_24px_-8px_rgba(27,77,62,0.45)] -translate-y-1 ring-2 ring-[#F3C74D]/80'
                  : 'border-[#E5E5E5] border-b-[5px] bg-white text-[#1B4D3E] hover:border-[#1B4D3E]/50 hover:-translate-y-1.5 hover:shadow-lg active:translate-y-[2px] active:border-b-2'
              }`}
            >
              <div className="h-24 sm:h-28 w-full relative overflow-hidden bg-[#E8F0E7]">
                <img
                  src={SEASON_NATURE_IMAGES[(s.seasonCode || '').toUpperCase()] || s.heroImageUrl || FALLBACK_IMAGE}
                  alt={s.name}
                  onError={(e) => { (e.currentTarget as HTMLImageElement).src = FALLBACK_IMAGE; }}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity duration-300" />
                {isCurrent && (
                  <span className="absolute top-2 right-2 inline-flex items-center gap-1 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#F3C74D] text-[#12352B] shadow-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#1B4D3E] animate-pulse" />
                    Current
                  </span>
                )}
                {isSelected && (
                  <span className="absolute bottom-2 left-2 text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/90 text-[#1B4D3E] shadow-xs">
                    Active
                  </span>
                )}
              </div>
              <div className="p-3.5 flex-1 flex flex-col justify-between min-h-[70px] space-y-1">
                <h3 className="font-serif font-bold text-xs sm:text-[13px] leading-snug line-clamp-1">{s.name}</h3>
                <p className={`text-[10px] font-medium truncate ${isSelected ? 'text-[#A7F3D0]' : 'text-[#56695F]'}`}>
                  {s.approximateMonths}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-[#FFDFE0] border-2 border-[#FF4B4B] border-b-4 text-sm font-bold text-[#B81D1D]">{error}</div>
      )}

      {/* 4. INTERACTIVE MODULE NAVIGATION TABS (Duolingo 3D Pills) */}
      <div className="flex flex-wrap gap-2.5 bg-[#E8F0E7]/90 p-2.5 rounded-3xl border-2 border-[#1B4D3E]/15">
        {[
          { id: 'discover', label: 'Discover Seasonal Foods', icon: Utensils },
          { id: 'replacement', label: 'Seasonal Food Replacement & Nutrition Analysis', icon: BarChart3 },
          { id: 'swap', label: 'Smart Food Swap', icon: RefreshCw },
        ].map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              type="button"
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center space-x-2 cursor-pointer transition-all border-2 active:translate-y-[2px] active:border-b-2 ${
                active
                  ? 'bg-[#1B4D3E] text-white border-[#12352B] border-b-[4px] shadow-md'
                  : 'bg-white text-[#1B4D3E] border-[#E5E5E5] border-b-[4px] hover:border-[#1B4D3E]/40 hover:bg-[#FAF7F2]'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'text-[#F3C74D]' : 'text-[#D94F76]'}`} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: DISCOVER SEASONAL FOODS */}
      {activeTab === 'discover' && data && (
        <div className="space-y-5">
          {/* Search & Multi-Filters */}
          <div className="bg-white/95 rounded-3xl border-2 border-[#E6D9CE] border-b-[6px] p-4 sm:p-5 space-y-3 shadow-[0_10px_24px_-14px_rgba(27,77,62,0.14)]">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="lg:col-span-2 relative">
                <Search className="w-4 h-4 text-[#56695F] absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search seasonal foods, nutrients..."
                  className="w-full pl-9 pr-3 py-2.5 rounded-2xl border-2 border-[#E5E5E5] border-b-4 bg-[#FAF7F2] text-xs sm:text-sm font-bold text-[#1B4D3E] focus:outline-none focus:border-[#1B4D3E] focus:bg-white transition-all"
                />
              </div>
              <select
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value)}
                className="px-3 py-2.5 rounded-2xl border-2 border-[#E5E5E5] border-b-4 bg-white text-xs font-extrabold text-[#1B4D3E] cursor-pointer focus:outline-none focus:border-[#1B4D3E]"
              >
                {categories.map((c) => <option key={c} value={c}>Category: {c}</option>)}
              </select>
              <select
                value={doshaFilter}
                onChange={(e) => setDoshaFilter(e.target.value)}
                className="px-3 py-2.5 rounded-2xl border-2 border-[#E5E5E5] border-b-4 bg-white text-xs font-extrabold text-[#1B4D3E] cursor-pointer focus:outline-none focus:border-[#1B4D3E]"
              >
                <option value="All">Dosha: All</option>
                <option value="VATA">Vata</option>
                <option value="PITTA">Pitta</option>
                <option value="KAPHA">Kapha</option>
              </select>
              <select
                value={nutrientFilter}
                onChange={(e) => setNutrientFilter(e.target.value)}
                className="px-3 py-2.5 rounded-2xl border-2 border-[#E5E5E5] border-b-4 bg-white text-xs font-extrabold text-[#1B4D3E] cursor-pointer focus:outline-none focus:border-[#1B4D3E]"
              >
                {nutrientFocuses.map((n) => <option key={n} value={n}>Nutrient: {n}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredFoods.map((food: any) => {
              return (
                <div key={food.id} className="group bg-white rounded-3xl border-2 border-[#E6D9CE] border-b-[6px] shadow-sm hover:-translate-y-1 hover:shadow-lg transition-all duration-200 overflow-hidden flex flex-col">
                  <div className="h-44 bg-[#E8F0E7] relative cursor-pointer overflow-hidden" onClick={() => setSelectedFoodModal(food)}>
                    <img
                      src={food.imageUrl || FALLBACK_IMAGE}
                      alt={food.foodName}
                      onError={(e) => { (e.currentTarget as HTMLImageElement).src = FALLBACK_IMAGE; }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#1B4D3E]/95 text-[#F3C74D] text-[10px] font-extrabold uppercase tracking-wider shadow-xs">
                      {food.category}
                    </span>
                  </div>
                  <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-serif font-bold text-base text-[#1B4D3E]">{food.foodName}</h4>
                        <span className="px-2 py-0.5 rounded-full bg-[#FFF4E0] border border-[#F3C74D] text-[11px] font-extrabold text-[#9A5B00] shrink-0">
                          {food.calories} kcal
                        </span>
                      </div>
                      <p className="text-[11px] text-[#56695F] font-semibold">
                        {food.servingSize} • {food.vitaminsMinerals}
                      </p>
                      <div className="flex flex-wrap gap-1.5 text-[11px] font-extrabold">
                        <span className="px-2 py-0.5 rounded-lg bg-[#E8F0E7] text-[#1B4D3E]">P: {food.proteinG}g</span>
                        <span className="px-2 py-0.5 rounded-lg bg-[#F4EAF1] text-[#80516F]">C: {food.carbsG}g</span>
                        <span className="px-2 py-0.5 rounded-lg bg-[#FFF4E0] text-[#9A5B00]">Fib: {food.fiberG}g</span>
                        <span className="px-2 py-0.5 rounded-lg bg-[#FDEBF0] text-[#D94F76]">Fat: {food.fatG}g</span>
                      </div>
                      {food.allergens && food.allergens !== 'None' && (
                        <p className="text-[11px] text-[#B0305B] font-bold">Allergens: {food.allergens}</p>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-2.5 border-t border-[#E6D9CE]">
                      <button
                        type="button"
                        onClick={() => setSelectedFoodModal(food)}
                        className="px-3 py-1.5 rounded-xl bg-[#1B4D3E] hover:bg-[#256753] border-b-[3px] border-[#12352B] active:border-b-0 active:translate-y-[2px] text-white text-[11px] font-extrabold cursor-pointer transition-all"
                      >
                        Why This?
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRunSwap(food.id)}
                        className="px-3 py-1.5 rounded-xl bg-[#FDEBF0] border-b-[3px] border-[#F4C2D0] active:border-b-0 active:translate-y-[2px] text-[#D94F76] text-[11px] font-extrabold cursor-pointer transition-all"
                      >
                        Swap
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Foods to Limit */}
          {(data.foodsToLimit || []).length > 0 && (
            <div className="bg-white/95 rounded-3xl border-2 border-[#F3C74D] border-b-[6px] p-5 space-y-3 shadow-sm">
              <h3 className="text-base font-serif font-bold text-[#9A5B00] flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 text-[#F59E0B]" />
                <span>Foods to Limit During This Season</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {data.foodsToLimit.map((item: any) => (
                  <div key={item.id} className="p-3.5 rounded-2xl bg-[#FFF8F4] border-2 border-[#F4C2D0] border-b-4 flex items-start space-x-3">
                    <img
                      src={item.imageUrl || FALLBACK_IMAGE}
                      alt={item.foodName}
                      onError={(e) => { (e.currentTarget as HTMLImageElement).src = FALLBACK_IMAGE; }}
                      className="w-14 h-14 rounded-xl object-cover shrink-0 border border-[#E6D9CE]"
                    />
                    <div className="text-xs space-y-0.5">
                      <h4 className="font-bold text-[#B0305B]">{item.foodName}</h4>
                      <p className="text-[#263B32]">{item.limitReason}</p>
                      <p className="font-extrabold text-[#1B4D3E]">Alternative: {item.alternativeFood}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SEASONAL FOOD REPLACEMENT & NUTRITION ANALYSIS */}
      {activeTab === 'replacement' && data && (
        <SeasonalFoodReplacementAnalysis
          seasonName={seasonInfo?.name || 'Current Season'}
          seasonalFoods={allFoods}
          dietPlan={dietPlan}
          womensPlan={womensPlan}
          dailyTargets={data?.dailyMacroTargets}
        />
      )}

      {/* TAB 3: SMART FOOD SWAP (Duolingo + Ayurvedic Theme) */}
      {activeTab === 'swap' && (
        <div className="bg-white/95 rounded-3xl border-2 border-[#E6D9CE] border-b-[6px] p-5 sm:p-7 shadow-[0_12px_30px_-14px_rgba(27,77,62,0.14)] space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-[#1B4D3E] border-2 border-[#12352B] border-b-4 flex items-center justify-center shrink-0 shadow-sm">
                <RefreshCw className="w-6 h-6 text-[#F3C74D]" />
              </div>
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#E8F0E7] border border-[#1B4D3E]/20 text-[#1B4D3E] text-[10px] font-extrabold uppercase tracking-wider mb-1">
                  AyurWell • Safe Substitution
                </span>
                <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#1B4D3E]">
                  Smart Seasonal Food Swap
                </h3>
                <p className="text-xs sm:text-sm text-[#56695F] font-medium mt-0.5">
                  Find safe, allergy- and pregnancy-validated seasonal alternatives.
                </p>
              </div>
            </div>
          </div>

          {/* Tactile Duolingo-style Input & Action Bar */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end bg-[#FAF7F2] p-4 rounded-2xl border-2 border-[#E6D9CE]">
            <div className="md:col-span-5 space-y-1.5">
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#1B4D3E]">
                Food to Replace
              </label>
              <select
                value={swapFoodId || ''}
                onChange={(e) => setSwapFoodId(Number(e.target.value))}
                className="w-full px-3.5 py-3 rounded-2xl border-2 border-[#E5E5E5] border-b-4 bg-white text-xs sm:text-sm font-bold text-[#1B4D3E] focus:outline-none focus:border-[#1B4D3E] cursor-pointer transition-all"
              >
                {allFoods.map((f: any) => (
                  <option key={f.id} value={f.id}>{f.foodName}</option>
                ))}
              </select>
            </div>

            <div className="md:col-span-4 space-y-1.5">
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#1B4D3E]">
                Swap Reason
              </label>
              <select
                value={swapReason}
                onChange={(e) => setSwapReason(e.target.value)}
                className="w-full px-3.5 py-3 rounded-2xl border-2 border-[#E5E5E5] border-b-4 bg-white text-xs sm:text-sm font-bold text-[#263B32] focus:outline-none focus:border-[#1B4D3E] cursor-pointer transition-all"
              >
                <option>Not available locally</option>
                <option>Disliked taste</option>
                <option>Allergy or intolerance</option>
                <option>Health condition suitability</option>
              </select>
            </div>

            <div className="md:col-span-3">
              <button
                type="button"
                onClick={() => handleRunSwap()}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#1B4D3E] hover:bg-[#256753] border-2 border-[#12352B] border-b-[5px] active:border-b-2 active:translate-y-[3px] text-white text-xs sm:text-sm font-extrabold tracking-wide uppercase transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#F3C74D]" />
                <span>Find Alternative</span>
              </button>
            </div>
          </div>

          {swapResult && (
            <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center pt-1">
              {/* Original Food Card */}
              <div className="md:col-span-4 p-4 rounded-2xl bg-[#FFF8F4] border-2 border-[#E6D9CE] border-b-[5px] flex items-center gap-3.5">
                <img
                  src={swapResult.originalFood?.imageUrl || FALLBACK_IMAGE}
                  alt={swapResult.originalFood?.foodName}
                  onError={(e) => { (e.currentTarget as HTMLImageElement).src = FALLBACK_IMAGE; }}
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-[#E6D9CE] shrink-0"
                />
                <div className="text-xs space-y-1 min-w-0">
                  <span className="inline-block px-2 py-0.5 rounded-full bg-[#FFF4E0] border border-[#F3C74D] text-[10px] font-extrabold uppercase tracking-wider text-[#9A5B00]">
                    Original Food
                  </span>
                  <h4 className="font-bold text-sm text-[#1B4D3E] truncate">
                    {swapResult.originalFood?.foodName}
                  </h4>
                  <p className="font-semibold text-[#56695F]">
                    {swapResult.originalFood?.calories} kcal • {swapResult.originalFood?.proteinG}g Protein
                  </p>
                </div>
              </div>

              {/* Center Matchup Arrow & Comparison */}
              <div className="md:col-span-3 flex flex-col items-center text-center space-y-2 px-2">
                <div className="w-11 h-11 rounded-2xl bg-white border-2 border-[#E5E5E5] border-b-4 flex items-center justify-center text-[#1B4D3E] shadow-xs">
                  <ArrowRight className="w-5 h-5" />
                </div>
                <p className="text-[11px] font-bold text-[#263B32] bg-[#FAF7F2] border border-[#E6D9CE] rounded-xl px-3 py-1.5 leading-snug">
                  {swapResult.nutritionalComparison}
                </p>
              </div>

              {/* Suggested Alternative Card */}
              <div className="md:col-span-4">
                {swapResult.suggestedAlternative ? (
                  <div className="p-4 rounded-2xl bg-[#E8F5EE] border-2 border-[#1B4D3E]/40 border-b-[5px] flex items-center gap-3.5">
                    <img
                      src={swapResult.suggestedAlternative.imageUrl || FALLBACK_IMAGE}
                      alt={swapResult.suggestedAlternative.foodName}
                      onError={(e) => { (e.currentTarget as HTMLImageElement).src = FALLBACK_IMAGE; }}
                      className="w-16 h-16 rounded-2xl object-cover border-2 border-[#1B4D3E]/30 shrink-0"
                    />
                    <div className="text-xs space-y-1 min-w-0">
                      <span className="inline-block px-2 py-0.5 rounded-full bg-[#1B4D3E] text-[#F3C74D] text-[10px] font-extrabold uppercase tracking-wider">
                        Ayurvedic Match
                      </span>
                      <h4 className="font-bold text-sm text-[#1B4D3E] truncate">
                        {swapResult.suggestedAlternative.foodName}
                      </h4>
                      <p className="font-semibold text-[#174B3A]">
                        {swapResult.suggestedAlternative.calories} kcal • {swapResult.suggestedAlternative.proteinG}g Protein
                      </p>
                      <p className="text-[11px] text-[#263B32] leading-snug">
                        {swapResult.reasonForReplacement}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-[#FFDFE0] border-2 border-[#FF4B4B] border-b-[5px] text-xs text-[#B81D1D] font-bold">
                    {swapResult.reasonForReplacement}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* WHY THIS FOOD? DETAIL MODAL */}
      {selectedFoodModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FFF8F4] rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto border-2 border-[#174B3A]/25 shadow-2xl">
            <div className="relative h-48">
              <img
                src={selectedFoodModal.imageUrl || FALLBACK_IMAGE}
                alt={selectedFoodModal.foodName}
                onError={(e) => { (e.currentTarget as HTMLImageElement).src = FALLBACK_IMAGE; }}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedFoodModal(null)}
                className="absolute top-3 right-3 p-2 rounded-full bg-[#D94F76] text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <span className="text-xs font-extrabold uppercase text-[#D94F76]">{selectedFoodModal.category}</span>
                <h3 className="text-2xl font-serif font-bold text-[#174B3A]">{selectedFoodModal.foodName}</h3>
                <p className="text-xs text-[#56695F]">Why We Recommend This Food ({selectedFoodModal.servingSize})</p>
              </div>
              <div className="space-y-2.5 text-xs">
                <div className="p-3 rounded-2xl bg-[#F1E2C9]/60 border border-[#F3B94F]/40">
                  <strong className="text-[#8F6214] block">A. Ayurvedic Perspective (Traditional Guidance)</strong>
                  <p className="text-[#263B32] mt-0.5">
                    {selectedFoodModal.ayurvedicProperties} • Suitable Doshas: {selectedFoodModal.suitableDoshas}. {selectedFoodModal.reasonForRecommendation}
                  </p>
                </div>
                <div className="p-3 rounded-2xl bg-[#E8F0E7] border border-[#174B3A]/20">
                  <strong className="text-[#174B3A] block">B. Nutritional Perspective (Modern Evidence)</strong>
                  <p className="text-[#263B32] mt-0.5">
                    {selectedFoodModal.calories} kcal, {selectedFoodModal.proteinG}g protein, {selectedFoodModal.carbsG}g carbs, {selectedFoodModal.fiberG}g fibre, {selectedFoodModal.fatG}g fat. Key nutrients: {selectedFoodModal.vitaminsMinerals}.
                  </p>
                </div>
                <div className="p-3 rounded-2xl bg-[#FDEBF0]/70 border border-[#D94F76]/25">
                  <strong className="text-[#D94F76] block">C. Personal Relevance</strong>
                  <p className="text-[#263B32] mt-0.5">
                    Matches your {dosha?.prakriti || 'assessed'} profile &amp; {selectedFoodModal.dietaryType} preference. Allergens: {selectedFoodModal.allergens || 'None'}.
                  </p>
                </div>
              </div>
              {selectedFoodModal.sourceUrl && (
                <a
                  href={selectedFoodModal.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] text-[#174B3A] underline flex items-center space-x-1"
                >
                  <span>Source: {selectedFoodModal.sourceName}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
