import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';

import type { HistoryItem } from '@/hooks/history/historyUtils';
import { BLACKROSE_GRAPH_FAMILIES, BLACKROSE_PALETTE } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { originLabel } from '@/components/memory/memoryDisplay';

import { HistoryBloom } from './HistoryBloom';

interface HistoryEntryCardProps {
    item: HistoryItem;
    onPress: () => void;
    width?: number;
    fontScale?: number;
    featured?: boolean;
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

export function HistoryEntryCard({ item, onPress, width = 348, fontScale = 1, featured = false }: HistoryEntryCardProps) {
    const dark = useColorScheme() === 'dark';
    const palette = BLACKROSE_PALETTE[dark ? 'dark' : 'light'];
    const ritual = item.type === 'checkin';
    const compact = width / fontScale < 258;
    const ink = ritual ? palette.ok : palette.roseMuted;
    const labelInk = dark ? ink : BLACKROSE_GRAPH_FAMILIES.light[ritual ? 'sage' : 'rose'].deep;
    const label = resolveLabel(item).trim();
    const title = item.title.trim() || label || 'Untitled';
    const moodLabel = item.mood?.trim();
    const time = formatTime(item.createdAt);
    const showLabel = Boolean(label) && label.toLowerCase() !== title.toLowerCase();
    const glyph = !ritual ? 'journal-outline'
        : item.checkInType === 'morning' ? 'sunny-outline'
            : item.checkInType === 'evening' ? 'moon-outline' : 'flag-outline';
    const artWidth = featured && width / fontScale >= 285 ? Math.min(160, Math.round(width * 0.32)) : 0;
    const padding = compact ? 14 : width > 400 ? 22 : 18;
    // Preserve AA contrast for the small labels, including sage on a dark tile.
    const tintOpacity = dark
        ? (ritual ? 0.095 : 0.15)
        : (featured ? 0.17 : 0.15);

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
            accessibilityHint={[label, time, moodLabel].filter(Boolean).join(', ')}
            accessibilityRole="button"
            className="active:opacity-75"
            style={{
                flexGrow: 1, minWidth: 0, minHeight: artWidth ? Math.round(artWidth * 1.22) + 8 : 44,
                backgroundColor: palette.surface, padding, paddingRight: artWidth || padding,
                borderRadius: compact ? 18 : 22,
                overflow: 'hidden',
            }}
        >
            {featured || ritual ? (
                <View
                    pointerEvents="none"
                    style={[StyleSheet.absoluteFill, { backgroundColor: ink, opacity: tintOpacity }]}
                />
            ) : null}
            {artWidth > 0 ? <HistoryBloom color={ink} width={artWidth} /> : null}
            <View style={{
                flexDirection: 'row', alignItems: 'center', gap: 7,
            }}>
                <Ionicons name={glyph} color={ink} size={compact ? 16 : 18} />
                {showLabel && (
                    <Text
                        numberOfLines={2}
                        style={{
                            flexShrink: 1, fontFamily: 'PlusJakartaSansSemiBold', fontSize: 12,
                            lineHeight: 17, color: labelInk,
                        }}
                    >
                        {label}
                    </Text>
                )}
                {artWidth > 0 && showLabel && (
                    <View style={{ backgroundColor: palette.text, opacity: 0.5, width: 3, height: 3, borderRadius: 2 }} />
                )}
                {!compact && (
                    <Text style={[styles.time, { color: palette.text }, artWidth > 0 && { marginLeft: 0 }]}>{time}</Text>
                )}
            </View>
            <View style={{ flexGrow: 1, marginTop: compact ? 10 : 12 }}>
                <Text
                    numberOfLines={2}
                    style={{
                        fontFamily: 'PlayfairDisplayRegular', fontSize: compact ? 19 : featured ? 25 : 22,
                        lineHeight: compact ? 25 : featured ? 32 : 29, color: palette.text,
                    }}
                >
                    {title}
                </Text>
                {item.summary && item.summary.trim() !== title ? (
                    <Text
                        numberOfLines={3}
                        style={{
                            marginTop: 6, fontFamily: 'PlusJakartaSansRegular',
                            fontSize: compact ? 13 : 14, lineHeight: compact ? 20 : 22,
                            color: palette.text, opacity: 0.79,
                        }}
                    >
                        {item.summary}
                    </Text>
                ) : null}
            </View>
            {moodLabel || compact ? (
                <View style={{
                    flexDirection: 'row', alignItems: 'center', marginTop: compact ? 12 : 16,
                    gap: 6,
                }}>
                    {moodLabel ? (
                        <View style={{
                            flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1,
                            backgroundColor: dark ? palette.surface2 : palette.surface,
                            paddingHorizontal: compact ? 6 : 9, paddingVertical: 2, borderRadius: 12,
                        }}>
                            {!compact && <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: ink }} />}
                            <Text
                                numberOfLines={1}
                                style={{ flexShrink: 1, fontFamily: 'PlusJakartaSansMedium', lineHeight: 20 }}
                                className={`text-[14px] ${SECONDARY_TEXT_CLASS}`}>
                                {moodLabel}
                            </Text>
                        </View>
                    ) : null}
                    {compact && <Text style={[styles.time, { color: palette.text }]}>{time}</Text>}
                </View>
            ) : null}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    time: {
        marginLeft: 'auto', fontFamily: 'PlusJakartaSansRegular', fontSize: 12, lineHeight: 18,
        fontVariant: ['tabular-nums'], opacity: 0.74,
    },
});
