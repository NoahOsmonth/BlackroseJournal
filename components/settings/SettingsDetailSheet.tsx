import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';

import { useSettingsColors } from './SettingsGroupCard';

interface SettingsTopBarProps {
    readonly title: string;
    readonly onBack: () => void;
    readonly onClose?: () => void;
}

export function SettingsTopBar({ title, onBack, onClose }: SettingsTopBarProps) {
    const insets = useSafeAreaInsets();
    const colors = useSettingsColors();
    const button = 'h-11 w-11 items-center justify-center active:opacity-60';
    return (
        <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 8, flexDirection: 'row', alignItems: 'center' }}>
            <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel="Go back" className={button}>
                <Ionicons name="chevron-back" size={25} color={colors.text} />
            </Pressable>
            <Text
                accessibilityRole="header"
                style={{
                    flex: 1, textAlign: 'center', color: colors.text, fontFamily: 'PlayfairDisplayRegular',
                    fontSize: onClose ? 22 : 28, lineHeight: onClose ? 31 : 40,
                }}
            >
                {title}
            </Text>
            {onClose ? (
                <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close settings" className={button}>
                    <Ionicons name="close" size={23} color={colors.text} />
                </Pressable>
            ) : <View style={{ width: 44 }} />}
        </View>
    );
}

interface SettingsDetailSheetProps {
    readonly title: string;
    readonly onBack: () => void;
    readonly onClose: () => void;
    readonly children: React.ReactNode;
}

export function SettingsDetailSheet({ title, onBack, onClose, children }: SettingsDetailSheetProps) {
    const insets = useSafeAreaInsets();
    const colors = useSettingsColors();

    return (
        <View testID="settings-detail-sheet" className="absolute inset-0 z-50" style={{ backgroundColor: colors.bg }} accessibilityViewIsModal>
            <SettingsTopBar title={title} onBack={onBack} onClose={onClose} />
            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={{
                    paddingHorizontal: 16, paddingTop: 16,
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
