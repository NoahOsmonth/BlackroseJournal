import React, { useEffect, useState } from 'react';
import { Image, Pressable, Text, TextInput, View } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useColorScheme } from '@/hooks/use-color-scheme';

import { getPersonaAvatarSource, PERSONA_VOICES, PersonaAvatarKey } from '@/constants/personas';
import { AvatarPickerModal } from './AvatarPickerModal';
import { VoicePickerModal } from './VoicePickerModal';
import { StaggerEntranceItem } from '@/components/ui/StaggerEntrance';
import { RoseMark } from '@/components/ui/RoseMark';
import { BLACKROSE_PALETTE } from '@/constants/theme';

const FONT_MEDIUM = { fontFamily: 'PlusJakartaSansMedium' };
const FONT_SEMIBOLD = { fontFamily: 'PlusJakartaSansSemiBold' };

export interface PersonaFormValues {
    name: string;
    tagline: string;
    voice: string;
    prompt: string;
    model: string;
    imagination: number;
    avatarKey?: PersonaAvatarKey;
}

interface PersonaFormProps {
    title: string;
    submitLabel: string;
    initialValues: PersonaFormValues;
    onBack: () => void;
    onSubmit: (values: PersonaFormValues) => void;
    onAdvanced: () => void;
    onChange?: (values: PersonaFormValues) => void;
}

const VOICE_OPTIONS = [...PERSONA_VOICES];

export function PersonaForm({
    title,
    submitLabel,
    initialValues,
    onBack,
    onSubmit,
    onAdvanced,
    onChange,
}: PersonaFormProps) {
    const [values, setValues] = useState<PersonaFormValues>(initialValues);
    const [showAvatarPicker, setShowAvatarPicker] = useState(false);
    const [showVoicePicker, setShowVoicePicker] = useState(false);
    const isDark = useColorScheme() === 'dark';
    const inkColor = isDark ? BLACKROSE_PALETTE.dark.text : BLACKROSE_PALETTE.light.text;
    const mutedColor = isDark ? BLACKROSE_PALETTE.dark.text2 : BLACKROSE_PALETTE.light.text2;
    const accentColor = isDark ? BLACKROSE_PALETTE.dark.accent : BLACKROSE_PALETTE.light.accent;
    const onAccentColor = isDark ? BLACKROSE_PALETTE.dark.onAccent : BLACKROSE_PALETTE.light.onAccent;

    useEffect(() => {
        setValues(initialValues);
        onChange?.(initialValues);
    }, [initialValues, onChange]);

    const updateValues = (updater: (prev: PersonaFormValues) => PersonaFormValues) => {
        setValues((prev) => {
            const next = updater(prev);
            onChange?.(next);
            return next;
        });
    };

    const avatarSource = getPersonaAvatarSource(values.avatarKey);

    const canSubmit = values.name.trim().length > 0;

    return (
        <View className="flex-1 bg-background-light dark:bg-background-dark">
            <View className="min-h-[56px] flex-row items-center justify-between bg-surface-light px-4 py-2 dark:bg-surface-dark">
                <Pressable
                    onPress={onBack}
                    className="h-11 w-11 items-center justify-center"
                    accessibilityRole="button"
                    accessibilityLabel="Back"
                >
                    <MaterialIcons name="arrow-back" size={24} color={inkColor} />
                </Pressable>
                <Text
                    className="flex-1 text-center font-sans-semibold text-[18px] text-text-light dark:text-text-dark"
                    style={FONT_SEMIBOLD}
                >
                    {title}
                </Text>
                <Pressable
                    onPress={() => canSubmit && onSubmit(values)}
                    disabled={!canSubmit}
                    accessibilityRole="button"
                    accessibilityLabel={submitLabel}
                    className={`min-h-9 justify-center rounded-control px-3.5 ${
                        canSubmit
                            ? 'bg-bone-light dark:bg-bone-dark'
                            : 'bg-surface-2-light dark:bg-background-dark'
                    }`}
                >
                    <Text
                        className={`font-sans-semibold text-[14px] ${
                            canSubmit
                                ? 'text-on-bone-light dark:text-on-bone-dark'
                                : 'text-text-secondary-light dark:text-text-secondary-dark'
                        }`}
                        style={FONT_SEMIBOLD}
                    >
                        {submitLabel}
                    </Text>
                </Pressable>
            </View>

            <View className="px-4 pb-10">
                <View className="flex items-center py-6">
                    <Pressable
                        onPress={() => setShowAvatarPicker(true)}
                        className="h-28 w-28 items-center justify-center overflow-hidden rounded-full bg-surface-light dark:bg-surface-dark"
                        accessibilityRole="button"
                        accessibilityLabel="Edit avatar"
                    >
                        {avatarSource ? (
                            <Image
                                source={avatarSource}
                                style={{ width: 112, height: 112 }}
                            />
                        ) : (
                            <RoseMark size={56} color={accentColor} strokeWidth={1.2} />
                        )}
                        <View className="absolute bottom-0 right-0 h-8 w-8 items-center justify-center rounded-full bg-bone-light dark:bg-bone-dark">
                            <MaterialIcons name="edit" size={16} color={onAccentColor} />
                        </View>
                    </Pressable>
                </View>

                <StaggerEntranceItem index={0} columns={1} totalItems={3} staggerType="linear" baseDelayMs={20} delayFactorMs={50} className="w-full">
                    <View className="overflow-hidden rounded-[14px] bg-surface-light dark:bg-surface-dark">
                        <View className="px-4">
                            <TextInput
                                value={values.name}
                                onChangeText={(text) => updateValues((prev) => ({ ...prev, name: text }))}
                                placeholder="Name"
                                placeholderTextColor={mutedColor}
                                accessibilityLabel="Name"
                                className="min-h-14 py-3 font-sans-medium text-[16px] text-text-light dark:text-text-dark"
                            />
                        </View>
                        <View className="border-t border-background-light px-4 dark:border-background-dark">
                            <TextInput
                                value={values.tagline}
                                onChangeText={(text) => updateValues((prev) => ({ ...prev, tagline: text }))}
                                placeholder="Tagline"
                                placeholderTextColor={mutedColor}
                                accessibilityLabel="Tagline"
                                className="min-h-14 py-3 font-sans text-[16px] text-text-light dark:text-text-dark"
                            />
                        </View>
                        <Pressable
                            onPress={() => setShowVoicePicker(true)}
                            accessibilityRole="button"
                            accessibilityLabel="Voice"
                            className="min-h-14 flex-row items-center justify-between border-t border-background-light px-4 py-3 dark:border-background-dark"
                        >
                            <Text
                                className="font-sans-medium text-[16px] text-text-light dark:text-text-dark"
                                style={FONT_MEDIUM}
                            >
                                Voice
                            </Text>
                            <View className="flex-row items-center gap-1.5">
                                <Text className="font-sans text-[15px] text-text-secondary-light dark:text-text-secondary-dark">
                                    {values.voice}
                                </Text>
                                <MaterialIcons name="chevron-right" size={22} color={mutedColor} />
                            </View>
                        </Pressable>
                    </View>
                </StaggerEntranceItem>

                <View className="mt-6">
                    <Text
                        className="mb-2 font-sans-semibold text-[15px] text-text-light dark:text-text-dark"
                        style={FONT_SEMIBOLD}
                    >
                        Personalization
                    </Text>
                    <View className="h-48 rounded-[14px] bg-surface-light p-4 dark:bg-surface-dark">
                        <TextInput
                            value={values.prompt}
                            onChangeText={(text) => updateValues((prev) => ({ ...prev, prompt: text }))}
                            placeholder="Describe your preferred tone..."
                            placeholderTextColor={mutedColor}
                            accessibilityLabel="Personalization"
                            className="h-full font-sans text-[15px] text-text-light dark:text-text-dark"
                            multiline
                            maxLength={2000}
                        />
                        <View className="absolute bottom-4 right-4">
                            <Text className="font-sans text-[13px] text-text-secondary-light dark:text-text-secondary-dark">
                                {values.prompt.length} / 2000
                            </Text>
                        </View>
                    </View>
                </View>

                <View className="mb-10 mt-6">
                    <Pressable
                        onPress={onAdvanced}
                        accessibilityRole="button"
                        accessibilityLabel="Advanced"
                        className="min-h-14 flex-row items-center justify-between rounded-[14px] bg-surface-light px-4 py-3 dark:bg-surface-dark"
                    >
                        <Text
                            className="font-sans-medium text-[16px] text-text-light dark:text-text-dark"
                            style={FONT_MEDIUM}
                        >
                            Advanced
                        </Text>
                        <MaterialIcons name="chevron-right" size={22} color={mutedColor} />
                    </Pressable>
                </View>
            </View>

            <AvatarPickerModal
                visible={showAvatarPicker}
                selectedId={values.avatarKey}
                onClose={() => setShowAvatarPicker(false)}
                onSelect={(avatarKey) => {
                    updateValues((prev) => ({ ...prev, avatarKey }));
                    setShowAvatarPicker(false);
                }}
            />

            <VoicePickerModal
                visible={showVoicePicker}
                options={VOICE_OPTIONS}
                selected={values.voice}
                onClose={() => setShowVoicePicker(false)}
                onSelect={(voice) => {
                    updateValues((prev) => ({ ...prev, voice }));
                    setShowVoicePicker(false);
                }}
            />
        </View>
    );
}
