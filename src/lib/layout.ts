export interface SheetLayout {
  columns: number;
  rows: number;
  perPage: number;
  pages: number;
  usableWidth: number;
  usableHeight: number;
}

export function calculateSheetLayout(
  widthMm: number,
  heightMm: number,
  copies: number,
  marginMm = 4,
  gapXmm = 2.5,
  gapYmm = 2.5,
  pageWidthMm = 210,
  pageHeightMm = 297
): SheetLayout {
  if (![widthMm, heightMm, copies, marginMm, gapXmm, gapYmm, pageWidthMm, pageHeightMm].every(Number.isFinite) ||
      widthMm <= 0 || heightMm <= 0 || copies < 1 || !Number.isInteger(copies) || marginMm < 0 || gapXmm < 0 || gapYmm < 0 || pageWidthMm <= 0 || pageHeightMm <= 0) {
    throw new RangeError("Sticker dimensions, copies, margins, and gaps must be valid positive measurements.");
  }
  const usableWidth = pageWidthMm - marginMm * 2;
  const usableHeight = pageHeightMm - marginMm * 2;
  const columns = Math.max(0, Math.floor((usableWidth + gapXmm) / (widthMm + gapXmm)));
  const rows = Math.max(0, Math.floor((usableHeight + gapYmm) / (heightMm + gapYmm)));
  const perPage = columns * rows;
  if (!perPage) throw new RangeError("The sticker does not fit on an A4 page with these margins.");
  return { columns, rows, perPage, pages: Math.ceil(copies / perPage), usableWidth, usableHeight };
}

export function arrangeMixedSheets<T extends { widthMm: number; heightMm: number }>(
  stickers: readonly T[], margin: number, gapX: number, gapY: number, width: number, height: number
) {
  const pages: { sticker: T; x: number; y: number }[][] = [];
  let page: (typeof pages)[number] = [];
  let x = margin;
  let y = margin;
  let rowHeight = 0;
  const right = width - margin;
  const bottom = height - margin;
  const epsilon = 0.000001;

  for (const sticker of stickers) {
    const { widthMm, heightMm } = sticker;
    if (![widthMm, heightMm].every(Number.isFinite) || widthMm <= 0 || heightMm <= 0
        || margin + widthMm > right + epsilon || margin + heightMm > bottom + epsilon) {
      throw new RangeError("A selected design does not fit on the page.");
    }
    if (x + widthMm > right + epsilon) {
      x = margin;
      y += rowHeight + gapY;
      rowHeight = 0;
    }
    if (y + heightMm > bottom + epsilon) {
      pages.push(page);
      page = [];
      x = margin;
      y = margin;
      rowHeight = 0;
    }
    page.push({ sticker, x, y });
    x += widthMm + gapX;
    rowHeight = Math.max(rowHeight, heightMm);
  }
  if (page.length) pages.push(page);
  return pages.map(items => {
    const usedWidth = Math.max(...items.map(({ sticker, x }) => x + sticker.widthMm)) - margin;
    const usedHeight = Math.max(...items.map(({ sticker, y }) => y + sticker.heightMm)) - margin;
    const offsetX = (width - usedWidth) / 2 - margin;
    const offsetY = items.length <= 2 ? 0 : (height - usedHeight) / 2 - margin;
    return items.map(item => ({ ...item, x: item.x + offsetX, y: item.y + offsetY }));
  });
}
