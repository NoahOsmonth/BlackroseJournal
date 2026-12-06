import React from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

import { Persona } from '@/services/personas/personasStorage.types';
import { BLACKROSE_PALETTE } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

const FONT_MEDIUM = { fontFamily: 'PlusJakartaSansMedium' };
const FONT_SEMIBOLD = { fontFamily: 'PlusJakartaSansSemiBold' };

interface PersonaSettingsSheetProps {
    visible: boolean;
    persona: Persona | null;
    onClose: () => void;
    onEdit: (persona: Persona) => void;
    onAdvanced: (persona: Persona) => void;
    onDelete: (persona: Persona) => void;
}

export function PersonaSettingsSheet({
    visible,
    persona,
    onClose,
    onEdit,
    onAdvanced,
    onDelete,
}: PersonaSettingsSheetProps) {
    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';
    const iconSecondaryColor = isDark ? BLACKROSE_PALETTE.dark.text2 : BLACKROSE_PALETTE.light.text2;
    const iconDangerColor = isDark ? BLACKROSE_PALETTE.dark.danger : BLACKROSE_PALETTE.light.danger;

    if (!persona) {
        return null;
    }

    return (
        <Modal visible={visible} animationType="slide" transparent>
            <View className="flex-1 bg-black/60 justify-end">
                <Pressable className="flex-1" onPress={onClose} accessibilityLabel="Close persona settings" />
                <View className="bg-surface-light dark:bg-surface-dark rounded-t-[20px] px-5 pt-4 pb-8">
                    <View className="items-center mb-4">
                        <View className="w-10 h-1 bg-divider-light dark:bg-divider-dark rounded-full" />
                    </View>
                    <View className="items-center mb-4">
                        <Text
                            className="font-sans-semibold text-[18px] leading-[24px] text-text-light dark:text-text-dark"
                            style={FONT_SEMIBOLD}
                        >
                            Persona settings
                        </Text>
                        <Text className="font-sans text-[13px] text-text-muted-light dark:text-text-muted-dark mt-1">
                            {persona.name}
                        </Text>
                    </View>
                    <View>
                        <Pressable
                            onPress={() => onEdit(persona)}
                            className="min-h-[52px] flex-row items-center gap-3 border-t border-background-light px-1 dark:border-background-dark"
                            accessibilityLabel="Edit persona"
                        >
                            <MaterialIcons
                                name="edit"
                                size={20}
                                color={iconSecondaryColor}
                            />
                            <Text
                                className="font-sans-medium text-[16px] text-text-light dark:text-text-dark"
                                style={FONT_MEDIUM}
                            >
                                Edit persona
                            </Text>
                        </Pressable>
                        <Pressable
                            onPress={() => onAdvanced(persona)}
                            className="min-h-[52px] flex-row items-center gap-3 border-t border-background-light px-1 dark:border-background-dark"
                            accessibilityLabel="Advanced settings"
                        >
                            <MaterialIcons
                                name="auto-awesome"
                                size={20}
                                color={iconSecondaryColor}
                            />
                            <Text
                                className="font-sans-medium text-[16px] text-text-light dark:text-text-dark"
                                style={FONT_MEDIUM}
                            >
                                Advanced settings
                            </Text>
                        </Pressable>
                        <Pressable
                            onPress={() => onDelete(persona)}
                            className="min-h-[52px] flex-row items-center gap-3 border-t border-background-light px-1 dark:border-background-dark"
                            accessibilityLabel="Delete persona"
                        >
                            <MaterialIcons name="delete-outline" size={20} color={iconDangerColor} />
                            <Text
                                className="font-sans-medium text-[16px] text-danger-light dark:text-danger-dark"
                                style={FONT_MEDIUM}
                            >
                                Delete persona
                            </Text>
                        </Pressable>
                    </View>
                    <Pressable
                        onPress={onClose}
                        className="mt-2 min-h-[52px] border-t border-background-light items-center justify-center dark:border-background-dark"
                        accessibilityLabel="Close persona settings"
                    >
                        <Text
                            className="font-sans-medium text-[15px] text-text-secondary-light dark:text-text-secondary-dark"
                            style={FONT_MEDIUM}
                        >
                            Close
                        </Text>
                    </Pressable>
                </View>
            </View>
        </Modal>
    );
}
