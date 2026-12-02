import type { StageDietPlanStructure } from '../data/womensDietPlanData';
import type { JourneyMealItem } from '../data/womensHealthData';

export interface MonthlyChartDay {
  dayNumber: number;
  weekNumber: number;
  dayName: string;
  themeTitle: string;
  phaseTitle: string;
  breakfast: string;
  lunch: string;
  dinner: string;
  dailyMorningElixir: string;
  targetCalories: number;
  proteinG: number;
  keyNutrient: string;
}

interface PdfExportOptions {
  planData: StageDietPlanStructure;
  currentMeals: JourneyMealItem[];
  dailyTotals: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
  };
  timeHorizon: 'day' | 'week' | 'month' | 'complete';
  activeDietFilter?: string;
  weeklyViewMode?: 'chart' | 'detail';
  monthlyViewMode?: 'chart' | 'phases';
  monthlyDays?: MonthlyChartDay[];
  selectedMonthWeekFilter?: number;
  adaptMealFn?: (mealText: string, diet: string) => string;
  getEmojiFn?: (
    mealType: 'breakfast' | 'lunch' | 'dinner' | 'elixir' | 'snack',
    title: string
  ) => string;
  userProfile?: {
    name?: string;
    age?: number;
    gender?: string;
    prakriti?: string;
    dietaryPreference?: string;
    weightKg?: number;
    heightCm?: number;
  };
}

const defaultAdaptMeal = (text: string) => text;
const defaultGetEmoji = (
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'elixir' | 'snack'
) => {
  if (mealType === 'breakfast') return '🥣';
  if (mealType === 'lunch') return '🍲';
  if (mealType === 'dinner') return '🥘';
  if (mealType === 'snack') return '🥗';
  return '🍵';
};

const mapJourneyMealToEmojiType = (
  type: string
): 'breakfast' | 'lunch' | 'dinner' | 'elixir' | 'snack' => {
  const t = type.toLowerCase();
  if (t.includes('breakfast')) return 'breakfast';
  if (t.includes('mid-morning') || t.includes('elixir')) return 'elixir';
  if (t.includes('lunch')) return 'lunch';
  if (t.includes('snack')) return 'snack';
  return 'dinner';
};

export const exportDietPlanToPdf = (options: PdfExportOptions) => {
  const {
    planData,
    currentMeals,
    dailyTotals,
    timeHorizon,
    activeDietFilter = 'All',
    weeklyViewMode = 'chart',
    monthlyViewMode = 'chart',
    monthlyDays = [],
    selectedMonthWeekFilter = 0,
    adaptMealFn = defaultAdaptMeal,
    getEmojiFn = defaultGetEmoji,
    userProfile,
  } = options;

  const printWindow = window.open('', '_blank', 'width=1100,height=850');
  if (!printWindow) {
    alert('Please allow popups to download and print the AyurWell Diet Plan PDF.');
    return;
  }

  const currentDateStr = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const userName = userProfile?.name || 'AyurWell User';
  const age = userProfile?.age ? `${userProfile.age} yrs` : 'Adult Female';
  const prakriti = userProfile?.prakriti || 'Tridosha Balanced';
  const diet =
    activeDietFilter && activeDietFilter !== 'All'
      ? activeDietFilter
      : userProfile?.dietaryPreference || 'Vegetarian';

  const isVisualGrid =
    (timeHorizon === 'week' && weeklyViewMode === 'chart') ||
    (timeHorizon === 'month' && monthlyViewMode === 'chart');

  const horizonTitleMap: Record<PdfExportOptions['timeHorizon'], string> = {
    day: 'Day Meal Plan Chart (5-Meal Schedule)',
    week:
      weeklyViewMode === 'detail'
        ? '7-Day Detailed Nutrition Plan'
        : '7-Day Visual Diet Plan Chart',
    month:
      monthlyViewMode === 'phases'
        ? '4-Phase Monthly Cyclical Roadmap'
        : selectedMonthWeekFilter > 0
          ? `Monthly Diet Plan Chart — Week ${selectedMonthWeekFilter}`
          : '28-Day Monthly Visual Diet Plan Chart',
    complete: 'Complete Personal Diet Plan',
  };

  const renderVisualGridCards = (
    items: Array<{
      dayNumber: number;
      subtitle: string;
      breakfast: string;
      lunch: string;
      dinner: string;
      dailyMorningElixir: string;
      targetCalories: number;
      proteinG: number;
      keyNutrient: string;
    }>
  ) => `
    <div class="visual-chart-grid">
      ${items
        .map((d) => {
          const bText = adaptMealFn(d.breakfast, activeDietFilter);
          const lText = adaptMealFn(d.lunch, activeDietFilter);
          const dinText = adaptMealFn(d.dinner, activeDietFilter);
          const eText = adaptMealFn(d.dailyMorningElixir, activeDietFilter);
          return `
            <div class="chart-day-card">
              <div class="chart-day-header">
                <div>
                  <div class="chart-day-num">DAY ${d.dayNumber}</div>
                  <div class="chart-day-sub">${d.subtitle}</div>
                </div>
                <span class="cal-pill">${d.targetCalories} kcal</span>
              </div>
              <div class="chart-day-body">
                <div class="chart-meal-row">
                  <div class="chart-meal-text">
                    <span class="meal-slot-lbl">BREAKFAST</span>
                    <div class="meal-slot-val">${bText}</div>
                  </div>
                  <div class="emoji-badge bg-b">${getEmojiFn('breakfast', d.breakfast)}</div>
                </div>
                <div class="chart-meal-row">
                  <div class="chart-meal-text">
                    <span class="meal-slot-lbl">LUNCH</span>
                    <div class="meal-slot-val">${lText}</div>
                  </div>
                  <div class="emoji-badge bg-l">${getEmojiFn('lunch', d.lunch)}</div>
                </div>
                <div class="chart-meal-row">
                  <div class="chart-meal-text">
                    <span class="meal-slot-lbl">DINNER</span>
                    <div class="meal-slot-val">${dinText}</div>
                  </div>
                  <div class="emoji-badge bg-d">${getEmojiFn('dinner', d.dinner)}</div>
                </div>
                <div class="chart-meal-row no-border">
                  <div class="chart-meal-text">
                    <span class="meal-slot-lbl elixir-lbl">FASTING / ELIXIR</span>
                    <div class="meal-slot-val">${eText}</div>
                  </div>
                  <div class="emoji-badge bg-e">${getEmojiFn('elixir', d.dailyMorningElixir)}</div>
                </div>
              </div>
              <div class="chart-day-footer">
                <span class="nutrient-tag">${d.keyNutrient.split(',')[0]}</span>
                <span class="protein-pill">${d.proteinG}g Protein</span>
              </div>
            </div>
          `;
        })
        .join('')}
    </div>
  `;

  const dayChartSection = `
    <div class="macro-bar">
      <div class="macro-card">
        <span>Energy</span>
        <strong>${Math.round(dailyTotals.calories)}</strong>
        <small>kcal daily total</small>
      </div>
      <div class="macro-card">
        <span>Protein</span>
        <strong>${dailyTotals.protein.toFixed(1)}g</strong>
        <small>RDA: 46–65g</small>
      </div>
      <div class="macro-card">
        <span>Carbohydrates</span>
        <strong>${dailyTotals.carbs.toFixed(1)}g</strong>
        <small>Low-GI complex</small>
      </div>
      <div class="macro-card">
        <span>Dietary Fibre</span>
        <strong>${dailyTotals.fiber.toFixed(1)}g</strong>
        <small>Goal: ≥ 30g</small>
      </div>
      <div class="macro-card">
        <span>Healthy Fats</span>
        <strong>${dailyTotals.fat.toFixed(1)}g</strong>
        <small>Ghee, nuts & seeds</small>
      </div>
    </div>

    <div class="day-chart-wrapper">
      <div class="day-chart-banner">
        <div>
          <div class="day-chart-title">DAY MEAL PLAN CHART</div>
          <div class="day-chart-sub">${planData.title} • Adapted for ${diet} diet</div>
        </div>
        <div class="cal-pill">${Math.round(dailyTotals.calories)} kcal • ${dailyTotals.protein.toFixed(1)}g Protein</div>
      </div>

      <table class="day-chart-table">
        <thead>
          <tr>
            <th style="width:16%;">Meal Slot</th>
            <th style="width:32%;">Recommended Dish & Portion</th>
            <th style="width:28%;">Key Nutrients & Clinical Benefit</th>
            <th style="width:24%;">Ayurvedic Ahara Principle</th>
          </tr>
        </thead>
        <tbody>
          ${currentMeals
            .map((m, idx) => {
              const emojiType = mapJourneyMealToEmojiType(m.type);
              const dishTitle = adaptMealFn(m.title, activeDietFilter);
              return `
                <tr>
                  <td>
                    <span class="slot-pill">Meal ${idx + 1}: ${m.type}</span>
                  </td>
                  <td>
                    <div class="dish-cell">
                      <div class="emoji-badge bg-${emojiType === 'breakfast' ? 'b' : emojiType === 'lunch' ? 'l' : emojiType === 'dinner' ? 'd' : 'e'}">
                        ${getEmojiFn(emojiType, m.title)}
                      </div>
                      <div>
                        <div class="dish-name">${dishTitle}</div>
                        <div class="dish-portion">Portion: ${m.servingSize}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div class="highlight-txt">${m.keyNutrientHighlights}</div>
                    <div class="rationale-txt">${m.whyRecommended}</div>
                  </td>
                  <td>
                    <div class="ayur-txt">🌿 ${m.ayurvedicNote}</div>
                  </td>
                </tr>
              `;
            })
            .join('')}
        </tbody>
      </table>
    </div>
  `;

  const weekDetailSection = `
    <div class="section-title">
      <span>7-Day Detailed Nutrition Plan</span>
      <span class="badge">${diet} Diet</span>
    </div>
    ${planData.weeklyPlan
      .map(
        (d) => `
      <div class="day-card">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
          <div class="day-title" style="margin:0; border:none; padding:0;">${d.dayName}: ${d.themeTitle}</div>
          <div class="cal-pill">${d.targetCalories} kcal | ${d.proteinG}g Protein</div>
        </div>
        <div style="font-size:8.5pt; color:#2d5a3c; margin-bottom:4px;">
          <strong>Ayurvedic Focus:</strong> ${d.ayurvedicFocus}
        </div>
        <div style="font-size:8pt; background:#faf8f3; padding:5px 8px; border-radius:6px; margin-bottom:6px; color:#5a4b2c;">
          <strong>🌅 Morning Elixir:</strong> ${adaptMealFn(d.dailyMorningElixir, activeDietFilter)}
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; font-size:8pt; color:#243629;">
          <div><strong>Breakfast:</strong> ${adaptMealFn(d.breakfast, activeDietFilter)}</div>
          <div><strong>Lunch:</strong> ${adaptMealFn(d.lunch, activeDietFilter)}</div>
          <div><strong>Snack:</strong> ${adaptMealFn(d.snack, activeDietFilter)}</div>
          <div><strong>Dinner:</strong> ${adaptMealFn(d.dinner, activeDietFilter)}</div>
        </div>
        <div style="font-size:7.5pt; color:#556b5b; margin-top:5px; border-top:1px dashed #e3ece4; padding-top:4px;">
          <strong>Key Nutrients:</strong> ${d.keyNutrient} • <strong>Herbal Allies:</strong> ${d.herbalAllies.join(', ')} • <strong>Bedtime:</strong> ${adaptMealFn(d.bedtimeDrink, activeDietFilter)}
        </div>
      </div>
    `
      )
      .join('')}
  `;

  const weekChartSection = `
    <div class="section-title">
      <span>7-Day Visual Diet Plan Chart</span>
      <span class="badge">${diet} Diet • Weekly Grid</span>
    </div>
    ${renderVisualGridCards(
      planData.weeklyPlan.map((d) => ({
        dayNumber: d.dayNumber,
        subtitle: d.dayName,
        breakfast: d.breakfast,
        lunch: d.lunch,
        dinner: d.dinner,
        dailyMorningElixir: d.dailyMorningElixir,
        targetCalories: d.targetCalories,
        proteinG: d.proteinG,
        keyNutrient: d.keyNutrient,
      }))
    )}
  `;

  const monthPhasesSection = `
    <div class="section-title">
      <span>4-Week Cyclical Roadmap</span>
      <span class="badge">${diet} Diet • Monthly Phases</span>
    </div>
    ${planData.monthlyPlan
      .map(
        (w) => `
      <div class="week-phase-box">
        <div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:4px;">
          <h3 style="margin:0; font-family:Georgia,serif; font-size:11.5pt; color:#194328;">${w.phaseTitle}</h3>
          <span style="font-size:8pt; font-weight:bold; color:#556b5b;">${w.targetDailyCalories}</span>
        </div>
        <div style="font-size:8.5pt; color:#32533b; margin-bottom:6px;">
          <strong>Dhatu Focus:</strong> ${w.ayurvedicDhatuFocus} • <strong>Hormonal Goal:</strong> ${w.hormonalGoal}
        </div>
        <div class="two-col">
          <div class="list-box">
            <strong style="color:#1b6330;">✓ Pathya Ahara (Recommended):</strong>
            <ul>${w.pathyaAhara.map((item) => `<li>${item}</li>`).join('')}</ul>
          </div>
          <div class="list-box" style="background:#fdf9f9; border-color:#f0dede;">
            <strong style="color:#8a2828;">✕ Apathya Ahara (Avoid / Limit):</strong>
            <ul>${w.apathyaAhara.map((item) => `<li>${item}</li>`).join('')}</ul>
          </div>
        </div>
        <div style="font-size:8pt; margin-top:8px; padding-top:6px; border-top:1px solid #edf3ee; color:#405445;">
          <strong>🧘 Lifestyle Ritual:</strong> ${w.lifestyleRitual} | <strong>🌱 Regimen:</strong> ${w.seedCyclingOrHerbs}
        </div>
      </div>
    `
      )
      .join('')}
  `;

  const monthChartSection = `
    <div class="section-title">
      <span>${
        selectedMonthWeekFilter > 0
          ? `Monthly Diet Plan Chart — Week ${selectedMonthWeekFilter}`
          : '28-Day Monthly Visual Diet Plan Chart'
      }</span>
      <span class="badge">${diet} Diet • ${monthlyDays.length} Days</span>
    </div>
    ${renderVisualGridCards(
      monthlyDays.map((d) => ({
        dayNumber: d.dayNumber,
        subtitle: `Week ${d.weekNumber} • ${d.themeTitle}`,
        breakfast: d.breakfast,
        lunch: d.lunch,
        dinner: d.dinner,
        dailyMorningElixir: d.dailyMorningElixir,
        targetCalories: d.targetCalories,
        proteinG: d.proteinG,
        keyNutrient: d.keyNutrient,
      }))
    )}
  `;

  let bodySections = '';
  if (timeHorizon === 'day') {
    bodySections = dayChartSection;
  } else if (timeHorizon === 'week') {
    bodySections = weeklyViewMode === 'detail' ? weekDetailSection : weekChartSection;
  } else if (timeHorizon === 'month') {
    bodySections = monthlyViewMode === 'phases' ? monthPhasesSection : monthChartSection;
  } else {
    bodySections = `${dayChartSection}<div class="page-break"></div>${weekChartSection}<div class="page-break"></div>${monthPhasesSection}`;
  }

  const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>AyurWell Personal Diet Plan - ${horizonTitleMap[timeHorizon]}</title>
  <style>
    @page {
      size: ${isVisualGrid ? 'A4 landscape' : 'A4 portrait'};
      margin: ${isVisualGrid ? '10mm' : '12mm'};
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      color: #263B32;
      background: #ffffff;
      line-height: 1.4;
      font-size: 10pt;
      margin: 0;
      padding: 0;
    }
    .header-table {
      width: 100%;
      border-bottom: 3px solid #174B3A;
      padding-bottom: 10px;
      margin-bottom: 12px;
    }
    .logo-title {
      font-size: 19pt;
      font-family: Georgia, serif;
      font-weight: bold;
      color: #174B3A;
      margin: 0;
    }
    .logo-subtitle {
      font-size: 8.5pt;
      color: #D94F76;
      font-weight: 700;
      margin-top: 2px;
      text-transform: uppercase;
      letter-spacing: 0.7px;
    }
    .meta-box {
      background: #FFF8F4;
      border: 1.5px solid #E6D9CE;
      border-radius: 10px;
      padding: 8px 12px;
      margin-bottom: 12px;
      font-size: 9pt;
    }
    .meta-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 8px;
    }
    .meta-item strong {
      color: #174B3A;
      display: block;
      font-size: 7.5pt;
      text-transform: uppercase;
    }
    .stage-hero {
      background: #174B3A;
      color: #ffffff;
      border-left: 5px solid #F3B94F;
      padding: 10px 14px;
      border-radius: 0 10px 10px 0;
      margin-bottom: 14px;
    }
    .stage-hero h2 {
      margin: 0 0 3px 0;
      font-family: Georgia, serif;
      font-size: 13pt;
      color: #ffffff;
    }
    .macro-bar {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 8px;
      margin-bottom: 14px;
    }
    .macro-card {
      background: #FFF8F4;
      border: 1.5px solid #E6D9CE;
      border-top: 3px solid #174B3A;
      border-radius: 8px;
      padding: 7px;
      text-align: center;
    }
    .macro-card span {
      display: block;
      font-size: 7.5pt;
      text-transform: uppercase;
      color: #80516F;
      font-weight: bold;
    }
    .macro-card strong {
      display: block;
      font-size: 12pt;
      color: #174B3A;
      font-family: Georgia, serif;
    }
    .macro-card small {
      font-size: 7pt;
      color: #56695F;
    }
    .section-title {
      font-family: Georgia, serif;
      font-size: 12.5pt;
      font-weight: bold;
      color: #174B3A;
      border-bottom: 2px solid #F3B94F;
      padding-bottom: 5px;
      margin: 12px 0 12px 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .badge {
      display: inline-block;
      padding: 2px 9px;
      border-radius: 12px;
      font-size: 7.5pt;
      font-weight: bold;
      background: #E8F0E7;
      color: #174B3A;
      border: 1px solid #174B3A;
    }
    /* Day Meal Plan Chart Table */
    .day-chart-wrapper {
      background: #FFF8F4;
      border: 1.5px solid #80516F;
      border-radius: 14px;
      overflow: hidden;
      page-break-inside: avoid;
    }
    .day-chart-banner {
      background: #80516F;
      border-bottom: 3px solid #F7C7D5;
      padding: 10px 14px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .day-chart-title {
      font-family: Georgia, serif;
      font-weight: 900;
      font-size: 12pt;
      color: #ffffff;
      letter-spacing: 0.5px;
    }
    .day-chart-sub {
      font-size: 8.5pt;
      color: #F7C7D5;
      font-weight: 700;
    }
    .day-chart-table {
      width: 100%;
      border-collapse: collapse;
    }
    .day-chart-table th {
      background: #E8F0E7;
      color: #174B3A;
      font-size: 8pt;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      text-align: left;
      padding: 8px 10px;
      border-bottom: 1.5px solid #174B3A;
    }
    .day-chart-table td {
      padding: 9px 10px;
      border-bottom: 1px solid #E6D9CE;
      vertical-align: top;
      font-size: 8.5pt;
    }
    .day-chart-table tr:last-child td {
      border-bottom: none;
    }
    .slot-pill {
      display: inline-block;
      background: #174B3A;
      color: #ffffff;
      font-size: 7.5pt;
      font-weight: bold;
      padding: 3px 8px;
      border-radius: 999px;
    }
    .dish-cell {
      display: flex;
      align-items: flex-start;
      gap: 8px;
    }
    .dish-name {
      font-weight: bold;
      color: #174B3A;
      font-size: 9pt;
    }
    .dish-portion {
      font-size: 7.5pt;
      color: #56695F;
      margin-top: 2px;
    }
    .highlight-txt {
      font-weight: 700;
      color: #D94F76;
      font-size: 8pt;
      margin-bottom: 2px;
    }
    .rationale-txt {
      font-size: 8pt;
      color: #263B32;
    }
    .ayur-txt {
      font-size: 8pt;
      color: #263B32;
      background: #F1E2C9;
      padding: 5px 7px;
      border-radius: 6px;
      border-left: 3px solid #F3B94F;
    }
    /* Visual Grid Cards (Weekly / Monthly) */
    .visual-chart-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
    }
    .chart-day-card {
      background: #FFF8F4;
      border: 1.5px solid #E6D9CE;
      border-radius: 10px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .chart-day-header {
      background: #174B3A;
      border-bottom: 2.5px solid #F3B94F;
      padding: 6px 9px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .chart-day-num {
      font-family: Georgia, serif;
      font-weight: 900;
      font-size: 10pt;
      color: #ffffff;
    }
    .chart-day-sub {
      font-size: 7pt;
      font-weight: 700;
      color: #E8F0E7;
      max-width: 120px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .cal-pill {
      background: #F3B94F;
      color: #174B3A;
      font-size: 7.5pt;
      font-weight: bold;
      padding: 2px 7px;
      border-radius: 999px;
      white-space: nowrap;
    }
    .chart-day-body {
      padding: 7px 9px;
      flex: 1;
    }
    .chart-meal-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      padding-bottom: 5px;
      margin-bottom: 5px;
      border-bottom: 1px solid #E6D9CE;
    }
    .chart-meal-row.no-border {
      border-bottom: none;
      margin-bottom: 0;
      padding-bottom: 0;
    }
    .chart-meal-text {
      flex: 1;
      min-width: 0;
    }
    .meal-slot-lbl {
      display: block;
      font-size: 6.5pt;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.4px;
      color: #D94F76;
    }
    .elixir-lbl {
      color: #8F6214;
    }
    .meal-slot-val {
      font-size: 7.5pt;
      font-weight: 600;
      color: #263B32;
      line-height: 1.25;
      margin-top: 1px;
    }
    .emoji-badge {
      width: 26px;
      height: 26px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12pt;
      flex-shrink: 0;
      border: 1px solid #E6D9CE;
    }
    .bg-b { background: #FDEBF0; }
    .bg-l { background: #E8F0E7; }
    .bg-d { background: #F4EAF1; }
    .bg-e { background: #F1E2C9; }
    .chart-day-footer {
      background: #E8F0E7;
      border-top: 1px solid #E6D9CE;
      padding: 5px 9px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 7pt;
    }
    .nutrient-tag {
      font-weight: bold;
      color: #245743;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      max-width: 115px;
    }
    .protein-pill {
      font-weight: bold;
      color: #245743;
      background: #DCE8D8;
      padding: 1px 6px;
      border-radius: 999px;
      white-space: nowrap;
    }
    .day-card, .week-phase-box {
      border: 1px solid #DED5C5;
      border-radius: 8px;
      padding: 10px 12px;
      margin-bottom: 12px;
      page-break-inside: avoid;
      background: #FFFDF8;
    }
    .day-title {
      font-weight: bold;
      font-size: 10.5pt;
      color: #245743;
    }
    .two-col {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-top: 6px;
      font-size: 8pt;
    }
    .list-box {
      background: #ffffff;
      border: 1px solid #e3ece4;
      border-radius: 6px;
      padding: 7px 9px;
    }
    .list-box ul {
      margin: 4px 0 0 15px;
      padding: 0;
    }
    .footer {
      border-top: 1px solid #D8C7AF;
      margin-top: 16px;
      padding-top: 7px;
      font-size: 7.5pt;
      color: #6d7f72;
      text-align: center;
      page-break-inside: avoid;
    }
    .page-break {
      page-break-before: always;
    }
    @media print {
      body { margin: 0; padding: 0; }
      .no-print { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="no-print" style="background:#194328; color:#fff; padding:10px 18px; text-align:center; font-weight:bold; margin-bottom:12px; border-radius:8px; cursor:pointer;" onclick="window.print()">
    🖨️ Click Here to Print or Save as PDF — ${horizonTitleMap[timeHorizon]}
  </div>

  <table class="header-table">
    <tr>
      <td>
        <h1 class="logo-title">AyurWell</h1>
        <div class="logo-subtitle">Personal Diet Plan • ${horizonTitleMap[timeHorizon]}</div>
      </td>
      <td style="text-align:right;">
        <div style="font-size:10pt; font-weight:bold; color:#194328;">Personalized Ahara Chart</div>
        <div style="font-size:8pt; color:#6d7f72;">Generated: ${currentDateStr}</div>
      </td>
    </tr>
  </table>

  <div class="meta-box">
    <div class="meta-grid">
      <div class="meta-item">
        <strong>User</strong>
        ${userName}
      </div>
      <div class="meta-item">
        <strong>Biometrics</strong>
        ${age} • ${userProfile?.gender || 'Female'}
      </div>
      <div class="meta-item">
        <strong>Prakriti</strong>
        ${prakriti}
      </div>
      <div class="meta-item">
        <strong>Diet Preference</strong>
        ${diet}
      </div>
    </div>
  </div>

  <div class="stage-hero">
    <h2>${planData.title}</h2>
    <div style="font-size:8.5pt; color:#E8F0E7;">${planData.primaryGoal}</div>
  </div>

  ${bodySections}

  <div class="footer">
    <div><strong>Reference Standards:</strong> ICMR-NIN 2024 Dietary Guidelines for Indians & IFCT 2017 • Classical Ayurvedic Ahara Principles</div>
  </div>

  <script>
    window.onload = function() {
      setTimeout(function() {
        window.print();
      }, 450);
    };
  </script>
</body>
</html>
  `;

  printWindow.document.open();
  printWindow.document.write(htmlContent);
  printWindow.document.close();
};
