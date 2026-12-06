import React from 'react';
import { Pressable, Text, View } from 'react-native';

import type {
    EmojiStylePreference,
    ThemePreference,
} from '@/hooks/useThemeSettings';
import { SettingsSection } from './SettingsSection';

interface AppearanceSettingsSectionProps {
    readonly theme: ThemePreference;
    readonly emojiStyle: EmojiStylePreference;
    readonly onThemeChange: (theme: ThemePreference) => void;
    readonly onEmojiStyleChange: (style: EmojiStylePreference) => void;
    readonly embedded?: boolean;
}

interface OptionButtonProps<TValue extends string> {
    readonly label: string;
    readonly value: TValue;
    readonly activeValue: TValue;
    readonly onPress: (value: TValue) => void;
    readonly accessibilityLabel: string;
    readonly isLast: boolean;
}

/**
 * One segment of the concept's two stacked switches: three equal cells inside a
 * single rounded outline, the active cell on a filled surface-2 chip. No brand
 * fill and no white-on-orange label.
 */
function OptionButton<TValue extends string>({
    label,
    value,
    activeValue,
    onPress,
    accessibilityLabel,
    isLast,
}: OptionButtonProps<TValue>) {
    const isActive = activeValue === value;

    return (
        <Pressable
            onPress={() => onPress(value)}
            className={[
                'h-10 flex-1 items-center justify-center rounded-[8px]',
                isLast ? '' : 'mr-1',
                isActive ? 'bg-bone-light dark:bg-bone-dark' : '',
            ].join(' ')}
            accessibilityRole="radio"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={accessibilityLabel}
        >
            <Text
                className={
                    isActive
                        ? 'font-sans-semibold text-[14px] text-on-bone-light dark:text-on-bone-dark'
                        : 'font-sans-medium text-[14px] text-ink-2-light dark:text-ink-2-dark'
                }
                numberOfLines={1}
            >
                {label}
            </Text>
        </Pressable>
    );
}

export function AppearanceSettingsSection({
    theme,
    emojiStyle,
    onThemeChange,
    onEmojiStyleChange,
    embedded = false,
}: AppearanceSettingsSectionProps) {
    const switches: {
        key: string;
        label: string;
        options: { label: string; value: string; accessibilityLabel: string }[];
        active: string;
        onPress: (value: string) => void;
    }[] = [
        {
            key: 'theme',
            label: 'Theme',
            options: [
                { label: 'Light', value: 'light', accessibilityLabel: 'Select Light theme' },
                { label: 'Dark', value: 'dark', accessibilityLabel: 'Select Dark theme' },
                { label: 'System', value: 'system', accessibilityLabel: 'Select System theme' },
            ],
            active: theme,
            onPress: (value) => onThemeChange(value as ThemePreference),
        },
        {
            key: 'emoji',
            label: 'Emoji style',
            options: [
                { label: 'Standard', value: 'native', accessibilityLabel: 'Select Standard emoji style' },
                { label: 'Flat', value: 'flat', accessibilityLabel: 'Select Flat emoji style' },
                { label: '3D', value: '3d', accessibilityLabel: 'Select 3D emoji style' },
            ],
            active: emojiStyle,
            onPress: (value) => onEmojiStyleChange(value as EmojiStylePreference),
        },
    ];

    return (
        <SettingsSection title="Appearance" embedded={embedded}>
            <View className="overflow-hidden rounded-[14px] bg-surface-light dark:bg-surface-dark">
                {switches.map((row, rowIndex) => (
                    <View
                        key={row.key}
                        className={`p-4 ${
                            rowIndex < switches.length - 1
                                ? 'border-b border-background-light dark:border-background-dark'
                                : ''
                        }`}
                    >
                        <Text className="mb-2.5 font-sans-medium text-[13px] text-text-muted-light dark:text-text-muted-dark">
                            {row.label}
                        </Text>
                        <View className="flex-row items-stretch overflow-hidden rounded-[10px] bg-background-light p-1 dark:bg-background-dark">
                            {row.options.map((option, index) => (
                                <OptionButton
                                    key={option.value}
                                    label={option.label}
                                    value={option.value}
                                    activeValue={row.active}
                                    onPress={row.onPress}
                                    accessibilityLabel={option.accessibilityLabel}
                                    isLast={index === row.options.length - 1}
                                />
                            ))}
                        </View>
                    </View>
                ))}
            </View>
        </SettingsSection>
    );
}
