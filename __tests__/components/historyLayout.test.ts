import { arrangeDays, arrangeTiles, historyLayout, tileWidth } from '../../components/history/historyLayout';
import type { HistorySection } from '../../hooks/history/historyUtils';

const phone = historyLayout(390, 1);
const desktop = historyLayout(1366, 1);
const entries = ['A', 'B', 'C', 'D', 'E'];

describe('History reading order and responsive layout', () => {
    it('gives a three-entry day one wide tile over two on a phone, and three across on desktop', () => {
        const day = entries.slice(0, 3);
        expect(arrangeTiles(day, phone.columns)).toEqual([['A'], ['B', 'C']]);
        expect(arrangeTiles(day, desktop.columns)).toEqual([['A', 'B', 'C']]);
    });

    it('keeps a readable single column at narrow widths and with larger type', () => {
        expect(historyLayout(320, 1).columns).toBe(1);
        expect(historyLayout(390, 1.4).columns).toBe(1);
        expect(historyLayout(360, 1).columns).toBe(2);
    });

    it('keeps entries in order without leaving a single trailing item', () => {
        for (const { columns } of [phone, desktop]) {
            for (let n = 2; n <= 32; n += 1) {
                const day = Array.from({ length: n }, (_, i) => i);
                const rows = arrangeTiles(day, columns);
                expect(rows.flat()).toEqual(day);
                expect(rows[rows.length - 1].length).toBeGreaterThan(1);
                expect(rows.every((row) => row.length <= columns)).toBe(true);
            }
        }
    });

    it('uses the whole row without squeezing a column after a resize or text-size change', () => {
        for (const width of [320, 352, 390, 675, 700, 768, 900, 1080, 1440]) {
            for (const scale of [1, 1.2, 1.5, 2]) {
                const layout = historyLayout(width, scale);
                const widths = Array.from({ length: layout.columns }, (_, i) => tileWidth(layout, layout.columns, i));
                const total = widths.reduce((sum, w) => sum + w, layout.gap * (layout.columns - 1));
                expect(total).toBeCloseTo(layout.width);
                if (widths.length > 1) expect(Math.min(...widths) / scale).toBeGreaterThanOrEqual(150);
            }
        }
    });

    it('pairs one-entry days, keeping multi-entry days together under their own date', () => {
        const days = [1, 1, 3, 1, 1, 1].map((n, i) => ({
            dateKey: String(i), items: Array.from({ length: n }, () => ({ id: String(i) })),
        })) as HistorySection[];
        const rows = arrangeDays(days, phone.columns);
        expect(rows.map((row) => row.map((day) => day.dateKey))).toEqual([['0', '1'], ['2'], ['3'], ['4', '5']]);
        expect(arrangeDays([], phone.columns)).toEqual([]);
    });
});
