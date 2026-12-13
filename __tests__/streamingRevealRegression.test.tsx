import React from 'react';
import { act, render } from '@testing-library/react-native';

import EntryReflectionScreen from '../app/entry-reflection';
import StreakHaikuScreen from '../app/streak-haiku';
import { StreamingText } from '@/components/ui/StreamingText';
import type { EntryReflectionResult } from '@/services/ai/insightsTypes';

jest.mock('@expo/vector-icons', () => ({
    MaterialIcons: () => null,
}));

jest.mock('expo-router', () => ({
    useLocalSearchParams: () => ({ entryId: 'entry-stream-1' }),
    useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
}));

jest.mock('@/hooks/use-color-scheme', () => ({
    useColorScheme: () => 'dark',
}));

jest.mock('@/hooks/journal/useFinishBackgroundStatus', () => ({
    useFinishBackgroundStatus: () => ({
        status: null,
        isRunning: false,
        isDone: false,
    }),
}));

const mockReflectionState: {
    data: EntryReflectionResult | null;
    isLoading: boolean;
    error: string | null;
    refresh: () => Promise<void>;
} = {
    data: {
        reflection: 'You noticed the quiet shift in your evening.',
        keyInsight: 'Pausing for five minutes resets your focus.',
        suggestions: [{ type: 'HABIT', text: 'Write three lines before bed' }],
    },
    isLoading: false,
    error: null,
    refresh: jest.fn(() => Promise.resolve()),
};

jest.mock('@/hooks/useEntryReflection', () => ({
    useEntryReflection: () => mockReflectionState,
}));

const mockHaikuState: {
    streakCount: number;
    lines: [string, string, string] | null;
    isLoading: boolean;
    error: string | null;
    refresh: () => Promise<void>;
} = {
    streakCount: 4,
    lines: ['Quiet ink tonight', 'Four warm lanterns on the path', 'Still you keep the flame'],
    isLoading: false,
    error: null,
    refresh: jest.fn(() => Promise.resolve()),
};

jest.mock('@/hooks/journal/useStreakHaiku', () => ({
    useStreakHaiku: () => mockHaikuState,
}));

function getTextContent(node: { props: { children?: unknown } }): string {
    const { children } = node.props;
    if (typeof children === 'string') return children;
    if (Array.isArray(children)) {
        return children
            .map((child) => {
                if (typeof child === 'string') return child;
                if (child && typeof child === 'object' && 'props' in child) {
                    return getTextContent(child as { props: { children?: unknown } });
                }
                return '';
            })
            .join('');
    }
    return '';
}

async function advanceFrames(totalMs: number, stepMs = 200): Promise<void> {
    let remaining = totalMs;
    while (remaining > 0) {
        const chunk = Math.min(stepMs, remaining);
        await act(async () => {
            jest.advanceTimersByTime(chunk);
            await Promise.resolve();
        });
        remaining -= chunk;
    }
}

describe('StreamingText regression suite', () => {
    beforeEach(() => {
        jest.useFakeTimers();
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it('streams text progressively, displays a cursor while active, and fires onComplete once', async () => {
        const onComplete = jest.fn();
        const { getByTestId, queryByTestId } = render(
            <StreamingText
                text="Hello world"
                charIntervalMs={20}
                charsPerTick={2}
                reducedMotion={false}
                testID="stream-sample"
                cursorTestID="stream-cursor"
                onComplete={onComplete}
            />
        );

        // Starts empty with cursor visible — never dumps full text on tick 0.
        expect(getTextContent(getByTestId('stream-sample'))).toBe('▍');
        expect(queryByTestId('stream-cursor')).not.toBeNull();
        expect(onComplete).not.toHaveBeenCalled();

        // Mid-stream: partial text + cursor still active.
        await act(async () => {
            jest.advanceTimersByTime(60);
        });
        const midText = getTextContent(getByTestId('stream-sample'));
        expect(midText.startsWith('Hello ')).toBe(true);
        expect(midText.includes('world')).toBe(false);
        expect(queryByTestId('stream-cursor')).not.toBeNull();

        // Complete: full text revealed, cursor hidden, onComplete called once.
        await act(async () => {
            jest.advanceTimersByTime(200);
            await Promise.resolve();
        });
        expect(getTextContent(getByTestId('stream-sample'))).toBe('Hello world');
        expect(queryByTestId('stream-cursor')).toBeNull();
        expect(onComplete).toHaveBeenCalledTimes(1);
    });

    it('restarts streaming from zero when text regenerates', async () => {
        const { getByTestId, rerender } = render(
            <StreamingText
                text="First draft"
                charIntervalMs={20}
                charsPerTick={3}
                reducedMotion={false}
                testID="stream-regen"
                cursorTestID="stream-regen-cursor"
            />
        );

        await act(async () => {
            jest.advanceTimersByTime(300);
        });
        expect(getTextContent(getByTestId('stream-regen'))).toBe('First draft');

        rerender(
            <StreamingText
                text="Second regenerated draft"
                charIntervalMs={20}
                charsPerTick={3}
                reducedMotion={false}
                testID="stream-regen"
                cursorTestID="stream-regen-cursor"
            />
        );

        expect(getTextContent(getByTestId('stream-regen'))).toBe('▍');

        await act(async () => {
            jest.advanceTimersByTime(400);
        });
        expect(getTextContent(getByTestId('stream-regen'))).toBe('Second regenerated draft');
    });

    it('reveals full text immediately with no cursor under reducedMotion', () => {
        const onComplete = jest.fn();
        const { getByTestId, queryByTestId } = render(
            <StreamingText
                text="Instant accessible reveal"
                reducedMotion
                testID="stream-reduced"
                cursorTestID="stream-reduced-cursor"
                onComplete={onComplete}
            />
        );

        expect(getTextContent(getByTestId('stream-reduced'))).toBe('Instant accessible reveal');
        expect(queryByTestId('stream-reduced-cursor')).toBeNull();
        expect(onComplete).toHaveBeenCalledTimes(1);
    });
});

describe('EntryReflectionScreen streaming regression', () => {
    beforeEach(() => {
        jest.useFakeTimers();
        mockReflectionState.data = {
            reflection: 'You noticed the quiet shift in your evening.',
            keyInsight: 'Pausing for five minutes resets your focus.',
            suggestions: [{ type: 'HABIT', text: 'Write three lines before bed' }],
        };
        mockReflectionState.isLoading = false;
        mockReflectionState.error = null;
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it('streams reflection first, then chains into key insight, and re-streams on regeneration', async () => {
        const { getByTestId, queryByTestId, rerender } = render(<EntryReflectionScreen />);

        // Tick 0: reflection streaming cursor is active; key insight waits.
        expect(queryByTestId('reflection-streaming-cursor')).not.toBeNull();
        expect(getTextContent(getByTestId('key-insight-streaming-text'))).toBe('');

        // Finish reflection -> key insight begins streaming.
        await advanceFrames(2_400);
        expect(getTextContent(getByTestId('reflection-streaming-text'))).toBe(
            'You noticed the quiet shift in your evening.'
        );
        expect(queryByTestId('reflection-streaming-cursor')).toBeNull();

        // Finish key insight -> both texts complete and cursors hidden.
        await advanceFrames(2_600);
        expect(getTextContent(getByTestId('key-insight-streaming-text'))).toBe(
            'Pausing for five minutes resets your focus.'
        );
        expect(queryByTestId('key-insight-streaming-cursor')).toBeNull();

        // Regenerate reflection -> resets and streams the new reflection.
        mockReflectionState.data = {
            reflection: 'A fresh reflection arrives line by line.',
            keyInsight: 'Consistency compounds quietly.',
            suggestions: [],
        };
        rerender(<EntryReflectionScreen />);

        expect(queryByTestId('reflection-streaming-cursor')).not.toBeNull();
        expect(getTextContent(getByTestId('key-insight-streaming-text'))).toBe('');

        await advanceFrames(4_500);
        expect(getTextContent(getByTestId('reflection-streaming-text'))).toBe(
            'A fresh reflection arrives line by line.'
        );
        expect(getTextContent(getByTestId('key-insight-streaming-text'))).toBe(
            'Consistency compounds quietly.'
        );
    });
});

describe('StreakHaikuScreen streaming regression', () => {
    beforeEach(() => {
        jest.useFakeTimers();
        mockHaikuState.lines = [
            'Quiet ink tonight',
            'Four warm lanterns on the path',
            'Still you keep the flame',
        ];
        mockHaikuState.isLoading = false;
        mockHaikuState.error = null;
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it('streams haiku lines 0 -> 1 -> 2 sequentially and re-streams on regeneration', async () => {
        const { getByTestId, queryByTestId, rerender } = render(<StreakHaikuScreen />);

        // Line 0 starts streaming; lines 1 and 2 have not started yet.
        expect(queryByTestId('haiku-streaming-cursor')).not.toBeNull();
        expect(getTextContent(getByTestId('haiku-streaming-line-1'))).toBe('');
        expect(getTextContent(getByTestId('haiku-streaming-line-2'))).toBe('');

        // Advance partway through line 0 -> line 0 partial, line 1 still empty.
        await act(async () => {
            jest.advanceTimersByTime(280);
        });
        expect(getTextContent(getByTestId('haiku-streaming-line-0')).startsWith('Quiet')).toBe(true);
        expect(getTextContent(getByTestId('haiku-streaming-line-1'))).toBe('');

        // Complete all 3 lines sequentially.
        await advanceFrames(6_000);
        expect(getTextContent(getByTestId('haiku-streaming-line-0'))).toBe('Quiet ink tonight');
        expect(getTextContent(getByTestId('haiku-streaming-line-1'))).toBe('Four warm lanterns on the path');
        expect(getTextContent(getByTestId('haiku-streaming-line-2'))).toBe('Still you keep the flame');
        expect(queryByTestId('haiku-streaming-cursor')).toBeNull();

        // Regenerate haiku -> resets back to line 0.
        mockHaikuState.lines = [
            'Morning light returns',
            'Fresh page opens to your voice',
            'Five days strong today',
        ];
        rerender(<StreakHaikuScreen />);

        expect(queryByTestId('haiku-streaming-cursor')).not.toBeNull();
        expect(getTextContent(getByTestId('haiku-streaming-line-1'))).toBe('');

        await advanceFrames(6_000);
        expect(getTextContent(getByTestId('haiku-streaming-line-0'))).toBe('Morning light returns');
        expect(getTextContent(getByTestId('haiku-streaming-line-2'))).toBe('Five days strong today');
        expect(queryByTestId('haiku-streaming-cursor')).toBeNull();
    });
});
