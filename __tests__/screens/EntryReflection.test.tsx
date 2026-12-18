import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';

import EntryReflectionScreen from '../../app/entry-reflection';
import { saveAiFeedback } from '@/services/feedback/feedbackStorage';
import type { EntryReflectionResult } from '@/services/ai/insightsTypes';

jest.mock('@expo/vector-icons', () => ({
    MaterialIcons: () => null,
}));

jest.mock('expo-router', () => ({
    useLocalSearchParams: () => ({ entryId: 'entry-1' }),
    useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
}));

jest.mock('@/hooks/use-color-scheme', () => ({
    useColorScheme: () => 'light',
}));

const mockRefresh = jest.fn(() => Promise.resolve());

const mockHookState: {
    data: EntryReflectionResult | null;
    isLoading: boolean;
    error: string | null;
    refresh: () => Promise<void>;
} = {
    data: {
        reflection: 'You are finding your pace.',
        keyInsight: 'Small rituals help.',
        suggestions: [],
    },
    isLoading: false,
    error: null,
    refresh: () => mockRefresh(),
};

function resetHookState(): void {
    mockHookState.data = {
        reflection: 'You are finding your pace.',
        keyInsight: 'Small rituals help.',
        suggestions: [],
    };
    mockHookState.isLoading = false;
    mockHookState.error = null;
}

jest.mock('@/hooks/useEntryReflection', () => ({
    useEntryReflection: () => mockHookState,
}));

jest.mock('@/services/feedback/feedbackStorage', () => ({
    saveAiFeedback: jest.fn(() => Promise.resolve({ id: 'feedback-1' })),
}));

beforeEach(() => { jest.useFakeTimers(); });
afterEach(() => { jest.useRealTimers(); });

describe('EntryReflectionScreen feedback', () => {
    beforeEach(() => {
        mockRefresh.mockClear();
        resetHookState();
    });

    it('opens a comment popup and saves reflection feedback to memory', async () => {
        const { getByLabelText, getByPlaceholderText, getByText } = render(
            <EntryReflectionScreen />
        );

        fireEvent.press(getByLabelText('Thumbs up'));
        fireEvent.changeText(
            getByPlaceholderText('Add a note about tone, pacing, or wording...'),
            'More like this.'
        );
        fireEvent.press(getByText('Save'));

        await waitFor(() => {
            expect(saveAiFeedback).toHaveBeenCalledWith(expect.objectContaining({
                scope: 'journal',
                conversationId: 'entry-1',
                value: 'up',
                comment: 'More like this.',
                messageContent: 'You are finding your pace.',
            }));
        });
    });
});

describe('EntryReflectionScreen error state', () => {
    beforeEach(() => {
        mockRefresh.mockClear();
        resetHookState();
    });

    it('offers a retry when the reflection fails or times out', async () => {
        mockHookState.data = null;
        mockHookState.error = 'The reflection took too long to arrive. Try again.';

        const { getByLabelText, getByText } = render(<EntryReflectionScreen />);

        expect(getByText('The reflection took too long to arrive. Try again.')).toBeTruthy();

        fireEvent.press(getByLabelText('Try loading the reflection again'));
        expect(mockRefresh).toHaveBeenCalledTimes(1);

        // Nothing to continue with while the reflection is missing.
        expect(getByLabelText('Continue').props.accessibilityState.disabled).toBe(true);
    });
});
