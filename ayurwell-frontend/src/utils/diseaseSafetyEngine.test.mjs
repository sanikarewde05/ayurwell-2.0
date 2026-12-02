// ============================================================================
// AYURWELL DISEASE SAFETY & NUTRITION ENGINE - AUTOMATED TEST SUITE
// ============================================================================

import assert from 'node:assert';
import test from 'node:test';

// Dynamically import compiled or test module
import { validateDiseaseDietSafety } from './diseaseSafetyEngine.ts';

test('Test Case 1: Diabetes on Insulin must trigger hypoglycemia alert and disclaimer', () => {
  const result = validateDiseaseDietSafety({
    targetDisease: 'Diabetes',
    currentMedications: ['Insulin Glargine', 'Metformin'],
    allergies: [],
  });

  assert.strictEqual(result.hasCriticalAlerts, true, 'Insulin must trigger critical hypoglycemia precaution');
  const alert = result.alerts.find((a) => a.id === 'drug-hypoglycemia');
  assert.ok(alert, 'Hypoglycemia alert must be present');
  assert.strictEqual(alert.severity, 'CRITICAL_ESCALATION');
  assert.ok(result.alerts.some((a) => a.id === 'med-disclaimer'), 'Disclaimer must be present');
});

test('Test Case 2: Hypertension + CKD must trigger renal potassium restriction', () => {
  const result = validateDiseaseDietSafety({
    targetDisease: 'Hypertension',
    hasKidneyDisease: true,
    currentMedications: ['Amlodipine'],
  });

  assert.strictEqual(result.hasCriticalAlerts, true, 'Kidney disease must trigger critical alert');
  const ckdAlert = result.alerts.find((a) => a.id === 'renal-ckd-critical');
  assert.ok(ckdAlert, 'CKD alert must be present');
  assert.ok(result.filteredFoodsToAvoid.includes('Tender Coconut Water'), 'Coconut water must be restricted in CKD');
  assert.ok(result.filteredFoodsToAvoid.some((f) => f.toLowerCase().includes('potassium') && f.toLowerCase().includes('salt')), 'Potassium salt must be restricted');
});

test('Test Case 3: Thyroid on Levothyroxine must trigger 4-hour separation rule', () => {
  const result = validateDiseaseDietSafety({
    targetDisease: 'Thyroid-related Nutrition Support',
    subCondition: 'hypothyroidism',
    currentMedications: ['Levothyroxine 50mcg'],
  });

  const levoAlert = result.alerts.find((a) => a.id === 'drug-levothyroxine');
  assert.ok(levoAlert, 'Levothyroxine interaction alert must be present');
  assert.strictEqual(levoAlert.severity, 'RESTRICTION');
  assert.ok(levoAlert.actionRequired.includes('4-HOUR'), 'Must mention 4-hour rule');
});

test('Test Case 4: Hyperthyroidism must trigger iodine restriction alert', () => {
  const result = validateDiseaseDietSafety({
    targetDisease: 'Thyroid-related Nutrition Support',
    subCondition: 'hyperthyroidism',
  });

  const iodineAlert = result.alerts.find((a) => a.id === 'hyperthyroid-iodine-restriction');
  assert.ok(iodineAlert, 'Hyperthyroid iodine restriction must be present');
  assert.ok(result.filteredFoodsToAvoid.includes('Kelp / Seaweed supplements'));
});

test('Test Case 5: Dairy and Gluten allergies must be filtered with safe alternatives provided', () => {
  const result = validateDiseaseDietSafety({
    targetDisease: 'PCOS',
    allergies: ['Dairy', 'Gluten'],
  });

  assert.ok(result.filteredFoodsToAvoid.includes('Paneer'));
  assert.ok(result.filteredFoodsToAvoid.includes('Wheat Phulka'));
  assert.ok(result.safeAlternativeRecommendations.includes('Tofu'));
  assert.ok(result.safeAlternativeRecommendations.includes('Jowar Roti'));
});

test('Test Case 6: Hypertension + Ramipril (ACE Inhibitor) must trigger hyperkalemia warning', () => {
  const result = validateDiseaseDietSafety({
    targetDisease: 'Hypertension',
    currentMedications: ['Ramipril 5mg'],
  });

  const aceAlert = result.alerts.find((a) => a.id === 'drug-potassium-sparing');
  assert.ok(aceAlert, 'ACE inhibitor warning must be present');
  assert.strictEqual(aceAlert.category, 'POTASSIUM_RESTRICTION');
});

test('Test Case 7: Severe HbA1c > 10% must trigger immediate clinical consultation escalation', () => {
  const result = validateDiseaseDietSafety({
    targetDisease: 'Diabetes',
    labValues: { hba1c: '10.5' },
  });

  assert.strictEqual(result.hasCriticalAlerts, true);
  const hba1cAlert = result.alerts.find((a) => a.id === 'hba1c-extreme');
  assert.ok(hba1cAlert);
  assert.strictEqual(hba1cAlert.severity, 'CRITICAL_ESCALATION');
});
