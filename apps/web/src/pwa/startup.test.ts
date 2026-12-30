import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';
import { describe, expect, it, vi } from 'vitest';

const html = readFileSync(join(process.cwd(), 'apps/web/index.html'), 'utf8');
const source = html.match(/<script id="startup-recovery">([\s\S]*?)<\/script>/)![1]!;

function page(type = 'navigate', onLine = true) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const help = doc.getElementById('startup-help')!;
  const root = doc.getElementById('root')!;
  const events = new EventTarget();
  const reload = vi.fn();
  runInNewContext(source, {
    document: doc,
    window: events,
    location: { reload },
    navigator: { onLine },
    performance: { getEntriesByType: () => [{ type }] },
  });
  const load = () => events.dispatchEvent(new Event('load'));
  return { help, root, load, reload };
}

describe('entry module recovery', () => {
  it('retries a canceled initial startup once and leaves subsequent retries to the learner', () => {
    const first = page();
    first.load();
    first.load();
    expect(first.reload).toHaveBeenCalledOnce();
    const next = page('reload');
    next.load();
    expect(next.reload).not.toHaveBeenCalled();
    expect(next.help.hidden).toBe(false);
    next.help.querySelector('button')!.click();
    expect(next.reload).toHaveBeenCalledOnce();
  });

  it('leaves an entry that started before the first render alone', () => {
    const p = page();
    p.help.remove();
    p.load();
    expect(p.reload).not.toHaveBeenCalled();
  });

  it('never replaces mounted work or reloads the page after a successful render', () => {
    const p = page();
    p.root.textContent = 'Unsaved response';
    p.load();
    expect(p.root.textContent).toBe('Unsaved response');
    expect(p.help.hidden).toBe(true);
    expect(p.reload).not.toHaveBeenCalled();
  });

  it('offers a manual retry offline or after navigating through history', () => {
    for (const p of [page('navigate', false), page('back_forward')]) {
      p.load();
      expect(p.help.hidden).toBe(false);
      expect(p.reload).not.toHaveBeenCalled();
    }
  });
});
