import React from 'react';
import { Text, View } from 'react-native';

import { BLACKROSE_PALETTE } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { HistoryItem, HistorySection as HistorySectionModel } from '@/hooks/history/historyUtils';
import { HistoryEntryCard } from './HistoryEntryCard';

interface HistorySectionProps {
    section: HistorySectionModel;
    onPressItem: (item: HistoryItem) => void;
}

export function HistorySection({ section, onPressItem }: HistorySectionProps) {
    const palette = BLACKROSE_PALETTE[useColorScheme() === 'dark' ? 'dark' : 'light'];
    const day = section.relativeLabel ? section.label : section.weekdayShort;
    const year = section.monthKey.slice(0, 4);
    const suffix = year === String(new Date().getFullYear()) ? '' : `, ${year}`;

    return (
        <View style={{ gap: 15 }}>
            <View className="flex-row items-center gap-3">
                <Text
                    accessibilityRole="header"
                    style={{
                        color: palette.roseMuted, fontFamily: 'PlayfairDisplayRegular',
                        fontSize: 17, lineHeight: 24, flexShrink: 1,
                    }}
                >
                    {`${day} · ${section.monthLabel} ${section.dayNumber}${suffix}`}
                </Text>
                <View style={{ height: 1, flex: 1, backgroundColor: palette.hairlineSubtle }} />
            </View>
            <View>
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
