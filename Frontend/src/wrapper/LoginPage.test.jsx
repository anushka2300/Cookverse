import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import LoginPage from './LoginPage';
import { authService } from '../services/api';

vi.mock('../hooks/useAuth', () => ({ default: () => ({ setUser: vi.fn(), fetchUser: vi.fn() }) }));
vi.mock('../services/api', () => ({ authService: { login: vi.fn(), googleLoginUrl: '' } }));

function signIn(state) {
  render(
    <MemoryRouter initialEntries={[{ pathname: '/login', state }]}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/generateRecipe" element={<h1>Generator</h1>} />
        <Route path="/" element={<h1>Home</h1>} />
      </Routes>
    </MemoryRouter>,
  );
  fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'a@example.com' } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'password' } });
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
}

beforeEach(() => { authService.login.mockReset(); });
afterEach(cleanup);

describe('LoginPage', () => {
  it('explains why login is needed and returns to the requested page', async () => {
    authService.login.mockResolvedValue({ _id: '1' });
    signIn({ from: '/generateRecipe', reason: 'AI needs an account.' });
    expect(screen.getByText('AI needs an account.')).toBeTruthy();
    expect(await screen.findByRole('heading', { name: 'Generator' })).toBeTruthy();
  });

  it('goes home when no page was requested', async () => {
    authService.login.mockResolvedValue({ _id: '1' });
    signIn();
    expect(await screen.findByRole('heading', { name: 'Home' })).toBeTruthy();
  });

  it('shows a clear message for wrong credentials', async () => {
    authService.login.mockRejectedValue(Object.assign(new Error('Request failed (401)'), { status: 401 }));
    signIn();
    expect((await screen.findByRole('alert')).textContent).toBe('Incorrect email or password.');
  });
});
