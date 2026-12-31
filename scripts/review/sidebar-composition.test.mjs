import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sidebarCompositionChecks } from './sidebar-composition.mjs';

const expanded = {
  name: 'Home',
  row: { left: 12, right: 177, top: 94, bottom: 130, height: 36, width: 165, cx: 94.5, cy: 112 },
  icon: {
    left: 22,
    right: 42,
    top: 102,
    bottom: 122,
    width: 20,
    height: 20,
    cx: 32,
    cy: 112,
    visible: true,
  },
  glyph: { left: 20, right: 44, top: 100, bottom: 124, cx: 32, cy: 112 },
  label: {
    left: 52,
    right: 92,
    top: 101.5,
    bottom: 122.5,
    cx: 72,
    cy: 112,
    boxes: 1,
    visible: true,
  },
  gap: 8,
  labelFontSize: 14,
};
const collapsed = {
  ...expanded,
  row: { ...expanded.row, left: 10, right: 54, width: 44, cx: 32 },
  label: { boxes: 0, visible: false },
};
const passes = (composition, mode) =>
  Object.values(sidebarCompositionChecks(composition, mode)).every(Boolean);

test('accepts compact horizontal rows with 20px icons and readable labels', () => {
  assert.equal(passes(expanded, 'expanded'), true);
});
test('centers each icon without a stacked caption when collapsed', () => {
  assert.equal(passes(collapsed, 'collapsed'), true);
});
test('rejects undersized targets and the previous spacious rows', () => {
  for (const height of [40, 48, 56, 60, 70])
    assert.equal(passes({ ...expanded, row: { ...expanded.row, height } }, 'expanded'), false);
});
test('requires accessible names, visible expanded labels and no collapsed captions', () => {
  assert.equal(passes({ ...collapsed, name: '' }, 'collapsed'), false);
  assert.equal(passes({ ...collapsed, label: expanded.label }, 'collapsed'), false);
  assert.equal(passes({ ...expanded, label: collapsed.label }, 'expanded'), false);
});
test('keeps 44px tap targets for touch users in both modes', () => {
  for (const [mode, link] of Object.entries({ expanded, collapsed })) {
    const row = { ...link.row, height: 44, top: 90, bottom: 134 };
    assert.equal(sidebarCompositionChecks(link, mode, true).requestedRow, false);
    assert.ok(Object.values(sidebarCompositionChecks({ ...link, row }, mode, true)).every(Boolean));
  }
});
test('rejects incorrect icon size, gap and label size', () => {
  for (const wrong of [
    { ...expanded, icon: { ...expanded.icon, width: 24 } },
    { ...expanded, gap: 4 },
    { ...expanded, labelFontSize: 12 },
  ])
    assert.equal(passes(wrong, 'expanded'), false);
});
test('rejects stacked expanded composition and an off-center collapsed group', () => {
  assert.equal(passes(collapsed, 'expanded'), false);
  assert.equal(passes({ ...collapsed, row: { ...collapsed.row, cy: 132 } }, 'collapsed'), false);
});

test('rejects an icon shifted away from its glyph wrapper', () => {
  assert.equal(passes({ ...expanded, icon: { ...expanded.icon, cx: 100 } }, 'expanded'), false);
  assert.equal(
    passes({ ...collapsed, icon: { ...collapsed.icon, top: 90, bottom: 110 } }, 'collapsed'),
    false,
  );
});
test('rejects a collapsed glyph outside the row even when the group center is correct', () => {
  assert.equal(
    passes(
      { ...collapsed, glyph: { ...collapsed.glyph, left: 100, right: 124, cx: 112 } },
      'collapsed',
    ),
    false,
  );
  assert.equal(
    passes(
      {
        ...collapsed,
        glyph: { ...collapsed.glyph, top: 96, bottom: 140 },
      },
      'collapsed',
    ),
    false,
  );
});
test('rejects expanded wording outside the clickable row', () => {
  assert.equal(
    passes({ ...expanded, label: { ...expanded.label, right: 180 } }, 'expanded'),
    false,
  );
});
