import { describe, expect, it } from 'vitest';
import { formatAmount, getCalorieLabel, getMacroShares, getNutritionHighlights } from './nutritionSummary';

describe('nutritionSummary', () => {
  it('labels calories per serving', () => {
    expect(getCalorieLabel(153)).toBe('Light');
    expect(getCalorieLabel(450)).toBe('Moderate');
    expect(getCalorieLabel(700)).toBe('Hearty');
    expect(getCalorieLabel(null)).toBe('');
  });

  it('computes calorie shares that add up to 100', () => {
    const shares = getMacroShares({ protein: 10.7, carbohydrates: 96.7, fat: 17.8 });
    expect(shares.protein + shares.carbohydrates + shares.fat).toBe(100);
    expect(shares.carbohydrates).toBeGreaterThan(shares.fat);
    expect(getMacroShares({})).toBeNull();
  });

  it('picks at most three highlights', () => {
    expect(getNutritionHighlights({ protein: 20, fiber: 6, sodium: 1683, sugar: 20 }).map((item) => item.label))
      .toEqual(['Good protein', 'High in fibre', 'High in salt']);
    expect(getNutritionHighlights({ protein: 2 })).toEqual([]);
  });

  it('formats amounts compactly', () => {
    expect(formatAmount(153.1, 'kcal')).toBe('153');
    expect(formatAmount(2.64, 'g')).toBe('2.6 g');
    expect(formatAmount(1683.2, 'mg')).toBe('1683 mg');
    expect(formatAmount(null, 'g')).toBe('—');
  });
});
