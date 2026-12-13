import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
    PROVIDER_KIND_OPTIONS,
    type ProviderKind,
    type ProviderKindOption,
} from '@/services/ai/customModels';
import { ROSEBUD_SETTINGS_COLORS, SettingsSeam } from './SettingsGroupCard';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

const SUBTITLE_COLOR = '#878887';

const KIND_ICONS: Record<ProviderKind, IoniconName> = {
    openai: 'git-network-outline',
    google: 'sparkles-outline',
    anthropic: 'book-outline',
};

function OptionRow({
    option,
    selected,
    onPress,
}: {
    readonly option: ProviderKindOption;
    readonly selected: boolean;
    readonly onPress: () => void;
}) {
    const [pressed, setPressed] = useState(false);

    return (
        <Pressable
            onPress={onPress}
            onPressIn={() => setPressed(true)}
            onPressOut={() => setPressed(false)}
            accessibilityRole="button"
            accessibilityLabel={`Add ${option.label} as the AI service`}
            accessibilityState={{ selected }}
            testID={`provider-kind-${option.kind}`}
            style={{
                minHeight: 64,
                paddingHorizontal: 16,
                paddingVertical: 14,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                opacity: pressed ? 0.72 : 1,
            }}
        >
            <Ionicons
                name={KIND_ICONS[option.kind]}
                size={20}
                color={selected ? ROSEBUD_SETTINGS_COLORS.ctaFill : ROSEBUD_SETTINGS_COLORS.textPrimary}
            />
            <View style={{ minWidth: 0, flex: 1, gap: 2 }}>
                <Text
                    numberOfLines={1}
                    style={{
                        fontFamily: 'PlusJakartaSansSemiBold',
                        fontSize: 15,
                        lineHeight: 20,
                        color: ROSEBUD_SETTINGS_COLORS.textPrimary,
                    }}
                >
                    {option.label}
                </Text>
                <Text
                    numberOfLines={2}
                    style={{
                        fontFamily: 'PlusJakartaSansRegular',
                        fontSize: 13,
                        lineHeight: 18,
                        color: SUBTITLE_COLOR,
                    }}
                >
                    {option.description}
                </Text>
            </View>
            {selected ? (
                <Ionicons name="checkmark" size={20} color={ROSEBUD_SETTINGS_COLORS.ctaFill} />
            ) : (
                <Ionicons name="chevron-forward" size={16} color={ROSEBUD_SETTINGS_COLORS.chevron} />
            )}
        </Pressable>
    );
}

export type ProviderKindPickerSheetProps = {
    readonly visible: boolean;
    readonly selectedKind?: ProviderKind;
    readonly onSelect: (kind: ProviderKind) => void;
    readonly onClose: () => void;
};

export function ProviderKindPickerSheet({
    visible,
    selectedKind,
    onSelect,
    onClose,
}: ProviderKindPickerSheetProps) {
    const insets = useSafeAreaInsets();

    return (
        <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
            <View
                style={{
                    flex: 1,
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    backgroundColor: 'rgba(0, 0, 0, 0.72)',
                }}
            >
                <Pressable
                    style={{ flex: 1, alignSelf: 'stretch' }}
                    onPress={onClose}
                    accessibilityLabel="Dismiss the AI service picker"
                />
                <View
                    style={{
                        width: '100%',
                        maxWidth: 576,
                        backgroundColor: ROSEBUD_SETTINGS_COLORS.surface,
                        borderTopLeftRadius: 20,
                        borderTopRightRadius: 20,
                        overflow: 'hidden',
                    }}
                >
                    <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 16 }}>
                        <View style={{ alignItems: 'center' }}>
                            <View
                                style={{
                                    width: 40,
                                    height: 4,
                                    borderRadius: 2,
                                    backgroundColor: ROSEBUD_SETTINGS_COLORS.border,
                                }}
                            />
                        </View>
                        <Text
                            style={{
                                marginTop: 14,
                                textAlign: 'center',
                                fontFamily: 'PlusJakartaSansSemiBold',
                                fontSize: 18,
                                lineHeight: 24,
                                color: ROSEBUD_SETTINGS_COLORS.textPrimary,
                            }}
                        >
                            Add service
                        </Text>
                        <Text
                            style={{
                                marginTop: 4,
                                textAlign: 'center',
                                fontFamily: 'PlusJakartaSansRegular',
                                fontSize: 13,
                                lineHeight: 18,
                                color: SUBTITLE_COLOR,
                            }}
                        >
                            Pick where your AI comes from. You can edit every field next.
                        </Text>
                    </View>

                    <SettingsSeam />
                    <View>
                        {PROVIDER_KIND_OPTIONS.map((option, idx) => (
                            <React.Fragment key={option.kind}>
                                {idx > 0 ? <SettingsSeam /> : null}
                                <OptionRow
                                    option={option}
                                    selected={selectedKind === option.kind}
                                    onPress={() => onSelect(option.kind)}
                                />
                            </React.Fragment>
                        ))}
                    </View>
                    <SettingsSeam />

                    <Pressable
                        onPress={onClose}
                        style={{
                            minHeight: 52,
                            alignItems: 'center',
                            justifyContent: 'center',
                            paddingTop: 12,
                            paddingBottom: Math.max(insets.bottom, 12),
                        }}
                        accessibilityRole="button"
                        accessibilityLabel="Cancel adding a service"
                    >
                        <Text
                            style={{
                                fontFamily: 'PlusJakartaSansMedium',
                                fontSize: 15,
                                color: ROSEBUD_SETTINGS_COLORS.textPrimary,
                            }}
                        >
                            Cancel
                        </Text>
                    </Pressable>
                </View>
            </View>
        </Modal>
    );
}
