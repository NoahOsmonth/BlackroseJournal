import React from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';

import { HistoryItem } from '@/hooks/history/historyUtils';
import { BLACKROSE_PALETTE } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { originLabel } from '@/components/memory/memoryDisplay';

interface HistoryEntryCardProps {
    item: HistoryItem;
    onPress: () => void;
    isLast?: boolean;
}

const SECONDARY_TEXT_CLASS = 'text-text-secondary-light dark:text-text-secondary-dark';

function formatTime(timestamp: number): string {
    return new Date(timestamp).toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
    });
}

function resolveLabel(item: HistoryItem): string {
    if (item.type === 'checkin') {
        if (item.checkInType === 'evening') return 'Evening reflection';
        if (item.checkInType === 'morning') return 'Morning note';
        return 'Intention setting';
    }
    return originLabel(item.origin);
}

export function HistoryEntryCard({ item, onPress, isLast }: HistoryEntryCardProps) {
    const palette = BLACKROSE_PALETTE[useColorScheme() === 'dark' ? 'dark' : 'light'];
    const label = resolveLabel(item).trim();
    const title = item.title.trim() || label || 'Untitled';
    const moodLabel = item.mood?.trim();
    const showLabel = Boolean(label) && label.toLowerCase() !== title.toLowerCase();
    const ritual = item.type === 'checkin';
    const glyph = !ritual ? 'journal-outline'
        : item.checkInType === 'morning' ? 'sunny-outline'
            : item.checkInType === 'evening' ? 'moon-outline' : 'flag-outline';

    const handlePress = () => {
        if (Platform.OS !== 'web') {
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
        onPress();
    };

    return (
        <Pressable
            onPress={handlePress}
            accessibilityLabel={`Open ${title}`}
            accessibilityHint={[label, formatTime(item.createdAt), moodLabel].filter(Boolean).join(', ')}
            accessibilityRole="button"
            className="min-h-[44px] flex-row gap-3 active:opacity-60"
        >
            <View style={{ width: 20, alignItems: 'center', paddingTop: 2 }}>
                <Ionicons name={glyph} color={ritual ? palette.ok : palette.accent} size={16} />
                {!isLast && (
                    <View style={{ width: 1, flex: 1, marginVertical: 8, backgroundColor: palette.hairline }} />
                )}
            </View>
            <View style={{ flex: 1, minWidth: 0, paddingBottom: isLast ? 0 : 24 }}>
                <View className="flex-row items-center gap-2">
                    {showLabel ? (
                        <Text numberOfLines={1} style={{
                            flexShrink: 1, fontFamily: 'PlusJakartaSansMedium', fontSize: 13,
                            lineHeight: 19, color: ritual ? palette.ok : palette.accent,
                        }}>
                            {label}
                        </Text>
                    ) : null}
                    {moodLabel && showLabel ? (
                        <View style={{ width: 3, height: 3, borderRadius: 2, backgroundColor: palette.text2 }} />
                    ) : null}
                    {moodLabel ? (
                        <Text
                            numberOfLines={1}
                            style={{ flexShrink: 1, fontFamily: 'PlusJakartaSansRegular', lineHeight: 20, fontStyle: 'italic' }}
                            className={`text-[14px] ${SECONDARY_TEXT_CLASS}`}>
                            {moodLabel}
                        </Text>
                    ) : null}
                    <Text style={{
                        marginLeft: 'auto', color: palette.text2, fontFamily: 'PlusJakartaSansRegular',
                        fontSize: 12, lineHeight: 19, fontVariant: ['tabular-nums'],
                    }}>
                        {formatTime(item.createdAt)}
                    </Text>
                </View>
                <Text
                    numberOfLines={2}
                    style={{
                        marginTop: 4, fontFamily: 'PlayfairDisplayRegular',
                        fontSize: 21, lineHeight: 29, color: palette.text,
                    }}
                >
                    {title}
                </Text>
                {item.summary && item.summary.trim() !== title ? (
                    <Text
                        numberOfLines={3}
                        style={{
                            marginTop: 5, fontFamily: 'PlusJakartaSansRegular',
                            fontSize: 14, lineHeight: 22, color: palette.text, opacity: 0.75,
                        }}
                    >
                        {item.summary}
                    </Text>
                ) : null}
            </View>
        </Pressable>
    );
}
