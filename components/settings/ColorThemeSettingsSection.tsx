import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import {
    COLOR_THEME_PRESETS,
    getColorThemeSlotPartner,
    normalizeHexColor,
    type ColorTheme,
    type ColorThemePresetId,
    type ColorThemeSlot,
} from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { derivePartnerHex, softenNeutralPartner } from '@/services/theme/colorDerivation';
import { ColorPickerModal } from './ColorPickerModal';
import { SettingsSection } from './SettingsSection';

interface ColorThemeSettingsSectionProps {
    readonly colorTheme: ColorTheme;
    readonly onPresetChange: (presetId: ColorThemePresetId) => void;
    readonly onPickerConfirm: (edit: {
        readonly slot: ColorThemeSlot;
        readonly value: string;
        readonly partnerSlot: ColorThemeSlot;
        readonly partnerValue: string;
        readonly syncPartner: boolean;
    }) => Promise<boolean>;
    readonly onReset: () => void;
    readonly embedded?: boolean;
}

interface ColorFieldPair {
    readonly label: string;
    readonly lightSlot: ColorThemeSlot;
    readonly darkSlot: ColorThemeSlot;
}

const COLOR_ROWS: readonly ColorFieldPair[] = [
    { label: 'Accent', lightSlot: 'accentLight', darkSlot: 'accentDark' },
    { label: 'App font', lightSlot: 'appTextLight', darkSlot: 'appTextDark' },
    { label: 'Muted font', lightSlot: 'secondaryTextLight', darkSlot: 'secondaryTextDark' },
    { label: 'Chat — you', lightSlot: 'chatUserTextLight', darkSlot: 'chatUserTextDark' },
    { label: 'Chat — Blackrose', lightSlot: 'chatAiTextLight', darkSlot: 'chatAiTextDark' },
    { label: 'Background', lightSlot: 'appBackgroundLight', darkSlot: 'appBackgroundDark' },
];

/**
 * Heuristic: a partner slot is "in sync" with its source if applying the
 * auto-derive rule to the source reproduces the current partner value.
 * Used purely to render a subtle "auto" badge in the main settings view —
 * no state is persisted; it always recomputes from the live colors.
 */
function isPartnerInSync(sourceHex: string, partnerHex: string, sourceIsLight: boolean): boolean {
    const normalizedSource = normalizeHexColor(sourceHex);
    const normalizedPartner = normalizeHexColor(partnerHex);
    if (!normalizedSource || !normalizedPartner) {
        return false;
    }
    const derived = derivePartnerHex(normalizedSource, sourceIsLight);
    if (!derived) {
        return false;
    }
    const softened = softenNeutralPartner(normalizedSource, derived);
    return softened === normalizedPartner;
}

export function ColorThemeSettingsSection({
    colorTheme,
    onPresetChange,
    onPickerConfirm,
    onReset,
    embedded = false,
}: ColorThemeSettingsSectionProps) {
    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';
    const textColor = isDark ? colorTheme.colors.appTextDark : colorTheme.colors.appTextLight;
    const secondaryColor = isDark
        ? colorTheme.colors.secondaryTextDark
        : colorTheme.colors.secondaryTextLight;

    // The picker is single-instance: we open it for one slot at a time.
    const [pickerSlot, setPickerSlot] = useState<ColorThemeSlot | null>(null);

    const openPicker = useCallback((slot: ColorThemeSlot) => {
        setPickerSlot(slot);
    }, []);
    const closePicker = useCallback(() => {
        setPickerSlot(null);
    }, []);

    const pickerSourceValue = pickerSlot ? colorTheme.colors[pickerSlot] : '';
    const pickerPartnerSlot = pickerSlot ? getColorThemeSlotPartner(pickerSlot) : null;
    const pickerPartnerValue = pickerPartnerSlot ? colorTheme.colors[pickerPartnerSlot] : '';

    const renderSwatchPair = (row: ColorFieldPair, index: number) => {
        const lightHex = colorTheme.colors[row.lightSlot];
        const darkHex = colorTheme.colors[row.darkSlot];
        const lightInSync = isPartnerInSync(lightHex, darkHex, true);
        const darkInSync = isPartnerInSync(darkHex, lightHex, false);

        const renderSwatch = (slot: ColorThemeSlot, label: 'Light' | 'Dark', inSync: boolean) => {
            const hex = colorTheme.colors[slot];
            return (
                <Pressable
                    key={slot}
                    onPress={() => openPicker(slot)}
                    accessibilityRole="button"
                    accessibilityLabel={`Edit ${row.label} ${label} color`}
                    className="flex-1 gap-1.5"
                >
                    <Text
                        className="text-center font-sans-medium text-[12px] text-text-muted-light dark:text-text-muted-dark"
                        style={{ color: secondaryColor }}
                    >
                        {label}
                    </Text>
                    <View className="relative">
                        <View
                            className="h-14 w-full rounded-[10px]"
                            style={{ backgroundColor: hex }}
                        />
                        {inSync ? (
                            <View
                                pointerEvents="none"
                                className="absolute top-1.5 right-1.5 flex-row items-center gap-0.5 rounded-full bg-black/55 px-1.5 py-0.5"
                            >
                                <MaterialIcons name="auto-awesome" size={9} color="#FFFFFF" />
                                <Text className="font-sans-medium text-[9px] text-white">
                                    auto
                                </Text>
                            </View>
                        ) : null}
                        <View
                            pointerEvents="none"
                            className="absolute bottom-1.5 right-1.5 flex-row items-center gap-0.5 rounded-full bg-black/55 px-1.5 py-0.5"
                        >
                            <MaterialIcons name="edit" size={10} color="#FFFFFF" />
                        </View>
                    </View>
                    <Text
                        className="text-center font-mono text-[11px] text-ink-2-light dark:text-ink-2-dark"
                        numberOfLines={1}
                        style={{ color: secondaryColor }}
                    >
                        {hex}
                    </Text>
                </Pressable>
            );
        };

        return (
            <View
                key={row.label}
                className={`gap-2.5 p-4 ${
                    index < COLOR_ROWS.length - 1
                        ? 'border-b border-background-light dark:border-background-dark'
                        : ''
                }`}
            >
                <Text
                    className="font-sans-medium text-[15px] text-text-light dark:text-text-dark"
                    style={{ color: textColor }}
                >
                    {row.label}
                </Text>
                <View className="flex-row gap-3">
                    {renderSwatch(row.lightSlot, 'Light', lightInSync)}
                    {renderSwatch(row.darkSlot, 'Dark', darkInSync)}
                </View>
            </View>
        );
    };

    return (
        <SettingsSection title="Color Studio" embedded={embedded}>
            {/* Palette grid: 2 columns × 4 rows. Tighter wrap so 8 presets fit
                without scrolling horizontally. */}
            <View className="flex-row flex-wrap gap-2.5">
                {COLOR_THEME_PRESETS.map((preset) => {
                    const isActive = colorTheme.presetId === preset.presetId;
                    return (
                        <Pressable
                            key={preset.presetId}
                            onPress={() => onPresetChange(preset.presetId)}
                            accessibilityRole="radio"
                            accessibilityState={{ selected: isActive }}
                            accessibilityLabel={`Select ${preset.name} colors`}
                            className={[
                                'min-w-[47%] flex-1 gap-2 rounded-[14px] p-3',
                                isActive
                                    ? 'bg-bone-light dark:bg-bone-dark'
                                    : 'bg-surface-light dark:bg-surface-dark',
                            ].join(' ')}
                        >
                            {/* The bar must follow the live scheme. Reading the
                                *Light slots unconditionally made the middle two
                                segments disappear into the dark surface. */}
                            <View className="flex-row gap-1">
                                <View
                                    className="h-4 flex-1 rounded-full"
                                    style={{
                                        backgroundColor: isDark
                                            ? preset.colors.accentDark
                                            : preset.colors.accentLight,
                                    }}
                                />
                                <View
                                    className="h-4 flex-1 rounded-full"
                                    style={{
                                        backgroundColor: isDark
                                            ? preset.colors.appTextDark
                                            : preset.colors.appTextLight,
                                    }}
                                />
                                <View
                                    className="h-4 flex-1 rounded-full"
                                    style={{
                                        backgroundColor: isDark
                                            ? preset.colors.chatUserTextDark
                                            : preset.colors.chatUserTextLight,
                                    }}
                                />
                                <View
                                    className="h-4 flex-1 rounded-full"
                                    style={{
                                        backgroundColor: isDark
                                            ? preset.colors.chatAiTextDark
                                            : preset.colors.chatAiTextLight,
                                    }}
                                />
                            </View>
                            <Text
                                className={
                                    isActive
                                        ? 'text-center font-sans-semibold text-[14px] text-on-bone-light dark:text-on-bone-dark'
                                        : 'text-center font-sans-medium text-[14px] text-text-light dark:text-text-dark'
                                }
                                style={isActive ? undefined : { color: textColor }}
                            >
                                {preset.name}
                            </Text>
                        </Pressable>
                    );
                })}
            </View>

            {/* Journal preview card — kept compact and self-contained */}
            <View className="mt-4 gap-2 rounded-[14px] bg-surface-light p-4 dark:bg-surface-dark">
                <View className="flex-row items-center justify-between">
                    <Text
                        className="font-sans-semibold text-[15px] text-text-light dark:text-text-dark"
                        style={{ color: textColor }}
                    >
                        Journal preview
                    </Text>
                    <Pressable
                        onPress={onReset}
                        accessibilityRole="button"
                        accessibilityLabel="Reset color theme"
                        className="h-8 w-8 items-center justify-center rounded-[10px] bg-background-light dark:bg-background-dark"
                    >
                        <MaterialIcons name="refresh" size={16} color={secondaryColor} />
                    </Pressable>
                </View>
                <Text
                    className="font-sans text-[12px] text-ink-2-light dark:text-ink-2-dark"
                    style={{ color: secondaryColor }}
                >
                    A calmer entry with the colors you chose.
                </Text>
                <View className="gap-1">
                    <Text
                        className="font-sans text-[13px]"
                        style={{ color: isDark ? colorTheme.colors.chatUserTextDark : colorTheme.colors.chatUserTextLight }}
                    >
                        I want the chat to feel like mine.
                    </Text>
                    <Text
                        className="font-sans text-[13px]"
                        style={{ color: isDark ? colorTheme.colors.chatAiTextDark : colorTheme.colors.chatAiTextLight }}
                    >
                        Blackrose can match that tone.
                    </Text>
                </View>
            </View>

            {/* Swatch rows — each row is a labeled group with two large tappable
                swatches. Tapping opens the picker modal which auto-derives the
                partner variant. The "auto" badge indicates the partner is the
                auto-derived value. */}
            <View className="mt-4 overflow-hidden rounded-[14px] bg-surface-light dark:bg-surface-dark">
                {COLOR_ROWS.map((row, index) => renderSwatchPair(row, index))}
            </View>

            <ColorPickerModal
                slot={pickerSlot}
                value={pickerSourceValue}
                partnerValue={pickerPartnerValue}
                onConfirm={async (next) => {
                    if (!pickerPartnerSlot) {
                        return;
                    }
                    await onPickerConfirm({
                        slot: next.slot,
                        value: next.value,
                        partnerSlot: pickerPartnerSlot,
                        partnerValue: next.partnerValue,
                        syncPartner: next.syncPartner,
                    });
                    closePicker();
                }}
                onClose={closePicker}
            />
        </SettingsSection>
    );
}
