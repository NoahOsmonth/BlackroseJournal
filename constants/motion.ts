import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Easing } from 'react-native-reanimated';

export const SPRING_DETENT = {
    stiffness: 420,
    damping: 38,
    mass: 0.9,
} as const;

export const SPRING_SETTLE = {
    stiffness: 280,
    damping: 32,
    mass: 1.0,
} as const;

export const EASE_STANDARD = Easing.bezier(0.22, 1, 0.36, 1);
export const EASE_LINEAR = Easing.linear;
export const EASE_CYCLE = Easing.inOut(Easing.sin);

export const MOTION_COLORS = {
    ai: '#8AB4C9',
    primary: '#DCDCDC',
    ink: '#E1E3DE',
    streak: '#FFA500',
    surface: '#1E1E20',
    surfacePressed: '#242427',
} as const;

export function triggerHaptic(type: 'light' | 'medium' | 'success'): void {
    if (Platform.OS === 'web') return;
    if (type === 'success') {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else if (type === 'medium') {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } else {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
}
