import React, { useEffect, useRef } from 'react';
import {
    NativeScrollEvent,
    NativeSyntheticEvent,
    Pressable,
    ScrollView,
    Text,
    View,
} from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import Animated, {
    useAnimatedStyle,
    useReducedMotion,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated';

import { EASE_STANDARD, MOTION_COLORS } from '@/constants/motion';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useThemeSettings } from '@/hooks/useThemeSettings';
import type { Message } from '@/services/ai/ai';
import type { StreamingMessage } from '@/features/chat';
import { AgentToolActivity } from '@/components/ai/AgentToolActivity';
import { InlineTypingInput, InlineTypingInputRef } from '@/components/InlineTypingInput';
import { TypingIndicator } from '@/components/ui/TypingIndicator';
import { IntentionChatMessage } from './IntentionChatMessage';

interface IntentionChatBodyProps {
    readonly scrollViewRef: React.RefObject<ScrollView | null>;
    readonly inputRef: React.Ref<InlineTypingInputRef>;
    readonly flowLabel: string;
    readonly headerDate: string;
    readonly messages: readonly Message[];
    readonly streamingMessage: StreamingMessage | null;
    readonly isLoading: boolean;
    readonly feedback: Record<string, 'up' | 'down'>;
    readonly onSubmitInput: (text: string) => void;
    readonly onInputTextChange: (text: string) => void;
    readonly onSettingsPress: () => void;
    readonly onPlay: (text: string) => void;
    readonly onCopy: (text: string) => void;
    readonly onShare: (text: string) => void;
    readonly onThumb: (id: string, value: 'up' | 'down') => void;
    /** The "Show thinking" switch — false hides reasoning + tool calls. */
    readonly showThinking?: boolean;
    /** Tapping the writing slip asks the transcript to come to its end. */
    readonly onInputFocus?: () => void;
    readonly onScroll?: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
    readonly onContentSizeChange?: () => void;
}

function StreamingAssistantBlock({
    content,
    isStreaming,
    streamingTextColor,
}: {
    content: string;
    isStreaming: boolean;
    streamingTextColor: string;
}) {
    const reducedMotion = useReducedMotion();
    const wasStreamingRef = useRef(isStreaming);

    const railScaleY = useSharedValue(isStreaming ? (reducedMotion ? 1 : 0) : 0);
    const railOpacity = useSharedValue(isStreaming ? (reducedMotion ? 0.55 : 1) : 0);
    const enterOpacity = useSharedValue(0);
    const enterTranslateY = useSharedValue(reducedMotion ? 0 : 4);

    useEffect(() => {
        if (reducedMotion) {
            enterTranslateY.value = 0;
            enterOpacity.value = withTiming(1, { duration: 120, easing: EASE_STANDARD });
            return;
        }
        enterTranslateY.value = withTiming(0, { duration: 140, easing: EASE_STANDARD });
        enterOpacity.value = withTiming(1, { duration: 140, easing: EASE_STANDARD });
    }, [enterOpacity, enterTranslateY, reducedMotion]);

    useEffect(() => {
        if (isStreaming) {
            wasStreamingRef.current = true;
            if (reducedMotion) {
                railScaleY.value = 1;
                railOpacity.value = withTiming(0.55, { duration: 120, easing: EASE_STANDARD });
                return;
            }
            railOpacity.value = 1;
            railScaleY.value = withTiming(1, { duration: 220, easing: EASE_STANDARD });
            return;
        }
        if (wasStreamingRef.current) {
            railOpacity.value = withTiming(0, {
                duration: reducedMotion ? 120 : 260,
                easing: EASE_STANDARD,
            });
        }
    }, [isStreaming, railOpacity, railScaleY, reducedMotion]);

    const railStyle = useAnimatedStyle(() => ({
        opacity: railOpacity.value,
        transform: [{ scaleY: railScaleY.value }],
    }));

    const enterStyle = useAnimatedStyle(() => ({
        opacity: enterOpacity.value,
        transform: [{ translateY: enterTranslateY.value }],
    }));

    return (
        <View style={{ width: '100%', position: 'relative' }}>
            <Animated.View style={enterStyle}>
                <View
                    pointerEvents="none"
                    style={{
                        position: 'absolute',
                        left: -8,
                        top: 2,
                        bottom: 2,
                        width: 1.5,
                    }}
                >
                    <Animated.View style={railStyle}>
                        <View
                            style={{
                                width: 1.5,
                                height: '100%',
                                borderRadius: 1,
                                backgroundColor: MOTION_COLORS.ai,
                            }}
                        />
                    </Animated.View>
                </View>
                <View className="w-full">
                    <Text
                        className="text-[16.5px]"
                        style={{
                            color: streamingTextColor,
                            fontFamily: 'PlusJakartaSansRegular',
                            lineHeight: 25,
                        }}
                    >
                        {content}
                    </Text>
                </View>
            </Animated.View>
        </View>
    );
}

export function IntentionChatBody({
    scrollViewRef,
    inputRef,
    flowLabel,
    headerDate,
    messages,
    streamingMessage,
    isLoading,
    feedback,
    onSubmitInput,
    onInputTextChange,
    onSettingsPress,
    onPlay,
    onCopy,
    onShare,
    onThumb,
    showThinking = true,
    onInputFocus,
    onScroll,
    onContentSizeChange,
}: IntentionChatBodyProps) {
    const colorScheme = useColorScheme();
    const { colorTheme } = useThemeSettings();
    const isDark = colorScheme === 'dark';
    const colors = colorTheme.colors;
    const settingsIconColor = isDark ? colors.secondaryTextDark : colors.secondaryTextLight;
    const metadataTextColor = isDark ? colors.secondaryTextDark : colors.secondaryTextLight;
    const streamingTextColor = isDark ? colors.chatAiTextDark : colors.chatAiTextLight;

    return (
        <ScrollView
            ref={scrollViewRef}
            className="flex-1 px-4 pt-4 pb-6"
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            onScroll={onScroll}
            scrollEventThrottle={80}
            onContentSizeChange={onContentSizeChange}
        >
            <View className="mb-5 flex-row items-center gap-2">
                <Text
                    className="text-[11.5px] uppercase tracking-[1.5px]"
                    style={{
                        fontFamily: 'PlusJakartaSansMedium',
                        color: metadataTextColor,
                    }}
                >
                    {flowLabel} · {headerDate}
                </Text>
                <Pressable
                    onPress={onSettingsPress}
                    accessibilityLabel="Open persona settings"
                    hitSlop={8}
                >
                    <MaterialIcons name="settings" size={14} color={settingsIconColor} />
                </Pressable>
            </View>

            <View className="gap-5">
                {messages.map((message) => (
                    <IntentionChatMessage
                        key={message.id}
                        message={message}
                        feedback={feedback[message.id]}
                        onPlay={onPlay}
                        onCopy={onCopy}
                        onShare={onShare}
                        onThumb={onThumb}
                        showThinking={showThinking}
                    />
                ))}

                {showThinking
                    && (!!streamingMessage?.toolActivity?.length
                        || !!streamingMessage?.statusLines?.length
                        || !!streamingMessage?.reasoning?.trim()) && (
                    <AgentToolActivity
                        toolActivity={streamingMessage?.toolActivity ?? []}
                        statusLines={streamingMessage?.statusLines}
                        reasoning={streamingMessage?.reasoning}
                        isStreaming
                    />
                )}

                {streamingMessage && streamingMessage.content.length > 0 && (
                    <StreamingAssistantBlock
                        content={streamingMessage.content}
                        isStreaming={isLoading}
                        streamingTextColor={streamingTextColor}
                    />
                )}

                {/* The streaming placeholder is created with empty content before
                    the first token arrives, so gate on content rather than on the
                    message's existence — otherwise this never shows. Show the
                    bare typing indicator only when no tool timeline is visible. */}
                {isLoading
                    && !streamingMessage?.content
                    && (!showThinking || (!streamingMessage?.toolActivity?.length
                        && !streamingMessage?.statusLines?.length)) && (
                    <View accessibilityLabel="Blackrose is thinking">
                        <TypingIndicator label="Thinking" />
                    </View>
                )}

                {/* The writing slip is part of the transcript, exactly as on the
                    journal chat: your line joins the flow, the verbs wait below. */}
                <InlineTypingInput
                    ref={inputRef}
                    onSubmit={onSubmitInput}
                    onTextChange={onInputTextChange}
                    onFocusChange={(focused) => { if (focused) onInputFocus?.(); }}
                    disabled={isLoading}
                />
            </View>

        </ScrollView>
    );
}
