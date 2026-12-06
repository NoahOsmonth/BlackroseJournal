import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

import { BLACKROSE_PALETTE } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

const FONT_SEMIBOLD = { fontFamily: 'PlusJakartaSansSemiBold' };
const FONT_BOLD = { fontFamily: 'PlusJakartaSansBold' };

const EXAMPLE_CHIPS = [
    'A warm encouraging coach',
    'A blunt stoic mentor',
    'A playful curious friend',
];

interface PersonaGenerateInputProps {
    onBack: () => void;
    onGenerate: (description: string) => void;
    isGenerating: boolean;
}

/** Describe-phase UI for AI persona generation: a prompt, input, and chips. */
export function PersonaGenerateInput({
    onBack,
    onGenerate,
    isGenerating,
}: PersonaGenerateInputProps) {
    const isDark = useColorScheme() === 'dark';
    const inkColor = isDark ? BLACKROSE_PALETTE.dark.text : BLACKROSE_PALETTE.light.text;
    const onAccentColor = isDark ? BLACKROSE_PALETTE.dark.onAccent : BLACKROSE_PALETTE.light.onAccent;
    const mutedColor = isDark ? BLACKROSE_PALETTE.dark.text2 : BLACKROSE_PALETTE.light.text2;
    const [description, setDescription] = useState('');

    const trimmed = description.trim();
    const canSubmit = trimmed.length > 0 && !isGenerating;

    return (
        <View className="flex-1 bg-background-light dark:bg-background-dark">
            <View className="min-h-[56px] flex-row items-center bg-surface-light px-4 py-2 dark:bg-surface-dark">
                <Pressable
                    onPress={onBack}
                    className="h-11 w-11 items-center justify-center"
                    accessibilityRole="button"
                    accessibilityLabel="Back"
                >
                    <MaterialIcons name="arrow-back" size={24} color={inkColor} />
                </Pressable>
                <Text
                    className="ml-1 flex-1 text-center font-sans-semibold text-[18px] text-text-light dark:text-text-dark"
                    style={FONT_SEMIBOLD}
                >
                    Generate
                </Text>
                <View className="w-11" />
            </View>

            <ScrollView
                className="flex-1 px-5"
                contentContainerStyle={{ paddingTop: 24, paddingBottom: 32 }}
                keyboardShouldPersistTaps="handled"
            >
                <Text
                    className="font-sans-bold text-[24px] leading-[32px] text-text-light dark:text-text-dark"
                    style={FONT_BOLD}
                >
                    Describe the guide you want
                </Text>
                <Text className="mb-6 mt-2.5 font-sans text-[15px] leading-[23px] text-text-secondary-light dark:text-text-secondary-dark">
                    A sentence or two about their personality and tone. AI will draft the rest.
                </Text>

                <View className="mb-5 h-40 rounded-[14px] bg-surface-light p-4 dark:bg-surface-dark">
                    <TextInput
                        value={description}
                        onChangeText={setDescription}
                        placeholder="e.g. a calm stoic mentor who asks short questions"
                        placeholderTextColor={mutedColor}
                        className="h-full font-sans text-[15px] text-text-light dark:text-text-dark"
                        multiline
                        maxLength={500}
                        editable={!isGenerating}
                        accessibilityLabel="Persona description"
                    />
                </View>

                <View className="mb-8 flex-row flex-wrap gap-2">
                    {EXAMPLE_CHIPS.map((chip) => (
                        <Pressable
                            key={chip}
                            onPress={() => setDescription(chip)}
                            disabled={isGenerating}
                            accessibilityRole="button"
                            accessibilityLabel={`Use example: ${chip}`}
                            className="min-h-11 justify-center rounded-full bg-surface-light px-4 py-2 dark:bg-surface-dark"
                        >
                            <Text className="font-sans text-[14px] text-text-light dark:text-text-dark">{chip}</Text>
                        </Pressable>
                    ))}
                </View>

                <Pressable
                    onPress={() => canSubmit && onGenerate(trimmed)}
                    disabled={!canSubmit}
                    accessibilityRole="button"
                    accessibilityLabel="Generate persona"
                    accessibilityState={{ disabled: !canSubmit }}
                    className={`min-h-[52px] flex-row items-center justify-center gap-2.5 rounded-control ${
                        canSubmit
                            ? 'bg-bone-light dark:bg-bone-dark'
                            : 'bg-surface-2-light dark:bg-surface-dark'
                    }`}
                >
                    <MaterialIcons
                        name="auto-awesome"
                        size={20}
                        color={canSubmit ? onAccentColor : mutedColor}
                    />
                    <Text
                        className={`font-sans-semibold text-[16px] ${
                            canSubmit
                                ? 'text-on-bone-light dark:text-on-bone-dark'
                                : 'text-text-secondary-light dark:text-text-secondary-dark'
                        }`}
                        style={FONT_SEMIBOLD}
                    >
                        {isGenerating ? 'Generating…' : 'Generate persona'}
                    </Text>
                </Pressable>
            </ScrollView>
        </View>
    );
}
