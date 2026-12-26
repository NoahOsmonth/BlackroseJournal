import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { HistoryEntryCard } from '../../components/history/HistoryEntryCard';
import type { HistoryItem } from '../../hooks/history/historyUtils';

jest.mock('../../hooks/use-color-scheme', () => ({
    useColorScheme: () => 'light',
}));

jest.mock('expo-haptics', () => ({
    impactAsync: jest.fn(),
    ImpactFeedbackStyle: { Light: 'light' },
}));

jest.mock('@expo/vector-icons/MaterialIcons', () => {
    const React = jest.requireActual('react');
    const { Text } = jest.requireActual('react-native');
    return {
        __esModule: true,
        default: ({ name }: { name: string }) => <Text>{name}</Text>,
    };
});

const journalItem: HistoryItem = {
    id: 'journal-1',
    type: 'journal',
    title: 'Grateful Code',
    summary: 'Feeling progress on personal projects.',
    createdAt: new Date(2026, 5, 1, 17, 12).getTime(),
    sourceId: '1',
};

const morningItem: HistoryItem = {
    id: 'checkin-1',
    type: 'checkin',
    title: 'Wellbeing Important',
    summary: 'Reflected on goals.',
    mood: 'Hopeful',
    createdAt: new Date(2026, 5, 1, 8, 4).getTime(),
    sourceId: 'c1',
    checkInType: 'morning',
};

const threadsItem: HistoryItem = {
    id: 'journal-2',
    type: 'journal',
    title: 'Note on the ledger',
    summary: 'Wrote this on Explore, not in a chat.',
    createdAt: new Date(2026, 5, 1, 9, 30).getTime(),
    sourceId: '2',
    origin: 'threads',
};

describe('HistoryEntryCard', () => {
    it('renders journal meta without inventing mood', () => {
        render(<HistoryEntryCard item={journalItem} onPress={jest.fn()} />);
        expect(screen.getByText('Journal')).toBeTruthy();
        expect(screen.getByText('Grateful Code')).toBeTruthy();
        expect(screen.getByText('Feeling progress on personal projects.')).toBeTruthy();
        expect(screen.queryByText('Reflective')).toBeNull();
        expect(screen.getByLabelText('Open Grateful Code')).toBeTruthy();
    });

    it('labels a note written on Threads instead of claiming a conversation', () => {
        render(<HistoryEntryCard item={threadsItem} onPress={jest.fn()} />);
        expect(screen.getByText('Written on Threads')).toBeTruthy();
        expect(screen.queryByText('Journal')).toBeNull();
    });

    it('renders ritual meta and real mood only (no decorative glyph)', () => {
        render(<HistoryEntryCard item={morningItem} onPress={jest.fn()} />);
        expect(screen.getByText('Morning note')).toBeTruthy();
        expect(screen.getByText('Hopeful')).toBeTruthy();
    });

    it('renders the title in the serif display face', () => {
        render(<HistoryEntryCard item={journalItem} onPress={jest.fn()} />);
        expect(screen.getByText('Grateful Code').props.style).toEqual(
            expect.objectContaining({ fontFamily: 'PlayfairDisplayRegular' })
        );
    });

    it('keeps the full mood and time accessible on a compact tile', () => {
        render(<HistoryEntryCard item={morningItem} width={156} onPress={jest.fn()} />);
        expect(screen.getByText('Hopeful')).toBeTruthy();
        expect(screen.getByText(/8:04/)).toBeTruthy();
        expect(screen.getByLabelText('Open Wellbeing Important').props.accessibilityHint)
            .toMatch(/Morning note, 8:04.*Hopeful/);
    });

    it('falls back to the source when the title is blank and never repeats the excerpt', () => {
        const item = { ...morningItem, title: ' ', summary: 'Morning note' };
        render(<HistoryEntryCard item={item} featured onPress={jest.fn()} />);
        expect(screen.getAllByText('Morning note')).toHaveLength(1);
        expect(screen.getByLabelText('Open Morning note')).toBeTruthy();
    });

    it('invokes onPress when pressed', () => {
        const onPress = jest.fn();
        render(<HistoryEntryCard item={journalItem} onPress={onPress} />);
        fireEvent.press(screen.getByLabelText('Open Grateful Code'));
        expect(onPress).toHaveBeenCalledTimes(1);
    });
});
