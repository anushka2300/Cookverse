import { describe, expect, it } from 'vitest';
import { parseCommunityRecipe } from './communityRecipe';

describe('parseCommunityRecipe', () => {
  it('cleans numbered steps that were pasted with quotes', () => {
    expect(parseCommunityRecipe('0"Rinse the dal…"\r\n1."Cook it."\r\n10."Serve."')).toEqual({
      isStepList: true,
      lines: ['Rinse the dal…', 'Cook it.', 'Serve.'],
    });
  });

  it('keeps quantities and ordinary text as written', () => {
    const recipe = '2 cups rice\n1.5 cups water\nBoil "gently".';
    expect(parseCommunityRecipe(recipe)).toEqual({ isStepList: false, lines: recipe.split('\n') });
  });

  it('handles missing text', () => {
    expect(parseCommunityRecipe(undefined)).toEqual({ isStepList: false, lines: [] });
  });
});
