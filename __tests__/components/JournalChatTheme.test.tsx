import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { ScrollView, StyleSheet } from 'react-native';
import Svg from 'react-native-svg';
import { JournalHorizon } from '@/components/chat/JournalHorizon';

import { ChatComposerBar } from '@/components/chat/ChatComposerBar';
import { ChatTranscript } from '@/components/chat/ChatTranscript';
import { journalPage } from '@/components/chat/journalPage';
import type { InlineTypingInputRef } from '@/components/InlineTypingInput';

const mockScheme = React.createContext<'light' | 'dark'>('light');
jest.mock('@/hooks/use-color-scheme', () => ({
    useColorScheme: () => jest.requireActual('react').useContext(mockScheme),
}));
jest.mock('react-native-reanimated', () => jest.requireActual('../mocks/reanimatedMock').mockReanimated());
jest.mock('@expo/vector-icons/Ionicons', () => () => null);
jest.mock('@expo/vector-icons/MaterialIcons', () => () => null);
jest.mock('react-native-marked', () => () => null);
jest.mock('@/hooks/useThemeSettings', () => ({ useThemeSettings: () => ({ colorTheme: { colors: {} } }) }));

function luminance(hex: string) {
    return [0.2126, 0.7152, 0.0722].reduce((total, weight, i) => {
        const c = parseInt(hex.slice(i * 2 + 1, i * 2 + 3), 16) / 255;
        const linear = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        return total + weight * linear;
    }, 0);
}

describe('Daylight and Nightfall journal', () => {
    it.each([false, true])('keeps Pine legible and separate from the writing tools (night: %s)', night => {
        const page = journalPage(night);
        const paper = luminance(page.paper);
        const contrast = (ink: number) => (Math.max(ink, paper) + 0.05) / (Math.min(ink, paper) + 0.05);
        expect(contrast(luminance(page.reply))).toBeGreaterThanOrEqual(7);
        expect(page.reply).not.toEqual(page.control);
        for (const color of [page.ink, page.secondary, page.control, page.primary, page.inactive]) {
            expect(contrast(luminance(color))).toBeGreaterThanOrEqual(4.5);
        }
    });

    it.each(['light', 'dark'] as const)('bleeds the %s landscape to both edges but keeps the date inset', scheme => {
        render(
            <mockScheme.Provider value={scheme}>
                <JournalHorizon timestamp={new Date(2026, 11, 18, 12).getTime()} />
            </mockScheme.Provider>
        );
        const horizon = screen.getByTestId('journal-horizon');
        expect(horizon).toHaveStyle({ width: '100%' });
        const frame = StyleSheet.flatten(horizon.props.style);
        expect(frame.marginHorizontal ?? 0).toBe(0);
        expect(frame.paddingHorizontal ?? 0).toBe(0);
        expect(horizon.findByType(Svg).props.width).toBe('100%');
        const date = screen.getByRole('header', { name: 'Friday, Dec 18' });
        expect(StyleSheet.flatten(date.props.style).paddingHorizontal).toBeGreaterThanOrEqual(18);
    });

    it('retains a multiline draft across a theme switch and recolors already-rendered turns', () => {
        const props = {
            scrollViewRef: React.createRef<ScrollView>(), inputRef: React.createRef<InlineTypingInputRef>(),
            readOnlyMessageCount: 0, onScroll: jest.fn(), onSubmitInput: jest.fn(), onInputTextChange: jest.fn(),
            messages: [
                { id: '1', role: 'user' as const, content: 'I took a walk.', timestamp: new Date(2026, 11, 18, 12).getTime() },
                { id: '2', role: 'assistant' as const, content: 'What stood out?', timestamp: new Date(2026, 11, 19, 12).getTime() },
            ],
        };
        const chat = (scheme: 'light' | 'dark') => (
            <mockScheme.Provider value={scheme}>
                <ChatTranscript {...props} streamingMessage={null} isLoading={false} />
            </mockScheme.Provider>
        );
        const { rerender } = render(chat('light'));
        const draft = 'The river.\nAnd the light.';
        fireEvent.changeText(screen.getByLabelText('Write'), draft);
        expect(screen.getByText('What stood out?')).toHaveStyle({ color: '#11513F' });
        rerender(chat('dark'));
        expect(screen.getByLabelText('Friday, Dec 18')).toBeOnTheScreen();
        expect(screen.getByText('I took a walk.')).toHaveStyle({ color: journalPage(true).ink });
        expect(screen.getByText('What stood out?')).toHaveStyle({ color: '#9FE2C1', fontFamily: 'PlusJakartaSansSemiBold' });
        const line = screen.getByLabelText('Write');
        expect(line.props.value).toBe(draft);
        expect(line).toHaveStyle({ minWidth: 0 });
        expect(line.props.cursorColor).toBe(journalPage(true).control);
        expect(line.props.placeholderTextColor).toBe(journalPage(true).secondary);
        expect(props.onSubmitInput).not.toHaveBeenCalled();
    });

    it('retains both actions and cancels a stream in the Go deeper slot', () => {
        const actions = { onFinishEntry: jest.fn(), onGoDeeper: jest.fn(), onStop: jest.fn() };
        const { rerender } = render(<ChatComposerBar journal canFinish canGoDeeper {...actions} />);
        fireEvent.press(screen.getByLabelText('Finish entry'));
        fireEvent.press(screen.getByLabelText('Go deeper'));
        rerender(<ChatComposerBar journal disabled isStreaming {...actions} />);
        expect(screen.queryByLabelText('Go deeper')).toBeNull();
        expect(screen.getByLabelText('Finish entry')).toBeDisabled();
        fireEvent.press(screen.getByLabelText('Stop generating'));
        for (const handler of Object.values(actions)) expect(handler).toHaveBeenCalledTimes(1);
    });
});
