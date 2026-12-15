import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import CommunityRecipePage from './CommunityRecipePage';
import { communityService } from '../services/api';

vi.mock('../hooks/useAuth', () => ({ default: () => ({ user: null }) }));
vi.mock('../services/api', () => ({ communityService: { getPost: vi.fn(), toggleLike: vi.fn() } }));

const renderPage = () => render(
  <MemoryRouter initialEntries={['/community/p1']}>
    <Routes><Route path="/community/:postId" element={<CommunityRecipePage />} /></Routes>
  </MemoryRouter>,
);

afterEach(cleanup);

describe('CommunityRecipePage', () => {
  it('shows clean steps and replaces a photo that fails to load', async () => {
    communityService.getPost.mockResolvedValue({
      _id: 'p1', title: 'Dal fry', recipe: '0"Rinse."\r\n1."Cook."', likes: [], photo: 'https://example.com/gone.jpg',
    });
    renderPage();
    fireEvent.error(await screen.findByRole('img', { name: 'Dal fry' }));
    expect(screen.getByRole('img', { name: 'Dal fry photo unavailable' })).toBeTruthy();
    expect(screen.getByText('Rinse.')).toBeTruthy();
    expect(screen.getByText('Cook.')).toBeTruthy();
  });

  it('shows an error when the post cannot be loaded', async () => {
    communityService.getPost.mockRejectedValue(new Error('Recipe not found'));
    renderPage();
    expect(await screen.findByText('Recipe not found')).toBeTruthy();
  });
});
