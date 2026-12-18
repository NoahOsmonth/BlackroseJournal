import React from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import { AnimatedSwitch } from '@/components/ui/AnimatedSwitch';
import Ionicons from '@expo/vector-icons/Ionicons';

import { BLACKROSE_PALETTE } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type Icon = React.ComponentProps<typeof Ionicons>['name'];

export function useSettingsColors() {
    return BLACKROSE_PALETTE[useColorScheme() === 'dark' ? 'dark' : 'light'];
}

export function SettingsGroupHeader({ title }: { readonly title: string }) {
    const colors = useSettingsColors();
    return (
        <Text
            accessibilityRole="header"
            style={{
                color: colors.roseMuted, fontFamily: 'PlusJakartaSansSemiBold',
                fontSize: 11, letterSpacing: 1.4, textTransform: 'uppercase',
                marginTop: 22, marginBottom: 10, marginHorizontal: 21,
            }}
        >
            {title}
        </Text>
    );
}

export function SettingsGroupCard({ children }: { readonly children: React.ReactNode }) {
    const colors = useSettingsColors();
    return (
        <View style={{ backgroundColor: colors.surface, borderRadius: 16, overflow: 'hidden', marginHorizontal: 16 }}>
            {children}
        </View>
    );
}

export function SettingsSeam({ inset = false }: { inset?: boolean }) {
    const colors = useSettingsColors();
    return <View style={{ height: 1, marginLeft: inset ? 48 : 0, backgroundColor: colors.hairlineSubtle }} />;
}

interface SettingsGroupRowProps {
    readonly icon: Icon;
    readonly label: string;
    readonly value?: string;
    readonly swatchColor?: string;
    readonly onPress: () => void;
    readonly testID?: string;
}

export function SettingsGroupRow({
    icon, label, value, swatchColor, onPress, testID,
}: SettingsGroupRowProps) {
    const colors = useSettingsColors();
    const { width, fontScale } = useWindowDimensions();
    const stacked = !!value && (width < 355 || fontScale > 1.1 || value.length > 16);

    return (
        <Pressable
            testID={testID}
            onPress={onPress}
            accessibilityRole="button"
            accessibilityLabel={value ? `${label}, ${value}` : label}
            className="min-h-[52px] flex-row items-center gap-3 px-4 py-2.5 active:opacity-70"
        >
            <Ionicons name={icon} size={20} color={colors.accent} />
            <View style={{
                flex: 1, minWidth: 0, gap: stacked ? 2 : 8, flexDirection: stacked ? 'column' : 'row',
                alignItems: stacked ? 'flex-start' : 'center', justifyContent: 'space-between',
            }}>
                <Text style={{ fontFamily: 'PlusJakartaSansMedium', fontSize: 15, color: colors.text, flexShrink: 1 }}>
                    {label}
                </Text>
                {value ? (
                    <View className="max-w-full flex-row items-center gap-1.5">
                        {swatchColor && (
                            <View style={{
                                width: 11, height: 11, borderRadius: 6, backgroundColor: swatchColor,
                                borderWidth: 1, borderColor: colors.hairline,
                            }} />
                        )}
                        <Text
                            numberOfLines={2}
                            style={{
                                fontFamily: 'PlusJakartaSansRegular', fontSize: 13,
                                color: colors.text, opacity: 0.68, flexShrink: 1,
                            }}
                        >
                            {value}
                        </Text>
                    </View>
                ) : null}
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.text2} />
        </Pressable>
    );
}

interface SettingsToggleRowProps {
    readonly icon: Icon;
    readonly label: string;
    readonly value: boolean;
    readonly onValueChange: (next: boolean) => void;
    readonly testID?: string;
}

export function SettingsToggleRow({ icon, label, value, onValueChange, testID }: SettingsToggleRowProps) {
    const colors = useSettingsColors();
    return (
        <View testID={testID} className="min-h-[52px] flex-row items-center gap-3 px-4 py-2">
            <Ionicons name={icon} size={20} color={colors.accent} />
            <Text style={{ color: colors.text, fontFamily: 'PlusJakartaSansMedium', fontSize: 15, flex: 1 }}>
                {label}
            </Text>
            <AnimatedSwitch
                value={value}
                onValueChange={onValueChange}
                trackColorOff={colors.hairline}
                trackColorOn={colors.roseMuted}
                thumbColor={value ? colors.bg : colors.text}
                accessibilityLabel={label}
            />
        </View>
    );
}

interface SettingsRitualTilePairProps {
    readonly onMorningPress: () => void;
    readonly onEveningPress: () => void;
}

export function SettingsRitualTilePair({ onMorningPress, onEveningPress }: SettingsRitualTilePairProps) {
    const colors = useSettingsColors();
    const tiles = [
        { key: 'morning', label: 'Morning Intention', icon: 'sunny-outline', onPress: onMorningPress },
        { key: 'evening', label: 'Evening Reflection', icon: 'moon-outline', onPress: onEveningPress },
    ] as const;
    return (
        <View style={{ flexDirection: 'row' }}>
            {tiles.map((tile, idx) => (
                <React.Fragment key={tile.key}>
                    {idx > 0 && <View style={{ width: 1, backgroundColor: colors.hairlineSubtle }} />}
                    <Pressable
                        testID={`settings-ritual-${tile.key}`}
                        onPress={tile.onPress}
                        accessibilityRole="button"
                        accessibilityLabel={tile.label}
                        className="min-h-[64px] flex-1 items-center justify-center gap-1 px-2 py-3 active:opacity-70"
                    >
                        <Ionicons name={tile.icon} size={20} color={colors.roseMuted} />
                        <Text style={{ color: colors.text, fontFamily: 'PlusJakartaSansMedium', fontSize: 13, textAlign: 'center' }}>
                            {tile.label}
                        </Text>
                    </Pressable>
                </React.Fragment>
            ))}
        </View>
    );
}
