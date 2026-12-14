import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, {
    cancelAnimation,
    useAnimatedStyle,
    useReducedMotion,
    useSharedValue,
    withRepeat,
    withTiming,
} from 'react-native-reanimated';

import { EASE_CYCLE, MOTION_COLORS } from '@/constants/motion';

interface TypingIndicatorProps {
    colorClassName?: string;
    sizeClassName?: string;
    /** Optional uppercase caption next to the baseline rule (concept: “THINKING”). */
    label?: string;
}

/**
 * Quiet 1.5px × 28px slate-blue baseline rule indicating the companion is
 * working. Oscillates gently in opacity over a 1600ms cycle, or holds static
 * 0.55 opacity under Reduce Motion.
 */
export function TypingIndicator({
    label,
}: TypingIndicatorProps) {
    const reducedMotion = useReducedMotion();
    const opacity = useSharedValue(reducedMotion ? 0.55 : 0.25);

    useEffect(() => {
        if (reducedMotion) {
            cancelAnimation(opacity);
            opacity.value = 0.55;
            return;
        }
        opacity.value = 0.25;
        opacity.value = withRepeat(
            withTiming(0.85, { duration: 800, easing: EASE_CYCLE }),
            -1,
            true
        );

        return () => {
            cancelAnimation(opacity);
        };
    }, [opacity, reducedMotion]);

    const ruleStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
    }));

    return (
        <View
            accessibilityLabel="AI typing indicator"
            accessibilityRole="text"
            className="flex-row items-center"
        >
            <Animated.View style={ruleStyle}>
                <View
                    style={{
                        width: 28,
                        height: 1.5,
                        borderRadius: 1,
                        backgroundColor: MOTION_COLORS.ai,
                    }}
                />
            </Animated.View>
            {label ? (
                <Text className="ml-2 text-[11px] uppercase tracking-[1.5px] text-text-secondary-light dark:text-text-secondary-dark">
                    {label}
                </Text>
            ) : null}
        </View>
    );
}
