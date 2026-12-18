import React from 'react';
import { Pressable, Text, View } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';

import { BLACKROSE_PALETTE } from '@/constants/theme';
import { resolveIntentionChatContent } from '@/constants/intentionChat';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useThemeSettings } from '@/hooks/useThemeSettings';
import { AgentToolActivity } from '@/components/ai/AgentToolActivity';
import type { Message } from '@/services/ai/ai';

interface IntentionChatMessageProps {
    message: Message;
    feedback?: 'up' | 'down';
    onPlay: (text: string) => void;
    onCopy: (text: string) => void;
    onShare: (text: string) => void;
    onThumb: (id: string, value: 'up' | 'down') => void;
    /** The "Show thinking" switch — false hides reasoning + tool calls. */
    showThinking?: boolean;
}

/**
 * Check-ins use the same companion rule and right-hand slip as journal chat.
 * The stock opening question is quieter than a personalized reply.
 */
export function IntentionChatMessage({
    message,
    onPlay,
    onCopy,
    onShare,
    showThinking = true,
}: IntentionChatMessageProps) {
    const colorScheme = useColorScheme();
    const { colorTheme } = useThemeSettings();
    const isDark = colorScheme === 'dark';
    const colors = colorTheme.colors;
    const palette = BLACKROSE_PALETTE[isDark ? 'dark' : 'light'];
    const aiTextColor = isDark ? colors.chatAiTextDark : colors.chatAiTextLight;
    const questionColor = isDark ? colors.secondaryTextDark : colors.secondaryTextLight;
    const userTextColor = isDark ? colors.chatUserTextDark : colors.chatUserTextLight;
    const isAssistant = message.role === 'assistant';
    const displayContent = resolveIntentionChatContent(message.content);
    const messageTextColor = isAssistant ? (displayContent !== message.content ? questionColor : aiTextColor) : userTextColor;
    const reduceMotion = useReducedMotion();

    const actions = isAssistant ? (
        <View className="mt-3 flex-row items-center gap-5">
            <Pressable onPress={() => onPlay(displayContent)} accessibilityLabel="Play message" hitSlop={8}>
                <MaterialIcons name="play-arrow" size={22} color={aiTextColor} />
            </Pressable>
            <Pressable onPress={() => onCopy(displayContent)} accessibilityLabel="Copy message" hitSlop={8}>
                <MaterialIcons name="content-copy" size={19} color={aiTextColor} />
            </Pressable>
            <Pressable onPress={() => onShare(displayContent)} accessibilityLabel="Share message" hitSlop={8}>
                <MaterialIcons name="ios-share" size={19} color={aiTextColor} />
            </Pressable>
        </View>
    ) : null;

    return (
        <Animated.View
            className="gap-2"
            entering={reduceMotion ? undefined : FadeInDown.duration(250).springify()}
        >
            {isAssistant ? (
                <View className="w-full gap-2 pl-3" style={{ borderLeftWidth: 2, borderLeftColor: palette.roseMuted }}>
                    {showThinking && (!!message.toolActivity?.length || !!message.reasoning?.trim()) && (
                        <AgentToolActivity
                            toolActivity={message.toolActivity ?? []}
                            reasoning={message.reasoning}
                        />
                    )}
                    <Text
                        testID="intention-chat-message-text"
                        className="text-[16.5px] text-text-light dark:text-text-dark"
                        style={{
                            color: messageTextColor,
                            fontFamily: 'PlusJakartaSansRegular',
                            lineHeight: 25,
                        }}
                    >
                        {displayContent}
                    </Text>
                    {actions}
                </View>
            ) : (
                <View className="max-w-[90%] self-end rounded-2xl rounded-tr px-4 py-3" style={{ backgroundColor: palette.surface2 }}>
                    <Text
                        testID="intention-chat-message-text"
                        className="text-[17px] text-user-text dark:text-user-text-dark"
                        style={{
                            color: messageTextColor,
                            fontFamily: 'PlusJakartaSansRegular',
                            lineHeight: 25,
                        }}
                    >
                        {displayContent}
                    </Text>
                </View>
            )}
        </Animated.View>
    );
}
