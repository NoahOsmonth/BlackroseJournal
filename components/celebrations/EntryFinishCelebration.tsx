import React, { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, {
    useAnimatedProps,
    useAnimatedStyle,
    useReducedMotion,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { EASE_STANDARD, MOTION_COLORS, triggerHaptic } from '@/constants/motion';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const CHECK_PATH = 'M 16 33 L 27 44 L 48 21';
const CHECK_PATH_LENGTH = 48;

interface EntryFinishCelebrationProps {
    /** Called when the celebration auto-dismisses (3s) or the overlay is tapped. */
    onDismiss: () => void;
}

/**
 * Quiet entry-finish confirmation: a drawn `#E1E3DE` SVG checkmark with
 * success haptic and `ENTRY SAVED` caption. Auto-dismisses after 3 seconds
 * or when tapped. Respects Reduce Motion with a 120ms opacity crossfade.
 */
export function EntryFinishCelebration({ onDismiss }: EntryFinishCelebrationProps) {
    const reduceMotion = useReducedMotion();

    const strokeDashoffset = useSharedValue(reduceMotion ? 0 : CHECK_PATH_LENGTH);
    const checkOpacity = useSharedValue(reduceMotion ? 0 : 1);
    const labelOpacity = useSharedValue(0);
    const labelTranslateY = useSharedValue(reduceMotion ? 0 : 4);

    useEffect(() => {
        triggerHaptic('success');

        if (reduceMotion) {
            strokeDashoffset.value = 0;
            checkOpacity.value = withTiming(1, { duration: 120, easing: EASE_STANDARD });
            labelTranslateY.value = 0;
            labelOpacity.value = withTiming(1, { duration: 120, easing: EASE_STANDARD });
        } else {
            strokeDashoffset.value = withTiming(0, { duration: 300, easing: EASE_STANDARD });
            labelTranslateY.value = withTiming(0, { duration: 200, easing: EASE_STANDARD });
            labelOpacity.value = withTiming(1, { duration: 200, easing: EASE_STANDARD });
        }

        const timer = setTimeout(() => onDismiss(), 3000);
        return () => clearTimeout(timer);
        // Fire once per mount — the screen re-mounts it via a key each finish.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const animatedPathProps = useAnimatedProps(() => ({
        strokeDashoffset: strokeDashoffset.value,
    }));

    const checkWrapStyle = useAnimatedStyle(() => ({
        opacity: checkOpacity.value,
    }));

    const labelStyle = useAnimatedStyle(() => ({
        opacity: labelOpacity.value,
        transform: [{ translateY: labelTranslateY.value }],
    }));

    return (
        <View
            className="absolute inset-0 items-center justify-center px-8"
            style={{ backgroundColor: 'rgba(11, 11, 12, 0.86)' }}
            accessibilityRole="alert"
            accessibilityLabel="Entry saved"
            accessibilityLiveRegion="assertive"
        >
            <Pressable
                className="absolute inset-0"
                accessibilityRole="button"
                accessibilityLabel="Dismiss"
                onPress={onDismiss}
            />

            <View className="items-center gap-4" pointerEvents="none">
                <Animated.View style={checkWrapStyle}>
                    <Svg width={64} height={64} viewBox="0 0 64 64" fill="none">
                        <AnimatedPath
                            d={CHECK_PATH}
                            stroke={MOTION_COLORS.ink}
                            strokeWidth={2.25}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeDasharray={CHECK_PATH_LENGTH}
                            animatedProps={animatedPathProps}
                        />
                    </Svg>
                </Animated.View>

                <Animated.View style={labelStyle}>
                    <Text
                        style={{
                            textAlign: 'center',
                            fontFamily: 'PlusJakartaSansSemiBold',
                            fontSize: 13,
                            letterSpacing: 2.2,
                            color: MOTION_COLORS.ink,
                        }}
                    >
                        ENTRY SAVED
                    </Text>
                </Animated.View>
            </View>
        </View>
    );
}