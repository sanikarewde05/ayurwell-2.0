import type { StageDietPlanStructure } from '../data/womensDietPlanData';
import type { JourneyMealItem } from '../data/womensHealthData';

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

export const exportDietPlanToPdf = (options: PdfExportOptions) => {
  const { planData, currentMeals, dailyTotals, timeHorizon, userProfile } = options;

  const printWindow = window.open('', '_blank', 'width=900,height=800');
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
  const diet = userProfile?.dietaryPreference || 'Vegetarian';

  const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>AyurWell Diet Plan - ${planData.title}</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 15mm 15mm 15mm 15mm;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      color: #1a2e1d;
      background: #ffffff;
      line-height: 1.45;
      font-size: 11pt;
      margin: 0;
      padding: 0;
    }
    .header-table {
      width: 100%;
      border-bottom: 2px solid #2d5a3c;
      padding-bottom: 12px;
      margin-bottom: 14px;
    }
    .logo-title {
      font-size: 20pt;
      font-family: Georgia, serif;
      font-weight: bold;
      color: #194328;
      margin: 0;
    }
    .logo-subtitle {
      font-size: 9pt;
      color: #556b5b;
      margin-top: 3px;
      text-transform: uppercase;
      letter-spacing: 0.8px;
    }
    .meta-box {
      background: #f7faf7;
      border: 1px solid #d4e2d6;
      border-radius: 8px;
      padding: 10px 14px;
      margin-bottom: 16px;
      font-size: 9.5pt;
    }
    .meta-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 8px;
    }
    .meta-item strong {
      color: #194328;
      display: block;
      font-size: 8pt;
      text-transform: uppercase;
    }
    .stage-hero {
      background: #eef6f0;
      border-left: 4px solid #2d5a3c;
      padding: 12px 14px;
      border-radius: 0 8px 8px 0;
      margin-bottom: 16px;
    }
    .stage-hero h2 {
      margin: 0 0 4px 0;
      font-family: Georgia, serif;
      font-size: 14pt;
      color: #194328;
    }
    .macro-bar {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 8px;
      margin-bottom: 18px;
    }
    .macro-card {
      background: #ffffff;
      border: 1px solid #d4e2d6;
      border-radius: 6px;
      padding: 8px;
      text-align: center;
    }
    .macro-card span {
      display: block;
      font-size: 8pt;
      text-transform: uppercase;
      color: #556b5b;
      font-weight: bold;
    }
    .macro-card strong {
      font-size: 13pt;
      color: #194328;
      font-family: "Courier New", monospace;
    }
    .section-title {
      font-family: Georgia, serif;
      font-size: 13pt;
      font-weight: bold;
      color: #194328;
      border-bottom: 1px solid #d4e2d6;
      padding-bottom: 4px;
      margin: 18px 0 10px 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 12px;
      font-size: 7.5pt;
      font-weight: bold;
      background: #e2ede4;
      color: #194328;
    }
    .meal-row {
      border: 1px solid #e3ebe4;
      border-radius: 8px;
      padding: 10px 12px;
      margin-bottom: 10px;
      page-break-inside: avoid;
      background: #ffffff;
    }
    .meal-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 4px;
    }
    .meal-title {
      font-weight: bold;
      font-size: 10.5pt;
      color: #194328;
    }
    .meal-macros {
      font-size: 8.5pt;
      color: #4b6352;
      font-family: "Courier New", monospace;
    }
    .meal-note {
      font-size: 8.5pt;
      color: #3e5043;
      margin-top: 4px;
    }
    .ayur-box {
      background: #faf8f3;
      border-left: 3px solid #c89d42;
      padding: 6px 10px;
      border-radius: 0 6px 6px 0;
      font-size: 8.5pt;
      color: #5a4b2c;
      margin-top: 4px;
    }
    .day-card {
      border: 1px solid #d4e2d6;
      border-radius: 8px;
      padding: 10px 12px;
      margin-bottom: 12px;
      page-break-inside: avoid;
      background: #fdfefe;
    }
    .day-title {
      font-weight: bold;
      font-size: 11pt;
      color: #194328;
      border-bottom: 1px solid #edf3ee;
      padding-bottom: 4px;
      margin-bottom: 6px;
    }
    .week-phase-box {
      border: 1px solid #d4e2d6;
      border-radius: 8px;
      padding: 12px 14px;
      margin-bottom: 14px;
      page-break-inside: avoid;
      background: #ffffff;
    }
    .two-col {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin-top: 8px;
      font-size: 8.5pt;
    }
    .list-box {
      background: #f9fbf9;
      border: 1px solid #e3ece4;
      border-radius: 6px;
      padding: 8px 10px;
    }
    .list-box ul {
      margin: 4px 0 0 16px;
      padding: 0;
    }
    .list-box li {
      margin-bottom: 3px;
    }
    .footer {
      border-top: 1px solid #d4e2d6;
      margin-top: 24px;
      padding-top: 8px;
      font-size: 7.5pt;
      color: #6d7f72;
      text-align: center;
      page-break-inside: avoid;
    }
    .page-break {
      page-break-before: always;
    }
    @media print {
      body {
        margin: 0;
        padding: 0;
      }
      .no-print {
        display: none !important;
      }
    }
  </style>
</head>
<body>
  <!-- Print action button for desktop preview -->
  <div class="no-print" style="background:#2d5a3c; color:#fff; padding:12px 20px; text-align:center; font-weight:bold; margin-bottom:15px; border-radius:6px; cursor:pointer;" onclick="window.print()">
    🖨️ Click Here to Print or Save as PDF
  </div>

  <!-- Header -->
  <table class="header-table">
    <tr>
      <td>
        <h1 class="logo-title">AyurWell</h1>
        <div class="logo-subtitle">Intelligent Ayurvedic Diet Planning & Clinical Nutrient Analysis</div>
      </td>
      <td style="text-align:right;">
        <div style="font-size:10pt; font-weight:bold; color:#194328;">Official Ahara Prescription</div>
        <div style="font-size:8.5pt; color:#6d7f72;">Generated: ${currentDateStr}</div>
      </td>
    </tr>
  </table>

  <!-- Patient & Biometric Meta Box -->
  <div class="meta-box">
    <div class="meta-grid">
      <div class="meta-item">
        <strong>Patient / User</strong>
        ${userName}
      </div>
      <div class="meta-item">
        <strong>Biometric Context</strong>
        ${age} • ${userProfile?.gender || 'Female'}
      </div>
      <div class="meta-item">
        <strong>Prakriti Constitution</strong>
        ${prakriti}
      </div>
      <div class="meta-item">
        <strong>Dietary Filter</strong>
        ${diet}
      </div>
    </div>
  </div>

  <!-- Stage Hero Box -->
  <div class="stage-hero">
    <h2>${planData.title} (${planData.sanskritSubtitle})</h2>
    <div style="font-size:9.5pt; color:#2e4433; margin-bottom:4px;">
      ${planData.primaryGoal}
    </div>
    <div style="font-size:8pt; color:#4a6750; font-weight:600;">
      Clinical Benchmark: ${planData.icmrBenchmark}
    </div>
  </div>

  <!-- Daily Macro Breakdown Summary -->
  <div class="macro-bar">
    <div class="macro-card">
      <span>Daily Energy</span>
      <strong>${Math.round(dailyTotals.calories)}</strong> kcal
    </div>
    <div class="macro-card">
      <span>Protein</span>
      <strong>${dailyTotals.protein.toFixed(1)}g</strong>
    </div>
    <div class="macro-card">
      <span>Carbohydrates</span>
      <strong>${dailyTotals.carbs.toFixed(1)}g</strong>
    </div>
    <div class="macro-card">
      <span>Dietary Fibre</span>
      <strong>${dailyTotals.fiber.toFixed(1)}g</strong>
    </div>
    <div class="macro-card">
      <span>Healthy Fats</span>
      <strong>${dailyTotals.fat.toFixed(1)}g</strong>
    </div>
  </div>

  <!-- SECTION 1: 5-MEAL DAILY NUTRITION SCHEDULE -->
  ${(timeHorizon === 'day' || timeHorizon === 'complete') ? `
    <div class="section-title">
      <span>5-Meal Daily Nutrition Schedule</span>
      <span class="badge">Daily Ahara Schedule</span>
    </div>

    ${currentMeals.map((m, idx) => `
      <div class="meal-row">
        <div class="meal-head">
          <div class="meal-title">Meal ${idx + 1}: ${m.type} — ${m.title}</div>
          <div class="meal-macros">${m.calories} kcal | P: ${m.proteinG}g | C: ${m.carbsG}g | Fib: ${m.fiberG}g</div>
        </div>
        <div style="font-size:8.5pt; color:#556b5b; margin-bottom:4px;">
          <strong>Portion:</strong> ${m.servingSize} • <strong>Highlights:</strong> ${m.keyNutrientHighlights}
        </div>
        <div class="meal-note">
          <strong>Clinical Rationale:</strong> ${m.whyRecommended}
        </div>
        <div class="ayur-box">
          <strong>🌿 Ayurvedic Ahara Principle:</strong> ${m.ayurvedicNote}
        </div>
      </div>
    `).join('')}
  ` : ''}

  <!-- SECTION 2: 7-DAY WEEKLY ROTATION PLAN -->
  ${(timeHorizon === 'week' || timeHorizon === 'complete') ? `
    <div class="${timeHorizon === 'complete' ? 'page-break' : ''}">
      <div class="section-title">
        <span>7-Day Cyclical Nutrition Plan</span>
        <span class="badge">Weekly Ahara Rotation</span>
      </div>

      ${planData.weeklyPlan.map((d) => `
        <div class="day-card">
          <div class="day-head" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
            <div class="day-title" style="margin:0; border:none; padding:0;">${d.dayName}: ${d.themeTitle}</div>
            <div style="font-size:8pt; font-weight:bold; color:#2d5a3c; background:#eef6f0; padding:2px 8px; border-radius:10px;">
              ${d.targetCalories} kcal | ${d.proteinG}g Protein
            </div>
          </div>
          <div style="font-size:8.5pt; color:#2d5a3c; margin-bottom:4px;">
            <strong>Ayurvedic Focus:</strong> ${d.ayurvedicFocus}
          </div>
          <div style="font-size:8pt; background:#faf8f3; padding:5px 8px; border-radius:6px; margin-bottom:6px; color:#5a4b2c;">
            <strong>🌅 Morning Elixir:</strong> ${d.dailyMorningElixir}
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; font-size:8pt; color:#243629;">
            <div><strong>Breakfast:</strong> ${d.breakfast}</div>
            <div><strong>Lunch:</strong> ${d.lunch}</div>
            <div><strong>Snack:</strong> ${d.snack}</div>
            <div><strong>Dinner:</strong> ${d.dinner}</div>
          </div>
          <div style="font-size:7.5pt; color:#556b5b; margin-top:5px; border-top:1px dashed #e3ece4; padding-top:4px;">
            <strong>Key Nutrients:</strong> ${d.keyNutrient} • <strong>Herbal Allies:</strong> ${d.herbalAllies.join(', ')} • <strong>Bedtime:</strong> ${d.bedtimeDrink}
          </div>
        </div>
      `).join('')}
    </div>
  ` : ''}

  <!-- SECTION 3: 4-WEEK MONTHLY CYCLICAL ROADMAP -->
  ${(timeHorizon === 'month' || timeHorizon === 'complete') ? `
    <div class="${timeHorizon === 'complete' ? 'page-break' : ''}">
      <div class="section-title">
        <span>4-Week Cyclical Roadmap</span>
        <span class="badge">Monthly Phase Progression</span>
      </div>

      ${planData.monthlyPlan.map((w) => `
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
              <ul>
                ${w.pathyaAhara.map((item) => `<li>${item}</li>`).join('')}
              </ul>
            </div>
            <div class="list-box" style="background:#fdf9f9; border-color:#f0dede;">
              <strong style="color:#8a2828;">✕ Apathya Ahara (Avoid / Limit):</strong>
              <ul>
                ${w.apathyaAhara.map((item) => `<li>${item}</li>`).join('')}
              </ul>
            </div>
          </div>
          <div style="font-size:8pt; margin-top:8px; padding-top:6px; border-top:1px solid #edf3ee; color:#405445;">
            <strong>🧘 Lifestyle Ritual:</strong> ${w.lifestyleRitual} | <strong>🌱 Regimen:</strong> ${w.seedCyclingOrHerbs}
          </div>
        </div>
      `).join('')}
    </div>
  ` : ''}

  <!-- Official Clinical Citation & Sign-off -->
  <div class="footer">
    <div><strong>Benchmark Authority:</strong> Indian Council of Medical Research - National Institute of Nutrition (ICMR-NIN 2024 Dietary Guidelines) & IFCT 2017</div>
    <div style="margin-top:2px;">This clinical diet plan is formulated in alignment with classical Ayurvedic Ahara principles (Charaka Samhita & Ashtanga Hridaya) for educational and lifestyle wellness support.</div>
  </div>

  <script>
    window.onload = function() {
      // Auto-trigger print dialog
      setTimeout(function() {
        window.print();
      }, 500);
    };
  </script>
</body>
</html>
  `;

  printWindow.document.open();
  printWindow.document.write(htmlContent);
  printWindow.document.close();
};
