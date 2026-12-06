import React, { useEffect, useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useReducedMotion,
    useSharedValue,
    withDelay,
    withSpring,
    withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useRouter } from 'expo-router';

import {
    EASE_STANDARD,
    MOTION_COLORS,
    SPRING_DETENT,
    SPRING_SETTLE,
    triggerHaptic,
} from '@/constants/motion';
import { BLACKROSE_PALETTE } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useNavBack } from '@/hooks/navigation/useNavBack';
import { useStreakStats } from '@/hooks/streaks/useStreakStats';
import { buildCalendarDays } from '@/utils/streakStats';

const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const MAX_ACTIVE_STAGGER_INDEX = 10;

function ActiveCalendarCell({
    dayNumber,
    activeRank,
    reducedMotion,
}: {
    dayNumber: number;
    activeRank: number;
    reducedMotion: boolean;
}) {
    const scale = useSharedValue(reducedMotion ? 1 : 0.86);
    const opacity = useSharedValue(0);

    useEffect(() => {
        if (reducedMotion) {
            scale.value = 1;
            opacity.value = 0;
            opacity.value = withTiming(1, { duration: 140, easing: EASE_STANDARD });
        } else {
            const delay = Math.min(activeRank, MAX_ACTIVE_STAGGER_INDEX) * 35;
            scale.value = 0.86;
            opacity.value = 0;
            scale.value = withDelay(delay, withSpring(1, SPRING_DETENT));
            opacity.value = withDelay(delay, withSpring(1, SPRING_DETENT));
        }
    }, [activeRank, opacity, reducedMotion, scale]);

    const animatedStyle = useAnimatedStyle(() => ({
        opacity: Math.min(1, Math.max(0, opacity.value)),
        transform: [{ scale: scale.value }],
    }));

    return (
        <Animated.View style={animatedStyle}>
            <View className="h-8 w-8 items-center justify-center rounded-full bg-streak-flame">
                <Text
                    className="text-[13px] text-on-bone-dark"
                    style={{ fontFamily: 'PlusJakartaSansBold' }}
                >
                    {dayNumber}
                </Text>
            </View>
        </Animated.View>
    );
}

/**
 * Rosebud streak screen: #1E1E20 top bar (Streak + close), 40px bold streak
 * number + #FFA500 flame, borderless #1E1E20 monthly calendar card, and
 * borderless #1E1E20 All-time stats cards.
 */
export default function StreakViewScreen() {
    const router = useRouter();
    const goBack = useNavBack('/(tabs)/today');
    const { dayKeys, currentStreak, longestStreak, totalDays } = useStreakStats();
    const reducedMotion = Boolean(useReducedMotion());
    const isDark = useColorScheme() === 'dark';
    const ink = isDark ? BLACKROSE_PALETTE.dark.text : BLACKROSE_PALETTE.light.text;
    const metaColor = isDark ? BLACKROSE_PALETTE.dark.text2 : BLACKROSE_PALETTE.light.text2;
    const flameColor = MOTION_COLORS.streak;

    const flameScale = useSharedValue(reducedMotion ? 1 : 0.92);
    const flameOpacity = useSharedValue(reducedMotion ? 0 : 1);
    const streakTranslateY = useSharedValue(reducedMotion ? 0 : 14);
    const streakOpacity = useSharedValue(0);

    useEffect(() => {
        triggerHaptic('success');
    }, []);

    useEffect(() => {
        if (reducedMotion) {
            flameScale.value = 1;
            flameOpacity.value = 0;
            flameOpacity.value = withTiming(1, { duration: 140, easing: EASE_STANDARD });
            streakTranslateY.value = 0;
            streakOpacity.value = 0;
            streakOpacity.value = withTiming(1, { duration: 140, easing: EASE_STANDARD });
        } else {
            flameScale.value = 0.92;
            flameOpacity.value = 1;
            flameScale.value = withSpring(1, SPRING_DETENT);
            streakTranslateY.value = 14;
            streakOpacity.value = 0;
            streakTranslateY.value = withSpring(0, SPRING_SETTLE);
            streakOpacity.value = withSpring(1, SPRING_SETTLE);
        }
    }, [flameOpacity, flameScale, reducedMotion, streakOpacity, streakTranslateY]);

    const flameAnimatedStyle = useAnimatedStyle(() => ({
        opacity: Math.min(1, Math.max(0, flameOpacity.value)),
        transform: [{ scale: flameScale.value }],
    }));

    const streakNumAnimatedStyle = useAnimatedStyle(() => ({
        opacity: Math.min(1, Math.max(0, streakOpacity.value)),
        transform: [{ translateY: streakTranslateY.value }],
    }));

    const today = useMemo(() => new Date(), []);
    const monthLabel = useMemo(
        () => today.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
        [today]
    );
    const calendarCells = useMemo(() => {
        const days = buildCalendarDays(dayKeys, today.getFullYear(), today.getMonth());
        let activeRank = 0;
        return days.map((day) => {
            if (day.date && day.hasEntry) {
                const rank = activeRank;
                activeRank += 1;
                return { day, activeRank: rank };
            }
            return { day, activeRank: null };
        });
    }, [dayKeys, today]);

    return (
        <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark" edges={['top']}>
            <View className="mx-auto w-full max-w-md flex-1">
                <View className="min-h-[56px] flex-row items-center justify-between bg-surface-light px-4 py-3 dark:bg-surface-dark">
                    <Text
                        className="text-[20px] text-text-light dark:text-text-dark"
                        style={{ fontFamily: 'PlusJakartaSansSemiBold' }}
                    >
                        Streak
                    </Text>
                    <Pressable
                        onPress={goBack}
                        className="h-10 w-10 items-center justify-center"
                        accessibilityRole="button"
                        accessibilityLabel="Close"
                        hitSlop={8}
                    >
                        <MaterialIcons name="close" size={24} color={ink} />
                    </Pressable>
                </View>

                <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false}>
                    <View className="items-center pt-8 pb-6">
                        <View className="flex-row items-center gap-2">
                            <Animated.View style={flameAnimatedStyle}>
                                <MaterialIcons name="local-fire-department" size={38} color={flameColor} />
                            </Animated.View>
                            <View style={styles.streakNumMask}>
                                <Animated.View style={streakNumAnimatedStyle}>
                                    <Text
                                        className="text-[40px] leading-[48px] text-text-light dark:text-text-dark"
                                        style={{ fontFamily: 'PlusJakartaSansBold' }}
                                    >
                                        {currentStreak}
                                    </Text>
                                </Animated.View>
                            </View>
                        </View>
                        <Text
                            className="mt-1 text-[14px] text-text-secondary-light dark:text-text-secondary-dark"
                            style={{ fontFamily: 'PlusJakartaSansMedium' }}
                        >
                            {currentStreak === 1 ? 'day streak' : 'days streak'}
                        </Text>
                    </View>

                    <View className="rounded-[14px] bg-surface-light p-4 dark:bg-surface-dark">
                        <Text
                            className="mb-3 text-[16px] text-text-light dark:text-text-dark"
                            style={{ fontFamily: 'PlusJakartaSansSemiBold' }}
                        >
                            {monthLabel}
                        </Text>

                        <View className="flex-row flex-wrap">
                            {DAY_LABELS.map((label, index) => (
                                <View
                                    key={`label-${label}-${index}`}
                                    className="w-[14.28%] items-center py-1.5"
                                >
                                    <Text
                                        className="text-[12px] text-text-secondary-light dark:text-text-secondary-dark"
                                        style={{ fontFamily: 'PlusJakartaSansMedium' }}
                                    >
                                        {label}
                                    </Text>
                                </View>
                            ))}

                            {calendarCells.map(({ day, activeRank }, index) => (
                                <View
                                    key={`day-${index}`}
                                    className="w-[14.28%] items-center py-1.5"
                                >
                                    {day.date ? (
                                        day.hasEntry && activeRank !== null ? (
                                            <ActiveCalendarCell
                                                dayNumber={day.date.getDate()}
                                                activeRank={activeRank}
                                                reducedMotion={reducedMotion}
                                            />
                                        ) : (
                                            <View className="h-8 w-8 items-center justify-center rounded-full">
                                                <Text
                                                    className="text-[13px] text-text-secondary-light dark:text-text-secondary-dark"
                                                    style={{ fontFamily: 'PlusJakartaSansRegular' }}
                                                >
                                                    {day.date.getDate()}
                                                </Text>
                                            </View>
                                        )
                                    ) : (
                                        <View className="h-8 w-8" />
                                    )}
                                </View>
                            ))}
                        </View>
                    </View>

                    <View className="mt-6">
                        <Text
                            className="mb-3 text-[14px] text-text-secondary-light dark:text-text-secondary-dark"
                            style={{ fontFamily: 'PlusJakartaSansSemiBold' }}
                        >
                            All-time stats
                        </Text>

                        <View className="flex-row gap-3">
                            <View className="flex-1 rounded-[14px] bg-surface-light p-4 dark:bg-surface-dark">
                                <Text
                                    className="text-[24px] leading-[30px] text-text-light dark:text-text-dark"
                                    style={{ fontFamily: 'PlusJakartaSansBold' }}
                                >
                                    {longestStreak}
                                </Text>
                                <Text
                                    className="mt-1 text-[13px] text-text-secondary-light dark:text-text-secondary-dark"
                                    style={{ fontFamily: 'PlusJakartaSansRegular' }}
                                >
                                    Longest streak
                                </Text>
                            </View>

                            <View className="flex-1 rounded-[14px] bg-surface-light p-4 dark:bg-surface-dark">
                                <Text
                                    className="text-[24px] leading-[30px] text-text-light dark:text-text-dark"
                                    style={{ fontFamily: 'PlusJakartaSansBold' }}
                                >
                                    {totalDays}
                                </Text>
                                <Text
                                    className="mt-1 text-[13px] text-text-secondary-light dark:text-text-secondary-dark"
                                    style={{ fontFamily: 'PlusJakartaSansRegular' }}
                                >
                                    Total check-ins
                                </Text>
                            </View>
                        </View>
                    </View>

                    <Pressable
                        onPress={() => router.push('/rewards')}
                        accessibilityRole="button"
                        accessibilityLabel="Open rewards"
                        className="mt-4 flex-row items-center justify-between rounded-[14px] bg-surface-light px-4 py-3.5 active:opacity-80 dark:bg-surface-dark"
                    >
                        <Text
                            className="text-[15px] text-text-light dark:text-text-dark"
                            style={{ fontFamily: 'PlusJakartaSansSemiBold' }}
                        >
                            Rewards
                        </Text>
                        <MaterialIcons name="chevron-right" size={20} color={metaColor} />
                    </Pressable>

                    <View className="h-10" />
                </ScrollView>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    streakNumMask: {
        height: 48,
        overflow: 'hidden',
        justifyContent: 'center',
    },
});
