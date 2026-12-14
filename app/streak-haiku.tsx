/**
 * Streak haiku — Rosebud celebration screen with #1E1E20 top bar,
 * 40px bold streak count + #FFA500 flame, borderless #1E1E20 haiku card,
 * and solid #DCDCDC primary CTA.
 */

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
    cancelAnimation,
    useAnimatedStyle,
    useReducedMotion,
    useSharedValue,
    withDelay,
    withRepeat,
    withSpring,
    withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { StreamingText } from '@/components/ui/StreamingText';
import {
    EASE_CYCLE,
    EASE_STANDARD,
    MOTION_COLORS,
    SPRING_DETENT,
    SPRING_SETTLE,
    triggerHaptic,
} from '@/constants/motion';
import { BLACKROSE_PALETTE } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useStreakHaiku } from '@/hooks/journal/useStreakHaiku';

type StreakHaikuParams = {
    entryId?: string;
};

const HAIKU_LINE_HEIGHT = 30;

function HaikuBaselineRule({
    index,
    isLoading,
    reducedMotion,
}: {
    index: number;
    isLoading: boolean;
    reducedMotion: boolean;
}) {
    const opacity = useSharedValue(isLoading ? (reducedMotion ? 0.35 : 0.18) : 0);

    useEffect(() => {
        cancelAnimation(opacity);
        if (isLoading) {
            if (reducedMotion) {
                opacity.value = 0.35;
            } else {
                opacity.value = 0.18;
                opacity.value = withDelay(
                    index * 220,
                    withRepeat(withTiming(0.5, { duration: 800, easing: EASE_CYCLE }), -1, true)
                );
            }
        } else {
            opacity.value = withTiming(0, {
                duration: reducedMotion ? 140 : 160,
                easing: EASE_STANDARD,
            });
        }
        return () => {
            cancelAnimation(opacity);
        };
    }, [index, isLoading, opacity, reducedMotion]);

    const animatedStyle = useAnimatedStyle(() => ({
        opacity: Math.min(1, Math.max(0, opacity.value)),
    }));

    return (
        <View
            pointerEvents="none"
            style={[
                styles.baselineRule,
                { top: index * HAIKU_LINE_HEIGHT + 24 },
            ]}
        >
            <Animated.View style={animatedStyle}>
                <View style={{ flex: 1, height: 1 }} />
            </Animated.View>
        </View>
    );
}

function HaikuRevealLine({
    text,
    index,
    active,
    showCursor,
    reducedMotion,
    onComplete,
}: {
    text: string;
    index: number;
    active: boolean;
    showCursor: boolean;
    reducedMotion: boolean;
    onComplete: () => void;
}) {
    return (
        <View style={styles.haikuLineMask}>
            <StreamingText
                text={text}
                active={active}
                charIntervalMs={26}
                charsPerTick={1}
                reducedMotion={reducedMotion}
                showCursor={showCursor}
                testID={`haiku-streaming-line-${index}`}
                cursorTestID={showCursor ? 'haiku-streaming-cursor' : undefined}
                onComplete={onComplete}
                className="text-[18px] leading-[30px] text-text-light dark:text-text-dark"
                style={{ fontFamily: 'PlusJakartaSansMedium' }}
            />
        </View>
    );
}

export default function StreakHaikuScreen() {
    const router = useRouter();
    const isDark = useColorScheme() === 'dark';
    const params = useLocalSearchParams<StreakHaikuParams>();

    const entryId = useMemo(() => {
        const raw = params.entryId;
        return Array.isArray(raw) ? raw[0] : raw;
    }, [params.entryId]);

    const { streakCount, lines, isLoading, error } = useStreakHaiku(entryId);
    const reducedMotion = Boolean(useReducedMotion());
    const [activeLineIndex, setActiveLineIndex] = useState(0);
    const haikuSignature = lines ? lines.join('\n') : '';

    useEffect(() => {
        setActiveLineIndex(0);
    }, [haikuSignature]);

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

    const handleExit = () => {
        router.replace('/(tabs)/today');
    };

    const ink = isDark ? BLACKROSE_PALETTE.dark.text : BLACKROSE_PALETTE.light.text;
    const metaColor = isDark ? BLACKROSE_PALETTE.dark.text2 : BLACKROSE_PALETTE.light.text2;
    const flameColor = MOTION_COLORS.streak;

    // This screen is shown right after finishing an entry, so we expect a non-zero streak.
    // Clamp defensively to avoid timezone edge-cases.
    const displayStreak = Math.max(streakCount, 1);
    const dayLabel = displayStreak === 1 ? 'day' : 'days';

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
                        onPress={handleExit}
                        className="h-10 w-10 items-center justify-center"
                        accessibilityRole="button"
                        accessibilityLabel="Close"
                        hitSlop={8}
                    >
                        <MaterialIcons name="close" size={24} color={ink} />
                    </Pressable>
                </View>

                <View className="flex-1 px-4">
                    <View className="mt-8 items-center">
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
                                        {displayStreak}
                                    </Text>
                                </Animated.View>
                            </View>
                        </View>
                        <Text
                            className="mt-1 text-[14px] text-text-secondary-light dark:text-text-secondary-dark"
                            style={{ fontFamily: 'PlusJakartaSansMedium' }}
                        >
                            {dayLabel} streak
                        </Text>
                    </View>

                    <View className="mt-8 rounded-[14px] bg-surface-light p-5 dark:bg-surface-dark">
                        {!isLoading && error ? (
                            <>
                                <Text
                                    className="text-[16px] leading-[22px] text-text-light dark:text-text-dark"
                                    style={{ fontFamily: 'PlusJakartaSansSemiBold' }}
                                >
                                    Couldn’t load haiku
                                </Text>
                                <Text
                                    className="mt-2 text-[14px] leading-[21px] text-text-secondary-light dark:text-text-secondary-dark"
                                    style={{ fontFamily: 'PlusJakartaSansRegular' }}
                                >
                                    {error}
                                </Text>
                            </>
                        ) : (
                            <>
                                <Text
                                    className="text-[12px] uppercase tracking-[1.2px] text-text-secondary-light dark:text-text-secondary-dark"
                                    style={{ fontFamily: 'PlusJakartaSansSemiBold' }}
                                >
                                    Your haiku
                                </Text>

                                <View style={styles.haikuLinesContainer}>
                                    {[0, 1, 2].map((index) => (
                                        <HaikuBaselineRule
                                            key={`rule-${index}`}
                                            index={index}
                                            isLoading={isLoading}
                                            reducedMotion={reducedMotion}
                                        />
                                    ))}

                                    {!isLoading &&
                                        !error &&
                                        lines &&
                                        lines.slice(0, 3).map((line, index) => (
                                            <HaikuRevealLine
                                                key={`haiku-line-${index}`}
                                                text={line}
                                                index={index}
                                                active={index <= activeLineIndex}
                                                showCursor={index === activeLineIndex}
                                                reducedMotion={reducedMotion}
                                                onComplete={() => {
                                                    setActiveLineIndex((curr) =>
                                                        curr === index ? index + 1 : curr
                                                    );
                                                }}
                                            />
                                        ))}
                                </View>

                                {!isLoading && !error && lines && (
                                    <View className="mt-4 flex-row items-center justify-end">
                                        <Pressable
                                            onPress={() => { }}
                                            className="h-10 w-10 items-center justify-center"
                                            accessibilityRole="button"
                                            accessibilityLabel="Share haiku"
                                        >
                                            <MaterialIcons name="share" size={20} color={metaColor} />
                                        </Pressable>
                                    </View>
                                )}
                            </>
                        )}
                    </View>

                    <View className="flex-1" />

                    <View className="pb-8">
                        <Pressable
                            onPress={handleExit}
                            accessibilityRole="button"
                            accessibilityLabel="Continue"
                            className="min-h-[52px] items-center justify-center rounded-[14px] bg-bone-light active:opacity-85 dark:bg-bone-dark"
                        >
                            <Text
                                className="text-[16px] text-on-bone-light dark:text-on-bone-dark"
                                style={{ fontFamily: 'PlusJakartaSansSemiBold' }}
                            >
                                Continue
                            </Text>
                        </Pressable>
                    </View>
                </View>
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
    haikuLinesContainer: {
        marginTop: 12,
        minHeight: HAIKU_LINE_HEIGHT * 3,
        position: 'relative',
    },
    baselineRule: {
        position: 'absolute',
        left: 0,
        right: 0,
        height: 1,
        backgroundColor: MOTION_COLORS.ink,
    },
    haikuLineMask: {
        overflow: 'hidden',
        minHeight: HAIKU_LINE_HEIGHT,
    },
});
