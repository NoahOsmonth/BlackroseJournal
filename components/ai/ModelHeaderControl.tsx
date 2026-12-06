import React from 'react';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Pressable, Text } from 'react-native';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';
import { useActiveModelContext } from '@/hooks/settings/useActiveModelContext';
import { formatMemoryWindow, formatModelName } from '@/services/ai/modelContext';

type ModelHeaderControlProps = {
    readonly onPress?: () => void;
    readonly disabled?: boolean;
};

export function ModelHeaderControl({ onPress, disabled = false }: ModelHeaderControlProps) {
    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';
    const { context, isLoading } = useActiveModelContext();
    const chevronColor = isDark ? Colors.dark.tabIconDefault : Colors.light.tabIconDefault;
    const interactive = Boolean(onPress) && !disabled;

    let label: string;
    if (isLoading && !context) {
        label = 'Checking AI…';
    } else if (context) {
        label = `${formatModelName(context.model)} · ${formatMemoryWindow(context.contextWindow)}`;
    } else {
        label = 'Choose AI';
    }

    return (
        <Pressable
            onPress={onPress}
            disabled={!interactive}
            accessibilityRole={interactive ? 'button' : undefined}
            accessibilityState={{ disabled: !interactive }}
            accessibilityLabel={
                interactive
                    ? `AI: ${label}. Tap to change.`
                    : `AI: ${label}`
            }
            className={`self-start max-w-full flex-row items-center gap-1.5 rounded-control border border-hairline-light dark:border-hairline-dark bg-surface-light dark:bg-surface-dark pl-2.5 pr-2 py-1.5 active:opacity-80 ${
                disabled ? 'opacity-50' : ''
            }`}
        >
            <Text
                numberOfLines={1}
                ellipsizeMode="tail"
                className="flex-shrink text-[11px] text-text-secondary-light dark:text-text-secondary-dark"
                style={{ fontFamily: 'PlusJakartaSansMedium' }}
            >
                {label}
            </Text>
            {interactive ? (
                <MaterialIcons name="expand-more" size={16} color={chevronColor} />
            ) : null}
        </Pressable>
    );
}
