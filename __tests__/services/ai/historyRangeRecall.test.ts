import { setDayDigestStorageAdapter, resetDayDigestStorageAdapter, clearDayDigests, upsertJournalDayDigest } from '../../../services/memory/dayDigestStorage';
import {
    assembleAugmentBlob,
    buildRetrievedHistoryContext,
    capAugmentSegments,
    type AugmentSegment,
} from '../../../services/ai/historyPrefetch';
import type { JournalEntry } from '../../../services/journal/journalStorage.types';

function memoryAdapter() {
    const store = new Map<string, string>();
    return {
        getItem: jest.fn(async (key: string) => store.get(key) ?? null),
        setItem: jest.fn(async (key: string, value: string) => { store.set(key, value); }),
        removeItem: jest.fn(async (key: string) => { store.delete(key); }),
    };
}

function entryForDate(dateKey: string, note: string): JournalEntry {
    const [y, m, d] = dateKey.split('-').map(Number);
    const createdAt = new Date(y, (m ?? 1) - 1, d ?? 1, 10, 0, 0).getTime();
    return {
        id: `hist-${dateKey}`,
        title: note,
        emoji: '📝',
        messages: [{ id: `m-${dateKey}`, role: 'user', content: note, timestamp: createdAt }],
        status: 'completed',
        analysis: { insight: note, quote: note, mood: 'calm', topics: [note], generatedAt: createdAt },
        createdAt,
        updatedAt: createdAt,
    };
}

describe('historical range recall (week/month windows)', () => {
    beforeEach(() => {
        setDayDigestStorageAdapter(memoryAdapter());
    });

    afterEach(async () => {
        await clearDayDigests();
        resetDayDigestStorageAdapter();
    });

    it('resolves "last week" to a window and includes a mid-window digest', async () => {
        // Fixed "now": Monday 2026-07-13. Last week = ~2026-07-06 → 12.
        const now = new Date(2026, 6, 13, 12, 0, 0);
        await upsertJournalDayDigest(entryForDate('2026-07-08', 'Wednesday walk debate'));
        await upsertJournalDayDigest(entryForDate('2026-07-01', 'First of month'));

        const ctx = await buildRetrievedHistoryContext('What did I do last week?', now);
        expect(ctx).toContain('## Retrieved history');
        expect(ctx).toContain('Wednesday walk debate');
        // The window request must not blindly pick the single most recent 3 days'
        // content-incompatible fallback: it should look at the window, and a
        // 2026-07-01 atom is *outside* last week's window.
        expect(ctx).not.toContain('First of month');
    });

    it('includes in-window digests for "last month" and frames empty windows as history', async () => {
        const now = new Date(2026, 11, 28, 12, 0, 0);
        await upsertJournalDayDigest(entryForDate('2026-12-05', 'December note'));
        await upsertJournalDayDigest(entryForDate('2026-09-01', 'September note'));

        const ctx = await buildRetrievedHistoryContext('What happened last month?', now);
        expect(ctx).toContain('## Retrieved history');
        expect(ctx).toContain('December note');
        expect(ctx).not.toContain('September note');

        await clearDayDigests();
        await upsertJournalDayDigest(entryForDate('2026-09-01', 'September note'));
        const emptyWindowCtx = await buildRetrievedHistoryContext('What happened last month?', now);
        expect(emptyWindowCtx).toContain('## Retrieved history');
        expect(emptyWindowCtx).toContain('(no completed sessions on this day)');
        expect(emptyWindowCtx).not.toContain('September note');
    });

    it('keeps the eager blob capped and trims whole segments in priority order', () => {
        const header = '## Retrieved history';
        const highRecall = '- High-similarity recall line about slow mornings and calm focus.';
        const lowRecall = '- Low-similarity recall line about an unrelated errands checklist.';
        const olderDigest = 'date: 2026-07-01\nsummary: Older journal entry from the start of the month.';
        const newerDigest = 'date: 2026-07-10\nsummary: Newer journal entry from the middle of the month.';

        const segments: AugmentSegment[] = [
            { role: 'fixed', text: header },
            { role: 'recall', text: highRecall, similarity: 0.9 },
            { role: 'recall', text: lowRecall, similarity: 0.2 },
            { role: 'digest', text: olderDigest, dateKey: '2026-07-01' },
            { role: 'digest', text: newerDigest, dateKey: '2026-07-10' },
        ];

        // Budget of 62 tokens (~248 chars) drops only the lowest-similarity recall segment.
        const midKept = capAugmentSegments(segments, 62);
        const midBlob = assembleAugmentBlob(segments, 62);
        expect(Math.ceil(midBlob.length / 4)).toBeLessThanOrEqual(62);
        expect(midBlob).toContain(header);
        expect(midBlob).toContain(highRecall);
        expect(midBlob).not.toContain(lowRecall);
        expect(midBlob).toContain(olderDigest);
        expect(midBlob).toContain(newerDigest);

        // Tighter budget of 30 tokens (~120 chars) drops recall first, then the oldest digest.
        const tightKept = capAugmentSegments(segments, 30);
        const tightBlob = assembleAugmentBlob(segments, 30);
        expect(Math.ceil(tightBlob.length / 4)).toBeLessThanOrEqual(30);
        expect(tightBlob).toContain(header);
        expect(tightBlob).not.toContain(lowRecall);
        expect(tightBlob).not.toContain(highRecall);
        expect(tightBlob).not.toContain(olderDigest);
        expect(tightBlob).toContain(newerDigest);

        // Every surviving segment is preserved intact (no mid-sentence truncation).
        for (const seg of [...midKept, ...tightKept]) {
            expect(segments.some((original) => original.text === seg.text)).toBe(true);
        }
    });
});