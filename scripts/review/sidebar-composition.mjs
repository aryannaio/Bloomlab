// The slim rail uses accessible link names and hover/focus hints in place of stacked text.
export function sidebarCompositionChecks(
  { name, row, icon, glyph, label, gap, labelFontSize },
  mode,
  touch = false,
) {
  const compact = mode === 'collapsed';
  return {
    requestedRow:
      row.height === (touch ? 44 : 36) && (compact ? row.width === 44 : row.width >= 44),
    requestedIcon: icon.visible && icon.width === 20 && icon.height === 20,
    requestedLabel:
      !!name?.trim() &&
      (compact
        ? !label.visible && label.boxes === 0
        : label.visible && label.boxes > 0 && labelFontSize === 14),
    requestedGap: gap === 8,
    iconInGlyph:
      icon.left >= glyph.left &&
      icon.right <= glyph.right &&
      icon.top >= glyph.top &&
      icon.bottom <= glyph.bottom &&
      Math.abs(icon.cx - glyph.cx) <= 1 &&
      Math.abs(icon.cy - glyph.cy) <= 1,
    rowBounds:
      glyph.left >= row.left &&
      glyph.right <= row.right &&
      glyph.top >= row.top &&
      glyph.bottom <= row.bottom &&
      (compact ||
        (label.top >= row.top &&
          label.bottom <= row.bottom &&
          label.left >= row.left &&
          label.right <= row.right)),
    composition:
      mode === 'expanded'
        ? Math.abs(label.left - glyph.right - gap) <= 0.5 && Math.abs(icon.cy - label.cy) <= 2
        : Math.abs(glyph.cx - row.cx) <= 1 && Math.abs(glyph.cy - row.cy) <= 1,
  };
}
