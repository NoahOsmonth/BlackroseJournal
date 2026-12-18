import React from 'react';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Pressable, Text } from 'react-native';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { journalPage } from '@/components/chat/journalPage';
import { Colors } from '@/constants/theme';
import { useActiveModelContext } from '@/hooks/settings/useActiveModelContext';
import { formatMemoryWindow, formatModelName } from '@/services/ai/modelContext';

type ModelHeaderControlProps = {
    readonly journal?: boolean;
    readonly onPress?: () => void;
    readonly disabled?: boolean;
};

export function ModelHeaderControl({ onPress, disabled = false, journal = false }: ModelHeaderControlProps) {
    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';
    const { context, isLoading } = useActiveModelContext();
    const chevronColor = journal ? journalPage(isDark).secondary : (isDark ? Colors.dark.tabIconDefault : Colors.light.tabIconDefault);
    const interactive = Boolean(onPress) && !disabled;

    let label: string;
    if (isLoading && !context) {
        label = 'Checking AI…';
    } else if (context) {
        label = `${formatModelName(context.model)} · ${formatMemoryWindow(context.contextWindow)}`;
    } else {
        label = 'Choose AI';
    }

    const controlStyle = journal
        ? 'min-h-[36px] self-start max-w-full flex-row items-center gap-1 active:opacity-70'
        : 'min-h-[44px] self-start max-w-full flex-row items-center gap-1 border-hairline-light dark:border-hairline-dark focus:border-b active:opacity-60';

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
            className={`${controlStyle} ${disabled ? 'opacity-50' : ''}`}
        >
            <Text
                numberOfLines={1}
                ellipsizeMode="tail"
                className={journal ? 'flex-shrink' : 'flex-shrink text-[13px] text-text-secondary-light dark:text-text-secondary-dark'}
                style={journal
                    ? { fontFamily: 'PlusJakartaSansSemiBold', color: chevronColor, fontSize: 12 }
                    : { fontFamily: 'PlusJakartaSansMedium' }}
            >
                {label}
            </Text>
            {interactive ? (
                <MaterialIcons name="expand-more" size={16} color={chevronColor} />
            ) : null}
        </Pressable>
    );
}
