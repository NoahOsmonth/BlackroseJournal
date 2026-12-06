import React, { ComponentProps } from 'react';
import { Pressable, Text, View } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

import { BLACKROSE_PALETTE } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type MaterialIconName = ComponentProps<typeof MaterialIcons>['name'];

interface EmptyStateProps {
    title: string;
    message: string;
    icon?: MaterialIconName;
    actionLabel?: string;
    onActionPress?: () => void;
}

/**
 * Quiet empty state: a muted medallion, serif line, then an outlined verb.
 * Replaces the tinted icon chip + filled orange CTA of the old theme.
 */
export function EmptyState({
    title,
    message,
    icon = 'auto-awesome',
    actionLabel,
    onActionPress,
}: EmptyStateProps) {
    const isDark = useColorScheme() === 'dark';
    const ink = isDark ? BLACKROSE_PALETTE.dark.text2 : BLACKROSE_PALETTE.light.text2;
    const hasAction = Boolean(actionLabel && onActionPress);

    return (
        <View
            className="items-center rounded-[14px] bg-surface-light px-5 py-7 dark:bg-surface-dark"
            accessibilityLabel={`${title}. ${message}`}
        >
            <View className="mb-4 h-12 w-12 items-center justify-center rounded-full bg-background-light dark:bg-background-dark">
                <MaterialIcons name={icon} size={20} color={ink} />
            </View>
            <Text
                className="text-center text-[18px] leading-[25px] text-text-light dark:text-text-dark"
                style={{ fontFamily: 'PlusJakartaSansSemiBold' }}
            >
                {title}
            </Text>
            <Text className="mt-2 text-center text-[14px] leading-[21px] text-text-secondary-light dark:text-text-secondary-dark">
                {message}
            </Text>
            {hasAction ? (
                <Pressable
                    onPress={onActionPress}
                    className="mt-5 min-h-[42px] items-center justify-center rounded-[10px] bg-bone-light px-6 dark:bg-bone-dark"
                    accessibilityRole="button"
                    accessibilityLabel={actionLabel}
                >
                    <Text
                        className="text-[14px] text-on-bone-light dark:text-on-bone-dark"
                        style={{ fontFamily: 'PlusJakartaSansSemiBold' }}
                    >
                        {actionLabel}
                    </Text>
                </Pressable>
            ) : null}
        </View>
    );
}
