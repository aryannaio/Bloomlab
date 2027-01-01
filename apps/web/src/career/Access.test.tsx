import { render, screen, fireEvent } from '@testing-library/react';
import { Link, MemoryRouter } from 'react-router';
import { expect, it, vi, afterEach } from 'vitest';

import { Access } from './Access';
import CareerStudio from './CareerStudio';
import { recover } from './email';
vi.mock('./email', () => ({ recover: vi.fn(), signIn: vi.fn() }));
afterEach(() => vi.resetAllMocks());

it('opens a recovery link even when Career Studio is already open on the same path', async () => {
  render(
    <MemoryRouter initialEntries={['/career']}>
      <Link to="/career#reset=example">Open email link</Link>
      <CareerStudio />
    </MemoryRouter>,
  );
  expect(screen.getByText('Forgot password?')).toBeVisible();
  fireEvent.click(screen.getByText('Open email link'));
  expect(await screen.findByText('Choose a new password')).toBeVisible();
});

it('requests an email without revealing account status and returns to sign in', async () => {
  vi.mocked(recover).mockResolvedValue(true);
  render(
    <MemoryRouter>
      <Access />
    </MemoryRouter>,
  );
  fireEvent.click(screen.getByText('Forgot password?'));
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'person@example.invalid' } });
  fireEvent.click(screen.getByText('Send reset link'));
  expect(await screen.findByText(/If that email belongs/)).toBeVisible();
  expect(recover).toHaveBeenCalledWith('person@example.invalid', '', '');
  fireEvent.click(screen.getByText('Back to sign in'));
  expect(screen.getByText('Sign in')).toBeVisible();
});

it('checks confirmation, handles expired links and leaves the form on success', async () => {
  const password = 'synthetic test password';
  vi.mocked(recover).mockResolvedValueOnce(false).mockResolvedValueOnce(true);
  render(
    <MemoryRouter>
      <Access reset="example" />
    </MemoryRouter>,
  );
  const fill = (name: string, value: string) =>
    fireEvent.change(screen.getByLabelText(name), { target: { value } });
  const submit = () => fireEvent.click(screen.getByText('Reset password'));
  fill('Email', 'person@example.invalid');
  fill('New password', password);
  fill('Confirm new password', password + '!');
  submit();
  expect(screen.getByRole('alert')).toHaveTextContent('same password');
  expect(recover).not.toHaveBeenCalled();
  fill('Confirm new password', password);
  submit();
  expect(await screen.findByText('Request another link')).toBeVisible();
  submit();
  expect(await screen.findByText('Password updated')).toBeVisible();
  expect(screen.queryByLabelText('New password')).toBeNull();
});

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
