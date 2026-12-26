import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import { BLACKROSE_PALETTE } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { HistoryFilter } from '@/hooks/history/historyUtils';

interface HistoryEmptyProps {
    hasAnyItems: boolean;
    isSearching: boolean;
    category?: HistoryFilter;
    onClear?: () => void;
    onWritePress: () => void;
}

export function HistoryEmpty({ hasAnyItems, isSearching, onWritePress, category = 'all', onClear }: HistoryEmptyProps) {
    const colors = BLACKROSE_PALETTE[useColorScheme() === 'dark' ? 'dark' : 'light'];
    const title = isSearching ? 'Nothing found'
        : !hasAnyItems ? 'Nothing written yet'
            : category === 'ritual' ? 'No rituals here'
                : category === 'journal' ? 'No journal entries here'
                    : 'No entries for this week';
    const message = isSearching
        ? 'Try another title, word or mood.'
        : hasAnyItems ? 'Try a different date or show all entries.'
            : 'Finished journal entries and check-ins will appear here.';
    const action = onClear ? 'Clear filters' : 'Write an entry';

    return (
        <View style={{
            alignItems: 'center', alignSelf: 'center', width: '100%', maxWidth: 520,
            backgroundColor: colors.surface, borderRadius: 22, paddingHorizontal: 18, paddingVertical: 40,
        }}>
            <Ionicons name={isSearching ? 'search-outline' : 'book-outline'} size={32} color={colors.roseMuted} />
            <Text
                accessibilityRole="header"
                style={{ fontFamily: 'PlayfairDisplayRegular', fontSize: 24, color: colors.text, textAlign: 'center', marginTop: 18 }}
            >
                {title}
            </Text>
            <Text
                style={{
                    fontFamily: 'PlusJakartaSansRegular', fontSize: 14, lineHeight: 21,
                    color: colors.text, opacity: 0.75, textAlign: 'center', marginTop: 8, maxWidth: 250,
                }}
            >
                {message}
            </Text>
            {onClear || !isSearching ? (
                <Pressable
                    onPress={onClear ?? onWritePress}
                    accessibilityRole="button"
                    accessibilityLabel={action}
                    className="mt-6 min-h-[44px] max-w-[220px] items-center justify-center rounded-full px-6 py-2 active:opacity-70"
                    style={{ backgroundColor: colors.roseMuted }}
                >
                    <Text style={{ color: colors.onAccent, textAlign: 'center', fontFamily: 'PlusJakartaSansSemiBold', fontSize: 14 }}>
                        {action}
                    </Text>
                </Pressable>
            ) : null}
        </View>
    );
}
