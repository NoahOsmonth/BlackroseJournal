/**
 * Entry Reflection Screen
 * Shown immediately after finishing a journal entry.
 *
 * Presentation follows `black-rose-entry-reflection.png`: Close, a serif
 * “Your entry is saved.” hero, a bordered Reflection card carrying the rose
 * mark, the Helpful / Not quite pair, “Tell us more”, and one outline action.
 */

import { EntryReflectionSkeleton } from '@/components/entries/EntryReflectionSkeleton';
import { FinishBackgroundBanner } from '@/components/entries/FinishBackgroundBanner';
import { FeedbackCommentModal } from '@/components/intentions/FeedbackCommentModal';
import { RoseMark } from '@/components/ui/RoseMark';
import { StreamingText } from '@/components/ui/StreamingText';
import {
    EASE_STANDARD,
    MOTION_COLORS,
    SPRING_DETENT,
    triggerHaptic,
} from '@/constants/motion';
import { BLACKROSE_PALETTE } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useEntryReflection } from '@/hooks/useEntryReflection';
import type { AiFeedbackValue } from '@/services/feedback/feedbackStorage';
import { saveAiFeedback } from '@/services/feedback/feedbackStorage';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useReducedMotion,
    useSharedValue,
    withDelay,
    withSpring,
    withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

type EntryReflectionParams = {
    entryId?: string;
};

function UnmaskBlock({
    index,
    children,
}: {
    index: number;
    children: React.ReactNode;
}) {
    const reducedMotion = useReducedMotion();
    const opacity = useSharedValue(0);
    const translateY = useSharedValue(reducedMotion ? 0 : 10);

    useEffect(() => {
        const cappedIndex = Math.min(index, 4);
        const delayMs = reducedMotion ? 0 : cappedIndex * 60;
        if (reducedMotion) {
            translateY.value = 0;
            opacity.value = withTiming(1, { duration: 120, easing: EASE_STANDARD });
            return;
        }
        opacity.value = withDelay(
            delayMs,
            withTiming(1, { duration: 220, easing: EASE_STANDARD })
        );
        translateY.value = withDelay(
            delayMs,
            withTiming(0, { duration: 220, easing: EASE_STANDARD })
        );
    }, [index, opacity, reducedMotion, translateY]);

    const animatedStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
        transform: [{ translateY: translateY.value }],
    }));

    return <Animated.View style={animatedStyle}>{children}</Animated.View>;
}

function FeedbackThumbButton({
    label,
    accessibilityLabel,
    iconName,
    selected,
    dimmed,
    mutedColor,
    onPress,
}: {
    label: string;
    accessibilityLabel: string;
    iconName: keyof typeof MaterialIcons.glyphMap;
    selected: boolean;
    dimmed: boolean;
    mutedColor: string;
    onPress: () => void;
}) {
    const reducedMotion = useReducedMotion();
    const scale = useSharedValue(1);
    const opacity = useSharedValue(1);

    useEffect(() => {
        if (selected) {
            if (reducedMotion) {
                scale.value = 1;
                opacity.value = withTiming(1, { duration: 120, easing: EASE_STANDARD });
                return;
            }
            scale.value = 0.92;
            scale.value = withSpring(1, SPRING_DETENT);
            opacity.value = withTiming(1, { duration: 160, easing: EASE_STANDARD });
            return;
        }
        scale.value = 1;
        opacity.value = withTiming(dimmed ? 0.35 : 1, {
            duration: reducedMotion ? 120 : 180,
            easing: EASE_STANDARD,
        });
    }, [dimmed, opacity, reducedMotion, scale, selected]);

    const animStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
        transform: [{ scale: scale.value }],
    }));

    return (
        <View style={{ flex: 1 }}>
            <Animated.View style={animStyle}>
                <Pressable
                    onPress={onPress}
                    accessibilityRole="button"
                    accessibilityLabel={accessibilityLabel}
                    accessibilityState={{ selected }}
                    className="min-h-[56px] flex-1 flex-row items-center justify-center gap-2.5"
                >
                    <MaterialIcons
                        name={iconName}
                        size={20}
                        color={selected ? MOTION_COLORS.ai : mutedColor}
                    />
                    <Text className="font-sans-medium text-[15px] text-text-light dark:text-text-dark">
                        {label}
                    </Text>
                </Pressable>
            </Animated.View>
        </View>
    );
}

export default function EntryReflectionScreen() {
    const router = useRouter();
    const params = useLocalSearchParams<EntryReflectionParams>();
    const isDark = useColorScheme() === 'dark';
    const mutedColor = isDark ? BLACKROSE_PALETTE.dark.text2 : BLACKROSE_PALETTE.light.text2;
    const accentColor = isDark ? BLACKROSE_PALETTE.dark.accent : BLACKROSE_PALETTE.light.accent;
    const onAccentColor = isDark ? BLACKROSE_PALETTE.dark.onAccent : BLACKROSE_PALETTE.light.onAccent;
    const [feedbackValue, setFeedbackValue] = useState<AiFeedbackValue | null>(null);
    const [pendingFeedback, setPendingFeedback] = useState<{
        value: AiFeedbackValue;
        comment: string;
    } | null>(null);

    const entryId = useMemo(() => {
        const raw = params.entryId;
        return Array.isArray(raw) ? raw[0] : raw;
    }, [params.entryId]);

    const { data, isLoading, error, refresh } = useEntryReflection(entryId);
    // Instant completion runs before the screen reset effect in Reduce Motion.
    // Show the insight immediately instead of waiting on that animation signal.
    const [streamFinished, setReflectionStreamDone] = useState(false);
    const reflectionStreamDone = Boolean(useReducedMotion()) || streamFinished;

    useEffect(() => {
        setReflectionStreamDone(false);
    }, [data?.reflection]);

    // The reflection uses only the saved user messages. Memory/analysis completion
    // updates the banner, not the text; regenerating here would replay the card.
    const handleBack = () => {
        router.replace('/(tabs)/entries');
    };

    const handleOpenSuggestions = () => {
        router.push({ pathname: '/suggestions', params: { entryId } });
    };

    const handleContinue = () => {
        router.push({ pathname: '/streak-haiku', params: { entryId } });
    };

    const openFeedback = (value: AiFeedbackValue) => {
        triggerHaptic('light');
        setPendingFeedback({ value, comment: '' });
    };

    const activeThumb = feedbackValue ?? pendingFeedback?.value ?? null;

    const handleSaveFeedback = async () => {
        if (!pendingFeedback || !data) return;
        await saveAiFeedback({
            scope: 'journal',
            messageId: `entry-reflection-${entryId ?? 'current'}`,
            conversationId: entryId,
            value: pendingFeedback.value,
            comment: pendingFeedback.comment,
            messageContent: data.reflection,
        });
        setFeedbackValue(pendingFeedback.value);
        setPendingFeedback(null);
    };

    const canContinue = !isLoading && !error && Boolean(data);

    return (
        <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark">
            <View className="flex-1 max-w-md mx-auto w-full">
                <View className="min-h-[56px] flex-row items-center justify-end bg-surface-light px-5 dark:bg-surface-dark">
                    <Pressable
                        onPress={handleBack}
                        className="min-h-11 justify-center"
                        accessibilityRole="button"
                        accessibilityLabel="Back to entries"
                    >
                        <Text className="font-sans-medium text-[16px] text-text-light dark:text-text-dark">Close</Text>
                    </Pressable>
                </View>

                <FinishBackgroundBanner />

                <ScrollView
                    className="flex-1 px-5"
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingTop: 28, paddingBottom: 32 }}
                >
                    <Text className="font-sans-bold text-[32px] leading-[40px] text-text-light dark:text-text-dark">
                        Your entry is saved.
                    </Text>
                    <Text className="mt-2 font-sans text-[15px] leading-[22px] text-ink-2-light dark:text-ink-2-dark">
                        A private reflection is ready.
                    </Text>

                    {isLoading && <EntryReflectionSkeleton />}

                    {!isLoading && error && (
                        <View className="mt-7 rounded-[14px] bg-surface-light p-5 dark:bg-surface-dark">
                            <Text className="font-sans-semibold text-[16px] text-text-light dark:text-text-dark">
                                Couldn’t load reflection
                            </Text>
                            <Text className="mt-1.5 font-sans text-[14px] text-ink-2-light dark:text-ink-2-dark">
                                {error}
                            </Text>
                            <Pressable
                                onPress={() => void refresh()}
                                accessibilityRole="button"
                                accessibilityLabel="Try loading the reflection again"
                                className="mt-4 min-h-11 flex-row items-center justify-center gap-2 rounded-[10px] bg-bone-light active:opacity-80 dark:bg-bone-dark"
                            >
                                <MaterialIcons name="refresh" size={20} color={onAccentColor} />
                                <Text className="font-sans-semibold text-[15px] text-on-bone-light dark:text-on-bone-dark">
                                    Try again
                                </Text>
                            </Pressable>
                        </View>
                    )}

                    {!isLoading && !error && data && (
                        <>
                            <UnmaskBlock index={0}>
                                <View className="mt-7 rounded-[14px] bg-surface-light p-5 dark:bg-surface-dark">
                                    <View className="flex-row items-center gap-3">
                                        <RoseMark size={24} color={accentColor} strokeWidth={1.3} variant="sprig" />
                                        <Text className="font-sans-semibold text-[18px] text-text-light dark:text-text-dark">
                                            Reflection
                                        </Text>
                                    </View>

                                    <View className="mt-4 h-px bg-background-light dark:bg-background-dark" />

                                    <StreamingText
                                        text={data.reflection}
                                        charIntervalMs={16}
                                        charsPerTick={1}
                                        testID="reflection-streaming-text"
                                        cursorTestID="reflection-streaming-cursor"
                                        onComplete={() => setReflectionStreamDone(true)}
                                        className="mt-4 font-sans text-[17px] leading-[27px] text-text-light dark:text-text-dark"
                                    />
                                </View>
                            </UnmaskBlock>

                            <UnmaskBlock index={1}>
                                <View className="mt-4 flex-row overflow-hidden rounded-[14px] bg-surface-light dark:bg-surface-dark">
                                    <FeedbackThumbButton
                                        label="Helpful"
                                        accessibilityLabel="Thumbs up"
                                        iconName="thumb-up-off-alt"
                                        selected={activeThumb === 'up'}
                                        dimmed={activeThumb === 'down'}
                                        mutedColor={mutedColor}
                                        onPress={() => openFeedback('up')}
                                    />

                                    <View className="w-px bg-background-light dark:bg-background-dark" />

                                    <FeedbackThumbButton
                                        label="Not quite"
                                        accessibilityLabel="Thumbs down"
                                        iconName="thumb-down-off-alt"
                                        selected={activeThumb === 'down'}
                                        dimmed={activeThumb === 'up'}
                                        mutedColor={mutedColor}
                                        onPress={() => openFeedback('down')}
                                    />
                                </View>
                            </UnmaskBlock>

                            <UnmaskBlock index={2}>
                                <Pressable
                                    onPress={() => openFeedback(feedbackValue ?? 'up')}
                                    accessibilityRole="button"
                                    accessibilityLabel="Tell us more"
                                    className="mt-3 min-h-11 flex-row items-center justify-center gap-2 active:opacity-75"
                                >
                                    <MaterialIcons name="chat-bubble-outline" size={18} color={mutedColor} />
                                    <Text className="font-sans-medium text-[14px] text-ink-2-light dark:text-ink-2-dark">
                                        Tell us more
                                    </Text>
                                </Pressable>
                            </UnmaskBlock>

                            {data.keyInsight ? (
                                <UnmaskBlock index={3}>
                                    <View className="mt-6 gap-2">
                                        <Text className="font-sans-medium text-[13px] text-text-muted-light dark:text-text-muted-dark">
                                            Key insight
                                        </Text>
                                        <View className="rounded-[14px] bg-surface-light p-5 dark:bg-surface-dark">
                                            <StreamingText
                                                text={data.keyInsight}
                                                active={reflectionStreamDone}
                                                charIntervalMs={18}
                                                charsPerTick={1}
                                                testID="key-insight-streaming-text"
                                                cursorTestID="key-insight-streaming-cursor"
                                                className="font-sans text-[15px] leading-[24px] text-text-light dark:text-text-dark"
                                            />
                                        </View>
                                    </View>
                                </UnmaskBlock>
                            ) : null}

                            <UnmaskBlock index={data.keyInsight ? 4 : 3}>
                                <Pressable
                                    onPress={handleOpenSuggestions}
                                    accessibilityRole="button"
                                    accessibilityLabel="Open suggestions"
                                    className="mt-6 min-h-[64px] flex-row items-center justify-between rounded-[14px] bg-surface-light px-5 py-4 active:opacity-80 dark:bg-surface-dark"
                                >
                                    <View className="min-w-0 flex-1">
                                        <Text className="font-sans-semibold text-[16px] text-text-light dark:text-text-dark">
                                            Suggestions
                                        </Text>
                                        <Text className="mt-1 font-sans text-[13px] text-ink-2-light dark:text-ink-2-dark">
                                            Turn today’s reflection into a small habit.
                                        </Text>
                                    </View>
                                    <View className="flex-row items-center gap-1.5">
                                        <Text className="font-sans-medium text-[14px] text-ink-2-light dark:text-ink-2-dark">
                                            {data.suggestions.length}
                                        </Text>
                                        <MaterialIcons name="chevron-right" size={22} color={mutedColor} />
                                    </View>
                                </Pressable>
                            </UnmaskBlock>
                        </>
                    )}
                </ScrollView>

                <View className="px-5 py-4">
                    <Pressable
                        onPress={handleContinue}
                        disabled={!canContinue}
                        accessibilityRole="button"
                        accessibilityLabel="Continue"
                        accessibilityState={{ disabled: !canContinue }}
                        className={`min-h-[52px] flex-row items-center justify-center gap-2.5 rounded-[12px] ${
                            canContinue
                                ? 'bg-bone-light active:opacity-80 dark:bg-bone-dark'
                                : 'bg-surface-light opacity-50 dark:bg-surface-dark'
                        }`}
                    >
                        <MaterialIcons name="menu-book" size={20} color={canContinue ? onAccentColor : mutedColor} />
                        <Text
                            className={`font-sans-semibold text-[16px] ${
                                canContinue
                                    ? 'text-on-bone-light dark:text-on-bone-dark'
                                    : 'text-ink-2-light dark:text-ink-2-dark'
                            }`}
                        >
                            Continue
                        </Text>
                    </Pressable>
                </View>

                <FeedbackCommentModal
                    visible={pendingFeedback !== null}
                    value={pendingFeedback?.value ?? 'up'}
                    comment={pendingFeedback?.comment ?? ''}
                    onCommentChange={(comment) => setPendingFeedback((current) => (
                        current ? { ...current, comment } : current
                    ))}
                    onClose={() => setPendingFeedback(null)}
                    onSubmit={handleSaveFeedback}
                />
            </View>
        </SafeAreaView>
    );
}
