/**
 * Blackrose headers (Rosebud dark spec).
 *
 * `today` — top bar on `#0A0C0A`: left flame (`#FFA500`) + streak count tapping
 * to `/streak-view`, centered `Today` title (`17px` SemiBold), right drafts
 * icon with circular count badge (`/drafts`) and settings outline gear
 * (`/(tabs)/settings`).
 * `history` — clean geometric sans "Archive" title with a search glyph,
 * hairline, then week meta line with a drafts chip beneath it.
 */

import { useColorScheme } from '@/hooks/theme/use-color-scheme';
import { BLACKROSE_PALETTE } from '@/constants/theme';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, Text, View } from 'react-native';

type HeaderVariant = 'today' | 'history';

export interface AppHeaderProps {
    variant: HeaderVariant;
    title?: string;
    streakCount?: number;
    onLeftPress?: () => void;
    onRightPress?: () => void;
    /** @deprecated History no longer shows a week range trophy header. */
    weekRange?: string;
    draftCount?: number;
    onDraftsPress?: () => void;
    /** Archive meta line, e.g. "This week · Jan 18–24". */
    weekLabel?: string;
    onSearchPress?: () => void;
}

const INACTIVE_ICON_DARK = '#6C6D6C';

function TodayHeader({
    title,
    streakCount,
    onLeftPress,
    onRightPress,
    draftCount,
    onDraftsPress,
}: Pick<
    AppHeaderProps,
    'title' | 'streakCount' | 'onLeftPress' | 'onRightPress' | 'draftCount' | 'onDraftsPress'
>) {
    const router = useRouter();
    const isDark = useColorScheme() === 'dark';
    const textColor = isDark ? BLACKROSE_PALETTE.dark.text : BLACKROSE_PALETTE.light.text;
    const iconColor = isDark ? INACTIVE_ICON_DARK : BLACKROSE_PALETTE.light.text2;
    const badgeBg = isDark ? BLACKROSE_PALETTE.dark.textMuted : BLACKROSE_PALETTE.light.textMuted;
    const flameColor = BLACKROSE_PALETTE.dark.flame;
    const activeDrafts = draftCount ?? 0;

    const handleStreakPress = () => {
        if (onLeftPress) {
            onLeftPress();
        } else {
            router.push('/streak-view');
        }
    };

    const handleDraftsPress = () => {
        if (onDraftsPress) {
            onDraftsPress();
        } else {
            router.push('/drafts');
        }
    };

    const handleSettingsPress = () => {
        if (onRightPress) {
            onRightPress();
        } else {
            router.push('/(tabs)/settings');
        }
    };

    return (
        <View
            className="flex-row items-center justify-between px-5"
            style={{ height: 52, position: 'relative' }}
        >
            {/* Left: Streak flame + count */}
            <Pressable
                onPress={handleStreakPress}
                className="flex-row items-center gap-1.5"
                accessibilityLabel="Open streak view"
                accessibilityRole="button"
                hitSlop={8}
                testID="today-streak-button"
            >
                <Ionicons name="flame" size={20} color={flameColor} />
                <Text
                    style={{
                        color: textColor,
                        fontSize: 15,
                        fontFamily: 'PlusJakartaSansSemiBold',
                    }}
                >
                    {streakCount ?? 0}
                </Text>
            </Pressable>

            {/* Center: Today title (truly centered regardless of left/right widths) */}
            <View
                pointerEvents="none"
                style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: 0,
                    bottom: 0,
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                <Text
                    style={{
                        color: textColor,
                        fontSize: 17,
                        fontFamily: 'PlusJakartaSansSemiBold',
                    }}
                    numberOfLines={1}
                >
                    {title ?? 'Today'}
                </Text>
            </View>

            {/* Right: Drafts icon with count badge + Settings outline gear */}
            <View className="flex-row items-center gap-3.5">
                <Pressable
                    onPress={handleDraftsPress}
                    accessibilityLabel="Open drafts"
                    accessibilityRole="button"
                    hitSlop={8}
                    testID="drafts-button"
                    style={{
                        height: 36,
                        width: 36,
                        alignItems: 'center',
                        justifyContent: 'center',
                        position: 'relative',
                    }}
                >
                    <Ionicons name="document-text-outline" size={22} color={iconColor} />
                    {activeDrafts > 0 && (
                        <View
                            testID="drafts-count-badge"
                            style={{
                                position: 'absolute',
                                top: 2,
                                right: 0,
                                minWidth: 16,
                                height: 16,
                                borderRadius: 8,
                                paddingHorizontal: 4,
                                backgroundColor: badgeBg,
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            <Text
                                style={{
                                    color: BLACKROSE_PALETTE.dark.text,
                                    fontSize: 10,
                                    fontFamily: 'PlusJakartaSansSemiBold',
                                    lineHeight: 12,
                                }}
                            >
                                {activeDrafts > 99 ? '99+' : activeDrafts}
                            </Text>
                        </View>
                    )}
                </Pressable>

                <Pressable
                    onPress={handleSettingsPress}
                    accessibilityLabel="Open settings"
                    accessibilityRole="button"
                    hitSlop={8}
                    testID="settings-button"
                    style={{
                        height: 36,
                        width: 36,
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    <Ionicons name="settings-outline" size={22} color={iconColor} />
                </Pressable>
            </View>
        </View>
    );
}

function HistoryHeader({
    draftCount,
    onDraftsPress,
    weekLabel,
    onSearchPress,
}: Pick<AppHeaderProps, 'draftCount' | 'onDraftsPress' | 'weekLabel' | 'onSearchPress'>) {
    const isDark = useColorScheme() === 'dark';
    const glyphColor = isDark ? BLACKROSE_PALETTE.dark.text : BLACKROSE_PALETTE.light.text;
    const metaColor = isDark ? BLACKROSE_PALETTE.dark.text2 : BLACKROSE_PALETTE.light.text2;
    const activeDrafts = (draftCount ?? 0) > 0;
    const draftsLabel = activeDrafts
        ? `${draftCount} draft${draftCount === 1 ? '' : 's'}`
        : 'Drafts';

    return (
        <View>
            <View className="flex-row items-center justify-between px-6 pt-4 pb-3">
                <Text
                    className="text-[26px] leading-tight text-text-light dark:text-text-dark"
                    style={{ fontFamily: 'PlusJakartaSansSemiBold' }}
                >
                    Archive
                </Text>

                <Pressable
                    onPress={onSearchPress}
                    accessibilityLabel="Search archive"
                    accessibilityRole="button"
                    hitSlop={10}
                    testID="archive-search-button"
                >
                    <MaterialIcons name="search" size={24} color={glyphColor} />
                </Pressable>
            </View>

            {/* Full-bleed rule under the title row, then the week meta line. */}
            <View className="h-px bg-hairline-light dark:bg-hairline-dark" />

            <View className="flex-row items-center justify-between gap-3 px-6 pt-4 pb-1">
                {weekLabel ? (
                    <Text
                        className="flex-1 text-[15px] text-text-secondary-light dark:text-text-secondary-dark"
                        numberOfLines={1}
                    >
                        {weekLabel}
                    </Text>
                ) : (
                    <View className="flex-1" />
                )}

                <Pressable
                    onPress={onDraftsPress}
                    accessibilityLabel="Open drafts"
                    accessibilityRole="button"
                    accessibilityState={{ disabled: !onDraftsPress }}
                    hitSlop={8}
                    testID="drafts-button"
                    className="shrink-0"
                >
                    <View
                        className="flex-row items-center gap-1.5 rounded-control border border-hairline-light px-3 py-1.5 dark:border-hairline-dark"
                        testID="drafts-chip"
                    >
                        <MaterialIcons name="edit-note" size={14} color={metaColor} />
                        <Text className="text-[13px] text-text-light dark:text-text-dark">
                            {draftsLabel}
                        </Text>
                    </View>
                </Pressable>
            </View>
        </View>
    );
}

export function AppHeader({
    variant,
    title,
    streakCount,
    onLeftPress,
    onRightPress,
    draftCount,
    onDraftsPress,
    weekLabel,
    onSearchPress,
}: AppHeaderProps) {
    return (
        <View className="bg-background-light dark:bg-background-dark">
            {variant === 'today' ? (
                <TodayHeader
                    title={title}
                    streakCount={streakCount}
                    onLeftPress={onLeftPress}
                    onRightPress={onRightPress}
                    draftCount={draftCount}
                    onDraftsPress={onDraftsPress}
                />
            ) : (
                <HistoryHeader
                    draftCount={draftCount}
                    onDraftsPress={onDraftsPress}
                    weekLabel={weekLabel}
                    onSearchPress={onSearchPress}
                />
            )}
        </View>
    );
}
