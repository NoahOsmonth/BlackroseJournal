import React, { memo, useMemo } from 'react';
import { Text, View } from 'react-native';

import { StaggerEntranceItem } from '@/components/ui/StaggerEntrance';
import { BLACKROSE_PALETTE } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { HistoryItem, HistorySection as HistorySectionModel } from '@/hooks/history/historyUtils';
import { HistoryEntryCard } from './HistoryEntryCard';
import { arrangeDays, arrangeTiles, historyLayout, tileWidth, type HistoryLayout } from './historyLayout';

interface HistorySectionProps {
    section: HistorySectionModel;
    onPressItem: (item: HistoryItem) => void;
    layout?: HistoryLayout;
    featured?: boolean;
}

const STAGGER_CAP = 6;
const DEFAULT_LAYOUT = historyLayout(390, 1);

export function HistorySection({ section, onPressItem, layout = DEFAULT_LAYOUT, featured }: HistorySectionProps) {
    const palette = BLACKROSE_PALETTE[useColorScheme() === 'dark' ? 'dark' : 'light'];
    const day = section.relativeLabel ? section.label : section.weekdayShort;
    const year = section.monthKey.slice(0, 4);
    const suffix = year === String(new Date().getFullYear()) ? '' : `, ${year}`;
    const date = `${day} · ${section.monthLabel} ${section.dayNumber}${suffix}`;
    const narrow = layout.width / layout.fontScale < 258;
    const rows = useMemo(() => arrangeTiles(section.items, layout.columns), [section.items, layout.columns]);

    return (
        <View style={{ gap: layout.gap, flex: layout.width, minWidth: 0 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                <Text
                    accessibilityRole="header"
                    accessibilityLabel={date}
                    style={{
                        color: palette.text, fontFamily: 'PlayfairDisplayRegular',
                        fontSize: narrow ? 16 : 19, lineHeight: 26, flexShrink: 1,
                    }}
                >
                    {narrow ? date.replace(section.monthLabel, section.monthLabel.slice(0, 3)) : date}
                </Text>
                {!narrow && <View style={{ height: 1, flex: 1, backgroundColor: palette.hairlineSubtle }} />}
            </View>
            {rows.map((row, rowIndex) => (
                <View key={row[0].id} style={{ flexDirection: 'row', gap: layout.gap, flexGrow: 1 }}>
                    {row.map((item, index) => {
                        const width = tileWidth(layout, row.length, index);
                        return (
                            <View key={item.id} style={{ flex: width, minWidth: 0 }}>
                                <HistoryEntryCard
                                    item={item}
                                    width={width}
                                    fontScale={layout.fontScale}
                                    featured={featured && rowIndex === 0 && index === 0}
                                    onPress={() => onPressItem(item)}
                                />
                            </View>
                        );
                    })}
                </View>
            ))}
        </View>
    );
}

interface HistoryGridProps {
    sections: HistorySectionModel[];
    layout: HistoryLayout;
    animate: boolean;
    onPressItem: HistorySectionProps['onPressItem'];
}

export const HistoryGrid = memo(function HistoryGrid({ sections, layout, animate, onPressItem }: HistoryGridProps) {
    const rows = useMemo(() => arrangeDays(sections, layout.columns), [sections, layout.columns]);
    return (
        <View style={{ gap: 24 }}>
            {rows.map((row, index) => {
                const key = row[0].dateKey;
                const content = (
                    <View style={{ flexDirection: 'row', gap: layout.gap }}>
                        {row.map((section, column) => (
                            <HistorySection
                                key={section.dateKey}
                                section={section}
                                layout={row.length === 1 ? layout : {
                                    ...layout, width: tileWidth(layout, row.length, column), columns: 1,
                                }}
                                featured={index === 0 && column === 0}
                                onPressItem={onPressItem}
                            />
                        ))}
                    </View>
                );
                return animate && index < STAGGER_CAP ? (
                    <StaggerEntranceItem
                        key={key}
                        index={index}
                        columns={1}
                        totalItems={Math.min(rows.length, STAGGER_CAP)}
                        staggerType="linear"
                        baseDelayMs={30}
                        delayFactorMs={50}
                    >
                        {content}
                    </StaggerEntranceItem>
                ) : <React.Fragment key={key}>{content}</React.Fragment>;
            })}
        </View>
    );
});
