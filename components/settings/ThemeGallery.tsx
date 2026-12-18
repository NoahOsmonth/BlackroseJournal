import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import { JournalLandscape } from '@/components/ui/JournalLandscape';
import { BLACKROSE_PALETTE } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { ThemePreference } from '@/hooks/useThemeSettings';

const choices = [['light', 'Light'], ['dark', 'Dark'], ['system', 'System']] as const;

/** Try a reading mode from the overview without opening a nested sheet. */
export function ThemeGallery({ theme, onChange }: {
    theme: ThemePreference;
    onChange: (value: ThemePreference) => void;
}) {
    const colors = BLACKROSE_PALETTE[useColorScheme() === 'dark' ? 'dark' : 'light'];

    return (
        <View accessibilityRole="radiogroup" accessibilityLabel="Theme" className="flex-row gap-2 px-4 pb-3">
            {choices.map(([value, label]) => {
                const selected = theme === value;
                return (
                    <Pressable
                        key={value}
                        onPress={() => onChange(value)}
                        accessibilityRole="radio"
                        accessibilityLabel={`Select ${label} theme`}
                        aria-checked={selected}
                        accessibilityState={{ checked: selected, selected }}
                        className="min-w-0 flex-1 gap-1 active:opacity-70"
                    >
                        <View style={{
                            padding: 3, borderRadius: 14, borderWidth: 1.5,
                            borderColor: selected ? colors.roseMuted : 'transparent',
                        }}>
                            <View style={{ aspectRatio: 1.65, width: '100%', borderRadius: 10, overflow: 'hidden' }}>
                                <JournalLandscape mode={value} />
                            </View>
                        </View>
                        <View className="flex-row items-center justify-center gap-1">
                            {selected && <Ionicons name="checkmark" color={colors.roseMuted} size={15} />}
                            <Text style={{
                                flexShrink: 1, fontFamily: selected ? 'PlusJakartaSansSemiBold' : 'PlusJakartaSansMedium',
                                fontSize: 13, color: selected ? colors.text : colors.text2,
                            }}>
                                {label}
                            </Text>
                        </View>
                    </Pressable>
                );
            })}
        </View>
    );
}
