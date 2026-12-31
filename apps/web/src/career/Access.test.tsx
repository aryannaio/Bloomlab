import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { expect, it } from 'vitest';

import { Access } from './Access';

it.each([
  ['', 'Open Sync'],
  ['invitation', 'Link your key'],
])('keeps a sync link available before sign-in or setup (%s)', (setup, label) => {
  render(
    <MemoryRouter>
      <Access setup={setup} />
    </MemoryRouter>,
  );
  expect(screen.getByRole('link', { name: label })).toHaveAttribute('href', '/sync');
});
