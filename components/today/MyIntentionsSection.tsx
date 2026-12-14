import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useReducedMotion,
    useSharedValue,
    withSpring,
    withTiming,
} from 'react-native-reanimated';

import {
    EASE_STANDARD,
    MOTION_COLORS,
    SPRING_DETENT,
    triggerHaptic,
} from '@/constants/motion';
import { BLACKROSE_PALETTE } from '@/constants/theme';
import { useColorScheme } from '@/hooks/theme/use-color-scheme';
import { Intention } from '@/services/intentions/intentionsStorage.types';

const FALLBACK_INTENTION_TITLE = 'Aligned With My Goals';
const CLOSE_ICON_DARK = '#6C6D6C';

interface MyIntentionsSectionProps {
    intentions: Intention[];
    onAdd: () => void;
    onSelect: (intention: Intention) => void;
    onHide?: () => void;
}

interface CardItem {
    id: string;
    title: string;
    intention?: Intention;
}

interface IntentionCardProps {
    item: CardItem;
    onPress: () => void;
    baseSurface: string;
    pressedSurface: string;
    borderColor: string;
    textColor: string;
}

function IntentionCard({
    item,
    onPress,
    baseSurface,
    pressedSurface,
    borderColor,
    textColor,
}: IntentionCardProps) {
    const reducedMotion = useReducedMotion();
    const [isPressed, setIsPressed] = useState(false);
    const scale = useSharedValue(1);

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

    return (
        <View style={{ flex: 1 }}>
            <Animated.View style={cardScaleStyle}>
                <View
                    style={{
                        width: '100%',
                        minHeight: 112,
                        borderRadius: 16,
                        overflow: 'hidden',
                        borderWidth: 1,
                        borderColor,
                        backgroundColor: isPressed ? pressedSurface : baseSurface,
                    }}
                >
                    <Pressable
                        onPress={onPress}
                        onPressIn={handlePressIn}
                        onPressOut={handlePressOut}
                        accessibilityRole="button"
                        accessibilityLabel={
                            item.intention
                                ? `Open intention ${item.title}`
                                : `Add intention: ${item.title}`
                        }
                        testID={`intention-card-${item.id}`}
                        style={{
                            flex: 1,
                            minHeight: 112,
                            padding: 16,
                            justifyContent: 'space-between',
                        }}
                    >
                        <Text style={{ fontSize: 22, lineHeight: 26 }}>🎯</Text>
                        <Text
                            numberOfLines={2}
                            style={{
                                marginTop: 12,
                                fontSize: 15,
                                lineHeight: 20,
                                fontFamily: 'PlusJakartaSansMedium',
                                color: textColor,
                            }}
                        >
                            {item.title}
                        </Text>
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
    const isDark = useColorScheme() === 'dark';
    const palette = isDark ? BLACKROSE_PALETTE.dark : BLACKROSE_PALETTE.light;
    const closeColor = isDark ? CLOSE_ICON_DARK : palette.text2;
    const baseSurface = isDark ? MOTION_COLORS.surface : palette.surface;
    const pressedSurface = isDark ? MOTION_COLORS.surfacePressed : palette.surface;
    const borderColor = isDark ? '#24273A' : palette.hairline;

    const reducedMotion = useReducedMotion();
    const [hidden, setHidden] = useState(false);
    const [isDismissing, setIsDismissing] = useState(false);
    const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const exitOpacity = useSharedValue(1);
    const exitTranslateY = useSharedValue(0);

    useEffect(() => {
        return () => {
            if (hideTimerRef.current) {
                clearTimeout(hideTimerRef.current);
            }
        };
    }, []);

    const rows = useMemo<CardItem[][]>(() => {
        const items: CardItem[] =
            intentions.length > 0
                ? intentions.map((intention) => ({
                      id: intention.id,
                      title: intention.title,
                      intention,
                  }))
                : [{ id: 'fallback-aligned-goals', title: FALLBACK_INTENTION_TITLE }];
        const paired: CardItem[][] = [];
        for (let i = 0; i < items.length; i += 2) {
            paired.push(items.slice(i, i + 2));
        }
        return paired;
    }, [intentions]);

    const cardsExitStyle = useAnimatedStyle(() => ({
        opacity: exitOpacity.value,
        transform: [{ translateY: exitTranslateY.value }],
    }));

    if (hidden) {
        return null;
    }

    const handleHide = () => {
        if (isDismissing) return;
        setIsDismissing(true);
        const duration = reducedMotion ? 120 : 140;
        exitOpacity.value = withTiming(0, {
            duration,
            easing: EASE_STANDARD,
        });
        if (!reducedMotion) {
            exitTranslateY.value = withTiming(-6, {
                duration: 140,
                easing: EASE_STANDARD,
            });
        }
        hideTimerRef.current = setTimeout(() => {
            setHidden(true);
            onHide?.();
        }, duration);
    };

    return (
        <View
            style={{ width: '100%' }}
            pointerEvents={isDismissing ? 'none' : 'auto'}
            testID="my-intentions-section"
        >
            <Animated.View style={cardsExitStyle}>
                <View style={{ width: '100%', paddingHorizontal: 16, gap: 12 }}>
                    <View
                        style={{
                            height: 24,
                            justifyContent: 'center',
                            alignItems: 'center',
                            position: 'relative',
                        }}
                    >
                        <Text
                            style={{
                                fontSize: 14,
                                fontFamily: 'PlusJakartaSansMedium',
                                color: palette.textMuted,
                                textAlign: 'center',
                            }}
                        >
                            My intentions
                        </Text>

                        <Pressable
                            onPress={handleHide}
                            hitSlop={10}
                            accessibilityRole="button"
                            accessibilityLabel="Hide my intentions"
                            testID="my-intentions-hide-button"
                            style={{
                                position: 'absolute',
                                right: 4,
                                top: 0,
                                bottom: 0,
                                justifyContent: 'center',
                                alignItems: 'center',
                                paddingHorizontal: 4,
                            }}
                        >
                            <Ionicons name="close" size={18} color={closeColor} />
                        </Pressable>
                    </View>
                    <View style={{ gap: 8 }}>
                        {rows.map((row, rowIndex) => (
                            <View
                                key={`row-${rowIndex}`}
                                style={{ flexDirection: 'row', gap: 8 }}
                            >
                                {row.map((item) => (
                                    <IntentionCard
                                        key={item.id}
                                        item={item}
                                        onPress={() =>
                                            item.intention ? onSelect(item.intention) : onAdd()
                                        }
                                        baseSurface={baseSurface}
                                        pressedSurface={pressedSurface}
                                        borderColor={borderColor}
                                        textColor={palette.text}
                                    />
                                ))}
                                {row.length === 1 ? <View style={{ flex: 1 }} /> : null}
                            </View>
                        ))}
                    </View>
                </View>
            </Animated.View>
        </View>
    );
}
