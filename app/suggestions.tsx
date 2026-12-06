/**
 * Suggestions — Rosebud reflection habit ideas on borderless #1E1E20 cards
 * with solid #DCDCDC primary CTAs (#000000 ink).
 */

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SuggestionsSkeleton } from '@/components/entries/SuggestionsSkeleton';
import { BLACKROSE_PALETTE } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useEntryReflection } from '@/hooks/useEntryReflection';
import { useHappinessRecipe } from '@/hooks/happiness-recipe/useHappinessRecipe';

type SuggestionsParams = {
    entryId?: string;
};

function normalize(text: string): string {
    return text.trim().replace(/\s+/g, ' ').toLowerCase();
}

export default function SuggestionsScreen() {
    const router = useRouter();
    const isDark = useColorScheme() === 'dark';
    const params = useLocalSearchParams<SuggestionsParams>();

    const entryId = useMemo(() => {
        const raw = params.entryId;
        return Array.isArray(raw) ? raw[0] : raw;
    }, [params.entryId]);

    const { data, isLoading, error } = useEntryReflection(entryId);
    const { items, addItem } = useHappinessRecipe();
    const [addingText, setAddingText] = useState<string | null>(null);

    const existingHabits = useMemo(() => {
        return new Set(
            items
                .filter((i) => i.type === 'habit')
                .map((i) => normalize(i.text))
        );
    }, [items]);

    const suggestions = data?.suggestions ?? [];

    const ink = isDark ? BLACKROSE_PALETTE.dark.text : BLACKROSE_PALETTE.light.text;

    const handleAdd = async (text: string) => {
        if (!text.trim()) return;
        if (existingHabits.has(normalize(text))) return;

        setAddingText(text);
        try {
            await addItem('habit', text);
        } finally {
            setAddingText(null);
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark" edges={['top']}>
            <View className="mx-auto w-full max-w-md flex-1">
                <View className="min-h-[56px] flex-row items-center gap-2 bg-surface-light px-4 py-3 dark:bg-surface-dark">
                    <Pressable
                        onPress={() => router.back()}
                        className="h-10 w-10 items-center justify-center"
                        accessibilityRole="button"
                        accessibilityLabel="Back"
                        hitSlop={8}
                    >
                        <MaterialIcons name="arrow-back" size={24} color={ink} />
                    </Pressable>
                    <Text
                        className="flex-1 text-[20px] text-text-light dark:text-text-dark"
                        style={{ fontFamily: 'PlusJakartaSansSemiBold' }}
                        numberOfLines={1}
                    >
                        Suggestions
                    </Text>
                </View>

                <ScrollView className="flex-1 px-4 pt-4" showsVerticalScrollIndicator={false}>
                    {isLoading && <SuggestionsSkeleton />}

                    {!isLoading && error && (
                        <View className="rounded-[14px] bg-surface-light p-4 dark:bg-surface-dark">
                            <Text
                                className="text-[16px] leading-[22px] text-text-light dark:text-text-dark"
                                style={{ fontFamily: 'PlusJakartaSansSemiBold' }}
                            >
                                Couldn’t load suggestions
                            </Text>
                            <Text
                                className="mt-2 text-[14px] leading-[21px] text-text-secondary-light dark:text-text-secondary-dark"
                                style={{ fontFamily: 'PlusJakartaSansRegular' }}
                            >
                                {error}
                            </Text>
                        </View>
                    )}

                    {!isLoading && !error && suggestions.length === 0 && (
                        <View className="rounded-[14px] bg-surface-light p-4 dark:bg-surface-dark">
                            <Text
                                className="text-[14px] leading-[21px] text-text-secondary-light dark:text-text-secondary-dark"
                                style={{ fontFamily: 'PlusJakartaSansRegular' }}
                            >
                                No suggestions yet.
                            </Text>
                        </View>
                    )}

                    {!isLoading && !error && suggestions.length > 0 && (
                        <View className="gap-3">
                            {suggestions.map((s, idx) => {
                                const alreadyAdded = existingHabits.has(normalize(s.text));
                                const isAdding = addingText === s.text;
                                const disabled = alreadyAdded || isAdding;

                                return (
                                    <View
                                        key={`${idx}-${s.text}`}
                                        className="rounded-[14px] bg-surface-light p-4 dark:bg-surface-dark"
                                    >
                                        <Text
                                            className="text-[16px] leading-[24px] text-text-light dark:text-text-dark"
                                            style={{ fontFamily: 'PlusJakartaSansMedium' }}
                                        >
                                            {s.text}
                                        </Text>

                                        <Pressable
                                            onPress={() => handleAdd(s.text)}
                                            disabled={disabled}
                                            accessibilityRole="button"
                                            accessibilityLabel={`Add habit: ${s.text}`}
                                            className={`mt-4 min-h-[44px] self-start items-center justify-center rounded-[12px] px-4 ${
                                                disabled
                                                    ? 'bg-surface-2-light dark:bg-surface-2-dark'
                                                    : 'bg-bone-light active:opacity-85 dark:bg-bone-dark'
                                            }`}
                                        >
                                            <Text
                                                className={
                                                    disabled
                                                        ? 'text-[14px] text-text-secondary-light dark:text-text-secondary-dark'
                                                        : 'text-[14px] text-on-bone-light dark:text-on-bone-dark'
                                                }
                                                style={{
                                                    fontFamily: disabled
                                                        ? 'PlusJakartaSansMedium'
                                                        : 'PlusJakartaSansSemiBold',
                                                }}
                                            >
                                                {alreadyAdded ? 'Added' : isAdding ? 'Adding…' : 'Add to list'}
                                            </Text>
                                        </Pressable>
                                    </View>
                                );
                            })}
                        </View>
                    )}

                    <View className="h-10" />
                </ScrollView>
            </View>
        </SafeAreaView>
    );
}
