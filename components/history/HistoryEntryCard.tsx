import React, { useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';

import { HistoryItem } from '@/hooks/history/historyUtils';
import { originLabel } from '@/components/memory/memoryDisplay';

interface HistoryEntryCardProps {
    item: HistoryItem;
    onPress: () => void;
    isLast?: boolean;
}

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

function resolveMoodEmoji(mood?: string): string {
    const lower = (mood ?? '').toLowerCase();
    if (/tired|exhaust|drain|sleep|fatig|weary/.test(lower)) return '😴';
    if (/reflect|thought|curio|pensi|focus|wonder/.test(lower)) return '🤔';
    if (/happy|joy|excit|energ|hope|proud|inspir/.test(lower)) return '😊';
    if (/content|calm|peace|grate|relax|ground|reliev/.test(lower)) return '😌';
    if (/sad|down|lone|melanch|disappoint|hurt/.test(lower)) return '😔';
    if (/frustrat|anxi|stress|angr|overwhelm|tense|worr/.test(lower)) return '😤';
    return '✨';
}

function resolveTitleEmoji(item: HistoryItem): string {
    const moodLower = (item.mood ?? '').toLowerCase();
    if (/tired|exhaust|drain|sleep|fatig|weary/.test(moodLower)) return '😴';
    if (/reflect|thought|curio|pensi|wonder|search|explor/.test(moodLower)) return '🔍';
    if (item.type === 'checkin') {
        if (item.checkInType === 'intention') return '🎯';
        if (item.checkInType === 'morning') return '🎯';
        if (item.checkInType === 'evening') return '✨';
    }
    if (String(item.origin) === 'explore') return '🔍';
    return '✨';
}

export function HistoryEntryCard({ item, onPress }: HistoryEntryCardProps) {
    const rawLabel = resolveLabel(item).trim();
    const cleanTitle = item.title.trim();
    const showCategory =
        rawLabel.length > 0 && rawLabel.toLowerCase() !== cleanTitle.toLowerCase();
    const titleEmoji = resolveTitleEmoji(item);
    const moodLabel = item.mood?.trim() || null;
    const moodEmoji = moodLabel ? resolveMoodEmoji(moodLabel) : null;

    const [pressed, setPressed] = useState(false);

    const handlePress = () => {
        if (Platform.OS !== 'web') {
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
        onPress();
    };

    return (
        <Pressable
            onPress={handlePress}
            onPressIn={() => setPressed(true)}
            onPressOut={() => setPressed(false)}
            accessibilityLabel={`Open ${cleanTitle}`}
            accessibilityRole="button"
            style={{
                backgroundColor: '#1E1E20',
                borderRadius: 14,
                padding: 16,
                gap: 10,
                transform: [{ scale: pressed ? 0.985 : 1 }],
            }}
        >
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 }}>
                    <Ionicons name="create-outline" size={14} color="#878887" />
                    {showCategory ? (
                        <Text
                            numberOfLines={1}
                            style={{
                                fontFamily: 'PlusJakartaSansRegular',
                                fontSize: 13,
                                color: '#878887',
                                flexShrink: 1,
                            }}
                        >
                            {rawLabel}
                        </Text>
                    ) : null}
                </View>
                <Text
                    style={{
                        fontFamily: 'PlusJakartaSansRegular',
                        fontSize: 13,
                        color: '#878887',
                    }}
                >
                    {formatTime(item.createdAt)}
                </Text>
            </View>

            <Text
                numberOfLines={2}
                style={{
                    fontFamily: 'PlusJakartaSansSemiBold',
                    fontSize: 16,
                    lineHeight: 22,
                    color: '#E1E3DE',
                }}
            >
                {`${titleEmoji} ${cleanTitle}`}
            </Text>

            {item.summary ? (
                <Text
                    numberOfLines={3}
                    style={{
                        fontFamily: 'PlusJakartaSansRegular',
                        fontSize: 15,
                        lineHeight: 22,
                        color: '#E1E3DE',
                    }}
                >
                    {item.summary}
                </Text>
            ) : null}

            {moodLabel && moodEmoji ? (
                <Text
                    style={{
                        fontFamily: 'PlusJakartaSansRegular',
                        fontSize: 13,
                        color: '#878887',
                    }}
                >
                    {`${moodEmoji} ${moodLabel}`}
                </Text>
            ) : null}
        </Pressable>
    );
}
