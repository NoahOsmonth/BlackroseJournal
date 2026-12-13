import React, { useState } from 'react';
import { Image, Pressable, Switch, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

const MORNING_ICON = require('../../assets/today/morning-intention.png');
const EVENING_ICON = require('../../assets/today/evening-reflection.png');

export const ROSEBUD_SETTINGS_COLORS = {
    canvas: '#0A0C0A',
    surface: '#1E1E20',
    seam: '#0A0C0A',
    border: '#474747',
    textPrimary: '#E1E3DE',
    textMuted: '#646C6A',
    chevron: '#7F807F',
    sparkle: '#B8D4F5',
    ctaFill: '#DCDCDC',
    ctaText: '#000000',
} as const;

export function SettingsGroupHeader({ title }: { readonly title: string }) {
    return (
        <Text
            style={{
                color: ROSEBUD_SETTINGS_COLORS.textMuted,
                fontFamily: 'PlusJakartaSansMedium',
                fontSize: 14,
                marginTop: 20,
                marginBottom: 8,
                marginHorizontal: 16,
            }}
        >
            {title}
        </Text>
    );
}

export function SettingsGroupCard({ children }: { readonly children: React.ReactNode }) {
    return (
        <View
            style={{
                backgroundColor: ROSEBUD_SETTINGS_COLORS.surface,
                borderRadius: 14,
                overflow: 'hidden',
                marginHorizontal: 12,
            }}
        >
            {children}
        </View>
    );
}

export function SettingsSeam() {
    return <View style={{ height: 1, backgroundColor: ROSEBUD_SETTINGS_COLORS.seam }} />;
}

interface SettingsGroupRowProps {
    readonly label: string;
    readonly value?: string;
    readonly swatchColor?: string;
    readonly onPress: () => void;
    readonly testID?: string;
}

export function SettingsGroupRow({
    label,
    value,
    swatchColor,
    onPress,
    testID,
}: SettingsGroupRowProps) {
    const [pressed, setPressed] = useState(false);

    return (
        <Pressable
            testID={testID}
            onPress={onPress}
            onPressIn={() => setPressed(true)}
            onPressOut={() => setPressed(false)}
            accessibilityRole="button"
            accessibilityLabel={value ? `${label}, ${value}` : label}
            style={{
                minHeight: 56,
                paddingHorizontal: 16,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: pressed ? 0.72 : 1,
            }}
        >
            <Text
                numberOfLines={1}
                style={{
                    color: ROSEBUD_SETTINGS_COLORS.textPrimary,
                    fontFamily: 'PlusJakartaSansMedium',
                    fontSize: 15,
                    flexShrink: 1,
                    marginRight: 12,
                }}
            >
                {label}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, maxWidth: '52%' }}>
                {swatchColor ? (
                    <View
                        style={{
                            width: 12,
                            height: 12,
                            borderRadius: 6,
                            backgroundColor: swatchColor,
                            borderWidth: 1,
                            borderColor: 'rgba(255,255,255,0.25)',
                        }}
                    />
                ) : null}
                {value ? (
                    <Text
                        numberOfLines={1}
                        style={{
                            color: ROSEBUD_SETTINGS_COLORS.chevron,
                            fontFamily: 'PlusJakartaSansRegular',
                            fontSize: 13,
                            flexShrink: 1,
                        }}
                    >
                        {value}
                    </Text>
                ) : null}
                <Ionicons
                    name="chevron-forward"
                    size={18}
                    color={ROSEBUD_SETTINGS_COLORS.chevron}
                />
            </View>
        </Pressable>
    );
}

interface SettingsToggleRowProps {
    readonly label: string;
    readonly value: boolean;
    readonly onValueChange: (next: boolean) => void;
    readonly testID?: string;
}

export function SettingsToggleRow({
    label,
    value,
    onValueChange,
    testID,
}: SettingsToggleRowProps) {
    return (
        <View
            testID={testID}
            style={{
                minHeight: 56,
                paddingHorizontal: 16,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
            }}
        >
            <Text
                style={{
                    color: ROSEBUD_SETTINGS_COLORS.textPrimary,
                    fontFamily: 'PlusJakartaSansMedium',
                    fontSize: 15,
                }}
            >
                {label}
            </Text>
            <Switch
                value={value}
                onValueChange={onValueChange}
                trackColor={{ false: '#343638', true: ROSEBUD_SETTINGS_COLORS.sparkle }}
                thumbColor={value ? ROSEBUD_SETTINGS_COLORS.canvas : ROSEBUD_SETTINGS_COLORS.textPrimary}
                accessibilityLabel={label}
            />
        </View>
    );
}

interface SettingsPromoCardProps {
    readonly onPress: () => void;
}

export function SettingsPromoCard({ onPress }: SettingsPromoCardProps) {
    const [pressed, setPressed] = useState(false);

    return (
        <View
            testID="settings-promo-card"
            style={{
                backgroundColor: ROSEBUD_SETTINGS_COLORS.canvas,
                borderColor: ROSEBUD_SETTINGS_COLORS.border,
                borderWidth: 1,
                borderRadius: 14,
                padding: 20,
                marginHorizontal: 12,
                marginTop: 16,
                alignItems: 'center',
            }}
        >
            <Ionicons name="sparkles" size={26} color={ROSEBUD_SETTINGS_COLORS.sparkle} />
            <Text
                style={{
                    color: ROSEBUD_SETTINGS_COLORS.textPrimary,
                    fontFamily: 'PlusJakartaSansRegular',
                    fontSize: 14,
                    lineHeight: 20,
                    textAlign: 'center',
                    marginTop: 12,
                    marginBottom: 16,
                }}
            >
                Local-first personal journaling with long-term memory, custom personas, and deep insights.
            </Text>
            <Pressable
                onPress={onPress}
                onPressIn={() => setPressed(true)}
                onPressOut={() => setPressed(false)}
                accessibilityRole="button"
                accessibilityLabel="Customize AI & Models"
                style={{
                    width: '100%',
                    height: 42,
                    borderRadius: 10,
                    backgroundColor: ROSEBUD_SETTINGS_COLORS.ctaFill,
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: pressed ? 0.85 : 1,
                }}
            >
                <Text
                    style={{
                        color: ROSEBUD_SETTINGS_COLORS.ctaText,
                        fontFamily: 'PlusJakartaSansSemiBold',
                        fontSize: 14,
                    }}
                >
                    Customize AI & Models
                </Text>
            </Pressable>
        </View>
    );
}

interface SettingsRitualTilePairProps {
    readonly onMorningPress: () => void;
    readonly onEveningPress: () => void;
}

export function SettingsRitualTilePair({
    onMorningPress,
    onEveningPress,
}: SettingsRitualTilePairProps) {
    const [pressedKey, setPressedKey] = useState<string | null>(null);
    const tiles = [
        { key: 'morning', label: 'Morning Intention', source: MORNING_ICON, onPress: onMorningPress },
        { key: 'evening', label: 'Evening Reflection', source: EVENING_ICON, onPress: onEveningPress },
    ] as const;

    return (
        <View style={{ flexDirection: 'row', height: 114 }}>
            {tiles.map((tile, idx) => (
                <React.Fragment key={tile.key}>
                    {idx > 0 ? (
                        <View style={{ width: 1, backgroundColor: ROSEBUD_SETTINGS_COLORS.seam }} />
                    ) : null}
                    <Pressable
                        testID={`settings-ritual-${tile.key}`}
                        onPress={tile.onPress}
                        onPressIn={() => setPressedKey(tile.key)}
                        onPressOut={() => setPressedKey(null)}
                        accessibilityRole="button"
                        accessibilityLabel={tile.label}
                        style={{
                            flex: 1,
                            height: 114,
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 10,
                            paddingHorizontal: 10,
                            opacity: pressedKey === tile.key ? 0.72 : 1,
                        }}
                    >
                        <Image
                            source={tile.source}
                            style={{ width: 42, height: 42 }}
                            resizeMode="contain"
                        />
                        <Text
                            numberOfLines={1}
                            style={{
                                color: ROSEBUD_SETTINGS_COLORS.textPrimary,
                                fontFamily: 'PlusJakartaSansMedium',
                                fontSize: 13,
                                textAlign: 'center',
                            }}
                        >
                            {tile.label}
                        </Text>
                    </Pressable>
                </React.Fragment>
            ))}
        </View>
    );
}
