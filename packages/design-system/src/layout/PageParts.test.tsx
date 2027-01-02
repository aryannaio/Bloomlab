import { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PageHeader, Badge, Tabs, EmptyState } from './PageParts';
import { Input, Select, Textarea } from '../primitives/Field';
import { Button } from '../primitives/Button';

describe('Shared screen controls', () => {
  it('keeps heading focus and an optional intro separate from the title', () => {
    const ref = createRef<HTMLHeadingElement>();
    render(
      <PageHeader ref={ref} tabIndex={-1} intro="Choose a step">
        Practice
      </PageHeader>,
    );
    ref.current?.focus();
    expect(screen.getByRole('heading', { level: 1, name: 'Practice' })).toHaveFocus();
    expect(screen.getByText('Choose a step')).toBeVisible();
  });
  it('keeps native labels, refs and form values when the form provides its own labels', () => {
    const submit = vi.fn();
    const ref = createRef<HTMLInputElement>();
    render(
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submit(Object.fromEntries(new FormData(event.currentTarget)));
        }}
      >
        <label>
          Client
          <Input standalone name="client" ref={ref} required />
        </label>
        <label>
          Type
          <Select standalone name="type">
            <option>Trial</option>
            <option>Renewal</option>
          </Select>
        </label>
        <label>
          Note
          <Textarea standalone rows={1} name="note" />
        </label>
        <Button variant="link">Learn more</Button>
        <Button type="submit" variant="primary">
          Save
        </Button>
      </form>,
    );
    expect(screen.getByLabelText('Client')).toBe(ref.current);
    fireEvent.change(screen.getByLabelText('Client'), { target: { value: 'Training' } });
    fireEvent.change(screen.getByLabelText('Type'), { target: { value: 'Renewal' } });
    fireEvent.change(screen.getByLabelText('Note'), { target: { value: 'Follow up' } });
    fireEvent.click(screen.getByText('Learn more'));
    expect(submit).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText('Save'));
    expect(submit).toHaveBeenCalledWith({ client: 'Training', type: 'Renewal', note: 'Follow up' });
  });
  it('preserves the tab selection, action and keyboard handlers supplied by a view', () => {
    const change = vi.fn();
    render(
      <>
        <Tabs variant="segment" role="tablist" aria-label="History">
          <button role="tab" aria-selected onKeyDown={change}>
            Today
          </button>
        </Tabs>
        <EmptyState
          action={
            <Button variant="quiet" onClick={change}>
              Start
            </Button>
          }
        >
          <Badge>Ready</Badge>
        </EmptyState>
      </>,
    );
    fireEvent.keyDown(screen.getByRole('tab', { selected: true }), { key: 'ArrowRight' });
    fireEvent.click(screen.getByText('Start'));
    expect(change).toHaveBeenCalledTimes(2);
    expect(screen.getByText('Ready')).toBeVisible();
  });
});
