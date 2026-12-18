import React from 'react';
import { NativeScrollEvent, NativeSyntheticEvent, Platform, ScrollView, useWindowDimensions, View } from 'react-native';

import { JournalHorizon } from './JournalHorizon';
import { ChatErrorCard } from '@/components/chat/ChatErrorCard';
import { ChatMessage } from '@/components/ChatMessage';
import { InlineTypingInput, InlineTypingInputRef } from '@/components/InlineTypingInput';
import { TypingIndicator } from '@/components/ui/TypingIndicator';
import type { Message } from '@/services/ai/ai';
import type { StreamingMessage } from '@/features/chat';

interface ChatTranscriptProps {
    scrollViewRef: React.RefObject<ScrollView | null>;
    inputRef: React.Ref<InlineTypingInputRef>;
    messages: readonly Message[];
    streamingMessage: StreamingMessage | null;
    /** Turns restored from a saved entry render dimmed and read-only. */
    readOnlyMessageCount: number;
    isLoading: boolean;
    isSaving?: boolean;
    errorMessage?: string;
    canRetry?: boolean;
    onRetry?: () => void;
    onDismissError?: () => void;
    /** The "Show thinking" switch — false hides reasoning + tool calls. */
    showThinking?: boolean;
    onSubmitInput: (text: string) => void;
    onInputTextChange: (text: string) => void;
    /** Tapping the slip asks the transcript to come to its end. */
    onInputFocus?: () => void;
    onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
    onContentSizeChange?: () => void;
}

/**
 * The journal transcript: the scroll view, the turns, and the writing slip.
 *
 * The slip is the last child *inside* the scroll view on purpose — the writer's
 * line joins the flow like any other turn, and the verbs that act on it live in
 * the pinned bar outside (so they ride above the keyboard). Extracted from the
 * screen so `app/chat.tsx` stays a route: it wires state and renders.
 */
export function ChatTranscript({
    scrollViewRef,
    inputRef,
    messages,
    streamingMessage,
    readOnlyMessageCount,
    isLoading,
    isSaving = false,
    errorMessage,
    canRetry = false,
    onRetry,
    onDismissError,
    showThinking = true,
    onSubmitInput,
    onInputTextChange,
    onInputFocus,
    onScroll,
    onContentSizeChange,
}: ChatTranscriptProps) {
    const { width } = useWindowDimensions();
    const compact = width <= 360;
    const writingFocused = React.useRef(false);
    const previousHeight = React.useRef(0);

    return (
        <ScrollView
            ref={scrollViewRef}
            className="flex-1"
            contentContainerStyle={{ paddingBottom: 20 }}
            showsVerticalScrollIndicator={false}
            onScroll={onScroll}
            onLayout={Platform.OS === 'web' ? ({ nativeEvent: { layout } }) => {
                // Mobile web can shrink the viewport without firing keyboardDidShow.
                if (writingFocused.current && layout.height < previousHeight.current) {
                    scrollViewRef.current?.scrollToEnd({ animated: false });
                }
                previousHeight.current = layout.height;
            } : undefined}
            scrollEventThrottle={80}
            onContentSizeChange={onContentSizeChange}
            keyboardShouldPersistTaps="handled"
        >
            <JournalHorizon timestamp={messages[0]?.timestamp} />
            <View className="max-w-md mx-auto w-full" style={{
                paddingHorizontal: compact ? 18 : 24, paddingTop: compact ? 11 : 15, gap: compact ? 15 : 20,
            }}>
                {messages.map((message, index) => (
                    <ChatMessage
                        journal
                        key={message.id}
                        isAi={message.role === 'assistant'}
                        text={message.content}
                        reasoning={message.reasoning}
                        isReadOnly={index < readOnlyMessageCount}
                        toolActivity={message.toolActivity}
                        image={message.image}
                        showThinking={showThinking}
                    />
                ))}

                {streamingMessage && (
                    <ChatMessage
                        journal
                        key={streamingMessage.id}
                        isAi={true}
                        text={streamingMessage.content}
                        reasoning={streamingMessage.reasoning}
                        isStreaming={true}
                        toolActivity={streamingMessage.toolActivity}
                        statusLines={streamingMessage.statusLines}
                        showThinking={showThinking}
                    />
                )}

                {isLoading && !streamingMessage && (
                    <View>
                        <TypingIndicator sizeClassName="text-sm" label="Thinking" />
                    </View>
                )}

                {errorMessage ? (
                    <ChatErrorCard
                        message={errorMessage}
                        onRetry={canRetry ? onRetry : undefined}
                        onDismiss={onDismissError}
                    />
                ) : null}

                {/* The writing slip lives in the transcript, not in a box below
                    it: your line appears in the flow like every other turn, and
                    the verbs that act on it sit in the pinned bar. */}
                <InlineTypingInput
                    journal
                    placeholder="Write"
                    ref={inputRef}
                    onSubmit={onSubmitInput}
                    onTextChange={onInputTextChange}
                    onFocusChange={(focused) => {
                        writingFocused.current = focused;
                        if (focused) onInputFocus?.();
                    }}
                    disabled={isLoading || isSaving}
                />
            </View>
        </ScrollView>
    );
}
