import React, { useEffect } from 'react';
import { I18nManager, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useReducedMotion,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated';

import { EASE_STANDARD } from '@/constants/motion';
import { BLACKROSE_PALETTE } from '@/constants/theme';
import { useColorScheme } from '@/hooks/theme/use-color-scheme';
import type { DayInfo } from '@/hooks/today/useSelectedDay';

interface WeekCalendarStripProps {
    weekDays: DayInfo[];
    selectedDayIndex: number;
    onSelectDay: (dayIndex: number) => void;
}

const dateLabel = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

export function WeekCalendarStrip({
    weekDays,
    selectedDayIndex,
    onSelectDay,
}: WeekCalendarStripProps) {
    const palette = useColorScheme() === 'dark' ? BLACKROSE_PALETTE.dark : BLACKROSE_PALETTE.light;
    const selectedSlot = weekDays.findIndex((day) => day.dayIndex === selectedDayIndex);
    const reducedMotion = useReducedMotion();
    const position = useSharedValue(Math.max(0, selectedSlot));
    const rowWidth = useSharedValue(0);
    const count = weekDays.length;
    const direction = I18nManager.isRTL ? -1 : 1;

    useEffect(() => {
        if (selectedSlot < 0) return;
        position.value = reducedMotion
            ? selectedSlot
            : withTiming(selectedSlot, { duration: 210, easing: EASE_STANDARD });
    }, [position, reducedMotion, selectedSlot]);

    // Animate in slot units so resizing the strip keeps the highlight under the date.
    const indicatorStyle = useAnimatedStyle(() => {
        const width = rowWidth.value / Math.max(count, 1);
        return {
            position: 'absolute',
            top: 0,
            bottom: 0,
            start: 0,
            width,
            transform: [{ translateX: direction * position.value * width }],
        };
    });

    return (
        <View
            testID="week-calendar-strip"
            onLayout={({ nativeEvent }) => { rowWidth.value = nativeEvent.layout.width; }}
            style={styles.row}
        >
            {selectedSlot >= 0 && (
                <Animated.View pointerEvents="none" style={indicatorStyle}>
                    <View
                        testID="week-selection"
                        style={[styles.pill, { backgroundColor: palette.surface, borderColor: palette.hairline }]}
                    />
                </Animated.View>
            )}
            {weekDays.map((day) => {
                const selected = day.dayIndex === selectedDayIndex;
                const color = selected ? palette.text : palette.text2;
                return (
                    <Pressable
                        key={day.dayIndex}
                        onPress={() => onSelectDay(day.dayIndex)}
                        accessibilityRole="button"
                        accessibilityState={{ selected }}
                        accessibilityLabel={`${day.isToday ? 'Today, ' : ''}${dateLabel.format(day.date)}`}
                        testID={`week-day-${day.dayIndex}`}
                        style={styles.day}
                    >
                        <Text style={[styles.dayName, { color }]}>{day.label}</Text>
                        <Text style={[styles.number, selected && styles.selectedNumber, { color }]}>
                            {day.dayNumber}
                        </Text>
                        {day.isToday && (
                            <View testID="week-today-dot" style={[styles.today, { backgroundColor: palette.accent }]} />
                        )}
                    </Pressable>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    row: { flexDirection: 'row', marginHorizontal: 8, marginVertical: 4 },
    pill: { flex: 1, alignSelf: 'center', width: '94%', maxWidth: 48, borderRadius: 16, borderWidth: 1 },
    day: {
        flex: 1,
        minHeight: 60,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        paddingTop: 7,
        paddingBottom: 11,
    },
    dayName: { fontSize: 12, lineHeight: 16, fontFamily: 'PlusJakartaSansMedium' },
    number: { fontSize: 15, lineHeight: 21, fontFamily: 'PlusJakartaSansMedium', fontVariant: ['tabular-nums'] },
    selectedNumber: { fontFamily: 'PlusJakartaSansBold' },
    today: { position: 'absolute', bottom: 5, width: 4, height: 4, borderRadius: 2 },
});
