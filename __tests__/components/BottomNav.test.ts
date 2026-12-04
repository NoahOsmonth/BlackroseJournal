import { tabConfig } from '../../components/journal/BottomNav';

describe('BottomNav tabConfig', () => {
    it('labels the graph tab Threads and the list tab Archive, keeping route ids stable', () => {
        expect(tabConfig.map((t) => ({ name: t.name, iconId: t.iconId, label: t.label }))).toEqual(
            expect.arrayContaining([
                { name: 'explore', iconId: 'graph', label: 'Threads' },
                { name: 'today', iconId: 'sun', label: 'Today' },
                { name: 'entries', iconId: 'book-open', label: 'Archive' },
                { name: 'insights', iconId: 'lightbulb', label: 'Insights' },
                { name: 'settings', iconId: 'gear', label: 'Settings' },
            ])
        );
    });

    it('never ships a pre-rewrite nav label', () => {
        const labels = tabConfig.map((t) => t.label);
        expect(labels).not.toContain('Memory');
        expect(labels).not.toContain('History');
        expect(labels).not.toContain('Explore');
    });

    it('keeps settings in the config even though the dock only shows four tabs + write', () => {
        expect(tabConfig.some((t) => t.name === 'settings')).toBe(true);
        expect(tabConfig.filter((t) => t.name !== 'settings')).toHaveLength(4);
    });
});
