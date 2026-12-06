import React, { useEffect, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

import { BLACKROSE_PALETTE } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export interface IntentionFormValues {
    title: string;
    description: string;
}

interface IntentionFormProps {
    title: string;
    submitLabel: string;
    initialValues: IntentionFormValues;
    areaLabel?: string;
    onSubmit: (values: IntentionFormValues) => void;
    onCancel: () => void;
    onChange?: (values: IntentionFormValues) => void;
    isSaving?: boolean;
}

const FONT_MEDIUM = { fontFamily: 'PlusJakartaSansMedium' };
const FONT_SEMIBOLD = { fontFamily: 'PlusJakartaSansSemiBold' };
const SEAM = 'border-background-light dark:border-background-dark';

/** Quiet editor: Plus Jakarta Sans header, borderless surface card, muted counter. */
export function IntentionForm({
    title,
    submitLabel,
    initialValues,
    areaLabel,
    onSubmit,
    onCancel,
    onChange,
    isSaving = false,
}: IntentionFormProps) {
    const [values, setValues] = useState<IntentionFormValues>(initialValues);
    const isDark = useColorScheme() === 'dark';
    const ink = isDark ? BLACKROSE_PALETTE.dark.text : BLACKROSE_PALETTE.light.text;
    const quietInk = isDark ? BLACKROSE_PALETTE.dark.text2 : BLACKROSE_PALETTE.light.text2;

    useEffect(() => {
        setValues(initialValues);
    }, [initialValues]);

    const updateValues = (next: IntentionFormValues) => {
        setValues(next);
        onChange?.(next);
    };

    const canSubmit = values.title.trim().length > 0 && !isSaving;

    return (
        <View className="flex-1 bg-background-light dark:bg-background-dark">
            <View className="min-h-[56px] flex-row items-center justify-between bg-surface-light px-4 py-2 dark:bg-surface-dark">
                <Pressable
                    onPress={onCancel}
                    className="min-h-11 min-w-11 items-center justify-center"
                    accessibilityLabel="Back"
                >
                    <MaterialIcons name="arrow-back" size={24} color={ink} />
                </Pressable>
                <Text
                    className="font-sans-semibold text-[18px] leading-[24px] text-text-light dark:text-text-dark"
                    style={FONT_SEMIBOLD}
                >
                    {title}
                </Text>
                <Pressable
                    onPress={() => canSubmit && onSubmit(values)}
                    disabled={!canSubmit}
                    accessibilityLabel={submitLabel}
                    className={`min-h-9 items-center justify-center rounded-control px-3.5 ${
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

            <View className="px-5 pt-4 pb-10">
                {areaLabel && (
                    <View className="items-center pb-4">
                        <View className="rounded-[6px] bg-surface-light px-3.5 py-1.5 dark:bg-surface-dark">
                            <Text
                                className="font-sans-medium text-[13px] text-text-secondary-light dark:text-[#B6B8B4]"
                                style={FONT_MEDIUM}
                            >
                                {areaLabel}
                            </Text>
                        </View>
                    </View>
                )}

                <View className="mb-6 overflow-hidden rounded-[14px] bg-surface-light dark:bg-surface-dark">
                    <View className={`border-b ${SEAM}`}>
                        <TextInput
                            value={values.title}
                            onChangeText={(text) => updateValues({ ...values, title: text })}
                            placeholder="Intention title"
                            placeholderTextColor={quietInk}
                            className="min-h-14 px-4 py-3 font-sans-medium text-[17px] text-text-light dark:text-text-dark"
                            maxLength={80}
                        />
                    </View>
                    <View className="p-4">
                        <TextInput
                            value={values.description}
                            onChangeText={(text) => updateValues({ ...values, description: text })}
                            placeholder="Describe why this intention matters..."
                            placeholderTextColor={quietInk}
                            className="h-32 font-sans text-[15px] text-text-light dark:text-text-dark"
                            multiline
                            maxLength={280}
                        />
                        <View className="absolute bottom-4 right-4">
                            <Text className="font-sans text-[13px] text-text-secondary-light dark:text-text-secondary-dark">
                                {values.description.length} / 280
                            </Text>
                        </View>
                    </View>
                </View>
            </View>
        </View>
    );
}
