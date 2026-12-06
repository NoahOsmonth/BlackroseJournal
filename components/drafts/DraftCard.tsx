import React from 'react';
import { Pressable, Text, View } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

import { AnimatedRemove } from '@/components/ui/AnimatedRemove';
import { BLACKROSE_PALETTE } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface DraftCardProps {
    /** Sentence-case provenance, e.g. "Journal" or "Intention check-in". */
    label: string;
    title: string;
    /** Relative time, e.g. "Today, 5:17 pm". */
    timeLabel: string;
    removing: boolean;
    onPress?: () => void;
    onDelete: () => void;
    onRestore?: () => void;
    onExited: () => void;
}

/**
 * Rosebud draft card: borderless #1E1E20 surface (14px radius, 16px padding)
 * with muted #878887 source/timestamp, 16px PlusJakartaSansSemiBold title,
 * and a clean delete icon on the right.
 */
export function DraftCard({
    label,
    title,
    timeLabel,
    removing,
    onPress,
    onDelete,
    onRestore,
    onExited,
}: DraftCardProps) {
    const isDark = useColorScheme() === 'dark';
    const metaColor = isDark ? BLACKROSE_PALETTE.dark.text2 : BLACKROSE_PALETTE.light.text2;
    const handleOpen = onPress ?? onRestore;

    return (
        <AnimatedRemove removing={removing} onExited={onExited}>
            <View className="flex-row items-center rounded-[14px] bg-surface-light p-4 dark:bg-surface-dark">
                <Pressable
                    onPress={handleOpen}
                    disabled={!handleOpen}
                    accessibilityRole={handleOpen ? 'button' : undefined}
                    accessibilityLabel={handleOpen ? `Open draft: ${title}` : undefined}
                    className={handleOpen ? 'flex-1 pr-3 active:opacity-80' : 'flex-1 pr-3'}
                >
                    <Text
                        className="text-[12px] text-text-secondary-light dark:text-text-secondary-dark"
                        style={{ fontFamily: 'PlusJakartaSansMedium' }}
                        numberOfLines={1}
                    >
                        {label} · {timeLabel}
                    </Text>
                    <Text
                        className="mt-1.5 text-[16px] leading-[22px] text-text-light dark:text-text-dark"
                        style={{ fontFamily: 'PlusJakartaSansSemiBold' }}
                        numberOfLines={3}
                    >
                        {title}
                    </Text>
                </Pressable>

                <Pressable
                    onPress={onDelete}
                    accessibilityRole="button"
                    accessibilityLabel="Delete draft"
                    hitSlop={8}
                    className="h-10 w-10 shrink-0 items-center justify-center rounded-full active:opacity-70"
                >
                    <MaterialIcons name="delete-outline" size={20} color={metaColor} />
                </Pressable>
            </View>
        </AnimatedRemove>
    );
}
