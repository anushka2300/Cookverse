import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthContext } from '../context/AuthContextValue';
import AppRoutes from './AppRoutes';

vi.mock('../wrapper/PantryPage', () => ({ default: () => <h1>Pantry page</h1> }));
vi.mock('../wrapper/GenerateRecipePage', () => ({ default: () => <h1>Generator page</h1> }));

const renderRoute = (path, user) => render(
  <AuthContext.Provider value={{ user, isLoading: false }}>
    <MemoryRouter initialEntries={[`${path}?dietaryPreference=both`]}><AppRoutes /></MemoryRouter>
  </AuthContext.Provider>,
);

afterEach(cleanup);

describe.each([
  ['/pantry', 'Pantry page', 'Pantry to recipe', 'Sign in to find recipes for the ingredients you have.'],
  ['/generateRecipe', 'Generator page', 'Image to recipe', 'Sign in to turn a photo into a recipe. AI features need an account.'],
])('%s', (path, pageHeading, tabName, reason) => {
  it('sends signed-out visitors to login with the reason', async () => {
    renderRoute(path, null);
    expect(await screen.findByText(reason, {}, { timeout: 5000 })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: pageHeading })).toBeNull();
  });

  it('opens for signed-in users and highlights only its sidebar tab', async () => {
    renderRoute(path, { _id: 'user-1', name: 'Asha' });
    expect(await screen.findByRole('heading', { name: pageHeading }, { timeout: 5000 })).toBeTruthy();
    const activeTabs = document.querySelectorAll('.app-sidebar-link-active');
    expect([...activeTabs].map((tab) => tab.textContent)).toEqual([tabName]);
  });
});
