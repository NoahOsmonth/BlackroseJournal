import { TypingIndicator } from '@/components/ui/TypingIndicator';
import { getMarkdownStyles } from '@/constants/markdownStyles';
import { EASE_STANDARD, MOTION_COLORS } from '@/constants/motion';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useThemeSettings } from '@/hooks/useThemeSettings';
import React, { useEffect, useRef, useState } from 'react';
import { Text, TextStyle, View } from 'react-native';
import Markdown from 'react-native-marked';
import { Image } from 'expo-image';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { AgentToolActivity } from '@/components/ai/AgentToolActivity';
import type { AgentToolCallSnapshot } from '@/services/ai/agentEvents';
import type { ChatImageAttachment } from '@/services/ai/chatImage';
import type { AgentStatusLine } from '@/features/chat/types';

interface ChatMessageProps {
  text: string;
  isAi?: boolean;
  isStreaming?: boolean;
  reasoning?: string;
  isReadOnly?: boolean;
  /** Live or finished tool timeline for this assistant turn. */
  toolActivity?: AgentToolCallSnapshot[];
  /** Working status lines between tool batches (live turns only). */
  statusLines?: AgentStatusLine[];
  /** Photo the writer attached to this turn. */
  image?: ChatImageAttachment;
  /**
   * The "Show thinking" switch. False hides the whole work layer — reasoning,
   * tool calls, status lines and the summary line — leaving only the words.
   */
  showThinking?: boolean;
}

function hasMarkdownSyntax(value: string): boolean {
  const markdownPattern =
    /(^|\n)\s{0,3}(#{1,6}\s|[-*+]\s|\d+\.\s|>\s)|(\*\*|__|`|\[[^\]]+\]\([^)]+\))/m;

  return markdownPattern.test(value);
}

/**
 * One chat turn, inline on the page canvas (no bubbles, no left accent bar):
 * - you: plain inline text in `#E1E3DE` (dark) / dark ink (light);
 * - companion: plain inline text in soft slate-blue (`#8AB4C9` dark / `#2E6EB1` light).
 * The companion's work (reasoning + tools) folds into one quiet line above its
 * words and disappears entirely when the reader turns thinking off.
 *
 * Memoized: `ChatTranscript` renders `messages.map(...)`, so without this every
 * streamed token re-rendered every row in the conversation — the per-token cost
 * grew with transcript length. All props are primitives or refs the caller
 * passes through unchanged, so a settled row now bails out while only the
 * streaming row re-renders. Theme changes still reach it: `useColorScheme` and
 * `useThemeSettings` are subscriptions, not props.
 */
function ChatMessageComponent({
  text,
  isAi = false,
  isStreaming = false,
  reasoning,
  isReadOnly = false,
  toolActivity,
  statusLines,
  image,
  showThinking = true,
}: ChatMessageProps) {
  const [displayedText, setDisplayedText] = useState('');
  const colorScheme = useColorScheme();
  const { colorTheme } = useThemeSettings();
  const reducedMotion = useReducedMotion();
  const isDark = colorScheme === 'dark';
  const colors = colorTheme.colors;
  const aiTextColor = isDark ? '#8AB4C9' : '#2E6EB1';
  const userTextColor = isDark ? '#E1E3DE' : colors.chatUserTextLight;
  const accentColor = isDark ? colors.accentDark : colors.accentLight;

  const isActiveStream = isAi && isStreaming;
  const wasStreamingRef = useRef(isActiveStream);

  const railScaleY = useSharedValue(isActiveStream ? (reducedMotion ? 1 : 0) : 0);
  const railOpacity = useSharedValue(isActiveStream ? (reducedMotion ? 0.55 : 1) : 0);
  const enterOpacity = useSharedValue(isActiveStream ? 0 : 1);
  const enterTranslateY = useSharedValue(isActiveStream && !reducedMotion ? 4 : 0);

  useEffect(() => {
    setDisplayedText(text);
  }, [text]);

  useEffect(() => {
    if (!isActiveStream) return;
    if (reducedMotion) {
      enterTranslateY.value = 0;
      enterOpacity.value = withTiming(1, { duration: 120, easing: EASE_STANDARD });
      return;
    }
    enterTranslateY.value = withTiming(0, { duration: 140, easing: EASE_STANDARD });
    enterOpacity.value = withTiming(1, { duration: 140, easing: EASE_STANDARD });
  }, [enterOpacity, enterTranslateY, isActiveStream, reducedMotion]);

  useEffect(() => {
    if (!isAi) return;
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
  }, [isAi, isStreaming, railOpacity, railScaleY, reducedMotion]);

  const railStyle = useAnimatedStyle(() => ({
    opacity: railOpacity.value,
    transform: [{ scaleY: railScaleY.value }],
  }));

  const enterStyle = useAnimatedStyle(() => ({
    opacity: enterOpacity.value,
    transform: [{ translateY: enterTranslateY.value }],
  }));

  const baseMarkdownStyles = getMarkdownStyles(isDark, {
    fontWeight: '400',
    color: aiTextColor,
    headingColor: aiTextColor,
    linkColor: accentColor,
    fontSize: 16.5,
  });
  const markdownStyles = {
    ...baseMarkdownStyles,
    text: {
      ...baseMarkdownStyles.text,
      fontFamily: 'PlusJakartaSansRegular',
      fontSize: 16.5,
      lineHeight: 25,
    },
    li: {
      ...baseMarkdownStyles.li,
      fontFamily: 'PlusJakartaSansRegular',
      fontSize: 16.5,
      lineHeight: 25,
    },
    paragraph: {
      ...baseMarkdownStyles.paragraph,
      paddingVertical: 5,
    },
  };
  const markdownListProps = {
    scrollEnabled: false,
    style: { backgroundColor: 'transparent' },
  };

  const messageTextClassName = isAi
    ? 'text-[16.5px] leading-[25px] text-text-light dark:text-text-dark'
    : 'text-[16.5px] leading-[25px] text-user-text dark:text-user-text-dark';
  const messageTextStyle: TextStyle = {
    color: isAi ? aiTextColor : userTextColor,
    fontFamily: 'PlusJakartaSansRegular',
    fontSize: 16.5,
    lineHeight: 25,
  };

  const renderFormattedText = (
    value: string,
    className: string,
    styles: ReturnType<typeof getMarkdownStyles>
  ) => (
    hasMarkdownSyntax(value) ? (
      <Markdown
        value={value}
        styles={styles}
        flatListProps={markdownListProps}
      />
    ) : (
      <Text className={className} style={messageTextStyle}>
        {value}
      </Text>
    )
  );

  // Work layer: only ever painted for the companion, and only when the reader
  // has thinking switched on.
  const workLayer = isAi && showThinking && (
    !!toolActivity?.length || !!statusLines?.length || !!reasoning?.trim()
  ) ? (
    <View className="mb-2">
      <AgentToolActivity
        toolActivity={toolActivity ?? []}
        statusLines={statusLines}
        reasoning={reasoning}
        isStreaming={isStreaming}
      />
    </View>
  ) : null;

  const photo = image?.uri ? (
    <Image
      source={{ uri: image.uri }}
      className="mb-2 h-40 w-40 rounded-control"
      contentFit="cover"
      accessibilityLabel="Attached photo"
    />
  ) : null;

  const body = (
    <>
      {photo}
      {workLayer}

      {/* AI messages use markdown rendering once complete; streaming text stays plain for web safety. */}
      {isAi && isStreaming && displayedText.length === 0 ? (
        <View>
          {/* Tool/status stack already shows a Thinking footer — don't stack a second TypingIndicator. */}
          {showThinking && (toolActivity?.length || statusLines?.length) ? null : (
            <TypingIndicator label="Thinking" />
          )}
        </View>
      ) : isAi && isStreaming ? (
        <Text className={messageTextClassName} style={messageTextStyle}>
          {displayedText}
        </Text>
      ) : isAi ? (
        renderFormattedText(displayedText, messageTextClassName, markdownStyles)
      ) : (
        <Text
          className={messageTextClassName}
          style={messageTextStyle}
        >
          {displayedText}
        </Text>
      )}
    </>
  );

  return (
    <View style={{ width: '100%', position: 'relative' }}>
      <Animated.View style={enterStyle}>
        {isAi ? (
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
        ) : null}
        <View className={`w-full ${isReadOnly ? 'opacity-80' : ''}`}>{body}</View>
      </Animated.View>
    </View>
  );
}

export const ChatMessage = React.memo(ChatMessageComponent);
