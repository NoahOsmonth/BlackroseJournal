import React from 'react';
import { Pressable, Text, View } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

import { BLACKROSE_PALETTE } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { SettingsSection } from './SettingsSection';

interface AboutSettingsSectionProps {
    readonly onAboutPress: () => void;
    readonly onPrivacyPress: () => void;
    readonly onCrashLogsPress: () => void;
    readonly embedded?: boolean;
}

const ROW_SEAM = 'border-background-light dark:border-background-dark';

interface AboutRowProps {
    readonly label: string;
    readonly showBorder?: boolean;
    readonly onPress: () => void;
}

/** One quiet about row — label left, chevron right, 1px canvas seam between. */
function AboutRow({ label, showBorder = true, onPress }: AboutRowProps) {
    const isDark = useColorScheme() === 'dark';
    const chevronColor = isDark ? BLACKROSE_PALETTE.dark.text2 : BLACKROSE_PALETTE.light.text2;

    return (
        <Pressable
            onPress={onPress}
            accessibilityRole="button"
            accessibilityLabel={label}
            className={`min-h-12 flex-row items-center justify-between px-4 py-3.5 active:opacity-75 ${
                showBorder ? `border-b ${ROW_SEAM}` : ''
            }`}
        >
            <Text className="font-sans-medium text-[15px] text-text-light dark:text-text-dark">{label}</Text>
            <MaterialIcons name="chevron-right" size={20} color={chevronColor} />
        </Pressable>
    );
}

export function AboutSettingsSection({
    onAboutPress,
    onPrivacyPress,
    onCrashLogsPress,
    embedded = false,
}: AboutSettingsSectionProps) {
    return (
        <SettingsSection title="About" embedded={embedded}>
            <View className="overflow-hidden rounded-[14px] bg-surface-light dark:bg-surface-dark">
                <AboutRow label="About Blackrose" onPress={onAboutPress} />
                <AboutRow label="Privacy Policy" onPress={onPrivacyPress} />
                <AboutRow label="Crash logs" showBorder={false} onPress={onCrashLogsPress} />
            </View>
        </SettingsSection>
    );
}
