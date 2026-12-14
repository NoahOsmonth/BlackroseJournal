import React, { useEffect, useState } from 'react';
import { Image, ImageSourcePropType, Pressable, Text, View } from 'react-native';
import Animated, {
    useAnimatedProps,
    useAnimatedStyle,
    useReducedMotion,
    useSharedValue,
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

const MORNING_IMG = require('../../assets/today/morning-intention.png');
const EVENING_IMG = require('../../assets/today/evening-reflection.png');

const AnimatedPath = Animated.createAnimatedComponent(Path);
const CHECK_PATH = 'M 3.5 8.5 L 6.5 11.5 L 12.5 4.5';
const CHECK_PATH_LENGTH = 15;

interface TodayRitualCardsProps {
    onMorningPress: () => void;
    onEveningPress: () => void;
    morningCompleted?: boolean;
    eveningCompleted?: boolean;
}

interface RitualCardProps {
    testID: string;
    accessibilityLabel: string;
    image: ImageSourcePropType;
    title: string;
    subtitle: string;
    completed: boolean;
    onPress: () => void;
    baseSurface: string;
    pressedSurface: string;
    borderColor: string;
    textColor: string;
    subtitleColor: string;
}

function RitualCard({
    testID,
    accessibilityLabel,
    image,
    title,
    subtitle,
    completed,
    onPress,
    baseSurface,
    pressedSurface,
    borderColor,
    textColor,
    subtitleColor,
}: RitualCardProps) {
    const reducedMotion = useReducedMotion();
    const [isPressed, setIsPressed] = useState(false);
    const scale = useSharedValue(1);
    const completionProgress = useSharedValue(completed ? 1 : 0);

    useEffect(() => {
        completionProgress.value = withTiming(completed ? 1 : 0, {
            duration: reducedMotion ? 120 : 220,
            easing: EASE_STANDARD,
        });
    }, [completed, completionProgress, reducedMotion]);

    const handlePressIn = () => {
        setIsPressed(true);
        if (!reducedMotion) {
            scale.value = withTiming(0.985, {
                duration: 80,
                easing: EASE_STANDARD,
            });
        }
    };

    const handlePressOut = () => {
        setIsPressed(false);
        triggerHaptic('light');
        if (!reducedMotion) {
            scale.value = withSpring(1, SPRING_DETENT);
        } else {
            scale.value = 1;
        }
    };

    const cardScaleStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
    }));

    const railAnimatedStyle = useAnimatedStyle(() => ({
        opacity: completionProgress.value * 0.65,
        transform: [{ scaleY: reducedMotion ? 1 : completionProgress.value }],
    }));

    const badgeAnimatedStyle = useAnimatedStyle(() => ({
        opacity: completionProgress.value,
    }));

    const checkAnimatedProps = useAnimatedProps(() => ({
        strokeDashoffset: reducedMotion
            ? 0
            : CHECK_PATH_LENGTH * (1 - completionProgress.value),
    }));

    const contentAnimatedStyle = useAnimatedStyle(() => ({
        opacity: 1 - completionProgress.value * 0.38,
    }));

    return (
        <View style={{ flex: 1 }}>
            <Animated.View style={cardScaleStyle}>
                <View
                    style={{
                        width: '100%',
                        minHeight: 228,
                        borderRadius: 16,
                        borderWidth: 1,
                        borderColor,
                        backgroundColor: isPressed ? pressedSurface : baseSurface,
                        overflow: 'hidden',
                    }}
                >
                    <Pressable
                        onPress={onPress}
                        onPressIn={handlePressIn}
                        onPressOut={handlePressOut}
                        accessibilityRole="button"
                        accessibilityLabel={accessibilityLabel}
                        accessibilityState={{ selected: completed }}
                        testID={testID}
                        style={{
                            flex: 1,
                            width: '100%',
                            alignItems: 'center',
                            justifyContent: 'center',
                            paddingVertical: 20,
                            paddingHorizontal: 14,
                        }}
                    >
                        <View
                            pointerEvents="none"
                            style={{
                                position: 'absolute',
                                left: 0,
                                top: 0,
                                bottom: 0,
                                width: 1.5,
                            }}
                        >
                            <Animated.View style={railAnimatedStyle}>
                                <View
                                    style={{
                                        width: 1.5,
                                        height: '100%',
                                        backgroundColor: MOTION_COLORS.ai,
                                    }}
                                />
                            </Animated.View>
                        </View>

                        <View
                            pointerEvents="none"
                            style={{
                                position: 'absolute',
                                top: 12,
                                right: 12,
                                width: 16,
                                height: 16,
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            <Animated.View style={badgeAnimatedStyle}>
                                <Svg width={16} height={16} viewBox="0 0 16 16">
                                    <AnimatedPath
                                        d={CHECK_PATH}
                                        fill="none"
                                        stroke={MOTION_COLORS.ink}
                                        strokeWidth={1.75}
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeDasharray={CHECK_PATH_LENGTH}
                                        animatedProps={checkAnimatedProps}
                                    />
                                </Svg>
                            </Animated.View>
                        </View>

                        <Animated.View style={contentAnimatedStyle}>
                            <View
                                style={{
                                    width: '100%',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                <Image
                                    source={image}
                                    style={{
                                        width: 72,
                                        height: 72,
                                        marginBottom: 14,
                                        alignSelf: 'center',
                                    }}
                                    resizeMode="contain"
                                    accessibilityIgnoresInvertColors
                                />
                                <Text
                                    style={{
                                        fontSize: 16,
                                        lineHeight: 21,
                                        fontFamily: 'PlusJakartaSansSemiBold',
                                        color: textColor,
                                        textAlign: 'center',
                                    }}
                                >
                                    {title}
                                </Text>
                                <Text
                                    style={{
                                        marginTop: 6,
                                        fontSize: 13,
                                        lineHeight: 18,
                                        fontFamily: 'PlusJakartaSansRegular',
                                        color: subtitleColor,
                                        textAlign: 'center',
                                    }}
                                >
                                    {subtitle}
                                </Text>
                            </View>
                        </Animated.View>
                    </Pressable>
                </View>
            </Animated.View>
        </View>
    );
}

export function TodayRitualCards({
    onMorningPress,
    onEveningPress,
    morningCompleted = false,
    eveningCompleted = false,
}: TodayRitualCardsProps) {
    const isDark = useColorScheme() === 'dark';
    const palette = isDark ? BLACKROSE_PALETTE.dark : BLACKROSE_PALETTE.light;
    const baseSurface = isDark ? MOTION_COLORS.surface : palette.surface;
    const pressedSurface = isDark ? MOTION_COLORS.surfacePressed : palette.surface;
    const borderColor = isDark ? '#24273A' : palette.hairline;

    return (
        <View
            testID="today-ritual-cards"
            style={{
                width: '100%',
                flexDirection: 'row',
                paddingHorizontal: 16,
                gap: 10,
            }}
        >
            <RitualCard
                testID="today-ritual-morning"
                accessibilityLabel="Morning Intention, Start your day"
                image={MORNING_IMG}
                title={'Morning\nIntention'}
                subtitle="Start your day"
                completed={morningCompleted}
                onPress={onMorningPress}
                baseSurface={baseSurface}
                pressedSurface={pressedSurface}
                borderColor={borderColor}
                textColor={palette.text}
                subtitleColor={palette.text2}
            />

            <RitualCard
                testID="today-ritual-evening"
                accessibilityLabel="Evening Reflection, Reflect and unwind"
                image={EVENING_IMG}
                title={'Evening\nReflection'}
                subtitle="Reflect and unwind"
                completed={eveningCompleted}
                onPress={onEveningPress}
                baseSurface={baseSurface}
                pressedSurface={pressedSurface}
                borderColor={borderColor}
                textColor={palette.text}
                subtitleColor={palette.text2}
            />
        </View>
    );
}
