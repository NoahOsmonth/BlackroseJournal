import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';

import { ROSEBUD_SETTINGS_COLORS } from './SettingsGroupCard';

interface SettingsTopBarProps {
    readonly title: string;
    readonly onBack: () => void;
    readonly onClose: () => void;
    readonly titleSize?: number;
}

export function SettingsTopBar({
    title,
    onBack,
    onClose,
    titleSize = 20,
}: SettingsTopBarProps) {
    const insets = useSafeAreaInsets();

    return (
        <View
            style={{
                backgroundColor: ROSEBUD_SETTINGS_COLORS.surface,
                paddingTop: insets.top,
            }}
        >
            <View
                style={{
                    height: 56,
                    paddingHorizontal: 12,
                    flexDirection: 'row',
                    alignItems: 'center',
                }}
            >
                <Pressable
                    onPress={onBack}
                    hitSlop={10}
                    accessibilityRole="button"
                    accessibilityLabel="Go back"
                    style={({ pressed }) => ({
                        width: 40,
                        height: 40,
                        alignItems: 'center',
                        justifyContent: 'center',
                        opacity: pressed ? 0.7 : 1,
                    })}
                >
                    <Ionicons
                        name="arrow-back"
                        size={22}
                        color={ROSEBUD_SETTINGS_COLORS.textPrimary}
                    />
                </Pressable>
                <Text
                    numberOfLines={1}
                    style={{
                        flex: 1,
                        marginLeft: 8,
                        color: ROSEBUD_SETTINGS_COLORS.textPrimary,
                        fontFamily: 'PlusJakartaSansSemiBold',
                        fontSize: titleSize,
                    }}
                >
                    {title}
                </Text>
                <Pressable
                    onPress={onClose}
                    hitSlop={10}
                    accessibilityRole="button"
                    accessibilityLabel="Close settings"
                    style={({ pressed }) => ({
                        width: 40,
                        height: 40,
                        alignItems: 'center',
                        justifyContent: 'center',
                        opacity: pressed ? 0.7 : 1,
                    })}
                >
                    <Ionicons
                        name="close"
                        size={22}
                        color={ROSEBUD_SETTINGS_COLORS.textPrimary}
                    />
                </Pressable>
            </View>
        </View>
    );
}

interface SettingsDetailSheetProps {
    readonly title: string;
    readonly onBack: () => void;
    readonly onClose: () => void;
    readonly children: React.ReactNode;
}

export function SettingsDetailSheet({
    title,
    onBack,
    onClose,
    children,
}: SettingsDetailSheetProps) {
    const insets = useSafeAreaInsets();

    return (
        <View
            testID="settings-detail-sheet"
            style={{
                position: 'absolute',
                top: 0,
                right: 0,
                bottom: 0,
                left: 0,
                zIndex: 50,
                backgroundColor: ROSEBUD_SETTINGS_COLORS.canvas,
            }}
        >
            <SettingsTopBar
                title={title}
                onBack={onBack}
                onClose={onClose}
                titleSize={18}
            />
            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={{
                    paddingHorizontal: 12,
                    paddingTop: 16,
                    paddingBottom: Math.max(48, insets.bottom + 48),
                }}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >
                {children}
            </ScrollView>
        </View>
    );
}
