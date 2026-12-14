import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
    cancelAnimation,
    useAnimatedProps,
    useAnimatedStyle,
    useReducedMotion,
    useSharedValue,
    withDelay,
    withSequence,
    withSpring,
    withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import {
    EASE_STANDARD,
    MOTION_COLORS,
    SPRING_DETENT,
    triggerHaptic,
} from '@/constants/motion';
import { BLACKROSE_PALETTE } from '@/constants/theme';
import { useColorScheme } from '@/hooks/theme/use-color-scheme';

export const DEFAULT_WEEKLY_SERIES_PROMPT =
    'What do you want to be remembered for most?';
export const DEFAULT_WEEKLY_SERIES_SUBTITLE = 'On Legacy · Day 1 of 7';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const BOOKMARK_PATH =
    'M 6 3 H 18 A 1.5 1.5 0 0 1 19.5 4.5 V 21 L 12 16.5 L 4.5 21 V 4.5 A 1.5 1.5 0 0 1 6 3 Z';
const BOOKMARK_PERIMETER = 70;

interface WeeklySeriesCardProps {
    prompt?: string;
    subtitle?: string;
    onPress: () => void;
    onBookmark?: () => void | Promise<void>;
}

export function WeeklySeriesCard({
    prompt = DEFAULT_WEEKLY_SERIES_PROMPT,
    subtitle = DEFAULT_WEEKLY_SERIES_SUBTITLE,
    onPress,
    onBookmark,
}: WeeklySeriesCardProps) {
    const isDark = useColorScheme() === 'dark';
    const palette = isDark ? BLACKROSE_PALETTE.dark : BLACKROSE_PALETTE.light;
    const reducedMotion = useReducedMotion();
    const [bookmarked, setBookmarked] = useState(false);

    const promptOpacity = useSharedValue(1);
    const iconTranslateY = useSharedValue(0);
    const iconScale = useSharedValue(1);
    const strokeProgress = useSharedValue(0);
    const strokeLayerOpacity = useSharedValue(0);
    const fillOpacity = useSharedValue(0);
    const savedLabelOpacity = useSharedValue(0);

    const handlePromptPressIn = () => {
        promptOpacity.value = withTiming(0.85, {
            duration: 80,
            easing: EASE_STANDARD,
        });
    };

    const handlePromptPressOut = () => {
        promptOpacity.value = withTiming(1, {
            duration: 120,
            easing: EASE_STANDARD,
        });
    };

    const handleBookmarkPressIn = () => {
        triggerHaptic('light');
        if (!reducedMotion) {
            iconTranslateY.value = withTiming(2, {
                duration: 75,
                easing: EASE_STANDARD,
            });
            iconScale.value = withTiming(0.92, {
                duration: 75,
                easing: EASE_STANDARD,
            });
        }
    };

    const handleBookmarkPressOut = () => {
        if (!reducedMotion) {
            iconTranslateY.value = withSpring(0, SPRING_DETENT);
            iconScale.value = withSpring(1, SPRING_DETENT);
        } else {
            iconTranslateY.value = 0;
            iconScale.value = 1;
        }
    };

    const handleBookmarkPress = () => {
        const nextBookmarked = !bookmarked;
        setBookmarked(nextBookmarked);

        cancelAnimation(savedLabelOpacity);

        if (nextBookmarked) {
            if (reducedMotion) {
                strokeProgress.value = 1;
                strokeLayerOpacity.value = withTiming(1, {
                    duration: 120,
                    easing: EASE_STANDARD,
                });
                fillOpacity.value = withTiming(1, {
                    duration: 120,
                    easing: EASE_STANDARD,
                });
                savedLabelOpacity.value = withSequence(
                    withTiming(0.85, { duration: 120, easing: EASE_STANDARD }),
                    withDelay(
                        900,
                        withTiming(0, { duration: 120, easing: EASE_STANDARD }),
                    ),
                );
            } else {
                strokeProgress.value = 0;
                strokeLayerOpacity.value = 1;
                strokeProgress.value = withTiming(1, {
                    duration: 160,
                    easing: EASE_STANDARD,
                });
                fillOpacity.value = withTiming(1, {
                    duration: 110,
                    easing: EASE_STANDARD,
                });
                savedLabelOpacity.value = withSequence(
                    withTiming(0.85, { duration: 140, easing: EASE_STANDARD }),
                    withDelay(
                        900,
                        withTiming(0, { duration: 180, easing: EASE_STANDARD }),
                    ),
                );
            }
        } else {
            const fadeDuration = reducedMotion ? 120 : 110;
            fillOpacity.value = withTiming(0, {
                duration: fadeDuration,
                easing: EASE_STANDARD,
            });
            strokeLayerOpacity.value = withTiming(0, {
                duration: fadeDuration,
                easing: EASE_STANDARD,
            });
            savedLabelOpacity.value = withTiming(0, {
                duration: fadeDuration,
                easing: EASE_STANDARD,
            });
        }

        if (onBookmark) {
            void onBookmark();
        }
    };

    const promptAnimatedStyle = useAnimatedStyle(() => ({
        opacity: promptOpacity.value,
    }));

    const iconAnimatedStyle = useAnimatedStyle(() => ({
        transform: [
            { translateY: iconTranslateY.value },
            { scale: iconScale.value },
        ] as const,
    }));

    const strokeLayerStyle = useAnimatedStyle(() => ({
        opacity: strokeLayerOpacity.value,
    }));

    const strokeAnimatedProps = useAnimatedProps(() => ({
        strokeDashoffset: reducedMotion
            ? 0
            : BOOKMARK_PERIMETER * (1 - strokeProgress.value),
    }));

    const fillLayerStyle = useAnimatedStyle(() => ({
        opacity: fillOpacity.value,
    }));

    const savedLabelStyle = useAnimatedStyle(() => ({
        opacity: savedLabelOpacity.value,
    }));

    return (
        <View style={{ paddingHorizontal: 16, gap: 12 }} testID="weekly-series-section">
            <Text
                style={{
                    textAlign: 'center',
                    fontSize: 14,
                    fontFamily: 'PlusJakartaSansMedium',
                    color: palette.textMuted,
                }}
            >
                Weekly series
            </Text>
            <View
                testID="weekly-series-card"
                style={{
                    borderRadius: 16,
                    borderWidth: 1,
                    borderColor: isDark ? '#24273A' : palette.hairline,
                    backgroundColor: palette.surface,
                    paddingHorizontal: 22,
                    paddingTop: 24,
                    paddingBottom: 20,
                    alignItems: 'center',
                    gap: 10,
                }}
            >
                <View style={{ width: '100%' }}>
                    <Animated.View style={promptAnimatedStyle}>
                        <Pressable
                            onPress={onPress}
                            onPressIn={handlePromptPressIn}
                            onPressOut={handlePromptPressOut}
                            accessibilityRole="button"
                            accessibilityLabel={`${prompt} ${subtitle}`}
                            style={{
                                alignItems: 'center',
                                gap: 10,
                                width: '100%',
                            }}
                        >
                            <Text
                                style={{
                                    fontSize: 16,
                                    lineHeight: 23,
                                    fontFamily: 'PlusJakartaSansSemiBold',
                                    color: palette.text,
                                    textAlign: 'center',
                                }}
                            >
                                {prompt}
                            </Text>

                            <Text
                                style={{
                                    fontSize: 13,
                                    fontFamily: 'PlusJakartaSansRegular',
                                    color: palette.text2,
                                    textAlign: 'center',
                                }}
                            >
                                {subtitle}
                            </Text>
                        </Pressable>
                    </Animated.View>
                </View>

                <View
                    style={{
                        marginTop: 6,
                        position: 'relative',
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    <View
                        pointerEvents="none"
                        style={{
                            position: 'absolute',
                            right: '100%',
                            marginRight: 8,
                        }}
                    >
                        <Animated.View style={savedLabelStyle}>
                            <Text
                                style={{
                                    fontSize: 11,
                                    fontFamily: 'PlusJakartaSansMedium',
                                    color: MOTION_COLORS.ai,
                                }}
                            >
                                Saved
                            </Text>
                        </Animated.View>
                    </View>

                    <Pressable
                        onPress={handleBookmarkPress}
                        onPressIn={handleBookmarkPressIn}
                        onPressOut={handleBookmarkPressOut}
                        hitSlop={8}
                        accessibilityRole="button"
                        accessibilityLabel={
                            bookmarked ? 'Remove bookmark' : 'Add bookmark'
                        }
                        testID="weekly-series-bookmark"
                        style={{
                            paddingVertical: 4,
                            paddingHorizontal: 8,
                        }}
                    >
                        <View
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                gap: 6,
                            }}
                        >
                            <View
                                style={{
                                    width: 15,
                                    height: 15,
                                    position: 'relative',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                <Animated.View style={iconAnimatedStyle}>
                                    <Svg width={15} height={15} viewBox="0 0 24 24">
                                        <Path
                                            d={BOOKMARK_PATH}
                                            fill="none"
                                            stroke={palette.text2}
                                            strokeWidth={1.75}
                                            strokeLinejoin="round"
                                        />
                                    </Svg>

                                    <View
                                        pointerEvents="none"
                                        style={StyleSheet.absoluteFill}
                                    >
                                        <Animated.View style={strokeLayerStyle}>
                                            <Svg width={15} height={15} viewBox="0 0 24 24">
                                                <AnimatedPath
                                                    d={BOOKMARK_PATH}
                                                    fill="none"
                                                    stroke={MOTION_COLORS.primary}
                                                    strokeWidth={1.75}
                                                    strokeLinejoin="round"
                                                    strokeDasharray={BOOKMARK_PERIMETER}
                                                    animatedProps={strokeAnimatedProps}
                                                />
                                            </Svg>
                                        </Animated.View>
                                    </View>

                                    <View
                                        pointerEvents="none"
                                        style={StyleSheet.absoluteFill}
                                    >
                                        <Animated.View style={fillLayerStyle}>
                                            <Svg width={15} height={15} viewBox="0 0 24 24">
                                                <Path
                                                    d={BOOKMARK_PATH}
                                                    fill={MOTION_COLORS.primary}
                                                    stroke="none"
                                                />
                                            </Svg>
                                        </Animated.View>
                                    </View>
                                </Animated.View>
                            </View>

                        <Text
                            style={{
                                fontSize: 13,
                                lineHeight: 18,
                                flexShrink: 0,
                                fontFamily: 'PlusJakartaSansMedium',
                                color: palette.text2,
                            }}
                        >
                            {bookmarked ? 'Bookmarked' : 'Add bookmark'}
                        </Text>
                        </View>
                    </Pressable>
                </View>
            </View>
        </View>
    );
}
