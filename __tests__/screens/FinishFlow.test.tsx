import React from 'react';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import EntryReflectionScreen from '@/app/entry-reflection';
import StreakHaikuScreen from '@/app/streak-haiku';
import {
    clearFinishBackground,
    FINISH_BACKGROUND_STEPS,
    settleFinishBackground,
    startFinishBackground,
} from '@/services/journal/finishBackgroundStore';
import { fetchAiChatCompletion } from '@/services/ai/aiTransport';
import { createEntry, updateEntry } from '@/services/journal/journalStorage';

const mockPush = jest.fn();
const mockReplace = jest.fn();
let mockEntryId = 'finish-nav';
let mockReduceMotion = false;
jest.mock('react-native-reanimated', () => ({
    ...jest.requireActual('react-native-reanimated'),
    __esModule: true,
    useReducedMotion: () => mockReduceMotion,
}));
jest.mock('expo-router', () => ({
    useLocalSearchParams: () => ({ entryId: mockEntryId }),
    useRouter: () => ({ push: mockPush, replace: mockReplace }),
}));
jest.mock('@/hooks/use-color-scheme', () => ({ useColorScheme: () => 'dark' }));
jest.mock('@/hooks/journal/useStreakHaiku', () => ({
    useStreakHaiku: () => ({ streakCount: 1, lines: ['one', 'two', 'three'], isLoading: false }),
}));
jest.mock('@/services/ai/aiTransport', () => ({ fetchAiChatCompletion: jest.fn() }));
const provider = jest.mocked(fetchAiChatCompletion);

function reply() {
    const content = JSON.stringify({
        reflection: 'A walk through the park.', keyInsight: 'Take small steps.', suggestions: [],
    });
    return new Response(JSON.stringify({ choices: [{ message: { content } }] }), { status: 200 });
}
jest.mock('@/services/journal/journalStorage', () => ({
    createEntry: jest.fn(),
    updateEntry: jest.fn(),
    getEntry: jest.fn(async (id: string) => ({
        id, messages: [{ role: 'user', content: 'A morning walk.' }],
    })),
}));
jest.mock('@/services/feedback/feedbackStorage', () => ({ saveAiFeedback: jest.fn() }));

function settle(run: string) {
    FINISH_BACKGROUND_STEPS.forEach(step => settleFinishBackground(run, step));
}

beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    mockReduceMotion = false;
    provider.mockImplementation(async () => reply());
    clearFinishBackground();
});

afterEach(() => {
    jest.useRealTimers();
});

it.each(['before', 'during', 'after'])('one request if background work finishes %s reflection', async timing => {
    mockEntryId = 'finish-' + timing;
    const run = startFinishBackground(mockEntryId);
    if (timing === 'before') settle(run);
    let resolveReply!: (value: Response) => void;
    if (timing === 'during') {
        provider.mockImplementationOnce(() => new Promise(resolve => { resolveReply = resolve; }));
    }

    const screen = render(<EntryReflectionScreen />);
    await waitFor(() => expect(provider).toHaveBeenCalled());
    if (timing === 'during') {
        await act(async () => {
            settle(run);
            resolveReply(reply());
        });
    }
    const original = await screen.findByTestId('reflection-streaming-text');
    if (timing === 'after') await act(async () => settle(run));

    expect(screen.getAllByTestId('reflection-streaming-text')).toEqual([original]);
    expect(original.props.accessibilityLabel).toBe('A walk through the park.');
    expect(screen.getByLabelText('Continue')).toBeEnabled();
    expect(screen.getByLabelText('Memories updated')).toBeOnTheScreen();
    screen.unmount();

    const reopened = render(<EntryReflectionScreen />);
    await reopened.findByTestId('reflection-streaming-text');
    expect(provider).toHaveBeenCalledTimes(1);
    expect(createEntry).not.toHaveBeenCalled();
    expect(updateEntry).not.toHaveBeenCalled();
});

it('keeps both Continue controls outside the scrolling content and inside the safe area', async () => {
    mockEntryId = 'finish-nav';
    const reflection = render(<EntryReflectionScreen />);
    await waitFor(() => expect(reflection.getByLabelText('Continue')).toBeEnabled());
    for (const step of ['reflection', 'haiku']) {
        const view = step === 'reflection' ? reflection : render(<StreakHaikuScreen />);
        const button = view.getByLabelText('Continue');
        const area = view.UNSAFE_getByType(SafeAreaView);
        // Check the edges passed to the native view, not a test-side default.
        const nativeArea = area.findAll(node => node.props.edges?.bottom === 'additive');
        expect(nativeArea.length).toBeGreaterThan(0);
        expect(nativeArea[0].props.edges).toMatchObject({
            top: 'additive', bottom: 'additive', left: 'additive', right: 'additive',
        });
        expect(area.findAll(node => node === button)).toHaveLength(1);
        expect(view.UNSAFE_getByType(ScrollView).findAll(node => node === button)).toHaveLength(0);
        fireEvent.press(button);
        if (step === 'reflection') {
            expect(mockPush).toHaveBeenCalledWith({ pathname: '/streak-haiku', params: { entryId: mockEntryId } });
        } else {
            expect(mockReplace).toHaveBeenCalledWith('/(tabs)/today');
        }
        view.unmount();
    }
});

it('shows the complete reflection, insight and haiku without waiting for animation in Reduce Motion', async () => {
    mockReduceMotion = true;
    mockEntryId = 'reduced-motion';
    const reflection = render(<EntryReflectionScreen />);
    await reflection.findByTestId('reflection-streaming-text');
    expect(reflection.getByTestId('reflection-streaming-text')).toHaveTextContent('A walk through the park.');
    expect(reflection.getByTestId('key-insight-streaming-text')).toHaveTextContent('Take small steps.');
    expect(provider).toHaveBeenCalledTimes(1);
    reflection.unmount();
    const haiku = render(<StreakHaikuScreen />);
    ['one', 'two', 'three'].forEach((line, index) => {
        expect(haiku.getByTestId('haiku-streaming-line-' + index)).toHaveTextContent(line);
    });
});
