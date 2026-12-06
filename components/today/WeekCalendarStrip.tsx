import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { BLACKROSE_PALETTE } from '@/constants/theme';
import { useColorScheme } from '@/hooks/theme/use-color-scheme';
import { DayInfo } from '@/hooks/today/useSelectedDay';

interface WeekCalendarStripProps {
    weekDays: DayInfo[];
    selectedDayIndex: number;
    onSelectDay: (dayIndex: number) => void;
}

export function WeekCalendarStrip({
    weekDays,
    selectedDayIndex,
    onSelectDay,
}: WeekCalendarStripProps) {
    const isDark = useColorScheme() === 'dark';
    const palette = isDark ? BLACKROSE_PALETTE.dark : BLACKROSE_PALETTE.light;
    const pillBg = palette.bg;
    const pillBorder = palette.hairline;
    const activeText = palette.text;
    const inactiveDayLabel = isDark ? palette.hairline : palette.textMuted;
    const inactiveDayNumber = palette.text2;

    return (
        <View
            testID="week-calendar-strip"
            style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingHorizontal: 12,
                paddingVertical: 6,
            }}
        >
            {weekDays.map((day) => {
                const isSelected = day.dayIndex === selectedDayIndex;
                return (
                    <Pressable
                        key={day.dayIndex}
                        onPress={() => onSelectDay(day.dayIndex)}
                        accessibilityRole="button"
                        accessibilityState={{ selected: isSelected }}
                        accessibilityLabel={`${day.label} ${day.dayNumber}`}
                        testID={`week-day-${day.dayIndex}`}
                        style={{
                            flex: 1,
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <View
                            style={
                                isSelected
                                    ? {
                                          width: 48,
                                          height: 56,
                                          borderRadius: 14,
                                          borderWidth: 1,
                                          borderColor: pillBorder,
                                          backgroundColor: pillBg,
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          gap: 4,
                                      }
                                    : {
                                          width: 48,
                                          height: 56,
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          gap: 4,
                                      }
                            }
                        >
                            <Text
                                style={{
                                    fontSize: 12,
                                    fontFamily: 'PlusJakartaSansMedium',
                                    color: isSelected ? activeText : inactiveDayLabel,
                                }}
                            >
                                {day.label}
                            </Text>
                            <Text
                                style={{
                                    fontSize: 15,
                                    fontFamily: isSelected
                                        ? 'PlusJakartaSansSemiBold'
                                        : 'PlusJakartaSansMedium',
                                    color: isSelected ? activeText : inactiveDayNumber,
                                }}
                            >
                                {day.dayNumber}
                            </Text>
                        </View>
                    </Pressable>
                );
            })}
        </View>
    );
}
