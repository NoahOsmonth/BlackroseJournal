export function mockReanimated() {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { View } = require('react-native');

    return {
        __esModule: true,
        default: {
            View,
            createAnimatedComponent: (Component: unknown) => Component,
        },
        useSharedValue: (value: number) => ({ value }),
        useAnimatedProps: (factory: () => object) => factory(),
        useAnimatedStyle: (factory: () => object) => factory(),
        useReducedMotion: () => false,
        withTiming: (value: unknown) => value,
        withRepeat: (value: unknown) => value,
        withDelay: (_delay: unknown, value: unknown) => value,
        withSequence: (...values: unknown[]) => values.at(-1),
        withSpring: (value: unknown) => value,
        cancelAnimation: () => undefined,
        Easing: {
            inOut: (value: unknown) => value,
            ease: 0,
            linear: (value: number) => value,
            sin: Math.sin,
            bezier: () => (value: number) => value,
        },
        ReduceMotion: { System: 'system' },
        FadeIn: { duration: () => ({}) },
        FadeInDown: { duration: () => ({ springify: () => ({}) }) },
        FadeOutUp: { duration: () => ({}) },
    };
}
