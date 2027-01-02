import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { Avatar, colorForName, stageColor, Tag } from './Visuals';
import { StatusPill } from '../semantic/StatusPill';
import { stepStyle } from '../semantic/WorkflowNode';
describe('Bloomdeck visual cues', () => {
  it('keeps a tag color stable across views and capitalization', () => {
    render(<Tag name="walk-in" />);
    expect(screen.getByText('walk-in')).toHaveAttribute('data-palette', colorForName(' Walk-In '));
  });
  it('keeps a name accessible once and skips unassigned owners', () => {
    const { container } = render(
      <button>
        <Avatar name="Maria Lee Park" />
        Maria Lee Park
        <Avatar name="Unassigned" />
      </button>,
    );
    expect(screen.getByRole('button', { name: 'Maria Lee Park' })).toBeVisible();
    expect(container.querySelectorAll('[aria-hidden]')).toHaveLength(1);
    expect(screen.getByText('MP')).toBeVisible();
  });
  it.each([
    ['Idle', 'slate'],
    ['Open', 'lavender'],
    ['New', 'sky'],
    ['Won', 'mint'],
    ['Waiting', 'yellow'],
    ['Failed', 'rose'],
    ['After its prerequisites', 'slate'],
  ])('keeps the status word and icon for %s', (label, color) => {
    render(<StatusPill label={label} />);
    const status = screen.getByText(label);
    expect(status).toHaveAttribute('data-palette', color);
    expect(status.querySelector('svg')).toBeInTheDocument();
  });
  it('keeps reporting and sales stages consistent across tools', () => {
    expect(
      ['New Lead', 'Contacted', 'Consult Booked', 'Consult Done', 'Won', 'Lost'].map(stageColor),
    ).toEqual(['lavender', 'sky', 'teal', 'yellow', 'mint', 'rose']);
    expect(stageColor('Sold')).toBe(stageColor('Won'));
    expect(stageColor('Showed')).toBe(stageColor('Consult Done'));
  });
  it('matches the step picker to the canvas', () => {
    expect(stepStyle('action', 'If/Else')).toEqual(stepStyle('if_else', 'If/Else'));
    expect(stepStyle('action', 'Wait')).toEqual(stepStyle('wait', 'Wait'));
    expect(stepStyle('action', 'Send SMS')[0]).toBe('peach');
    expect(stepStyle('action', 'Add Contact Tag')[0]).toBe('sky');
    expect(stepStyle('action', 'AI Agent')[0]).toBe('teal');
  });
});
