export function recordKey(name: string, used: Record<string, unknown>) {
  const clean = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const base = (/^[a-z]/.test(clean) ? clean : 'item-' + (clean || 'new')).slice(0, 60);
  let id = base;
  for (let i = 2; id in used || id === 'prototype'; i++) id = base + '-' + i;
  return id;
}
