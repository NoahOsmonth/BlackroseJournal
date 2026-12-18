import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { MemoryGraphHeader } from '../../components/memory-graph/MemoryGraphHeader';
import { MemoryGraphStats } from '../../components/memory-graph/MemoryGraphStats';
import { MemoryGraphFilters } from '../../components/memory-graph/MemoryGraphFilters';
import { MemoryGraphSheet } from '../../components/memory-graph/MemoryGraphSheet';
import type { MemoryGraphAtom } from '../../services/memory/memoryGraph.types';

jest.mock('../../hooks/use-color-scheme', () => ({
    useColorScheme: () => 'light',
}));

jest.mock('react-native-safe-area-context', () => ({
    useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

jest.mock('@expo/vector-icons/MaterialIcons', () => () => null);

const atom: MemoryGraphAtom = {
    id: 'atom-1',
    entryId: 'entry-1',
    source: 'journal',
    sourceId: 'entry-1',
    rootSourceId: 'entry-1',
    rootSourceKind: 'journal_entry',
    title: 'Career pressure',
    content: 'The user wants recovery after career pressure.',
    layer: 'episodic',
    salience: 7,
    confidence: 0.8,
    tags: ['career', 'rest'],
    createdAt: '2026-01-01T00:00:00.000Z',
};

describe('MemoryGraph components', () => {
    it('replaces the title with search, then clears the query on close', () => {
        const onQueryChange = jest.fn();
        render(<MemoryGraphHeader query="" onQueryChange={onQueryChange} />);
        fireEvent.press(screen.getByLabelText('Search memories'));
        fireEvent.changeText(screen.getByLabelText('Search the memory map'), 'morning');
        expect(onQueryChange).toHaveBeenCalledWith('morning');
        fireEvent.press(screen.getByLabelText('Close search and clear query'));
        expect(onQueryChange).toHaveBeenLastCalledWith('');
        expect(screen.getByText('Threads')).toBeTruthy();
    });

    it('summarizes the filtered map without covering the controls', () => {
        render(<MemoryGraphStats memories={1} links={0} themes={1} />);
        expect(screen.getByText(/1 memory\s+·\s+0 links\s+·\s+1 theme/)).toBeTruthy();
    });

    it('shows a fallback excerpt only once and lets readers follow a related memory', () => {
        const onSelectRelated = jest.fn();
        render(
            <MemoryGraphSheet
                atom={atom}
                localInsight={atom.content}
                remoteInsight={null}
                isDeepening={false}
                sourcePreview={null}
                isSourceLoading={false}
                sourceMissing={false}
                relatedAtoms={[{ ...atom, id: 'atom-2', title: 'Sunday walk' }]}
                onSelectRelated={onSelectRelated}
                onClose={jest.fn()}
                onDeepen={jest.fn()}
                onOpenSource={jest.fn()}
            />
        );
        expect(screen.queryByText('At a glance')).toBeNull();
        expect(screen.getAllByText(atom.content)).toHaveLength(1);
        fireEvent.press(screen.getByLabelText('Open related memory Sunday walk'));
        expect(onSelectRelated).toHaveBeenCalledWith('atom-2');
    });

    it('renders the three concept layer pills and toggles a memory layer', () => {
        const onToggle = jest.fn();

        render(
            <MemoryGraphFilters
                activeLayers={new Set(['episodic', 'profile'])}
                onToggle={onToggle}
            />
        );

        fireEvent.press(screen.getByLabelText('Show or hide About you'));

        expect(screen.getByText('Moments')).toBeTruthy();
        expect(screen.getByText('Themes')).toBeTruthy();
        expect(screen.getByText('About you')).toBeTruthy();
        expect(onToggle).toHaveBeenCalledWith('profile');
    });

    it('keeps the layer key fixed and its toggles legible', () => {
        render(
            <MemoryGraphFilters
                activeLayers={new Set(['episodic', 'profile'])}
                onToggle={jest.fn()}
            />
        );

        const cluster = screen.getByTestId('memory-layer-filters');
        // The concept shows three chips only — no horizontal scroller.
        expect(cluster.props.contentContainerStyle).toBeUndefined();
        expect(cluster.props.className).toContain('min-h-14');
        expect(screen.queryByText('Working')).toBeNull();
        expect(screen.queryByText('Notes')).toBeNull();

        const activePill = screen.getByTestId('memory-layer-filter-episodic').props.className;
        expect(activePill).toContain('border-bone-light');
        expect(activePill).toContain('dark:border-bone-dark');
        expect(activePill).not.toContain('border-hairline-light');

        const idlePill = screen.getByTestId('memory-layer-filter-semantic').props.className;
        expect(idlePill).toContain('border-hairline-light');
        expect(idlePill).toContain('dark:border-hairline-dark');

        expect(screen.getByText('Moments').props.style).toMatchObject({ lineHeight: 16 });
        ['Moments', 'Themes', 'About you'].forEach((label) => {
            expect(screen.getByText(label).props.numberOfLines).toBe(1);
        });
    });

    it('renders selected atom with local insight, source open, and deepen action', () => {
        const onClose = jest.fn();
        const onDeepen = jest.fn();
        const onOpenSource = jest.fn();

        render(
            <MemoryGraphSheet
                atom={atom}
                localInsight="That walk after work still softens the career pressure you carry."
                remoteInsight="A useful connection."
                isDeepening={false}
                sourcePreview={{
                    kind: 'journal_entry',
                    id: 'entry-1',
                    title: 'Career pressure day',
                    emoji: '💼',
                    dateLabel: 'Jan 1, 2026',
                    mood: 'Tense',
                    snippet: 'Long week at work.',
                    messageCount: 2,
                }}
                isSourceLoading={false}
                sourceMissing={false}
                relatedAtoms={[]}
                onClose={onClose}
                onDeepen={onDeepen}
                onOpenSource={onOpenSource}
            />
        );

        fireEvent.press(screen.getByLabelText('Open conversation'));
        fireEvent.press(screen.getByLabelText('Deepen with AI'));
        fireEvent.press(screen.getByLabelText('Close memory detail'));

        expect(screen.getByText('Career pressure')).toBeTruthy();
        expect(screen.getByText(/still softens the career pressure/)).toBeTruthy();
        expect(screen.getByText('A useful connection.')).toBeTruthy();
        expect(screen.getByText('Career pressure day')).toBeTruthy();
        expect(onOpenSource).toHaveBeenCalledTimes(1);
        expect(onDeepen).toHaveBeenCalledTimes(1);
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('truncates a remote insight longer than 50 words to 50 words', () => {
        const longInsight = Array.from({ length: 100 }, (_, i) => `word${i + 1}`).join(' ');

        render(
            <MemoryGraphSheet
                atom={atom}
                localInsight={null}
                remoteInsight={longInsight}
                isDeepening={false}
                sourcePreview={null}
                isSourceLoading={false}
                sourceMissing={false}
                relatedAtoms={[]}
                onClose={jest.fn()}
                onDeepen={jest.fn()}
                onOpenSource={jest.fn()}
            />
        );

        const insightText = screen.getByText(/word1 /).props.children;
        const wordCount = (String(insightText).match(/\b\w+\b/g) ?? []).length;

        expect(wordCount).toBeLessThanOrEqual(50);
        expect(String(insightText)).toMatch(/\.\.\.$/);
    });
});
