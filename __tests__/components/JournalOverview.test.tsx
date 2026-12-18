import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { ScrollView } from 'react-native';
import type { InlineTypingInputRef } from '@/components/InlineTypingInput';
import { ChatTranscript } from '@/components/chat/ChatTranscript';
import { HistoryHeader } from '@/components/history/HistoryHeader';
import { HistoryEmpty } from '@/components/history/HistoryEmpty';
import { ThemeGallery } from '@/components/settings/ThemeGallery';

jest.mock('@/hooks/use-color-scheme', () => ({ useColorScheme: () => 'light' }));
jest.mock('react-native-reanimated', () => jest.requireActual('../mocks/reanimatedMock').mockReanimated());
jest.mock('@expo/vector-icons/Ionicons', () => () => null);
jest.mock('react-native-marked', () => () => null);
jest.mock('@/hooks/useThemeSettings', () => ({
    useThemeSettings: () => ({ colorTheme: { colors: { chatUserTextLight: '#111', secondaryTextLight: '#666' } } }),
}));

function historyProps() {
    return {
        filter: 'all' as const, onFilter: jest.fn(), draftCount: 2, onDrafts: jest.fn(),
        query: '', onQuery: jest.fn(), week: null, canGoForward: false,
        onToggleWeek: jest.fn(), onPrevWeek: jest.fn(), onNextWeek: jest.fn(),
    };
}

describe('journal navigation and empty states', () => {
    it('exposes drafts, filters and search without changing the date range', () => {
        const props = historyProps();
        render(<HistoryHeader {...props} />);
        fireEvent.press(screen.getByLabelText('Open drafts, 2 saved'));
        fireEvent.press(screen.getByText('Rituals'));
        fireEvent.press(screen.getByLabelText('Search entries'));
        fireEvent.changeText(screen.getByLabelText('Search entries'), 'river');
        fireEvent.press(screen.getByLabelText('Close search and clear query'));
        expect(props.onDrafts).toHaveBeenCalledTimes(1);
        expect(props.onFilter).toHaveBeenCalledWith('ritual');
        expect(props.onQuery.mock.calls).toEqual([['river'], ['']]);
        expect(props.onToggleWeek).not.toHaveBeenCalled();
        expect(screen.getByText('History')).toBeTruthy();
    });

    it('does not offer future weeks and lets the writer return to all dates', () => {
        const props = historyProps();
        render(<HistoryHeader {...props} week="Aug 9 – Aug 15" />);
        fireEvent.press(screen.getByLabelText('Previous week'));
        fireEvent.press(screen.getByLabelText('Next week'));
        fireEvent.press(screen.getByLabelText('Clear week filter'));
        expect(props.onPrevWeek).toHaveBeenCalledTimes(1);
        expect(props.onNextWeek).not.toHaveBeenCalled();
        expect(props.onToggleWeek).toHaveBeenCalledTimes(1);
    });

    it('clears a filtered result rather than starting a new entry', () => {
        const onWrite = jest.fn();
        const onClear = jest.fn();
        render(<HistoryEmpty hasAnyItems isSearching onClear={onClear} onWritePress={onWrite} />);
        fireEvent.press(screen.getByText('Clear filters'));
        expect(onClear).toHaveBeenCalledTimes(1);
        expect(onWrite).not.toHaveBeenCalled();
    });

    it('keeps the writing line after the last reply inside the journal transcript', () => {
        const onSubmit = jest.fn();
        const onChange = jest.fn();
        const props = {
            scrollViewRef: React.createRef<ScrollView>(), inputRef: React.createRef<InlineTypingInputRef>(),
            readOnlyMessageCount: 0, onScroll: jest.fn(), onSubmitInput: onSubmit, onInputTextChange: onChange,
        };
        const { rerender } = render(
            <ChatTranscript {...props} messages={[]} streamingMessage={null} isLoading={false} />
        );
        const scroll = screen.UNSAFE_getByType(ScrollView);
        expect(scroll.findByProps({ accessibilityLabel: 'Write' }).props.placeholder).toBe('Write');
        rerender(
            <ChatTranscript {...props}
                messages={[{ id: '1', role: 'assistant', content: 'A thought?', timestamp: 1 }]}
                streamingMessage={null} isLoading={false}
            />
        );
        const input = screen.getByLabelText('Write');
        const reply = screen.getByText('A thought?');
        expect(reply).toHaveStyle({ color: '#11513F', fontFamily: 'PlusJakartaSansSemiBold', fontSize: 17 });
        expect(reply).toBeOnTheScreen();
        expect(scroll.findAll(node => node === reply || node === input)).toEqual([reply, input]);
        fireEvent.changeText(input, 'A new line');
        expect(onChange).toHaveBeenCalledWith('A new line');
        fireEvent(input, 'submitEditing');
        expect(onSubmit).toHaveBeenCalledWith('A new line');
    });

    it('identifies the active reading mode and offers an OS-following option', () => {
        const onChange = jest.fn();
        render(<ThemeGallery theme="dark" onChange={onChange} />);
        expect(screen.getByRole('radio', { checked: true }).props.accessibilityLabel).toBe('Select Dark theme');
        fireEvent.press(screen.getByLabelText('Select System theme'));
        expect(onChange).toHaveBeenCalledWith('system');
    });
});
