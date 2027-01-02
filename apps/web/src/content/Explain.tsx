import { displayText } from '@bloomlab/design-system';
import { Children, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { definition, termPattern } from './terms';
import s from './Explain.module.css';

function Term({ word, meaning }: { word: string; meaning: string }) {
  const id = useId();
  const anchor = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [rect, position] = useState<DOMRect>();
  function cancel() {
    clearTimeout(timer.current);
  }
  function show() {
    cancel();
    position(anchor.current?.getBoundingClientRect());
  }
  function leave() {
    cancel();
    timer.current = setTimeout(() => position(undefined), 170);
  }
  useEffect(() => {
    if (!rect) return;
    const close = () => position(undefined);
    const outside = (e: Event) => {
      if (
        !anchor.current?.contains(e.target as Node) &&
        !document.getElementById(id)?.contains(e.target as Node)
      )
        close();
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('keydown', escape);
    document.addEventListener('pointerdown', outside);
    window.addEventListener('resize', close);
    document.addEventListener('scroll', close, true);
    return () => {
      clearTimeout(timer.current);
      document.removeEventListener('keydown', escape);
      document.removeEventListener('pointerdown', outside);
      window.removeEventListener('resize', close);
      document.removeEventListener('scroll', close, true);
    };
  }, [id, rect]);
  const above = rect && rect.top > innerHeight / 2;
  return (
    <>
      <button
        className={s.word}
        type="button"
        ref={anchor}
        aria-describedby={rect ? id : undefined}
        onFocus={show}
        onBlur={() => position(undefined)}
        onPointerEnter={(e) => {
          if (e.pointerType !== 'touch') show();
        }}
        onPointerLeave={(e) => {
          if (e.pointerType !== 'touch') leave();
        }}
        onClick={show}
      >
        {word}
      </button>
      {rect &&
        createPortal(
          <span
            role="tooltip"
            id={id}
            className={s.definition}
            onPointerEnter={cancel}
            onPointerLeave={leave}
            style={{
              left: `clamp(calc(var(--half) + 12px), ${rect.left + rect.width / 2}px, calc(100vw - var(--half) - 12px))`,
              ...(above ? { bottom: innerHeight - rect.top + 6 } : { top: rect.bottom + 6 }),
            }}
          >
            <strong>{word}</strong>
            {meaning}
          </span>,
          document.body,
        )}
    </>
  );
}

// Keep links, code and controls intact. Limit underlining in dense paragraphs.
export function Explain({ children }: { children: ReactNode }) {
  const used = new Set<string>();
  return (
    <>
      {Children.map(children, (child) => {
        if (typeof child !== 'string') return child;
        const label = displayText(child);
        const pieces: ReactNode[] = [];
        let start = 0;
        for (const match of label.matchAll(termPattern)) {
          if (used.size >= 2) break;
          const key = match[1]!.toLowerCase();
          const meaning = definition(key);
          if (!meaning || used.has(key)) continue;
          used.add(key);
          pieces.push(
            label.slice(start, match.index),
            <Term key={match.index} word={match[0]} meaning={meaning} />,
          );
          start = match.index! + match[0].length;
        }
        return [...pieces, label.slice(start)];
      })}
    </>
  );
}
