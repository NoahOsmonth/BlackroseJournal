import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { ChatModelPickerSheet } from '@/components/ai/ChatModelPickerSheet';
import { LoadingBar } from '@/components/ui/LoadingBar';
import type { UseCustomAiModelsReturn } from '@/hooks/settings/useCustomAiModels';
import { getProviderKindOption } from '@/services/ai/customModels';
import { formatPickerModelName, hostLabelFromBaseUrl } from '@/utils/ai/modelDisplay';
import { ProviderAdvancedFields } from './ProviderAdvancedFields';
import { ProviderOverview } from './ProviderOverview';
import { ProviderKindPickerSheet } from './ProviderKindPickerSheet';
import { useSettingsColors, SettingsSeam } from './SettingsGroupCard';

type CustomModelSettingsSectionProps = UseCustomAiModelsReturn & {
    readonly embedded?: boolean;
};

const buildStyles = (colors: ReturnType<typeof useSettingsColors>) => StyleSheet.create({
    root: {
        backgroundColor: colors.bg,
        gap: 16,
    },
    sectionHeader: {
        color: colors.text2,
        fontFamily: 'PlusJakartaSansMedium',
        fontSize: 14,
        marginBottom: 8,
        marginLeft: 4,
    },
    card: {
        backgroundColor: colors.surface,
        borderRadius: 14,
        overflow: 'hidden',
    },
    label: {
        fontFamily: 'PlusJakartaSansMedium',
        fontSize: 13,
        color: colors.text2,
        marginBottom: 6,
    },
    input: {
        backgroundColor: colors.bg,
        borderRadius: 10,
        height: 46,
        paddingHorizontal: 14,
        borderWidth: 1,
        borderColor: colors.hairline,
        color: colors.text,
        fontFamily: 'PlusJakartaSansRegular',
        fontSize: 15,
    },
    hint: {
        fontFamily: 'PlusJakartaSansRegular',
        fontSize: 12,
        lineHeight: 17,
        color: colors.text2,
        marginTop: 6,
    },
});

export function CustomModelSettingsSection(props: CustomModelSettingsSectionProps) {
    const colors = useSettingsColors();
    const styles = React.useMemo(() => buildStyles(colors), [colors]);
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
            <ProviderOverview
                enabled={settings.enabled}
                loading={isLoading}
                services={settings.profiles.map(({ id, label }) => ({ id, label }))}
                activeId={profile?.id}
                selectedLabel={selectedLabel}
                hostLabel={hostLabel}
                kindLabel={profile ? kindOption.label : undefined}
                narrowed={!!profile?.modelFilterPatterns.length}
                onToggle={setEnabled}
                onSelect={selectProfile}
                onPick={() => setPickerOpen(true)}
            />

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
                            placeholderTextColor={colors.text2}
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
                            placeholderTextColor={colors.text2}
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
                            placeholderTextColor={colors.text2}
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
                            style={{
                                flex: 1,
                                height: 42,
                                borderRadius: 10,
                                borderWidth: 1,
                                borderColor: colors.hairline,
                                backgroundColor: 'transparent',
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 6,
                                opacity: fetchDisabled ? 0.45 : 1,
                            }}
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
                                        color={colors.text}
                                    />
                                    <Text
                                        style={{
                                            fontFamily: 'PlusJakartaSansSemiBold',
                                            fontSize: 14,
                                            color: colors.text,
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
                            style={{
                                flex: 1,
                                height: 42,
                                borderRadius: 10,
                                backgroundColor: colors.text,
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 6,
                                opacity: saveDisabled ? 0.45 : 1,
                            }}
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
                                        color={colors.bg}
                                    />
                                    <Text
                                        style={{
                                            fontFamily: 'PlusJakartaSansSemiBold',
                                            fontSize: 14,
                                            color: colors.bg,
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
                                color: status.kind === 'error' ? colors.danger : colors.text2,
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
                            color: colors.text2,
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
                    style={{
                        height: 52,
                        borderRadius: 14,
                        backgroundColor: colors.bg,
                        borderWidth: 1,
                        borderStyle: 'dashed',
                        borderColor: colors.hairline,
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                        opacity: isLoading || isSaving ? 0.45 : 1,
                    }}
                    accessibilityRole="button"
                    accessibilityLabel="Add service"
                    accessibilityState={{ disabled: isLoading || isSaving }}
                >
                    <Ionicons name="add" size={18} color={colors.text} />
                    <Text
                        style={{
                            fontFamily: 'PlusJakartaSansMedium',
                            fontSize: 15,
                            color: colors.text,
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
                        style={{
                            height: 44,
                            borderRadius: 12,
                            backgroundColor: colors.surface,
                            borderWidth: 1,
                            borderColor: colors.hairline,
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 6,
                            opacity: isLoading || isSaving ? 0.45 : 1,
                        }}
                        accessibilityRole="button"
                        accessibilityLabel="Remove"
                        accessibilityState={{ disabled: isLoading || isSaving }}
                    >
                        <Ionicons name="trash-outline" size={16} color={colors.text2} />
                        <Text
                            style={{
                                fontFamily: 'PlusJakartaSansMedium',
                                fontSize: 14,
                                color: colors.text2,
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
                    style={{
                        minHeight: 56,
                        paddingHorizontal: 16,
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                    }}
                    accessibilityRole="button"
                    accessibilityLabel="Advanced AI settings"
                    accessibilityState={{ expanded: advancedOpen }}
                >
                    <Text
                        style={{
                            fontFamily: 'PlusJakartaSansMedium',
                            fontSize: 15,
                            color: colors.text,
                        }}
                    >
                        Advanced
                    </Text>
                    <Ionicons
                        name={advancedOpen ? 'chevron-up' : 'chevron-down'}
                        size={18}
                        color={colors.text2}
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
