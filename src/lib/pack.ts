/** A ticket footprint on the page, in inches. */
export interface Box {
  w: number
  h: number
}

export interface Slot<T> {
  box: T
  x: number // inches from the top-left of the usable area
  y: number
}

/**
 * First-fit shelf packing, tallest first, so that tickets of similar height share rows
 * and short ones fill the space left at the end of earlier rows and pages.
 * Every box must fit within the usable area on its own.
 */
export function packByHeight<T extends Box>(boxes: T[], usableW: number, usableH: number, gap: number): Slot<T>[][] {
  // Array sort is stable, so equal sizes keep their original order.
  const sorted = [...boxes].sort((a, b) => b.h - a.h || b.w - a.w)
  const pages: { slots: Slot<T>[]; bottom: number }[] = []
  const rows: { page: number; x: number; y: number; h: number }[] = []

  for (const box of sorted) {
    // Heights only ever decrease, so any row with enough width left is tall enough.
    let row = rows.find((r) => r.x + box.w <= usableW + 1e-6 && box.h <= r.h + 1e-6)
    if (!row) {
      let page = pages.findIndex((p) => p.bottom + gap + box.h <= usableH + 1e-6)
      const y = page < 0 ? 0 : pages[page].bottom + gap
      if (page < 0) page = pages.push({ slots: [], bottom: 0 }) - 1
      pages[page].bottom = y + box.h
      row = { page, x: 0, y, h: box.h }
      rows.push(row)
    }
    pages[row.page].slots.push({ box, x: row.x, y: row.y })
    row.x += box.w + gap
  }

  return pages.map((p) => p.slots)
}
