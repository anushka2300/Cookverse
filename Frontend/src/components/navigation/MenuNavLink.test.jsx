import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import MenuNavLink from './MenuNavLink';

afterEach(cleanup);

function Page() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  return (
    <>
      <h1>{pathname}</h1>
      <MenuNavLink to="/">Discover</MenuNavLink>
      <MenuNavLink to="/pantry">Pantry</MenuNavLink>
      <MenuNavLink to="/generateRecipe">Image</MenuNavLink>
      <button type="button" onClick={() => navigate(-1)}>Browser back</button>
    </>
  );
}

function renderAt(path) {
  render(
    <MemoryRouter initialEntries={['/previous-site', path]} initialIndex={1}>
      <Routes><Route path="*" element={<Page />} /></Routes>
    </MemoryRouter>,
  );
}

const click = (name) => fireEvent.click(screen.getByRole(name === 'Browser back' ? 'button' : 'link', { name }));
const currentPage = () => screen.getByRole('heading').textContent;

describe('MenuNavLink history', () => {
  it('returns home with Back after visiting several menu pages', () => {
    renderAt('/');
    click('Pantry');
    click('Image');
    click('Pantry');
    expect(currentPage()).toBe('/pantry');
    click('Browser back');
    expect(currentPage()).toBe('/');
  });

  it('Discover returns to the existing home entry instead of adding one', () => {
    renderAt('/');
    click('Pantry');
    click('Discover');
    expect(currentPage()).toBe('/');
    click('Browser back');
    expect(currentPage()).toBe('/previous-site');
  });

  it('opening a page directly still lets menu pages replace each other', () => {
    renderAt('/pantry');
    click('Image');
    click('Browser back');
    expect(currentPage()).toBe('/previous-site');
  });
});
