import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import { ChatModelPickerSheet } from '@/components/ai/ChatModelPickerSheet';
import { LoadingBar } from '@/components/ui/LoadingBar';
import type { UseCustomAiModelsReturn } from '@/hooks/settings/useCustomAiModels';
import { getProviderKindOption } from '@/services/ai/customModels';
import { formatPickerModelName, hostLabelFromBaseUrl } from '@/utils/ai/modelDisplay';
import { ProviderAdvancedFields } from './ProviderAdvancedFields';
import { ProviderKindPickerSheet } from './ProviderKindPickerSheet';
import { ROSEBUD_SETTINGS_COLORS, SettingsSeam } from './SettingsGroupCard';

type CustomModelSettingsSectionProps = UseCustomAiModelsReturn & {
    readonly embedded?: boolean;
};

const SUBTITLE_COLOR = '#878887';
const INPUT_BORDER_COLOR = '#2C2C2E';
const PLACEHOLDER_COLOR = '#6C6D6C';
const BADGE_TEXT_COLOR = '#B6B8B4';
const CONNECTED_DOT_COLOR = '#7A9E7E';
const SWITCH_TRACK_OFF = '#323234';
const ERROR_COLOR = '#F87171';

const styles = StyleSheet.create({
    root: {
        backgroundColor: ROSEBUD_SETTINGS_COLORS.canvas,
        gap: 16,
    },
    sectionHeader: {
        color: ROSEBUD_SETTINGS_COLORS.textMuted,
        fontFamily: 'PlusJakartaSansMedium',
        fontSize: 14,
        marginBottom: 8,
        marginLeft: 4,
    },
    card: {
        backgroundColor: ROSEBUD_SETTINGS_COLORS.surface,
        borderRadius: 14,
        overflow: 'hidden',
    },
    label: {
        fontFamily: 'PlusJakartaSansMedium',
        fontSize: 13,
        color: SUBTITLE_COLOR,
        marginBottom: 6,
    },
    input: {
        backgroundColor: ROSEBUD_SETTINGS_COLORS.canvas,
        borderRadius: 10,
        height: 46,
        paddingHorizontal: 14,
        borderWidth: 1,
        borderColor: INPUT_BORDER_COLOR,
        color: ROSEBUD_SETTINGS_COLORS.textPrimary,
        fontFamily: 'PlusJakartaSansRegular',
        fontSize: 15,
    },
    hint: {
        fontFamily: 'PlusJakartaSansRegular',
        fontSize: 12,
        lineHeight: 17,
        color: SUBTITLE_COLOR,
        marginTop: 6,
    },
    badge: {
        backgroundColor: ROSEBUD_SETTINGS_COLORS.canvas,
        borderRadius: 6,
        paddingHorizontal: 8,
        paddingVertical: 3,
    },
    badgeText: {
        fontFamily: 'PlusJakartaSansMedium',
        fontSize: 12,
        color: BADGE_TEXT_COLOR,
    },
});

export function CustomModelSettingsSection(props: CustomModelSettingsSectionProps) {
    const {
        settings,
        profile,
        draft,
        isLoading,
        isFetching,
        isSaving,
        status,
        setLabel,
        setBaseUrl,
        setApiKey,
        setFallbackContextWindow,
        setModelFilterPatterns,
        fetchModels,
        saveSettings,
        selectModel,
        addManualModel,
        setEnabled,
        addProfile,
        removeActiveProfile,
        selectProfile,
        renameProfile,
    } = props;
    const [advancedOpen, setAdvancedOpen] = useState(false);
    const [pickerOpen, setPickerOpen] = useState(false);
    const [kindPickerOpen, setKindPickerOpen] = useState(false);

    const models = profile?.models ?? [];
    const selected = models.find((model) => model.id === profile?.selectedModelId);
    const hostLabel = hostLabelFromBaseUrl(draft.baseUrl || profile?.baseUrl || '');
    const isConnected = hostLabel !== 'Not connected' && Boolean(hostLabel);
    const selectedLabel = selected
        ? (selected.name ?? formatPickerModelName(selected.id))
        : profile?.selectedModelId
            ? formatPickerModelName(profile.selectedModelId)
            : 'Choose AI';
    const canRemoveProvider = settings.profiles.length > 1;
    const kindOption = getProviderKindOption(profile?.kind ?? 'openai');
    const fetchDisabled = isLoading || isSaving || isFetching;
    const saveDisabled = isLoading || isFetching || isSaving || models.length === 0;

    return (
        <View style={styles.root}>
            <View style={[styles.card, { padding: 16 }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
                    <View style={{ flex: 1, minWidth: 0 }}>
                        <Text
                            style={{
                                fontFamily: 'PlusJakartaSansSemiBold',
                                fontSize: 16,
                                lineHeight: 22,
                                color: ROSEBUD_SETTINGS_COLORS.textPrimary,
                            }}
                        >
                            Use your own AI service
                        </Text>
                        <Text
                            numberOfLines={2}
                            style={{
                                fontFamily: 'PlusJakartaSansRegular',
                                fontSize: 13,
                                lineHeight: 18,
                                color: SUBTITLE_COLOR,
                                marginTop: 4,
                            }}
                        >
                            Works with OpenAI compatible, Google AI Studio, or Anthropic services.
                        </Text>
                    </View>
                    <Switch
                        value={settings.enabled}
                        onValueChange={setEnabled}
                        disabled={isLoading}
                        trackColor={{ false: SWITCH_TRACK_OFF, true: ROSEBUD_SETTINGS_COLORS.ctaFill }}
                        thumbColor={settings.enabled ? ROSEBUD_SETTINGS_COLORS.canvas : '#FFFFFF'}
                        accessibilityLabel="Turn on your own AI service"
                    />
                </View>
            </View>

            {settings.profiles.length > 1 ? (
                <View>
                    <Text style={styles.sectionHeader}>Saved services</Text>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                        {settings.profiles.map((entry) => {
                            const active = entry.id === profile?.id;
                            return (
                                <Pressable
                                    key={entry.id}
                                    onPress={() => {
                                        void selectProfile(entry.id);
                                    }}
                                    style={({ pressed }) => ({
                                        maxWidth: '100%',
                                        opacity: pressed ? 0.72 : 1,
                                    })}
                                    accessibilityRole="button"
                                    accessibilityState={{ selected: active }}
                                    accessibilityLabel={`Use ${entry.label}`}
                                >
                                    <View
                                        testID={`provider-chip-${entry.id}`}
                                        style={{
                                            maxWidth: '100%',
                                            borderRadius: 10,
                                            paddingHorizontal: 12,
                                            paddingVertical: 8,
                                            backgroundColor: active
                                                ? ROSEBUD_SETTINGS_COLORS.ctaFill
                                                : ROSEBUD_SETTINGS_COLORS.surface,
                                            borderWidth: active ? 0 : 1,
                                            borderColor: INPUT_BORDER_COLOR,
                                        }}
                                    >
                                        <Text
                                            numberOfLines={1}
                                            style={{
                                                fontFamily: active
                                                    ? 'PlusJakartaSansSemiBold'
                                                    : 'PlusJakartaSansMedium',
                                                fontSize: 13,
                                                color: active
                                                    ? ROSEBUD_SETTINGS_COLORS.ctaText
                                                    : ROSEBUD_SETTINGS_COLORS.textPrimary,
                                            }}
                                        >
                                            {entry.label}
                                        </Text>
                                    </View>
                                </Pressable>
                            );
                        })}
                    </View>
                </View>
            ) : null}

            <View>
                <Text style={styles.sectionHeader}>Active AI</Text>
                <View style={styles.card}>
                    <Pressable
                        onPress={() => setPickerOpen(true)}
                        style={({ pressed }) => ({
                            padding: 16,
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 12,
                            opacity: pressed ? 0.72 : 1,
                        })}
                        accessibilityRole="button"
                        accessibilityLabel="Change AI"
                    >
                        <View style={{ flex: 1, minWidth: 0 }}>
                            <Text
                                style={{
                                    fontFamily: 'PlusJakartaSansMedium',
                                    fontSize: 12,
                                    color: SUBTITLE_COLOR,
                                }}
                            >
                                AI in use
                            </Text>
                            <Text
                                numberOfLines={1}
                                style={{
                                    fontFamily: 'PlusJakartaSansSemiBold',
                                    fontSize: 16,
                                    lineHeight: 22,
                                    color: ROSEBUD_SETTINGS_COLORS.textPrimary,
                                    marginTop: 2,
                                }}
                            >
                                {selectedLabel}
                            </Text>
                            <View
                                style={{
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    flexWrap: 'wrap',
                                    gap: 8,
                                    marginTop: 8,
                                }}
                            >
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                                    <View
                                        style={{
                                            width: 7,
                                            height: 7,
                                            borderRadius: 4,
                                            backgroundColor: isConnected ? CONNECTED_DOT_COLOR : SUBTITLE_COLOR,
                                        }}
                                    />
                                    <Text
                                        style={{
                                            fontFamily: 'PlusJakartaSansRegular',
                                            fontSize: 12,
                                            color: SUBTITLE_COLOR,
                                        }}
                                    >
                                        {hostLabel}
                                    </Text>
                                </View>
                                {profile ? (
                                    <View style={styles.badge}>
                                        <Text style={styles.badgeText}>{kindOption.label}</Text>
                                    </View>
                                ) : null}
                                {profile && profile.modelFilterPatterns.length > 0 ? (
                                    <View style={styles.badge}>
                                        <Text style={styles.badgeText}>Narrowed</Text>
                                    </View>
                                ) : null}
                            </View>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color={ROSEBUD_SETTINGS_COLORS.chevron} />
                    </Pressable>
                </View>
            </View>

            <View>
                <Text style={styles.sectionHeader}>Connection</Text>
                <View style={[styles.card, { padding: 16, gap: 14 }]}>
                    <View>
                        <Text style={styles.label}>Service name</Text>
                        <TextInput
                            value={draft.label}
                            onChangeText={setLabel}
                            onBlur={() => renameProfile(draft.label)}
                            placeholder="My AI service"
                            placeholderTextColor={PLACEHOLDER_COLOR}
                            autoCapitalize="words"
                            autoCorrect={false}
                            style={styles.input}
                            accessibilityLabel="Service name"
                        />
                    </View>
                    <View>
                        <Text style={styles.label}>Access key</Text>
                        <TextInput
                            value={draft.apiKey}
                            onChangeText={setApiKey}
                            placeholder="Your access key"
                            placeholderTextColor={PLACEHOLDER_COLOR}
                            autoCapitalize="none"
                            autoCorrect={false}
                            secureTextEntry
                            style={styles.input}
                            accessibilityLabel="AI access key"
                        />
                        <Text style={styles.hint}>{kindOption.keyHint}</Text>
                    </View>
                    <View>
                        <Text style={styles.label}>Address</Text>
                        <TextInput
                            value={draft.baseUrl}
                            onChangeText={setBaseUrl}
                            placeholder="https://host/v1"
                            placeholderTextColor={PLACEHOLDER_COLOR}
                            autoCapitalize="none"
                            autoCorrect={false}
                            style={styles.input}
                            accessibilityLabel="AI service address"
                        />
                    </View>

                    <View style={{ flexDirection: 'row', gap: 8 }}>
                        <Pressable
                            onPress={fetchModels}
                            disabled={fetchDisabled}
                            style={({ pressed }) => ({
                                flex: 1,
                                height: 42,
                                borderRadius: 10,
                                borderWidth: 1,
                                borderColor: ROSEBUD_SETTINGS_COLORS.border,
                                backgroundColor: 'transparent',
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 6,
                                opacity: fetchDisabled ? 0.45 : pressed ? 0.72 : 1,
                            })}
                            accessibilityRole="button"
                            accessibilityState={{ disabled: fetchDisabled }}
                        >
                            {isFetching ? (
                                <LoadingBar size="sm" accessibilityLabel="Working on Find AI options" />
                            ) : (
                                <>
                                    <Ionicons
                                        name="cloud-download-outline"
                                        size={16}
                                        color={ROSEBUD_SETTINGS_COLORS.textPrimary}
                                    />
                                    <Text
                                        style={{
                                            fontFamily: 'PlusJakartaSansSemiBold',
                                            fontSize: 14,
                                            color: ROSEBUD_SETTINGS_COLORS.textPrimary,
                                        }}
                                    >
                                        Find AI options
                                    </Text>
                                </>
                            )}
                        </Pressable>

                        <Pressable
                            onPress={saveSettings}
                            disabled={saveDisabled}
                            style={({ pressed }) => ({
                                flex: 1,
                                height: 42,
                                borderRadius: 10,
                                backgroundColor: ROSEBUD_SETTINGS_COLORS.ctaFill,
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 6,
                                opacity: saveDisabled ? 0.45 : pressed ? 0.85 : 1,
                            })}
                            accessibilityRole="button"
                            accessibilityState={{ disabled: saveDisabled }}
                        >
                            {isSaving ? (
                                <LoadingBar size="sm" accessibilityLabel="Working on Save" />
                            ) : (
                                <>
                                    <Ionicons
                                        name="save-outline"
                                        size={16}
                                        color={ROSEBUD_SETTINGS_COLORS.ctaText}
                                    />
                                    <Text
                                        style={{
                                            fontFamily: 'PlusJakartaSansSemiBold',
                                            fontSize: 14,
                                            color: ROSEBUD_SETTINGS_COLORS.ctaText,
                                        }}
                                    >
                                        Save
                                    </Text>
                                </>
                            )}
                        </Pressable>
                    </View>

                    {status.message ? (
                        <Text
                            style={{
                                fontFamily: 'PlusJakartaSansRegular',
                                fontSize: 13,
                                lineHeight: 18,
                                color: status.kind === 'error' ? ERROR_COLOR : SUBTITLE_COLOR,
                            }}
                        >
                            {status.message}
                        </Text>
                    ) : null}

                    <Text
                        style={{
                            fontFamily: 'PlusJakartaSansRegular',
                            fontSize: 12,
                            lineHeight: 17,
                            color: SUBTITLE_COLOR,
                        }}
                    >
                        {models.length > 0
                            ? `${models.length} AI option${models.length === 1 ? '' : 's'} saved.${
                                profile?.lastFetchedAt
                                    ? ` Last checked ${new Date(profile.lastFetchedAt).toLocaleString()}.`
                                    : ''
                            }`
                            : 'Find options to check the address and choose an AI.'}
                    </Text>
                </View>
            </View>

            <View style={{ gap: 10 }}>
                <Pressable
                    onPress={() => setKindPickerOpen(true)}
                    disabled={isLoading || isSaving}
                    style={({ pressed }) => ({
                        height: 52,
                        borderRadius: 14,
                        backgroundColor: ROSEBUD_SETTINGS_COLORS.canvas,
                        borderWidth: 1,
                        borderStyle: 'dashed',
                        borderColor: ROSEBUD_SETTINGS_COLORS.border,
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                        opacity: isLoading || isSaving ? 0.45 : pressed ? 0.72 : 1,
                    })}
                    accessibilityRole="button"
                    accessibilityLabel="Add service"
                    accessibilityState={{ disabled: isLoading || isSaving }}
                >
                    <Ionicons name="add" size={18} color={ROSEBUD_SETTINGS_COLORS.textPrimary} />
                    <Text
                        style={{
                            fontFamily: 'PlusJakartaSansMedium',
                            fontSize: 15,
                            color: ROSEBUD_SETTINGS_COLORS.textPrimary,
                        }}
                    >
                        Add service
                    </Text>
                </Pressable>

                {canRemoveProvider ? (
                    <Pressable
                        onPress={() => {
                            void removeActiveProfile();
                        }}
                        disabled={isLoading || isSaving}
                        style={({ pressed }) => ({
                            height: 44,
                            borderRadius: 12,
                            backgroundColor: ROSEBUD_SETTINGS_COLORS.surface,
                            borderWidth: 1,
                            borderColor: INPUT_BORDER_COLOR,
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 6,
                            opacity: isLoading || isSaving ? 0.45 : pressed ? 0.72 : 1,
                        })}
                        accessibilityRole="button"
                        accessibilityLabel="Remove"
                        accessibilityState={{ disabled: isLoading || isSaving }}
                    >
                        <Ionicons name="trash-outline" size={16} color={SUBTITLE_COLOR} />
                        <Text
                            style={{
                                fontFamily: 'PlusJakartaSansMedium',
                                fontSize: 14,
                                color: SUBTITLE_COLOR,
                            }}
                        >
                            Remove
                        </Text>
                    </Pressable>
                ) : null}
            </View>

            <View style={styles.card}>
                <Pressable
                    onPress={() => setAdvancedOpen((open) => !open)}
                    style={({ pressed }) => ({
                        minHeight: 56,
                        paddingHorizontal: 16,
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        opacity: pressed ? 0.72 : 1,
                    })}
                    accessibilityRole="button"
                    accessibilityLabel="Advanced AI settings"
                    accessibilityState={{ expanded: advancedOpen }}
                >
                    <Text
                        style={{
                            fontFamily: 'PlusJakartaSansMedium',
                            fontSize: 15,
                            color: ROSEBUD_SETTINGS_COLORS.textPrimary,
                        }}
                    >
                        Advanced
                    </Text>
                    <Ionicons
                        name={advancedOpen ? 'chevron-up' : 'chevron-down'}
                        size={18}
                        color={ROSEBUD_SETTINGS_COLORS.chevron}
                    />
                </Pressable>

                {advancedOpen ? (
                    <>
                        <SettingsSeam />
                        <ProviderAdvancedFields
                            modelFilterPatterns={draft.modelFilterPatterns}
                            onChangeModelFilterPatterns={setModelFilterPatterns}
                            fallbackContextWindow={draft.fallbackContextWindow}
                            onChangeFallbackContextWindow={setFallbackContextWindow}
                            onAddManualModel={addManualModel}
                        />
                    </>
                ) : null}
            </View>

            <ChatModelPickerSheet
                visible={pickerOpen}
                models={models}
                recentModels={(profile?.recentModelIds ?? [])
                    .map((id) => models.find((model) => model.id === id))
                    .filter((model): model is NonNullable<typeof model> => Boolean(model))}
                selectedId={profile?.selectedModelId ?? null}
                filterPatterns={profile?.modelFilterPatterns ?? []}
                hostLabel={hostLabel}
                hasApiKey={Boolean(draft.apiKey.trim())}
                isLoading={isLoading}
                isFetching={isFetching}
                error={status.kind === 'error' ? status.message : null}
                onSelect={(modelId) => {
                    void selectModel(modelId).then(() => setPickerOpen(false));
                }}
                onRefresh={() => {
                    void fetchModels();
                }}
                onClose={() => setPickerOpen(false)}
            />

            <ProviderKindPickerSheet
                visible={kindPickerOpen}
                selectedKind={profile?.kind}
                onSelect={(kind) => {
                    setKindPickerOpen(false);
                    void addProfile(kind);
                }}
                onClose={() => setKindPickerOpen(false)}
            />
        </View>
    );
}
