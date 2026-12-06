/**
 * Single check-in — the quiet archive view. One hairline summary card, then
 * the latest exchange rendered through the shared chat rows. No red bars, no
 * tinted medallions, no iOS-2022 pill chrome.
 */

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useLocalSearchParams } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ChatMessage } from '@/components/ChatMessage';
import { CheckInDetailSkeleton } from '@/components/intentions/CheckInDetailSkeleton';
import { BLACKROSE_PALETTE } from '@/constants/theme';
import { useCheckInDetail } from '@/hooks/intentions/useCheckInDetail';
import { useNavBack } from '@/hooks/navigation/useNavBack';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { IntentionCheckIn } from '@/services/intentions/intentionsStorage.types';

function resolveLabel(checkIn: IntentionCheckIn): string {
    if (checkIn.type === 'evening') return 'Evening Reflection';
    if (checkIn.type === 'morning') return 'Morning Intention';
    return 'Intention Setting';
}

export default function CheckInDetailScreen() {
    const goBack = useNavBack('/(tabs)/entries');
    const params = useLocalSearchParams<{ id?: string }>();
    const checkInId = Array.isArray(params.id) ? params.id[0] : params.id;

    const { checkIn, isLoading } = useCheckInDetail(checkInId);
    const isDark = useColorScheme() === 'dark';
    const ink = isDark ? BLACKROSE_PALETTE.dark.text : BLACKROSE_PALETTE.light.text;

    const transcript = useMemo(() => {
        if (!checkIn?.messages?.length) return [];
        const messages = checkIn.messages;
        if (messages.length <= 2) return messages;
        return messages.slice(-2);
    }, [checkIn?.messages]);

    return (
        <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark" edges={['top']}>
            <View className="mx-auto w-full max-w-md flex-1">
                <View className="flex-row items-center justify-between bg-surface-light px-5 py-3.5 dark:bg-surface-dark">
                    <Pressable
                        onPress={goBack}
                        className="-ml-2 min-h-11 min-w-11 items-center justify-center"
                        accessibilityLabel="Back"
                    >
                        <MaterialIcons name="arrow-back" size={24} color={ink} />
                    </Pressable>
                    <Text className="font-sans-semibold text-[18px] leading-[24px] text-text-light dark:text-text-dark">
                        Check-in
                    </Text>
                    <View className="min-h-11 min-w-11" />
                </View>

                {isLoading && <CheckInDetailSkeleton />}

                {!isLoading && !checkIn && (
                    <View className="flex-1 items-center justify-center px-6">
                        <Text className="font-sans text-[15px] text-ink-2-light dark:text-ink-2-dark">
                            Check-in not found.
                        </Text>
                    </View>
                )}

                {!isLoading && checkIn && (
                    <ScrollView className="flex-1 px-5 pt-4" showsVerticalScrollIndicator={false}>
                        <View className="rounded-[14px] bg-surface-light p-5 dark:bg-surface-dark">
                            <View className="flex-row items-center justify-between">
                                <Text className="font-sans-medium text-[13px] text-text-muted-light dark:text-text-muted-dark">
                                    {resolveLabel(checkIn)}
                                </Text>
                                <Text className="font-sans text-[13px] text-ink-2-light dark:text-ink-2-dark">
                                    {new Date(checkIn.createdAt).toLocaleTimeString('en-US', {
                                        hour: 'numeric',
                                        minute: '2-digit',
                                    })}
                                </Text>
                            </View>

                            <Text className="mt-3 font-sans-semibold text-[22px] leading-[28px] text-text-light dark:text-text-dark">
                                {checkIn.title}
                            </Text>

                            {checkIn.summary ? (
                                <Text className="mt-2.5 font-sans text-[15px] leading-[23px] text-ink-2-light dark:text-ink-2-dark">
                                    {checkIn.summary}
                                </Text>
                            ) : null}

                            <View className="mt-5 border-t border-background-light pt-4 dark:border-background-dark">
                                <Text className="font-sans text-[14px] text-ink-2-light dark:text-ink-2-dark">
                                    {checkIn.mood ?? 'Reflective'}
                                </Text>
                            </View>
                        </View>

                        {transcript.length > 0 && (
                            <View className="mt-7">
                                <Text className="mb-3 font-sans-medium text-[13px] text-text-muted-light dark:text-text-muted-dark">
                                    Transcript
                                </Text>
                                <View className="gap-4">
                                    {transcript.map((message) => (
                                        <ChatMessage
                                            key={message.id}
                                            text={message.content}
                                            isAi={message.role === 'assistant'}
                                            reasoning={message.reasoning}
                                            isReadOnly
                                        />
                                    ))}
                                </View>
                                <Text className="mt-4 font-sans text-[13px] text-ink-2-light dark:text-ink-2-dark">
                                    Showing the latest exchange from this check-in.
                                </Text>
                            </View>
                        )}
                        <View className="h-12" />
                    </ScrollView>
                )}
            </View>
        </SafeAreaView>
    );
}
