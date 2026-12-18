import { TypingIndicator } from '@/components/ui/TypingIndicator';
import { getMarkdownStyles } from '@/constants/markdownStyles';
import { EASE_STANDARD } from '@/constants/motion';
import { journalPage, pineType, writerType } from '@/components/chat/journalPage';
import { BLACKROSE_PALETTE } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useThemeSettings } from '@/hooks/useThemeSettings';
import React, { useEffect } from 'react';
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
  journal?: boolean;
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

// Only a live journal reply gets this hairline. Settled turns sit directly on the page.
function JournalStreamRail({ streaming, color }: { streaming: boolean; color: string }) {
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(streaming && reducedMotion ? 1 : 0);
  const opacity = useSharedValue(streaming ? (reducedMotion ? 0.55 : 1) : 0);
  useEffect(() => {
    if (streaming) {
      scale.value = reducedMotion ? 1 : withTiming(1, { duration: 220, easing: EASE_STANDARD });
      opacity.value = reducedMotion ? 0.55 : 1;
    } else if (opacity.value) {
      opacity.value = withTiming(0, { duration: reducedMotion ? 120 : 260, easing: EASE_STANDARD });
    }
  }, [streaming, reducedMotion, opacity, scale]);
  const railStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scaleY: scale.value }],
  }));
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: -8, top: 2, bottom: 2, width: 1.5 }}>
      <Animated.View style={railStyle}>
        <View style={{ width: 1.5, height: '100%', borderRadius: 1, backgroundColor: color }} />
      </Animated.View>
    </View>
  );
}

/**
 * Journal turns use two inks on one page. Read-only detail screens keep their
 * existing bubble and rule treatment.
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
  journal = false,
  isAi = false,
  isStreaming = false,
  reasoning,
  isReadOnly = false,
  toolActivity,
  statusLines,
  image,
  showThinking = true,
}: ChatMessageProps) {
  const colorScheme = useColorScheme();
  const { colorTheme } = useThemeSettings();
  const reducedMotion = useReducedMotion();
  const isDark = colorScheme === 'dark';
  const colors = colorTheme.colors;
  const palette = isDark ? BLACKROSE_PALETTE.dark : BLACKROSE_PALETTE.light;
  const page = journalPage(isDark);
  const aiTextColor = journal ? page.reply : (isDark ? colors.chatAiTextDark : colors.chatAiTextLight);
  const userTextColor = journal ? page.ink : (isDark ? colors.chatUserTextDark : colors.chatUserTextLight);
  const accentColor = journal ? page.control : (isDark ? colors.accentDark : colors.accentLight);
  const bodyType = journal
    ? (isAi ? pineType : writerType)
    : { fontFamily: 'PlusJakartaSansRegular', fontSize: 16.5, lineHeight: 25 };

  const isActiveStream = isAi && isStreaming;
  const enterOpacity = useSharedValue(isActiveStream ? 0 : 1);
  const enterTranslateY = useSharedValue(isActiveStream && !reducedMotion ? 4 : 0);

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

  const enterStyle = useAnimatedStyle(() => ({
    opacity: enterOpacity.value,
    transform: [{ translateY: enterTranslateY.value }],
  }));

  const baseMarkdownStyles = getMarkdownStyles(isDark, {
    fontWeight: '400',
    color: aiTextColor,
    headingColor: aiTextColor,
    linkColor: accentColor,
    fontSize: bodyType.fontSize,
  });
  const markdownStyles = {
    ...baseMarkdownStyles,
    text: {
      ...baseMarkdownStyles.text,
      ...bodyType,
    },
    li: {
      ...baseMarkdownStyles.li,
      ...bodyType,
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

  const messageTextClassName = journal ? '' : isAi
    ? 'text-[16.5px] leading-[25px] text-text-light dark:text-text-dark'
    : 'text-[16.5px] leading-[25px] text-user-text dark:text-user-text-dark';
  const messageTextStyle: TextStyle = {
    color: isAi ? aiTextColor : userTextColor,
    ...bodyType,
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
      {isAi && isStreaming && text.length === 0 ? (
        <View>
          {/* Tool/status stack already shows a Thinking footer — don't stack a second TypingIndicator. */}
          {showThinking && (toolActivity?.length || statusLines?.length) ? null : (
            <TypingIndicator label="Thinking" />
          )}
        </View>
      ) : isAi && isStreaming ? (
        <Text className={messageTextClassName} style={messageTextStyle}>
          {text}
        </Text>
      ) : isAi ? (
        renderFormattedText(text, messageTextClassName, markdownStyles)
      ) : (
        <Text
          className={messageTextClassName}
          style={messageTextStyle}
        >
          {text}
        </Text>
      )}
    </>
  );

  if (journal) {
    return (
      <View style={{ width: '100%', position: 'relative' }}>
        <Animated.View style={enterStyle}>
          {isAi && <JournalStreamRail streaming={isStreaming} color={aiTextColor} />}
          <View className="w-full" style={{ opacity: isReadOnly && !isAi ? 0.86 : 1 }}>{body}</View>
        </Animated.View>
      </View>
    );
  }

  return (
    <View
      style={isAi ? {
        alignSelf: 'stretch', borderLeftWidth: 2, borderLeftColor: palette.roseMuted,
        paddingLeft: 14, marginRight: 6,
      } : {
        alignSelf: 'flex-end', maxWidth: '90%', backgroundColor: palette.surface2,
        paddingVertical: 12, paddingHorizontal: 16, borderRadius: 16, borderTopRightRadius: 4,
      }}
    >
      <Animated.View style={enterStyle}>
        <View style={{ opacity: isReadOnly ? 0.86 : 1 }}>{body}</View>
      </Animated.View>
    </View>
  );
}

export const ChatMessage = React.memo(ChatMessageComponent);
