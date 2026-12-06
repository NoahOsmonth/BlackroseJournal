/**
 * The collapsed "Advanced" block of the AI service form: option filters, the
 * fallback memory size, and the manual option-name escape hatch.
 */
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { LoadingBar } from '@/components/ui/LoadingBar';
import { ROSEBUD_SETTINGS_COLORS } from './SettingsGroupCard';

const LABEL_COLOR = '#878887';
const INPUT_BORDER_COLOR = '#2C2C2E';
const PLACEHOLDER_COLOR = '#6C6D6C';

const styles = StyleSheet.create({
    container: {
        padding: 16,
        gap: 14,
    },
    label: {
        fontFamily: 'PlusJakartaSansMedium',
        fontSize: 13,
        color: LABEL_COLOR,
        marginBottom: 6,
    },
    input: {
        backgroundColor: ROSEBUD_SETTINGS_COLORS.canvas,
        borderRadius: 10,
        height: 46,
        paddingHorizontal: 14,
        borderWidth: 1,
        borderColor: INPUT_BORDER_COLOR,
        color: ROSEBUD_SETTINGS_COLORS.textPrimary,
        fontFamily: 'PlusJakartaSansRegular',
        fontSize: 15,
    },
    hint: {
        fontFamily: 'PlusJakartaSansRegular',
        fontSize: 12,
        lineHeight: 17,
        color: ROSEBUD_SETTINGS_COLORS.textMuted,
        marginTop: 6,
    },
});

type ProviderAdvancedFieldsProps = {
    readonly modelFilterPatterns: string;
    readonly onChangeModelFilterPatterns: (value: string) => void;
    readonly fallbackContextWindow: string;
    readonly onChangeFallbackContextWindow: (value: string) => void;
    /** Adds an option name the service's list did not include. */
    readonly onAddManualModel: (modelId: string) => Promise<void>;
};

export function ProviderAdvancedFields({
    modelFilterPatterns,
    onChangeModelFilterPatterns,
    fallbackContextWindow,
    onChangeFallbackContextWindow,
    onAddManualModel,
}: ProviderAdvancedFieldsProps) {
    const [manualModelId, setManualModelId] = useState('');
    const [isAddingManual, setIsAddingManual] = useState(false);

    const handleAddManualModel = () => {
        const id = manualModelId.trim();
        if (!id || isAddingManual) return;
        setIsAddingManual(true);
        void onAddManualModel(id).finally(() => {
            setIsAddingManual(false);
            setManualModelId('');
        });
    };

    const addDisabled = isAddingManual || !manualModelId.trim();

    return (
        <View style={styles.container}>
            <View>
                <Text style={styles.label}>Show only some options</Text>
                <TextInput
                    value={modelFilterPatterns}
                    onChangeText={onChangeModelFilterPatterns}
                    placeholder="gpt-4o, claude-"
                    placeholderTextColor={PLACEHOLDER_COLOR}
                    autoCapitalize="none"
                    autoCorrect={false}
                    style={styles.input}
                    accessibilityLabel="Words to match in option names"
                />
                <Text style={styles.hint}>
                    Words to match in the option names, separated by commas. Leave empty to show everything.
                </Text>
            </View>
            <View>
                <Text style={styles.label}>Memory size (if not detected)</Text>
                <TextInput
                    value={fallbackContextWindow}
                    onChangeText={onChangeFallbackContextWindow}
                    placeholder="128000"
                    placeholderTextColor={PLACEHOLDER_COLOR}
                    keyboardType="number-pad"
                    style={styles.input}
                    accessibilityLabel="Memory size if not detected"
                />
                <Text style={styles.hint}>
                    How much of a conversation the AI can keep in mind. Only used when the app can’t detect it.
                </Text>
            </View>
            <View>
                <Text style={styles.label}>Add an option by name</Text>
                <Text style={[styles.hint, { marginTop: 0, marginBottom: 8 }]}>
                    Type the name your AI service uses when it isn’t listed (for example gpt-4o-mini).
                </Text>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                    <TextInput
                        value={manualModelId}
                        onChangeText={setManualModelId}
                        placeholder="gpt-4o-mini"
                        placeholderTextColor={PLACEHOLDER_COLOR}
                        autoCapitalize="none"
                        autoCorrect={false}
                        returnKeyType="done"
                        onSubmitEditing={handleAddManualModel}
                        style={[styles.input, { flex: 1 }]}
                        accessibilityLabel="AI option name"
                    />
                    <Pressable
                        onPress={handleAddManualModel}
                        disabled={addDisabled}
                        style={({ pressed }) => ({
                            height: 46,
                            paddingHorizontal: 16,
                            alignItems: 'center',
                            justifyContent: 'center',
                            borderRadius: 10,
                            borderWidth: 1,
                            borderColor: ROSEBUD_SETTINGS_COLORS.border,
                            backgroundColor: 'transparent',
                            opacity: addDisabled ? 0.45 : pressed ? 0.72 : 1,
                        })}
                        accessibilityRole="button"
                        accessibilityLabel="Add option by name"
                        accessibilityState={{ disabled: addDisabled }}
                    >
                        {isAddingManual ? (
                            <LoadingBar size="sm" accessibilityLabel="Adding option" />
                        ) : (
                            <Text
                                style={{
                                    fontFamily: 'PlusJakartaSansSemiBold',
                                    fontSize: 14,
                                    color: ROSEBUD_SETTINGS_COLORS.textPrimary,
                                }}
                            >
                                Add
                            </Text>
                        )}
                    </Pressable>
                </View>
            </View>
        </View>
    );
}
