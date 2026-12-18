import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
    runOnJS,
    useAnimatedStyle,
    useReducedMotion,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated';

import { EASE_STANDARD, MOTION_COLORS } from '@/constants/motion';
import { BLACKROSE_PALETTE } from '@/constants/theme';
import { useColorScheme } from '@/hooks/theme/use-color-scheme';
import { useTodayCardPress } from '@/hooks/today/useTodayCardPress';
import type { Intention } from '@/services/intentions/intentionsStorage.types';

interface MyIntentionsSectionProps {
    intentions: Intention[];
    onAdd: () => void;
    onSelect: (intention: Intention) => void;
    onHide?: () => void;
}

interface IntentionCardProps {
    intention?: Intention;
    onPress: () => void;
}

function IntentionCard({ intention, onPress }: IntentionCardProps) {
    const isDark = useColorScheme() === 'dark';
    const palette = isDark ? BLACKROSE_PALETTE.dark : BLACKROSE_PALETTE.light;
    const pressedSurface = isDark ? MOTION_COLORS.surfacePressed : palette.surface2;
    const { pressed, scaleStyle, pressProps } = useTodayCardPress(onPress);
    const backgroundColor = pressed ? pressedSurface : palette.surface;

    return (
        <View style={styles.column}>
            <Animated.View style={scaleStyle}>
                <View style={[styles.frame, { backgroundColor, borderColor: palette.hairlineSubtle }]}>
                    <Pressable
                        {...pressProps}
                        accessibilityRole="button"
                        accessibilityLabel={intention ? `Open intention ${intention.title}` : 'Add an intention'}
                        testID={intention ? `intention-card-${intention.id}` : 'intention-add'}
                        style={intention ? styles.intention : styles.invitation}
                    >
                        {intention ? (
                            <>
                                <Ionicons name="flag-outline" size={21} color={palette.accent} />
                                <Text numberOfLines={2} style={[styles.title, { color: palette.text }]}>
                                    {intention.title}
                                </Text>
                            </>
                        ) : (
                            <>
                                <View style={[styles.addIcon, { backgroundColor: palette.bg }]}>
                                    <Ionicons name="add" size={22} color={palette.accent} />
                                </View>
                                <View style={styles.copy}>
                                    <Text style={[styles.title, { color: palette.text }]}>Add an intention</Text>
                                    <Text style={[styles.hint, { color: palette.text2 }]}>
                                        What do you want to make time for?
                                    </Text>
                                </View>
                                <Ionicons name="chevron-forward" size={17} color={palette.text2} />
                            </>
                        )}
                    </Pressable>
                </View>
            </Animated.View>
        </View>
    );
}

export function MyIntentionsSection({
    intentions,
    onAdd,
    onSelect,
    onHide,
}: MyIntentionsSectionProps) {
    const palette = useColorScheme() === 'dark' ? BLACKROSE_PALETTE.dark : BLACKROSE_PALETTE.light;
    const reducedMotion = useReducedMotion();
    const [hidden, setHidden] = useState(false);
    const [isDismissing, setIsDismissing] = useState(false);
    const progress = useSharedValue(1);
    const contentHeight = useSharedValue(0);

    const rows = useMemo(() => {
        const pairs: Intention[][] = [];
        for (let i = 0; i < intentions.length; i += 2) {
            pairs.push(intentions.slice(i, i + 2));
        }
        return pairs;
    }, [intentions]);

    const exitStyle = useAnimatedStyle(() => ({
        opacity: progress.value,
        overflow: 'hidden',
        height: progress.value < 1 ? contentHeight.value * progress.value : undefined,
    }));

    const finishHide = () => {
        setHidden(true);
        onHide?.();
    };

    const handleHide = () => {
        if (isDismissing) return;
        if (reducedMotion) return finishHide();
        setIsDismissing(true);
        progress.value = withTiming(0, { duration: 170, easing: EASE_STANDARD }, (finished) => {
            if (finished) runOnJS(finishHide)();
        });
    };

    if (hidden) return null;

    return (
        <View
            style={styles.section}
            pointerEvents={isDismissing ? 'none' : 'auto'}
            testID="my-intentions-section"
        >
            <Animated.View style={exitStyle}>
                <View
                    style={styles.inner}
                    onLayout={({ nativeEvent }) => { contentHeight.value = nativeEvent.layout.height; }}
                >
                    <View style={styles.heading}>
                        <Text style={[styles.caption, { color: palette.text2 }]}>My intentions</Text>
                        <Pressable
                            onPress={handleHide}
                            hitSlop={10}
                            accessibilityRole="button"
                            accessibilityLabel="Hide my intentions"
                            testID="my-intentions-hide-button"
                            style={styles.close}
                        >
                            <Ionicons name="close" size={18} color={palette.text2} />
                        </Pressable>
                    </View>
                    <View style={styles.grid}>
                        {rows.length === 0 && (
                            <View style={styles.row}>
                                <IntentionCard onPress={onAdd} />
                            </View>
                        )}
                        {rows.map((row) => (
                            <View key={row[0].id} style={styles.row}>
                                {row.map((intention) => (
                                    <IntentionCard
                                        key={intention.id}
                                        intention={intention}
                                        onPress={() => onSelect(intention)}
                                    />
                                ))}
                            </View>
                        ))}
                    </View>
                </View>
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    section: { width: '100%' },
    inner: { width: '100%', paddingHorizontal: 16, gap: 12 },
    heading: { minHeight: 24, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32 },
    caption: { fontSize: 14, fontFamily: 'PlusJakartaSansMedium', textAlign: 'center' },
    close: {
        position: 'absolute',
        right: 0,
        top: 0,
        bottom: 0,
        width: 28,
        alignItems: 'center',
        justifyContent: 'center',
    },
    grid: { gap: 10 },
    row: { flexDirection: 'row', gap: 10 },
    column: { flex: 1 },
    frame: { width: '100%', borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
    intention: { minHeight: 112, padding: 16, gap: 12, justifyContent: 'space-between' },
    invitation: { flexDirection: 'row', alignItems: 'center', minHeight: 88, padding: 16, gap: 12 },
    addIcon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
    copy: { flex: 1, gap: 4 },
    title: { fontSize: 15, lineHeight: 20, fontFamily: 'PlusJakartaSansSemiBold' },
    hint: { fontSize: 13, lineHeight: 18, fontFamily: 'PlusJakartaSansRegular' },
});
