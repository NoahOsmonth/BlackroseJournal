import React, { useEffect, useRef } from 'react';
import { Pressable, Text, View } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import Animated, {
    cancelAnimation,
    useAnimatedStyle,
    useReducedMotion,
    useSharedValue,
    withSequence,
    withSpring,
    withTiming,
} from 'react-native-reanimated';

import { journalPage } from '@/components/chat/journalPage';
import { LoadingBar } from '@/components/ui/LoadingBar';
import { LoadingStatus } from '@/components/ui/LoadingStatus';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { BLACKROSE_PALETTE } from '@/constants/theme';
import {
    EASE_STANDARD,
    SPRING_DETENT,
    triggerHaptic,
} from '@/constants/motion';

interface FooterActionsProps {
    journal?: boolean;
    onGoDeeper: () => void;
    onFinishEntry?: () => void;
    disabled?: boolean;
    canGoDeeper?: boolean;
    canFinish?: boolean;
    isSaving?: boolean;
    savingLabel?: string;
    /** Generation in flight: the primary verb becomes Stop, like Pi/Cursor. */
    isStreaming?: boolean;
    onStop?: () => void;
}

/**
 * The chat footer's verb row, per the reference composer: an outline "Finish
 * entry" beside a filled "Go deeper". The filled verb is the one gesture the
 * sitting is built around, so it carries the only solid fill in the transcript.
 * While a turn streams the same slot becomes Stop — the writer never has to
 * hunt for a cancel control in a second row.
 */
export function FooterActions({
    journal = false,
    onGoDeeper,
    onFinishEntry,
    disabled = false,
    canGoDeeper = false,
    canFinish = false,
    isSaving = false,
    savingLabel = 'Saving your entry',
    isStreaming = false,
    onStop,
}: FooterActionsProps) {
    const isDark = useColorScheme() === 'dark';
    const reducedMotion = useReducedMotion();
    const goDeeperDisabled = disabled || !canGoDeeper;
    const finishEntryDisabled = disabled || !canFinish || !onFinishEntry || isSaving;
    const showStop = isStreaming && Boolean(onStop);
    const primaryDisabled = showStop ? false : goDeeperDisabled;

    const finishScale = useSharedValue(1);
    const primaryScale = useSharedValue(1);
    const slotTranslateY = useSharedValue(0);
    const slotOpacity = useSharedValue(1);
    const savingScaleX = useSharedValue(0);
    const savingOpacity = useSharedValue(0);
    const prevShowStopRef = useRef(showStop);

    useEffect(() => {
        if (prevShowStopRef.current === showStop) return;
        prevShowStopRef.current = showStop;
        if (reducedMotion) {
            slotTranslateY.value = 0;
            slotOpacity.value = 0;
            slotOpacity.value = withTiming(1, { duration: 120, easing: EASE_STANDARD });
            return;
        }
        slotTranslateY.value = showStop ? 10 : -10;
        slotOpacity.value = 0;
        slotTranslateY.value = withTiming(0, { duration: 140, easing: EASE_STANDARD });
        slotOpacity.value = withTiming(1, { duration: 140, easing: EASE_STANDARD });
    }, [reducedMotion, showStop, slotOpacity, slotTranslateY]);

    useEffect(() => {
        if (isSaving) {
            if (reducedMotion) {
                savingScaleX.value = 1;
                savingOpacity.value = withTiming(1, { duration: 120, easing: EASE_STANDARD });
                return;
            }
            savingOpacity.value = 1;
            savingScaleX.value = 0;
            savingScaleX.value = withSequence(
                withTiming(0.35, { duration: 240, easing: EASE_STANDARD }),
                withTiming(0.75, { duration: 240, easing: EASE_STANDARD }),
                withTiming(1.0, { duration: 240, easing: EASE_STANDARD })
            );
            return;
        }
        cancelAnimation(savingScaleX);
        savingOpacity.value = withTiming(0, { duration: 120, easing: EASE_STANDARD });
        savingScaleX.value = 0;
    }, [isSaving, reducedMotion, savingOpacity, savingScaleX]);

    const finishWrapStyle = useAnimatedStyle(() => ({
        transform: [{ scale: finishScale.value }],
    }));

    const primaryWrapStyle = useAnimatedStyle(() => ({
        transform: [{ scale: primaryScale.value }],
    }));

    const slotStyle = useAnimatedStyle(() => ({
        opacity: slotOpacity.value,
        transform: [{ translateY: slotTranslateY.value }],
    }));

    const savingHairlineStyle = useAnimatedStyle(() => ({
        opacity: savingOpacity.value,
        transform: [{ scaleX: savingScaleX.value }],
    }));

    const handleFinishPressIn = () => {
        if (finishEntryDisabled) return;
        triggerHaptic('medium');
        if (!reducedMotion) {
            finishScale.value = withTiming(0.96, { duration: 75, easing: EASE_STANDARD });
        }
    };

    const handleFinishPressOut = () => {
        if (!reducedMotion) {
            finishScale.value = withSpring(1, SPRING_DETENT);
        }
    };

    const handlePrimaryPressIn = () => {
        if (primaryDisabled) return;
        triggerHaptic('light');
        if (!reducedMotion) {
            primaryScale.value = withTiming(0.96, { duration: 75, easing: EASE_STANDARD });
        }
    };

    const handlePrimaryPressOut = () => {
        if (!reducedMotion) {
            primaryScale.value = withSpring(1, SPRING_DETENT);
        }
    };

    const palette = isDark ? BLACKROSE_PALETTE.dark : BLACKROSE_PALETTE.light;
    const page = journalPage(isDark);
    const outlineBorderColor = journal ? page.outline : palette.hairline;
    const outlineTextColor = journal ? (finishEntryDisabled ? page.secondary : page.ink) : palette.text;
    const stopColor = journal ? page.control : palette.roseMuted;
    const filledBgColor = showStop
        ? (journal ? page.paper : palette.surface)
        : (journal ? (primaryDisabled ? page.inactive : page.primary) : palette.text);
    const filledInkColor = showStop
        ? (journal ? page.control : palette.text)
        : (journal ? page.paper : palette.bg);
    const buttonShape = { minHeight: 46, paddingVertical: 10, borderRadius: journal ? 10 : 23 };

    return (
        <View style={{ gap: 12 }}>
            {isSaving ? (
                <View style={{ height: 1.5, width: '100%', overflow: 'hidden' }}>
                    <Animated.View style={savingHairlineStyle}>
                        <View
                            style={{
                                height: 1.5,
                                width: '100%',
                                backgroundColor: journal ? page.primary : palette.accent,
                            }}
                        />
                    </Animated.View>
                </View>
            ) : null}

            <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1 }}>
                    <Animated.View style={finishWrapStyle}>
                        <Pressable
                            onPress={onFinishEntry}
                            onPressIn={handleFinishPressIn}
                            onPressOut={handleFinishPressOut}
                            disabled={finishEntryDisabled}
                            accessibilityState={{ disabled: finishEntryDisabled }}
                            accessibilityRole="button"
                            accessibilityLabel={isSaving ? 'Finishing entry' : 'Finish entry'}
                            style={{
                                width: '100%',
                                ...buttonShape,
                                borderWidth: 1,
                                borderColor: outlineBorderColor,
                                backgroundColor: 'transparent',
                                alignItems: 'center',
                                justifyContent: 'center',
                                paddingHorizontal: 8,
                                opacity: !journal && finishEntryDisabled && !isSaving ? 0.45 : 1,
                            }}
                        >
                            {isSaving ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                                    <LoadingBar segmentCount={1} size="sm" tone="primary" accessibilityLabel="Finishing entry animation" />
                                    <Text
                                        style={{
                                            fontFamily: 'PlusJakartaSansSemiBold',
                                            fontSize: 15,
                                            color: outlineTextColor,
                                        }}
                                        numberOfLines={1} adjustsFontSizeToFit={journal}
                                    >
                                        Finishing
                                    </Text>
                                </View>
                            ) : (
                                <Text
                                    style={{
                                        textAlign: 'center',
                                        fontFamily: 'PlusJakartaSansSemiBold',
                                        fontSize: 15,
                                        color: outlineTextColor,
                                    }}
                                    numberOfLines={1} adjustsFontSizeToFit={journal}
                                >
                                    Finish entry
                                </Text>
                            )}
                        </Pressable>
                    </Animated.View>
                </View>

                <View style={{ flex: 1 }}>
                    <Animated.View style={primaryWrapStyle}>
                        <Pressable
                            onPress={showStop ? onStop : onGoDeeper}
                            onPressIn={handlePrimaryPressIn}
                            onPressOut={handlePrimaryPressOut}
                            disabled={primaryDisabled}
                            accessibilityRole="button"
                            accessibilityLabel={showStop ? 'Stop generating' : 'Go deeper'}
                            accessibilityState={{ disabled: primaryDisabled }}
                            style={{
                                width: '100%',
                                ...buttonShape,
                                borderWidth: showStop ? 1 : 0,
                                borderColor: showStop ? stopColor : 'transparent',
                                backgroundColor: filledBgColor,
                                alignItems: 'center',
                                justifyContent: 'center',
                                paddingHorizontal: 8,
                                opacity: !journal && primaryDisabled ? 0.56 : 1,
                                overflow: 'hidden',
                            }}
                        >
                            <View style={{ overflow: 'hidden', width: '100%', alignItems: 'center', justifyContent: 'center' }}>
                                <Animated.View style={slotStyle}>
                                    <View
                                        style={{
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: 8,
                                        }}
                                    >
                                        {showStop && (
                                            <MaterialIcons
                                                name="stop"
                                                size={16}
                                                color={stopColor}
                                                accessibilityElementsHidden
                                            />
                                        )}
                                        <Text
                                            style={{
                                                textAlign: 'center',
                                                fontFamily: 'PlusJakartaSansSemiBold',
                                                fontSize: 15,
                                                color: filledInkColor,
                                            }}
                                            numberOfLines={1} adjustsFontSizeToFit={journal}
                                        >
                                            {showStop ? 'Stop' : 'Go deeper'}
                                        </Text>
                                    </View>
                                </Animated.View>
                            </View>
                        </Pressable>
                    </Animated.View>
                </View>
            </View>

            {isSaving ? (
                <LoadingStatus
                    label={savingLabel}
                    detail="Keep this open for a moment — your words are safe."
                    compact
                />
            ) : null}
        </View>
    );
}
