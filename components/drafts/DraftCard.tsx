import React from 'react';
import { Pressable, Text, View } from 'react-native';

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

// Keep the history title and date hierarchy. Destructive actions have a
// dedicated target, away from the title that opens the draft.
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
    const colors = BLACKROSE_PALETTE[useColorScheme() === 'dark' ? 'dark' : 'light'];
    const handleOpen = onPress ?? onRestore;
    const meta = { fontFamily: 'PlusJakartaSansMedium', fontSize: 12, lineHeight: 18 };
    const action = { fontFamily: 'PlusJakartaSansMedium', fontSize: 14 };

    return (
        <AnimatedRemove removing={removing} onExited={onExited}>
            <View className="rounded-2xl px-4 pb-1 pt-4" style={{ backgroundColor: colors.surface }}>
                <Pressable
                    onPress={handleOpen}
                    disabled={!handleOpen}
                    accessibilityRole={handleOpen ? 'button' : undefined}
                    accessibilityLabel={handleOpen ? `Open draft: ${title}` : undefined}
                    accessibilityHint={`${label}, ${timeLabel}`}
                    className="min-h-[44px] active:opacity-70"
                >
                    <View className="flex-row flex-wrap justify-between gap-1">
                        <Text style={{ ...meta, color: colors.roseMuted }}>{label}</Text>
                        <Text style={{ ...meta, color: colors.text2 }}>{timeLabel}</Text>
                    </View>
                    <Text
                        numberOfLines={3}
                        style={{
                            fontFamily: 'PlayfairDisplayRegular', fontSize: 20, lineHeight: 28,
                            marginTop: 6, marginBottom: 10, color: colors.text,
                        }}
                    >
                        {title}
                    </Text>
                </Pressable>
                <View className="flex-row justify-between" style={{ borderTopWidth: 1, borderTopColor: colors.hairlineSubtle }}>
                    <Pressable
                        onPress={onDelete}
                        disabled={removing}
                        accessibilityRole="button"
                        accessibilityLabel="Delete"
                        accessibilityHint={title}
                        className="min-h-[44px] justify-center pr-4 active:opacity-60"
                    >
                        <Text style={{ ...action, color: colors.danger }}>Delete</Text>
                    </Pressable>
                    {onRestore && (
                        <Pressable
                            onPress={onRestore}
                            disabled={removing}
                            accessibilityRole="button"
                            accessibilityLabel="Restore"
                            accessibilityHint={title}
                            className="min-h-[44px] justify-center pl-4 active:opacity-60"
                        >
                            <Text style={{ ...action, color: colors.text }}>Restore</Text>
                        </Pressable>
                    )}
                </View>
            </View>
        </AnimatedRemove>
    );
}
