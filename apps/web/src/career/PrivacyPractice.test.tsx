import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { expect, it } from 'vitest';
import { SkillsLab } from './SkillsLab';

it('coaches the safe choice in each fictional clinic case and starts fresh on replay', () => {
  render(
    <MemoryRouter>
      <SkillsLab />
    </MemoryRouter>,
  );
  const click = (name: RegExp) => fireEvent.click(screen.getByRole('button', { name }));
  for (const [unsafe, safe, next] of [
    [/Leave a short/, /Pause this reminder/, /Next decision/],
    [/Remove the name/, /approved template/, /Next decision/],
    [/wait for a complaint/, /Pause the next send/, /Finish practice/],
  ] as const) {
    click(unsafe);
    expect(screen.getByText('Try again.')).toBeVisible();
    expect(screen.queryByRole('button', { name: next })).toBeNull();
    click(safe);
    expect(screen.getByText('Good call.')).toBeVisible();
    expect(screen.getByRole('link', { name: /HHS/ })).toHaveAttribute(
      'href',
      expect.stringMatching(/^https:\/\/www\.hhs\.gov\/hipaa\//),
    );
    click(next);
  }
  expect(screen.getByText('All three decisions reviewed')).toBeVisible();
  click(/Practice again/);
  expect(screen.getByText(/wrong reminder channel/)).toBeVisible();
  expect(screen.queryByText('Good call.')).toBeNull();
});
