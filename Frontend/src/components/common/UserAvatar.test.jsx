import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import UserAvatar from './UserAvatar';

afterEach(cleanup);

describe('UserAvatar', () => {
  it('shows initials from the user name', () => {
    render(<UserAvatar user={{ name: 'Anushka Mishra' }} />);

    expect(screen.getByRole('img', { name: 'Profile: Anushka Mishra' }).textContent).toBe('AM');
  });

  it('falls back to the email when a name is unavailable', () => {
    render(<UserAvatar user={{ email: 'cook@example.com' }} />);

    expect(screen.getByRole('img', { name: 'Profile: cook@example.com' }).textContent).toBe('C');
  });
});
