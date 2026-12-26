import type { HistorySection } from '@/hooks/history/historyUtils';

export const HISTORY_MAX_WIDTH = 1080;

export function historyLayout(windowWidth: number, fontScale: number) {
    const gutter = windowWidth >= 700 ? 28 : 16;
    const width = Math.min(windowWidth, HISTORY_MAX_WIDTH) - 2 * gutter;
    const gap = width >= 640 ? 16 : 12;
    // Each phone tile must still fit a time and a legible preview. Give
    // large system fonts the same room rather than clamping the type scale.
    const readableWidth = width / Math.max(fontScale, 1);
    const columns = readableWidth >= 832 ? 3 : readableWidth >= 320 ? 2 : 1;
    return { gutter, width, gap, columns, fontScale: Math.max(fontScale, 1) } as const;
}

export type HistoryLayout = ReturnType<typeof historyLayout>;

/**
 * Preserve chronological and screen-reader order. For an odd phone row,
 * put the wide tile first. On a desktop split the last four as 2 + 2.
 */
export function arrangeTiles<T>(tiles: readonly T[], columns: HistoryLayout['columns']): T[][] {
    const rows: T[][] = [];
    for (let i = 0; i < tiles.length;) {
        const left = tiles.length - i;
        const count = columns === 2 && left % 2 ? 1
            : columns === 3 && left === 4 ? 2
                : Math.min(columns, left);
        rows.push(tiles.slice(i, i + count));
        i += count;
    }
    return rows;
}

/** A one-entry-per-day journal should still form a grid. Never split a date group. */
export function arrangeDays(sections: readonly HistorySection[], columns: HistoryLayout['columns']) {
    const rows: HistorySection[][] = [];
    for (let i = 0; i < sections.length;) {
        if (sections[i].items.length > 1) {
            rows.push([sections[i]]);
            i += 1;
            continue;
        }
        let end = i + 1;
        while (end < sections.length && sections[end].items.length === 1) end += 1;
        rows.push(...arrangeTiles(sections.slice(i, end), columns));
        i = end;
    }
    return rows;
}

/** Give the first entry more space where there is enough room for unequal columns. */
export function tileWidth({ width, gap, fontScale }: HistoryLayout, count: number, index: number) {
    if (count === 1) return width;
    const available = width - gap * (count - 1);
    if (available / fontScale < 600) return available / count;
    const first = count === 3 ? 0.44 : 0.56;
    return available * (index === 0 ? first : (1 - first) / (count - 1));
}
