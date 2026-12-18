import { useState } from 'react';
import {
    useAnimatedStyle,
    useReducedMotion,
    useSharedValue,
    withSpring,
    withTiming,
} from 'react-native-reanimated';

import { EASE_STANDARD, SPRING_DETENT, triggerHaptic } from '@/constants/motion';

/** Keep the press response consistent without buzzing when a touch becomes a scroll. */
export function useTodayCardPress(onPress: () => void) {
    const reducedMotion = useReducedMotion();
    const [pressed, setPressed] = useState(false);
    const scale = useSharedValue(1);
    const scaleStyle = useAnimatedStyle(() => ({
        transform: [{ scale: reducedMotion ? 1 : scale.value }],
    }));

    const pressProps = {
        onPressIn() {
            setPressed(true);
            if (!reducedMotion) {
                scale.value = withTiming(0.98, { duration: 90, easing: EASE_STANDARD });
            }
        },
        onPressOut() {
            setPressed(false);
            if (!reducedMotion) scale.value = withSpring(1, SPRING_DETENT);
        },
        onPress() {
            triggerHaptic('light');
            onPress();
        },
    };

    return { pressed, scaleStyle, pressProps };
}
