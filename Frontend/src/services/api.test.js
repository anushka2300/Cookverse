import { afterEach, describe, expect, it, vi } from 'vitest';
import { dishService } from './api';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('dishService', () => {
  it('loads the existing dish endpoint with session credentials', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(
      JSON.stringify({ data: [{ _id: 'dish-1', strMeal: 'Soup' }] }),
      { status: 200, headers: { 'content-type': 'application/json' } },
    ));
    vi.stubGlobal('fetch', fetchMock);

    await expect(dishService.getDishes()).resolves.toEqual([
      { _id: 'dish-1', strMeal: 'Soup' },
    ]);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/dish\/getDish$/),
      expect.objectContaining({ credentials: 'include' }),
    );
  });

  it('surfaces backend errors instead of returning empty data', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(
      JSON.stringify({ message: 'Database unavailable' }),
      { status: 503, headers: { 'content-type': 'application/json' } },
    )));

    await expect(dishService.getDishes()).rejects.toThrow('Database unavailable');
  });
});
