import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { AnimatedSwitch } from '@/components/ui/AnimatedSwitch';
import { SettingsSeam, useSettingsColors } from './SettingsGroupCard';

interface ProviderOverviewProps {
    enabled: boolean;
    loading: boolean;
    services: { id: string; label: string }[];
    activeId?: string;
    selectedLabel: string;
    hostLabel: string;
    kindLabel?: string;
    narrowed: boolean;
    onToggle: (enabled: boolean) => void;
    onSelect: (id: string) => void;
    onPick: () => void;
}

/** Only display names go into the overview; the connection form owns credentials. */
export function ProviderOverview({
    enabled, loading, services, activeId, selectedLabel, hostLabel,
    kindLabel, narrowed, onToggle, onSelect, onPick,
}: ProviderOverviewProps) {
    const colors = useSettingsColors();
    const regular = { color: colors.text2, fontFamily: 'PlusJakartaSansRegular', fontSize: 13, lineHeight: 19 };
    const title = { color: colors.text, fontFamily: 'PlusJakartaSansSemiBold', fontSize: 16, lineHeight: 22 };

    return (
        <>
            <View style={{ borderRadius: 14, backgroundColor: colors.surface, overflow: 'hidden' }}>
                <View className="flex-row items-center gap-4 p-4">
                    <View className="min-w-0 flex-1 gap-1">
                        <Text style={title}>Use your own AI service</Text>
                        <Text style={regular}>OpenAI compatible, Google AI Studio or Anthropic.</Text>
                    </View>
                    <AnimatedSwitch
                        value={enabled}
                        onValueChange={onToggle}
                        disabled={loading}
                        trackColorOff={colors.hairline}
                        trackColorOn={colors.roseMuted}
                        thumbColor={enabled ? colors.bg : colors.text}
                        accessibilityLabel="Turn on your own AI service"
                    />
                </View>
                <SettingsSeam />
                <Pressable
                    onPress={onPick}
                    className="flex-row items-center gap-3 p-4 active:opacity-60"
                    accessibilityRole="button"
                    accessibilityLabel="Change AI"
                    accessibilityValue={{ text: selectedLabel }}
                >
                    <View className="min-w-0 flex-1 gap-1">
                        <Text style={regular}>Current choice</Text>
                        <Text style={title} numberOfLines={2}>{selectedLabel}</Text>
                        <Text numberOfLines={1} style={regular}>{hostLabel}</Text>
                        {kindLabel && (
                            <View className="mt-1 flex-row flex-wrap gap-2">
                                {[kindLabel, ...(narrowed ? ['Narrowed'] : [])].map((badge) => (
                                    <View key={badge} className="rounded-md px-2 py-1" style={{ backgroundColor: colors.bg }}>
                                        <Text style={{ ...regular, fontSize: 12, color: colors.accent }}>{badge}</Text>
                                    </View>
                                ))}
                            </View>
                        )}
                    </View>
                    <Ionicons name="chevron-forward" size={18} color={colors.text2} />
                </Pressable>
            </View>
            {services.length > 1 && (
                <View className="gap-2">
                    <Text style={{ ...regular, fontFamily: 'PlusJakartaSansMedium', fontSize: 14 }}>Saved services</Text>
                    <View className="flex-row flex-wrap gap-2">
                        {services.map(({ id, label }) => {
                            const active = id === activeId;
                            return (
                                <Pressable
                                    key={id}
                                    onPress={() => onSelect(id)}
                                    className="max-w-full min-w-0 justify-center active:opacity-60"
                                    accessibilityRole="button"
                                    accessibilityState={{ selected: active }}
                                    accessibilityLabel={`Use ${label}`}
                                >
                                    <View
                                        testID={`provider-chip-${id}`}
                                        className="max-w-full min-w-0 min-h-[44px] justify-center rounded-xl px-3 py-2"
                                        style={{ backgroundColor: active ? colors.text : colors.surface }}
                                    >
                                        <Text
                                            numberOfLines={1}
                                            style={{ ...regular, color: active ? colors.bg : colors.text, fontFamily: 'PlusJakartaSansMedium' }}
                                        >
                                            {label}
                                        </Text>
                                    </View>
                                </Pressable>
                            );
                        })}
                    </View>
                </View>
            )}
        </>
    );
}
