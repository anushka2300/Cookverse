import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import About from './AboutPage';

afterEach(cleanup);

describe('About page', () => {
  it('navigates home when Get Started is selected', () => {
    render(
      <MemoryRouter initialEntries={['/about']}>
        <Routes>
          <Route path="/about" element={<About />} />
          <Route path="/" element={<h1>Home page</h1>} />
        </Routes>
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Get Started' }));

    expect(screen.getByRole('heading', { name: 'Home page' })).toBeTruthy();
  });
});
