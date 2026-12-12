import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import PantryPage from './PantryPage';
import { ToastProvider } from '../context/ToastContext';
import { aiService, dishService } from '../services/api';

const authState = { user: { _id: 'user-1' } };
vi.mock('../hooks/useAuth', () => ({ default: () => authState }));

vi.mock('../services/api', () => ({
  aiService: { detectIngredients: vi.fn(), suggestRecipes: vi.fn() },
  dishService: { getDishes: vi.fn(), saveFavorite: vi.fn(), removeFavorite: vi.fn() },
  nutritionService: { calculate: vi.fn(() => new Promise(() => {})) },
}));

const catalog = [
  {
    _id: 'veg-1',
    strMeal: 'Tomato Soup',
    ingredients: [{ name: 'Tomato', quantity: '4', unit: 'piece' }, { name: 'Onion', quantity: '1', unit: 'piece' }],
  },
  {
    _id: 'meat-1',
    strMeal: 'Chicken Tomato Curry',
    ingredients: [{ name: 'Chicken', quantity: '500', unit: 'g' }, { name: 'Tomato', quantity: '2', unit: 'piece' }],
  },
];

const aiRecipe = {
  name: 'Tomato Rice',
  description: 'Tangy rice.',
  difficulty: 'Easy',
  prepTimeMinutes: 10,
  cookTimeMinutes: 20,
  servingsCount: 2,
  ingredients: [{ name: 'Rice', quantity: '150', unit: 'g' }, { name: 'Tomato', quantity: '2', unit: 'piece' }],
  steps: ['Cook rice.', 'Add tomato.'],
  tips: ['Use day-old rice.'],
  substitutions: [],
  dietaryTags: ['vegetarian'],
  isAIGenerated: true,
};

function renderPage(path = '/pantry') {
  return render(<ToastProvider><MemoryRouter initialEntries={[path]}><PantryPage /></MemoryRouter></ToastProvider>);
}

function addIngredient(name) {
  fireEvent.change(screen.getByLabelText('Ingredient'), { target: { value: name } });
  fireEvent.click(screen.getByRole('button', { name: 'Add' }));
}

beforeEach(() => {
  authState.user = { _id: 'user-1' };
  dishService.getDishes.mockResolvedValue(catalog);
  aiService.suggestRecipes.mockReset();
  aiService.detectIngredients.mockReset();
  URL.createObjectURL = vi.fn(() => 'blob:ingredients');
  URL.revokeObjectURL = vi.fn();
});

afterEach(cleanup);

describe('PantryPage', () => {
  it('adds, edits, and rejects duplicate ingredients', async () => {
    renderPage();
    addIngredient('Tomato');
    addIngredient('tomatoes');
    expect(screen.getByRole('alert').textContent).toContain('already in your list');

    fireEvent.click(screen.getByRole('button', { name: 'Edit Tomato' }));
    expect(screen.getByLabelText('Ingredient').value).toBe('Tomato');
    expect(screen.queryByRole('button', { name: 'Remove Tomato' })).toBeNull();
  });

  it('shows only vegetarian catalog matches when vegetarian is selected', async () => {
    renderPage('/pantry?dietaryPreference=vegetarian');
    await waitFor(() => expect(dishService.getDishes).toHaveBeenCalled());
    addIngredient('Tomato');

    const section = await screen.findByRole('region', { name: 'From the CookVerse collection' });
    expect(await within(section).findByText('Tomato Soup')).toBeTruthy();
    expect(within(section).queryByText('Chicken Tomato Curry')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /Both/ }));
    expect(await within(section).findByText('Chicken Tomato Curry')).toBeTruthy();
  });

  it('requests AI suggestions with ingredients, preference, and filters, then opens one', async () => {
    aiService.suggestRecipes.mockResolvedValue({ recipes: [aiRecipe], unrecognizedIngredients: [] });
    renderPage();
    addIngredient('Tomato');
    fireEvent.click(screen.getByRole('button', { name: /Vegetarian/ }));
    fireEvent.change(screen.getByLabelText('Ready within'), { target: { value: '30' } });
    fireEvent.click(screen.getByRole('button', { name: 'Oven' }));
    fireEvent.click(screen.getByRole('button', { name: /Suggest recipes/ }));

    await waitFor(() => expect(aiService.suggestRecipes).toHaveBeenCalledWith({
      ingredients: ['Tomato'],
      dietaryPreference: 'vegetarian',
      filters: expect.objectContaining({ maxMinutes: 30, equipment: ['oven'] }),
    }));
    expect(await screen.findByText(/50% ingredient match/)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'View recipe: Tomato Rice' }));
    expect(await screen.findByRole('heading', { name: 'Tomato Rice' })).toBeTruthy();
    expect(screen.getByText('Use day-old rice.')).toBeTruthy();
    expect(screen.getByText(/AI-generated quantities, cook times, and nutrition are typical estimates/)).toBeTruthy();
  });

  it('shows the API error when suggestions fail', async () => {
    aiService.suggestRecipes.mockRejectedValue(new Error('The AI service is busy.'));
    renderPage();
    addIngredient('Rice');
    fireEvent.click(screen.getByRole('button', { name: /Suggest recipes/ }));
    expect((await screen.findByRole('alert')).textContent).toContain('The AI service is busy.');
  });

  it('lets the user confirm detected ingredients before adding them', async () => {
    aiService.detectIngredients.mockResolvedValue([
      { name: 'carrot', confidence: 'high' },
      { name: 'ginger', confidence: 'low' },
    ]);
    renderPage();
    const photo = new File([new Uint8Array([0xff, 0xd8, 0xff])], 'veg.jpg', { type: 'image/jpeg' });
    fireEvent.change(screen.getByLabelText('Choose ingredients photo'), { target: { files: [photo] } });

    fireEvent.click(await screen.findByRole('button', { name: 'Add 1 ingredient' }));
    expect(screen.getByRole('button', { name: 'Remove carrot' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Remove ginger' })).toBeNull();
  });

  it('rejects unsupported ingredient photos without calling the API', async () => {
    renderPage();
    const gif = new File(['GIF89a'], 'veg.gif', { type: 'image/gif' });
    fireEvent.change(screen.getByLabelText('Choose ingredients photo'), { target: { files: [gif] } });
    expect((await screen.findByRole('alert')).textContent).toContain('JPEG, PNG, or WebP');
    expect(aiService.detectIngredients).not.toHaveBeenCalled();
  });

  it('asks signed-out users to log in for AI features', () => {
    authState.user = null;
    renderPage();
    expect(screen.getByRole('button', { name: 'Log in for AI ideas' })).toBeTruthy();
    expect(screen.queryByLabelText('Choose ingredients photo')).toBeNull();
  });
});

describe('PantryPage bulk entry', () => {
  it('adds a pasted numbered list as separate ingredients and keeps junk in the field', () => {
    renderPage();
    addIngredient('1. Sweet Corn 2. Capsicum 3. dsds');
    expect(screen.getByRole('button', { name: 'Remove Sweet Corn' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Remove Capsicum' })).toBeTruthy();
    expect(screen.getByRole('alert').textContent).toContain('"dsds"');
    expect(screen.getByLabelText('Ingredient').value).toBe('dsds');
  });

  it('toggles an AI pantry recipe in favourites and shows a toast', async () => {
    aiService.suggestRecipes.mockResolvedValue({ recipes: [aiRecipe], unrecognizedIngredients: [] });
    dishService.saveFavorite.mockResolvedValue({ message: 'data saved', dishId: 'dish-9' });
    dishService.removeFavorite.mockResolvedValue({ message: 'Dish removed from favorites' });
    renderPage();
    addIngredient('Tomato');
    fireEvent.click(screen.getByRole('button', { name: 'Suggest recipes' }));

    fireEvent.click(await screen.findByRole('button', { name: 'Add Tomato Rice to favourites' }));
    const removeButton = await screen.findByRole('button', { name: 'Remove Tomato Rice from favourites' });
    expect((await screen.findByText('Tomato Rice added to your favourites.')).closest('[role="status"]')).not.toBeNull();
    const [userId, formData] = dishService.saveFavorite.mock.calls[0];
    expect(userId).toBe('user-1');
    expect(formData.get('image')).toBeNull();

    fireEvent.click(removeButton);
    await screen.findByRole('button', { name: 'Add Tomato Rice to favourites' });
    expect(dishService.removeFavorite).toHaveBeenCalledWith('user-1', 'dish-9');
    expect(await screen.findByText('Tomato Rice removed from your favourites.')).toBeTruthy();
  });
});
