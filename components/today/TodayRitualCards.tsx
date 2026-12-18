import React, { useEffect } from 'react';
import { Image, ImageSourcePropType, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, {
    useAnimatedProps,
    useAnimatedStyle,
    useReducedMotion,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { EASE_STANDARD, MOTION_COLORS } from '@/constants/motion';
import { BLACKROSE_PALETTE } from '@/constants/theme';
import { useColorScheme } from '@/hooks/theme/use-color-scheme';
import { useTodayCardPress } from '@/hooks/today/useTodayCardPress';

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
    image: ImageSourcePropType;
    title: string;
    subtitle: string;
    completed: boolean;
    onPress: () => void;
    fontScale: number;
}

function RitualCard({ testID, image, title, subtitle, completed, onPress, fontScale }: RitualCardProps) {
    const isDark = useColorScheme() === 'dark';
    const palette = isDark ? BLACKROSE_PALETTE.dark : BLACKROSE_PALETTE.light;
    const { pressed, scaleStyle, pressProps } = useTodayCardPress(onPress);
    const pressedSurface = isDark ? MOTION_COLORS.surfacePressed : palette.surface2;
    const reducedMotion = useReducedMotion();
    const progress = useSharedValue(completed ? 1 : 0);

    useEffect(() => {
        const target = completed ? 1 : 0;
        progress.value = reducedMotion ? target : withTiming(target, { duration: 220, easing: EASE_STANDARD });
    }, [completed, progress, reducedMotion]);

    const badgeStyle = useAnimatedStyle(() => ({
        opacity: progress.value,
        transform: [{ scale: reducedMotion ? 1 : 0.8 + 0.2 * progress.value }],
    }));

    const checkProps = useAnimatedProps(() => ({
        strokeDashoffset: reducedMotion ? 0 : CHECK_PATH_LENGTH * (1 - progress.value),
    }));

    return (
        <View testID={`${testID}-slot`} style={{ flex: 1, minWidth: 104 * fontScale + 26 }}>
            <Animated.View style={scaleStyle}>
                <View
                    style={[
                        styles.frame,
                        {
                            backgroundColor: pressed ? pressedSurface : palette.surface,
                            borderColor: completed ? palette.ok : palette.hairlineSubtle,
                        },
                    ]}
                >
                    <Pressable
                        {...pressProps}
                        accessibilityRole="button"
                        accessibilityLabel={`${title.replace('\n', ' ')}, ${completed ? 'Completed' : subtitle}`}
                        accessibilityState={{ selected: completed }}
                        testID={testID}
                        style={styles.content}
                    >
                        <View pointerEvents="none" style={styles.checkAnchor}>
                            <Animated.View style={badgeStyle}>
                                <View style={[styles.check, { backgroundColor: palette.ok }]}>
                                    <Svg width={16} height={16} viewBox="0 0 16 16">
                                        <AnimatedPath
                                            d={CHECK_PATH}
                                            fill="none"
                                            stroke={palette.bg}
                                            strokeWidth={2}
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeDasharray={CHECK_PATH_LENGTH}
                                            animatedProps={checkProps}
                                        />
                                    </Svg>
                                </View>
                            </Animated.View>
                        </View>
                        <Image
                            source={image}
                            style={styles.illustration}
                            resizeMode="contain"
                            accessibilityIgnoresInvertColors
                        />
                        <Text style={[styles.title, { color: palette.text }]}>{title}</Text>
                        <Text style={[styles.subtitle, { color: palette.text2, minHeight: 36 * fontScale }]}>
                            {subtitle}
                        </Text>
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
    // Wrap to a single column when two scaled titles + card padding no longer fit.
    const { fontScale } = useWindowDimensions();

    return (
        <View testID="today-ritual-cards" style={styles.row}>
            <RitualCard
                testID="today-ritual-morning"
                image={MORNING_IMG}
                title={'Morning\nIntention'}
                subtitle="Start your day"
                completed={morningCompleted}
                onPress={onMorningPress}
                fontScale={fontScale}
            />
            <RitualCard
                testID="today-ritual-evening"
                image={EVENING_IMG}
                title={'Evening\nReflection'}
                subtitle="Reflect and unwind"
                completed={eveningCompleted}
                onPress={onEveningPress}
                fontScale={fontScale}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    row: { width: '100%', flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, gap: 10 },
    frame: { width: '100%', minHeight: 228, borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
    content: {
        flexGrow: 1,
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        paddingTop: 26,
        paddingHorizontal: 12,
    },
    checkAnchor: { position: 'absolute', top: 12, right: 12 },
    check: { width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    illustration: { width: 72, height: 72, marginBottom: 14 },
    title: { fontSize: 16, lineHeight: 21, fontFamily: 'PlusJakartaSansSemiBold', textAlign: 'center' },
    // Reserve two lines for both captions so the sun and moon share a baseline on narrow screens.
    subtitle: {
        marginTop: 6,
        fontSize: 13,
        lineHeight: 18,
        fontFamily: 'PlusJakartaSansRegular',
        textAlign: 'center',
    },
});
