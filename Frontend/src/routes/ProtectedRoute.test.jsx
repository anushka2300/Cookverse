import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContextValue';
import ProtectedRoute from './ProtectedRoute';

afterEach(cleanup);

function LoginProbe() {
  const { state } = useLocation();
  return <><h1>Login page</h1><p>{state?.from}</p><p>{state?.reason}</p></>;
}

function renderProtectedRoute(authValue) {
  return render(
    <AuthContext.Provider value={authValue}>
      <MemoryRouter initialEntries={['/private?tab=1']}>
        <Routes>
          <Route path="/private" element={<ProtectedRoute><h1>Private page</h1></ProtectedRoute>} />
          <Route path="/login" element={<LoginProbe />} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

describe('ProtectedRoute', () => {
  it('waits for the session check before redirecting', () => {
    renderProtectedRoute({ user: null, isLoading: true });
    expect(screen.getByText('Checking your session...')).toBeTruthy();
  });

  it('redirects signed-out visitors to login after the session check', () => {
    renderProtectedRoute({ user: null, isLoading: false });
    expect(screen.getByRole('heading', { name: 'Login page' })).toBeTruthy();
    expect(screen.getByText('/private?tab=1')).toBeTruthy();
    expect(screen.getByText('Sign in to view that page.')).toBeTruthy();
  });
});
