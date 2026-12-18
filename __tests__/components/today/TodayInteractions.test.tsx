import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { Dimensions, StyleSheet } from 'react-native';
import { useReducedMotion, withSpring, withTiming } from 'react-native-reanimated';

import { MyIntentionsSection } from '@/components/today/MyIntentionsSection';
import { TodayRitualCards } from '@/components/today/TodayRitualCards';
import { WeekCalendarStrip } from '@/components/today/WeekCalendarStrip';
import { triggerHaptic } from '@/constants/motion';
import type { Intention } from '@/services/intentions/intentionsStorage.types';

jest.mock('@expo/vector-icons/Ionicons', () => () => null);
jest.mock('@/hooks/theme/use-color-scheme', () => ({ useColorScheme: () => 'dark' }));
jest.mock('@/constants/motion', () => ({
    EASE_STANDARD: 'ease',
    SPRING_DETENT: {},
    MOTION_COLORS: { surfacePressed: '#242427' },
    triggerHaptic: jest.fn(),
}));
jest.mock('react-native-reanimated', () => {
    const { View } = jest.requireActual('react-native');
    return {
        __esModule: true,
        default: { View, createAnimatedComponent: (component: unknown) => component },
        useReducedMotion: jest.fn(),
        useSharedValue: (value: number) => ({ value }),
        useAnimatedStyle: (style: () => unknown) => style(),
        useAnimatedProps: (props: () => unknown) => props(),
        withTiming: jest.fn((value, _config, finish) => { finish?.(true); return value; }),
        withSpring: jest.fn((value) => value),
        runOnJS: (fn: unknown) => fn,
    };
});

const days = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((label, dayIndex) => {
    const date = new Date(2026, 11, 27 + dayIndex);
    return { label, dayIndex, date, dayNumber: date.getDate(), isToday: dayIndex === 4 };
});

beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(useReducedMotion).mockReturnValue(false);
});

afterEach(() => { jest.restoreAllMocks(); });

it('keeps today distinct from the selected date across a month boundary', () => {
    const onSelectDay = jest.fn();
    const strip = (index: number) => (
        <WeekCalendarStrip weekDays={days} selectedDayIndex={index} onSelectDay={onSelectDay} />
    );
    const { rerender } = render(strip(4));
    fireEvent.press(screen.getByLabelText('Friday, January 1'));
    expect(onSelectDay).toHaveBeenCalledWith(5);
    rerender(strip(5));
    expect(screen.getByLabelText('Today, Thursday, December 31')).not.toBeSelected();
    expect(screen.getByLabelText('Friday, January 1')).toBeSelected();
    expect(screen.getAllByTestId('week-selection')).toHaveLength(1);
    expect(screen.getByTestId('week-today-dot')).toBeTruthy();
    expect(withTiming).toHaveBeenLastCalledWith(5, expect.objectContaining({ duration: 210 }));
});

it('does not run selection, completion, or press animations with reduced motion', () => {
    jest.mocked(useReducedMotion).mockReturnValue(true);
    const onMorning = jest.fn();
    const view = (selected: number, done: boolean) => (
        <>
            <WeekCalendarStrip weekDays={days} selectedDayIndex={selected} onSelectDay={jest.fn()} />
            <TodayRitualCards onMorningPress={onMorning} onEveningPress={jest.fn()} morningCompleted={done} />
        </>
    );
    const { rerender } = render(view(0, false));
    rerender(view(4, true));
    const morning = screen.getByLabelText('Morning Intention, Completed');
    expect(morning).toBeSelected();
    fireEvent(morning, 'pressIn');
    fireEvent(morning, 'pressOut');
    fireEvent.press(morning);
    expect(onMorning).toHaveBeenCalledTimes(1);
    expect(withTiming).not.toHaveBeenCalled();
    expect(withSpring).not.toHaveBeenCalled();
});

it('restores the ritual card after a cancelled touch without haptics or navigation', () => {
    const onEvening = jest.fn();
    render(<TodayRitualCards onMorningPress={jest.fn()} onEveningPress={onEvening} />);
    const evening = screen.getByLabelText('Evening Reflection, Reflect and unwind');
    fireEvent(evening, 'pressIn');
    fireEvent(evening, 'pressOut');
    expect(withSpring).toHaveBeenCalledWith(1, expect.anything());
    expect(onEvening).not.toHaveBeenCalled();
    expect(triggerHaptic).not.toHaveBeenCalled();
    fireEvent.press(evening);
    expect(onEvening).toHaveBeenCalledTimes(1);
    expect(triggerHaptic).toHaveBeenCalledTimes(1);
});

it.each([[1, false], [1.6, true]])('adapts 320dp rituals to font scale %s', (fontScale, wraps) => {
    const window = { ...Dimensions.get('window'), width: 320, fontScale: Number(fontScale) };
    jest.spyOn(Dimensions, 'get').mockReturnValue(window);
    render(<TodayRitualCards onMorningPress={jest.fn()} onEveningPress={jest.fn()} />);
    const row = StyleSheet.flatten(screen.getByTestId('today-ritual-cards').props.style);
    const slot = StyleSheet.flatten(screen.getByTestId('today-ritual-morning-slot').props.style);
    expect(row.flexWrap).toBe('wrap');
    expect(2 * slot.minWidth + row.gap + 2 * row.paddingHorizontal > window.width).toBe(wraps);
});

it('offers an explicit add action when empty and opens actual intentions when populated', () => {
    const onAdd = jest.fn();
    const onSelect = jest.fn();
    const intention: Intention = {
        id: 'a', title: 'Draw outside', description: '', area: 'recreation', createdAt: 1, updatedAt: 1,
    };
    const section = (intentions: Intention[]) => (
        <MyIntentionsSection intentions={intentions} onAdd={onAdd} onSelect={onSelect} />
    );
    const { rerender } = render(section([]));
    expect(screen.queryByText('Aligned With My Goals')).toBeNull();
    fireEvent.press(screen.getByLabelText('Add an intention'));
    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(onSelect).not.toHaveBeenCalled();
    rerender(section([intention]));
    expect(screen.queryByLabelText('Add an intention')).toBeNull();
    fireEvent.press(screen.getByLabelText('Open intention Draw outside'));
    expect(onSelect).toHaveBeenCalledWith(intention);
});

it.each([false, true])('finishes dismissal once with reduced motion %s', (reduced) => {
    jest.mocked(useReducedMotion).mockReturnValue(reduced);
    const onHide = jest.fn();
    render(<MyIntentionsSection intentions={[]} onAdd={jest.fn()} onSelect={jest.fn()} onHide={onHide} />);
    fireEvent.press(screen.getByLabelText('Hide my intentions'));
    expect(onHide).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('my-intentions-section')).toBeNull();
    expect(withTiming).toHaveBeenCalledTimes(reduced ? 0 : 1);
});
