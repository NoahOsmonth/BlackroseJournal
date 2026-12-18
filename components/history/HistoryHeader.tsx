import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { BLACKROSE_PALETTE } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { HistoryFilter } from '@/hooks/history/historyUtils';

const categories = [
    ['all', 'All'],
    ['journal', 'Journal'],
    ['ritual', 'Rituals'],
] as const;

interface HistoryHeaderProps {
    filter: HistoryFilter;
    onFilter: (filter: HistoryFilter) => void;
    draftCount: number;
    onDrafts: () => void;
    query: string;
    onQuery: (text: string) => void;
    week: string | null;
    canGoForward: boolean;
    onPrevWeek: () => void;
    onNextWeek: () => void;
    onToggleWeek: () => void;
}

/** The week is a filter, not a date label for an all-time feed. */
export function HistoryHeader({
    filter, onFilter, draftCount, onDrafts, query, onQuery,
    week, canGoForward, onPrevWeek, onNextWeek, onToggleWeek,
}: HistoryHeaderProps) {
    const colors = BLACKROSE_PALETTE[useColorScheme() === 'dark' ? 'dark' : 'light'];
    const [editing, setEditing] = useState(false);
    const searching = editing || query.length > 0;
    const button = 'h-11 w-11 items-center justify-center active:opacity-60';
    return (
        <View style={{ borderBottomWidth: 1, borderColor: colors.hairlineSubtle }}>
            <View className="flex-row items-center justify-between gap-2 px-2 pt-2">
                <Pressable
                    onPress={onDrafts}
                    className={button}
                    accessibilityRole="button"
                    accessibilityLabel={draftCount ? `Open drafts, ${draftCount} saved` : 'Open drafts'}
                >
                    <Ionicons name="documents-outline" size={20} color={colors.text} />
                    {draftCount > 0 && (
                        <View style={{
                            position: 'absolute', top: 9, right: 8, width: 10, height: 10,
                            backgroundColor: colors.roseMuted, borderRadius: 5, borderWidth: 2, borderColor: colors.bg,
                        }} />
                    )}
                </Pressable>
                {searching ? (
                    <TextInput
                        autoFocus
                        autoCorrect={false}
                        returnKeyType="search"
                        accessibilityLabel="Search entries"
                        value={query}
                        onChangeText={onQuery}
                        placeholder="Title, excerpt or mood"
                        placeholderTextColor={colors.text2}
                        className="h-11 min-w-0 flex-1 text-[16px]"
                        style={{ fontFamily: 'PlusJakartaSansRegular', color: colors.text }}
                    />
                ) : (
                    <Text
                        accessibilityRole="header"
                        style={{ fontFamily: 'PlayfairDisplayRegular', fontSize: 28, lineHeight: 40, color: colors.text }}
                    >
                        History
                    </Text>
                )}
                <Pressable
                    className={button}
                    accessibilityRole="button"
                    accessibilityLabel={searching ? 'Close search and clear query' : 'Search entries'}
                    onPress={() => {
                        if (searching) onQuery('');
                        setEditing(!searching);
                    }}
                >
                    <Ionicons name={searching ? 'close' : 'search-outline'} size={22} color={colors.text} />
                </Pressable>
            </View>
            <View className="flex-row items-center px-3 pt-1">
                {categories.map(([id, label]) => (
                    <Pressable
                        key={id}
                        accessibilityRole="tab"
                        aria-selected={filter === id}
                        accessibilityState={{ selected: filter === id }}
                        onPress={() => onFilter(id)}
                        className="min-h-[44px] flex-1 items-center justify-center active:opacity-60"
                        style={{ borderBottomColor: filter === id ? colors.roseMuted : 'transparent', borderBottomWidth: 2 }}
                    >
                        <Text style={{
                            color: filter === id ? colors.text : colors.text2,
                            fontFamily: filter === id ? 'PlusJakartaSansSemiBold' : 'PlusJakartaSansMedium',
                            fontSize: 14, textAlign: 'center',
                        }}>
                            {label}
                        </Text>
                    </Pressable>
                ))}
                <View style={{ width: 1, height: 18, marginHorizontal: 8, backgroundColor: colors.hairline }} />
                <Pressable
                    className={button}
                    accessibilityRole="button"
                    aria-expanded={!!week}
                    accessibilityState={{ expanded: !!week }}
                    accessibilityLabel={week ? 'Show all dates' : 'Filter by week'}
                    onPress={onToggleWeek}
                >
                    <Ionicons name={week ? 'calendar' : 'calendar-outline'} color={week ? colors.roseMuted : colors.text} size={19} />
                </Pressable>
            </View>
            {week && (
                <View className="flex-row items-center px-3" style={{ backgroundColor: colors.surface }}>
                    <Pressable className={button} onPress={onPrevWeek} accessibilityRole="button" accessibilityLabel="Previous week">
                        <Ionicons name="chevron-back" color={colors.text} size={18} />
                    </Pressable>
                    <Text
                        style={{ flex: 1, textAlign: 'center', fontFamily: 'PlusJakartaSansMedium', fontSize: 14, color: colors.text }}
                    >
                        {week}
                    </Text>
                    <Pressable
                        className={button}
                        onPress={onNextWeek}
                        disabled={!canGoForward}
                        accessibilityState={{ disabled: !canGoForward }}
                        accessibilityRole="button"
                        accessibilityLabel="Next week"
                    >
                        <Ionicons name="chevron-forward" size={18} color={canGoForward ? colors.text : colors.textMuted} />
                    </Pressable>
                    <Pressable
                        className="min-h-[44px] justify-center px-2 active:opacity-60"
                        onPress={onToggleWeek}
                        accessibilityRole="button"
                        accessibilityLabel="Clear week filter"
                    >
                        <Text style={{ fontFamily: 'PlusJakartaSansSemiBold', fontSize: 13, color: colors.roseMuted }}>Clear</Text>
                    </Pressable>
                </View>
            )}
        </View>
    );
}
