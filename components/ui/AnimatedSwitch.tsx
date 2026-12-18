import React from 'react';
import { AccessibilityProps, Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    ReduceMotion,
} from 'react-native-reanimated';
import { useColorScheme } from '@/hooks/use-color-scheme';
import * as Haptics from 'expo-haptics';

const TRACK_WIDTH = 52;
const TRACK_HEIGHT = 30;
const THUMB_INSET = 3;
const THUMB_SIZE = TRACK_HEIGHT - 2 * THUMB_INSET;
const TRAVEL = TRACK_WIDTH - THUMB_SIZE - 2 * THUMB_INSET;

const SPRING_CONFIG = {
    damping: 22,
    stiffness: 280,
    mass: 0.8,
    reduceMotion: ReduceMotion.System,
};

interface AnimatedSwitchProps extends AccessibilityProps {
    value: boolean;
    onValueChange: (value: boolean) => void;
    disabled?: boolean;
    thumbColor?: string;
    trackColorOn?: string;
    trackColorOff?: string;
    testID?: string;
}

export function AnimatedSwitch({
    value,
    onValueChange,
    disabled = false,
    thumbColor = '#FFFFFF',
    trackColorOn,
    trackColorOff,
    testID,
    accessibilityLabel,
    accessibilityState,
    ...accessibilityProps
}: AnimatedSwitchProps) {
    const isDark = useColorScheme() === 'dark';
    const translateX = useSharedValue(value ? TRAVEL : 0);
    const trackBg = useSharedValue(value ? (trackColorOn ?? (isDark ? '#10B981' : '#059669')) : (trackColorOff ?? '#D1D5DB'));

    React.useEffect(() => {
        translateX.value = withSpring(value ? TRAVEL : 0, SPRING_CONFIG);
        trackBg.value = withSpring(value ? (trackColorOn ?? (isDark ? '#10B981' : '#059669')) : (trackColorOff ?? '#D1D5DB'), SPRING_CONFIG);
    }, [value, trackColorOn, trackColorOff, isDark, trackBg, translateX]);

    const triggerHaptic = () => {
        'worklet';
        if (Platform.OS === 'web') return;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    };

    const handlePress = () => {
        if (disabled) return;
        const nextValue = !value;
        onValueChange(nextValue);
        triggerHaptic();
    };

    const animatedTrackStyle = useAnimatedStyle(() => ({
        backgroundColor: trackBg.value,
    }));

    const animatedThumbStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: translateX.value }],
    }));

    return (
        <Pressable
            onPress={handlePress}
            disabled={disabled}
            accessibilityRole="switch"
            aria-checked={value}
            accessibilityState={{ checked: value, disabled, ...accessibilityState }}
            accessibilityLabel={accessibilityLabel}
            testID={testID}
            hitSlop={8}
            android_ripple={disabled ? undefined : { color: 'rgba(0,0,0,0.1)', borderless: true, radius: 24 }}
            {...accessibilityProps}
        >
            <View style={styles.trackContainer}>
                <View style={styles.track}>
                    <Animated.View style={animatedTrackStyle}>
                        <View style={styles.trackContainer} />
                    </Animated.View>
                </View>
                <View style={{ position: 'absolute', top: THUMB_INSET, left: THUMB_INSET }}>
                    <Animated.View style={animatedThumbStyle}>
                        <View style={[styles.thumbInner, { backgroundColor: thumbColor }]} />
                    </Animated.View>
                </View>
            </View>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    trackContainer: {
        width: TRACK_WIDTH,
        height: TRACK_HEIGHT,
        borderRadius: TRACK_HEIGHT / 2,
        position: 'relative',
    },
    track: {
        ...StyleSheet.absoluteFillObject,
        borderRadius: TRACK_HEIGHT / 2,
        overflow: 'hidden',
    },
    thumbInner: {
        width: THUMB_SIZE,
        height: THUMB_SIZE,
        borderRadius: THUMB_SIZE / 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 4,
        shadowOpacity: 0.2,
        elevation: 3,
    },
});