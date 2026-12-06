import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import type { UseGenerationSettingsReturn } from '@/hooks/settings/useGenerationSettings';
import {
    GENERATION_PRESETS,
    type GenerationPreset,
    type GenerationSettings,
} from '@/services/ai/generationSettings';
import {
    formatContextSource,
    formatMemoryWindow,
    formatModelName,
} from '@/services/ai/modelContext';
import { RangeSlider } from '@/components/ui/RangeSlider';
import {
    ROSEBUD_SETTINGS_COLORS,
    SettingsGroupCard,
    SettingsGroupHeader,
    SettingsSeam,
} from './SettingsGroupCard';

const INACTIVE_PILL_TEXT = '#B6B8B4';

interface SliderRowProps {
    readonly label: string;
    readonly description: string;
    readonly value: number;
    readonly min: number;
    readonly max: number;
    readonly step: number;
    readonly formatDisplay: (value: number) => string;
    readonly onChange: (value: number) => void;
}

type GenerationSettingsSectionProps = UseGenerationSettingsReturn & {
    readonly embedded?: boolean;
};

function isPresetActive(settings: GenerationSettings, preset: GenerationPreset): boolean {
    return (
        Math.abs(settings.temperature - preset.temperature) < 0.001 &&
        Math.abs(settings.topP - preset.topP) < 0.001
    );
}

function SliderRow({
    label,
    description,
    value,
    min,
    max,
    step,
    formatDisplay,
    onChange,
}: SliderRowProps) {
    const [liveValue, setLiveValue] = useState(value);

    useEffect(() => {
        setLiveValue(value);
    }, [value]);

    return (
        <View style={{ padding: 16 }}>
            <View
                style={{
                    flexDirection: 'row',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                    gap: 12,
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
                <Text
                    style={{
                        color: ROSEBUD_SETTINGS_COLORS.textPrimary,
                        fontFamily: 'PlusJakartaSansSemiBold',
                        fontSize: 15,
                        fontVariant: ['tabular-nums'],
                    }}
                >
                    {formatDisplay(liveValue)}
                </Text>
            </View>
            <Text
                style={{
                    color: ROSEBUD_SETTINGS_COLORS.textMuted,
                    fontFamily: 'PlusJakartaSansRegular',
                    fontSize: 13,
                    lineHeight: 18,
                    marginTop: 4,
                    marginBottom: 12,
                }}
            >
                {description}
            </Text>
            <RangeSlider
                value={value}
                min={min}
                max={max}
                step={step}
                onSliding={setLiveValue}
                onChange={onChange}
                accessibilityLabel={label}
            />
        </View>
    );
}

function ContextReadout({ props }: { readonly props: GenerationSettingsSectionProps }) {
    const { modelContext, contextError, isLoading, refreshContext } = props;
    const label = modelContext
        ? `${formatModelName(modelContext.model)} · ${formatMemoryWindow(modelContext.contextWindow)}`
        : contextError ?? (isLoading ? 'Checking how much the AI can remember...' : 'Memory size unknown');

    return (
        <SettingsGroupCard>
            <View
                style={{
                    padding: 16,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                }}
            >
                <View style={{ flex: 1 }}>
                    <Text
                        style={{
                            color: ROSEBUD_SETTINGS_COLORS.textPrimary,
                            fontFamily: 'PlusJakartaSansMedium',
                            fontSize: 15,
                        }}
                    >
                        How much the AI remembers
                    </Text>
                    <Text
                        style={{
                            color: INACTIVE_PILL_TEXT,
                            fontFamily: 'PlusJakartaSansRegular',
                            fontSize: 13,
                            marginTop: 4,
                        }}
                    >
                        {label}
                    </Text>
                </View>
                <Pressable
                    onPress={refreshContext}
                    accessibilityRole="button"
                    accessibilityLabel="Check memory size again"
                    style={({ pressed }) => ({
                        borderRadius: 10,
                        backgroundColor: ROSEBUD_SETTINGS_COLORS.canvas,
                        paddingHorizontal: 14,
                        paddingVertical: 9,
                        opacity: pressed ? 0.72 : 1,
                    })}
                >
                    <Text
                        style={{
                            color: INACTIVE_PILL_TEXT,
                            fontFamily: 'PlusJakartaSansMedium',
                            fontSize: 13,
                        }}
                    >
                        Refresh
                    </Text>
                </Pressable>
            </View>
            {modelContext ? (
                <>
                    <SettingsSeam />
                    <View style={{ paddingHorizontal: 16, paddingVertical: 10 }}>
                        <Text
                            style={{
                                color: ROSEBUD_SETTINGS_COLORS.textMuted,
                                fontFamily: 'PlusJakartaSansRegular',
                                fontSize: 12,
                            }}
                        >
                            {formatContextSource(modelContext.source)}
                        </Text>
                    </View>
                </>
            ) : null}
        </SettingsGroupCard>
    );
}

export function GenerationSettingsSection(props: GenerationSettingsSectionProps) {
    const { settings, update, reset, isLoading, embedded = false } = props;
    const apply = (partial: Partial<GenerationSettings>) => {
        void update(partial);
    };

    return (
        <View
            style={{
                backgroundColor: ROSEBUD_SETTINGS_COLORS.canvas,
                paddingBottom: embedded ? 8 : 20,
            }}
        >
            <SettingsGroupHeader title="Memory" />
            <ContextReadout props={props} />

            <SettingsGroupHeader title="Writing style" />
            <SettingsGroupCard>
                <View style={{ padding: 16 }}>
                    <Text
                        style={{
                            color: ROSEBUD_SETTINGS_COLORS.textMuted,
                            fontFamily: 'PlusJakartaSansRegular',
                            fontSize: 13,
                            lineHeight: 18,
                            marginBottom: 12,
                        }}
                    >
                        {"These defaults apply to journal chats. A persona's imagination can override them."}
                    </Text>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                        {GENERATION_PRESETS.map((preset) => {
                            const active = isPresetActive(settings, preset);
                            return (
                                <Pressable
                                    key={preset.id}
                                    onPress={() => apply({
                                        temperature: preset.temperature,
                                        topP: preset.topP,
                                    })}
                                    accessibilityRole="button"
                                    accessibilityState={{ selected: active }}
                                    accessibilityLabel={`Use ${preset.label} writing style`}
                                    style={({ pressed }) => ({
                                        borderRadius: 10,
                                        backgroundColor: active
                                            ? ROSEBUD_SETTINGS_COLORS.ctaFill
                                            : ROSEBUD_SETTINGS_COLORS.canvas,
                                        paddingHorizontal: 14,
                                        paddingVertical: 10,
                                        opacity: pressed ? 0.8 : 1,
                                    })}
                                >
                                    <Text
                                        style={{
                                            color: active
                                                ? ROSEBUD_SETTINGS_COLORS.ctaText
                                                : INACTIVE_PILL_TEXT,
                                            fontFamily: active
                                                ? 'PlusJakartaSansSemiBold'
                                                : 'PlusJakartaSansMedium',
                                            fontSize: 14,
                                        }}
                                    >
                                        {preset.label}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </View>
                </View>
                <SettingsSeam />
                <SliderRow
                    label="Creativity"
                    description="Lower is steadier; higher is more varied."
                    value={settings.temperature}
                    min={0}
                    max={2}
                    step={0.1}
                    formatDisplay={(v) => v.toFixed(1)}
                    onChange={(temperature) => apply({ temperature })}
                />
                <SettingsSeam />
                <SliderRow
                    label="Variety"
                    description="How wide a range of words the AI chooses from."
                    value={settings.topP}
                    min={0}
                    max={1}
                    step={0.05}
                    formatDisplay={(v) => v.toFixed(2)}
                    onChange={(topP) => apply({ topP })}
                />
                <SettingsSeam />
                <Pressable
                    onPress={() => void reset()}
                    disabled={isLoading}
                    accessibilityRole="button"
                    accessibilityState={{ disabled: isLoading }}
                    accessibilityLabel="Reset writing style settings"
                    style={({ pressed }) => ({
                        minHeight: 52,
                        paddingHorizontal: 16,
                        alignItems: 'center',
                        justifyContent: 'center',
                        opacity: isLoading ? 0.5 : pressed ? 0.72 : 1,
                    })}
                >
                    <Text
                        style={{
                            color: INACTIVE_PILL_TEXT,
                            fontFamily: 'PlusJakartaSansMedium',
                            fontSize: 14,
                        }}
                    >
                        Reset to defaults
                    </Text>
                </Pressable>
            </SettingsGroupCard>
        </View>
    );
}
