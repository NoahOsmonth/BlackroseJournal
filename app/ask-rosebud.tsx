/**
 * Ask — questions across the journal, answered from local entries.
 *
 * Rosebud presentation: #0A0C0A canvas, #1E1E20 top bar, borderless #1E1E20
 * suggestion cards (14px radius), solid #DCDCDC send CTA (#000000 ink),
 * PlusJakartaSans everywhere.
 *
 * The answering path is unchanged: `useAskRosebud` → `services/ask-rosebud`.
 */

import { AskMessageRow, AskTypingRow } from '@/components/ask/AskMessageRow';
import { RoseMark } from '@/components/ui/RoseMark';
import { BLACKROSE_PALETTE } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAskRosebud } from '@/hooks/useAskRosebud';
import { useJournalEntries } from '@/hooks/useJournalEntries';
import { TimeRange, TIME_RANGE_LABELS } from '@/services/ask-rosebud/askRosebud';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import {
    KeyboardAvoidingView,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const SUGGESTIONS: readonly { readonly icon: string; readonly text: string }[] = [
    { icon: 'waves', text: 'What patterns do you see in my mood?' },
    { icon: 'wb-sunny', text: 'What makes me happiest?' },
    { icon: 'thunderstorm', text: 'What are my main stressors?' },
    { icon: 'trending-up', text: 'How has my mindset changed over time?' },
];

const RANGE_ORDER: readonly TimeRange[] = [
    'all-entries',
    'all-time',
    'this-year',
    'this-month',
    'this-week',
];

export default function AskRosebudScreen() {
    const router = useRouter();
    const isDark = useColorScheme() === 'dark';
    const ink = isDark ? BLACKROSE_PALETTE.dark.text : BLACKROSE_PALETTE.light.text;
    const iconColor = isDark ? BLACKROSE_PALETTE.dark.accent : BLACKROSE_PALETTE.light.accent;
    const onAccentColor = isDark ? BLACKROSE_PALETTE.dark.onAccent : BLACKROSE_PALETTE.light.onAccent;
    const mutedColor = isDark ? BLACKROSE_PALETTE.dark.text2 : BLACKROSE_PALETTE.light.text2;
    const { completed } = useJournalEntries();
    const { messages, isLoading, errorMessage, sendQuestion } = useAskRosebud();

    const [timeRange, setTimeRange] = useState<TimeRange>('all-entries');
    const [inputText, setInputText] = useState('');

    const filteredEntries = useMemo(() => {
        const now = new Date();
        return completed.filter((entry) => {
            const entryDate = new Date(entry.createdAt);
            switch (timeRange) {
                case 'this-week': {
                    const weekAgo = new Date(now);
                    weekAgo.setDate(weekAgo.getDate() - 7);
                    return entryDate >= weekAgo;
                }
                case 'this-month': {
                    return entryDate.getMonth() === now.getMonth() &&
                        entryDate.getFullYear() === now.getFullYear();
                }
                case 'this-year': {
                    return entryDate.getFullYear() === now.getFullYear();
                }
                case 'all-entries':
                default:
                    return true;
            }
        });
    }, [completed, timeRange]);

    const handleSendMessage = useCallback(async (question: string) => {
        if (!question.trim() || isLoading) return;

        setInputText('');
        await sendQuestion(question, timeRange, filteredEntries);
    }, [filteredEntries, isLoading, sendQuestion, timeRange]);

    const cycleTimeRange = () => {
        const currentIndex = RANGE_ORDER.indexOf(timeRange);
        setTimeRange(RANGE_ORDER[(currentIndex + 1) % RANGE_ORDER.length]);
    };

    const canSend = Boolean(inputText.trim()) && !isLoading;

    return (
        <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark" edges={['top']}>
            <View className="w-full max-w-md mx-auto flex-1">
                <View className="min-h-[56px] flex-row items-center justify-between bg-surface-light px-4 py-3 dark:bg-surface-dark">
                    <View className="flex-1 flex-row items-center gap-2">
                        <Pressable
                            onPress={() => router.back()}
                            accessibilityRole="button"
                            accessibilityLabel="Go back"
                            hitSlop={8}
                            className="h-10 w-10 items-center justify-center"
                        >
                            <MaterialIcons name="arrow-back" size={24} color={ink} />
                        </Pressable>
                        <Text
                            className="text-[20px] text-text-light dark:text-text-dark"
                            style={{ fontFamily: 'PlusJakartaSansSemiBold' }}
                            numberOfLines={1}
                        >
                            Ask
                        </Text>
                    </View>
                    <Pressable
                        onPress={() => router.push('/saved-insights')}
                        accessibilityRole="button"
                        accessibilityLabel="Open saved insights"
                        hitSlop={8}
                        className="h-10 w-10 items-center justify-center"
                    >
                        <MaterialIcons name="bookmark-border" size={22} color={ink} />
                    </Pressable>
                </View>

                <View className="items-center pt-3 pb-2">
                    <Pressable
                        onPress={cycleTimeRange}
                        accessibilityRole="button"
                        accessibilityLabel={`Time range: ${TIME_RANGE_LABELS[timeRange]}`}
                        className="min-h-[40px] flex-row items-center gap-1.5 rounded-full bg-surface-light px-4 py-2 active:opacity-80 dark:bg-surface-dark"
                    >
                        <Text
                            className="text-[14px] text-text-light dark:text-text-dark"
                            style={{ fontFamily: 'PlusJakartaSansMedium' }}
                        >
                            {TIME_RANGE_LABELS[timeRange]}
                        </Text>
                        <MaterialIcons name="expand-more" size={18} color={mutedColor} />
                    </Pressable>
                </View>

                <KeyboardAvoidingView
                    behavior="padding"
                    className="flex-1"
                >
                    <ScrollView
                        className="flex-1 px-4"
                        contentContainerStyle={{ paddingTop: 20, paddingBottom: 28 }}
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                    >
                        {messages.length === 0 && (
                            <View className="items-center">
                                <RoseMark size={48} color={iconColor} strokeWidth={1.2} variant="sprig" />
                                <Text
                                    className="mt-4 text-center text-[22px] leading-[30px] text-text-light dark:text-text-dark"
                                    style={{ fontFamily: 'PlusJakartaSansSemiBold' }}
                                >
                                    Ask anything across your entries.
                                </Text>

                                <View className="mt-6 w-full gap-3">
                                    {SUGGESTIONS.map((suggestion) => (
                                        <Pressable
                                            key={suggestion.text}
                                            onPress={() => void handleSendMessage(suggestion.text)}
                                            disabled={isLoading}
                                            accessibilityRole="button"
                                            accessibilityLabel={suggestion.text}
                                            className={`min-h-[58px] flex-row items-center gap-3.5 rounded-[14px] bg-surface-light px-4 py-3.5 dark:bg-surface-dark ${
                                                isLoading ? 'opacity-50' : 'active:opacity-80'
                                            }`}
                                        >
                                            <MaterialIcons
                                                name={suggestion.icon as never}
                                                size={20}
                                                color={iconColor}
                                            />
                                            <Text
                                                className="flex-1 text-[15px] leading-[22px] text-text-light dark:text-text-dark"
                                                style={{ fontFamily: 'PlusJakartaSansRegular' }}
                                            >
                                                {suggestion.text}
                                            </Text>
                                        </Pressable>
                                    ))}
                                </View>
                            </View>
                        )}

                        {errorMessage && (
                            <View className="mb-4 rounded-[14px] bg-surface-light p-4 dark:bg-surface-dark">
                                <Text
                                    className="text-[14px] text-text-light dark:text-text-dark"
                                    style={{ fontFamily: 'PlusJakartaSansRegular' }}
                                >
                                    {errorMessage}
                                </Text>
                            </View>
                        )}

                        <View className="gap-4">
                            {messages.map((message) => (
                                <AskMessageRow key={message.id} message={message} />
                            ))}
                            {isLoading && <AskTypingRow />}
                        </View>
                    </ScrollView>

                    <View className="bg-background-light px-4 pb-4 pt-3 dark:bg-background-dark">
                        <View className="flex-row items-center gap-3">
                            <TextInput
                                value={inputText}
                                onChangeText={setInputText}
                                placeholder="Ask a question..."
                                placeholderTextColor={mutedColor}
                                accessibilityLabel="Ask a question"
                                className="min-h-12 flex-1 rounded-[14px] bg-surface-light px-4 text-[15px] text-text-light dark:bg-surface-dark dark:text-text-dark"
                                style={{ fontFamily: 'PlusJakartaSansRegular' }}
                                onSubmitEditing={() => void handleSendMessage(inputText)}
                                editable={!isLoading}
                                returnKeyType="send"
                            />
                            <Pressable
                                onPress={() => void handleSendMessage(inputText)}
                                disabled={!canSend}
                                accessibilityRole="button"
                                accessibilityLabel="Send question"
                                accessibilityState={{ disabled: !canSend }}
                                className={`h-12 w-12 items-center justify-center rounded-full ${
                                    canSend
                                        ? 'bg-bone-light active:opacity-85 dark:bg-bone-dark'
                                        : 'bg-surface-light dark:bg-surface-dark'
                                }`}
                            >
                                <MaterialIcons
                                    name="send"
                                    size={20}
                                    color={canSend ? onAccentColor : mutedColor}
                                />
                            </Pressable>
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </View>
        </SafeAreaView>
    );
}
