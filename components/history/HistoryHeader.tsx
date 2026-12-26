import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { BLACKROSE_PALETTE } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { HistoryFilter } from '@/hooks/history/historyUtils';
import type { HistoryLayout } from './historyLayout';

const categories = [
    ['all', 'All'],
    ['journal', 'Journal'],
    ['ritual', 'Rituals'],
] as const;

interface HistoryHeaderProps {
    layout?: HistoryLayout;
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
    layout, filter, onFilter, draftCount, onDrafts, query, onQuery,
    week, canGoForward, onPrevWeek, onNextWeek, onToggleWeek,
}: HistoryHeaderProps) {
    const colors = BLACKROSE_PALETTE[useColorScheme() === 'dark' ? 'dark' : 'light'];
    const [editing, setEditing] = useState(false);
    const searching = editing || query.length > 0;
    const wide = (layout?.width ?? 0) / (layout?.fontScale ?? 1) >= 700;
    const iconButton = [styles.iconButton, { backgroundColor: colors.surface }];

    const filters = (
        <View
            accessibilityRole="tablist"
            style={{
                flexDirection: 'row', flex: wide ? undefined : 1, width: wide ? 328 : undefined,
                maxWidth: 350, backgroundColor: colors.surface, borderRadius: 26, paddingHorizontal: 4,
            }}
        >
            {categories.map(([id, label]) => (
                <Pressable
                    key={id}
                    accessibilityRole="tab"
                    aria-selected={filter === id}
                    accessibilityState={{ selected: filter === id }}
                    onPress={() => onFilter(id)}
                    className="active:opacity-60"
                    style={{
                        flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center',
                    }}
                >
                    {filter === id && (
                        <View style={[StyleSheet.absoluteFill, { top: 4, bottom: 4, borderRadius: 22, backgroundColor: colors.roseMuted }]} />
                    )}
                    <Text style={{
                        color: filter === id ? colors.onAccent : colors.text,
                        fontFamily: filter === id ? 'PlusJakartaSansSemiBold' : 'PlusJakartaSansMedium',
                        fontSize: 14, opacity: filter === id ? 1 : 0.78, textAlign: 'center',
                    }}>
                        {label}
                    </Text>
                </Pressable>
            ))}
        </View>
    );
    const calendar = (
        <Pressable
            style={[...iconButton, week && { backgroundColor: colors.roseMuted }]}
            className="active:opacity-60"
            accessibilityRole="button"
            aria-expanded={!!week}
            accessibilityState={{ expanded: !!week }}
            accessibilityLabel={week ? 'Show all dates' : 'Filter by week'}
            onPress={onToggleWeek}
        >
            <Ionicons name={week ? 'calendar' : 'calendar-outline'} color={week ? colors.onAccent : colors.text} size={20} />
        </Pressable>
    );

    return (
        <View style={{ paddingHorizontal: layout?.gutter ?? 16, paddingTop: wide ? 26 : 12, gap: 14, paddingBottom: wide ? 12 : 6 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: wide ? 20 : 10 }}>
                <View style={{ flex: 1, minWidth: 0 }}>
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
                            style={{
                                minHeight: 46, minWidth: 0, paddingHorizontal: 16, borderRadius: 22,
                                fontSize: 16, fontFamily: 'PlusJakartaSansRegular', color: colors.text,
                                backgroundColor: colors.surface,
                            }}
                        />
                    ) : (
                        <Text
                            accessibilityRole="header"
                            style={{
                                fontFamily: 'PlayfairDisplayRegular', fontSize: wide ? 40 : 34, lineHeight: wide ? 52 : 46,
                                color: colors.text,
                            }}
                        >
                            History
                        </Text>
                    )}
                </View>
                {wide && filters}
                <View style={{ flex: wide ? 1 : undefined, flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 10 }}>
                    {wide && calendar}
                    <Pressable
                        onPress={onDrafts}
                        style={iconButton}
                        className="active:opacity-60"
                        accessibilityRole="button"
                        accessibilityLabel={draftCount ? `Open drafts, ${draftCount} saved` : 'Open drafts'}
                    >
                        <Ionicons name="documents-outline" size={19} color={colors.text} />
                        {draftCount > 0 && (
                            <View style={{
                                position: 'absolute', top: 7, right: 8, width: 10, height: 10,
                                backgroundColor: colors.roseMuted, borderRadius: 5, borderWidth: 2, borderColor: colors.surface,
                            }} />
                        )}
                    </Pressable>
                    <Pressable
                        style={iconButton}
                        className="active:opacity-60"
                        accessibilityRole="button"
                        accessibilityLabel={searching ? 'Close search and clear query' : 'Search entries'}
                        onPress={() => {
                            if (searching) onQuery('');
                            setEditing(!searching);
                        }}
                    >
                        <Ionicons name={searching ? 'close' : 'search-outline'} size={21} color={colors.text} />
                    </Pressable>
                </View>
            </View>
            {!wide && (
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                    {filters}
                    {calendar}
                </View>
            )}
            {week && (
                <View style={{
                    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: 18,
                    width: '100%', maxWidth: 420, alignSelf: wide ? 'center' : 'flex-start',
                }}>
                    <Pressable style={styles.iconButton} onPress={onPrevWeek} accessibilityRole="button" accessibilityLabel="Previous week">
                        <Ionicons name="chevron-back" color={colors.text} size={18} />
                    </Pressable>
                    <Text style={{ flex: 1, textAlign: 'center', fontFamily: 'PlusJakartaSansMedium', fontSize: 14, color: colors.text }}>
                        {week}
                    </Text>
                    <Pressable
                        style={styles.iconButton}
                        onPress={onNextWeek}
                        disabled={!canGoForward}
                        accessibilityState={{ disabled: !canGoForward }}
                        accessibilityRole="button"
                        accessibilityLabel="Next week"
                    >
                        <Ionicons name="chevron-forward" size={18} color={canGoForward ? colors.text : colors.textMuted} />
                    </Pressable>
                    <Pressable
                        className="min-h-[44px] justify-center pl-2 pr-4 active:opacity-60"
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

const styles = StyleSheet.create({
    iconButton: { height: 44, width: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
