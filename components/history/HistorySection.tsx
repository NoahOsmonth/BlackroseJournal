import React from 'react';
import { Text, View } from 'react-native';

import {
    HistoryItem,
    HistorySection as HistorySectionModel,
    parseDateKey,
} from '@/hooks/history/historyUtils';
import { HistoryEntryCard } from './HistoryEntryCard';

const FULL_WEEKDAYS = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
] as const;

interface HistorySectionProps {
    section: HistorySectionModel;
    onPressItem: (item: HistoryItem) => void;
}

export function HistorySection({ section, onPressItem }: HistorySectionProps) {
    const weekdayFull = FULL_WEEKDAYS[parseDateKey(section.dateKey).getDay()] ?? section.weekdayShort;
    const datePart = `${section.monthLabel} ${section.dayNumber}`;

    return (
        <View style={{ gap: 10 }}>
            <Text
                accessibilityRole="header"
                style={{
                    textAlign: 'center',
                    marginBottom: 2,
                }}
            >
                <Text
                    style={{
                        fontFamily: 'PlusJakartaSansSemiBold',
                        fontSize: 15,
                        color: '#E1E3DE',
                    }}
                >
                    {weekdayFull}
                </Text>
                <Text
                    style={{
                        fontFamily: 'PlusJakartaSansRegular',
                        fontSize: 15,
                        color: '#878887',
                    }}
                >
                    {` ${datePart}`}
                </Text>
            </Text>

            <View style={{ gap: 10 }}>
                {section.items.map((item, index) => (
                    <HistoryEntryCard
                        key={item.id}
                        item={item}
                        isLast={index === section.items.length - 1}
                        onPress={() => onPressItem(item)}
                    />
                ))}
            </View>
        </View>
    );
}
