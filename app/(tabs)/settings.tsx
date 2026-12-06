import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { APP_ABOUT_COPY, APP_PRIVACY_COPY } from '@/constants/appInfo';
import {
    AccountSettingsSection,
    AppearanceSettingsSection,
    ColorThemeSettingsSection,
    CustomModelSettingsSection,
    DataManagementSection,
    GenerationSettingsSection,
    IdentitySettingsSection,
    MemorySettingsSection,
    ROSEBUD_SETTINGS_COLORS,
    SettingsDetailSheet,
    SettingsGroupCard,
    SettingsGroupHeader,
    SettingsGroupRow,
    SettingsPromoCard,
    SettingsRitualTilePair,
    SettingsSeam,
    SettingsToggleRow,
    SettingsTopBar,
    aboutSummary,
    accountSummary,
    appearanceSummary,
    colorThemeSummary,
    customAiSummary,
    dataManagementSummary,
    generationSummary,
    identitySettingsSummary,
    memorySummary,
} from '@/components/settings';
import { notifyUser } from '@/components/ui/webConfirm';
import { useJournalExport } from '@/hooks/journal/useJournalExport';
import { useIdentityProfile } from '@/hooks/memory/useIdentityProfile';
import { useLocalMemories } from '@/hooks/memory/useLocalMemories';
import { useNavBack } from '@/hooks/navigation/useNavBack';
import { useTabNavigation } from '@/hooks/navigation/useTabNavigation';
import { useSeedDemoData } from '@/hooks/seed/useSeedDemoData';
import { useCustomAiModels } from '@/hooks/settings/useCustomAiModels';
import { useDataManagementActions } from '@/hooks/settings/useDataManagementActions';
import { useGenerationSettings } from '@/hooks/settings/useGenerationSettings';
import { useThemeSettings } from '@/hooks/useThemeSettings';
import {
    clearDemoData,
    isDemoSeedEnabled,
    markDemoDataSeeded,
} from '@/services/seed/seedDemoData';

type SettingsSheetId =
    | 'account'
    | 'identity'
    | 'memory'
    | 'appearance'
    | 'generation'
    | 'customAi'
    | 'data';

const SHEET_TITLES: Record<SettingsSheetId, string> = {
    account: 'Manage account',
    identity: 'About me',
    memory: 'Memory & Preferences',
    appearance: 'Appearance & Theme',
    generation: 'Writing style',
    customAi: 'AI & Models',
    data: 'Export & backup',
};

const HAPTICS_KEY = '@blackrose/pref_haptics';
const STREAKS_KEY = '@blackrose/pref_streaks';

export default function SettingsScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const handleBack = useNavBack('/(tabs)/today');
    const {
        theme,
        setTheme,
        emojiStyle,
        setEmojiStyle,
        colorTheme,
        setColorThemePreset,
        applyColorThemeEdit,
        resetColorTheme,
    } = useThemeSettings();
    const {
        latestBackup,
        isBusy,
        isClearingHistory,
        handleCreateBackup,
        handleRestoreLatestBackup,
        handleClearHistory,
    } = useDataManagementActions();
    const memory = useLocalMemories();
    const identity = useIdentityProfile();
    const customAi = useCustomAiModels();
    const generation = useGenerationSettings();
    const { goToTab } = useTabNavigation();
    const { exportAsJson, shareJson } = useJournalExport();
    const {
        seed: seedDemoData,
        seedBulk: seedBulkProbe,
        isSeeding,
        seedProgress,
    } = useSeedDemoData();

    const [activeSheet, setActiveSheet] = useState<SettingsSheetId | null>(null);
    const [hapticsEnabled, setHapticsEnabled] = useState(true);
    const [streaksEnabled, setStreaksEnabled] = useState(true);

    useEffect(() => {
        void Promise.all([
            AsyncStorage.getItem(HAPTICS_KEY),
            AsyncStorage.getItem(STREAKS_KEY),
        ]).then(([haptics, streaks]) => {
            if (haptics !== null) setHapticsEnabled(haptics === 'true');
            if (streaks !== null) setStreaksEnabled(streaks === 'true');
        });
    }, []);

    const handleToggleHaptics = useCallback((next: boolean) => {
        setHapticsEnabled(next);
        void AsyncStorage.setItem(HAPTICS_KEY, String(next));
    }, []);

    const handleToggleStreaks = useCallback((next: boolean) => {
        setStreaksEnabled(next);
        void AsyncStorage.setItem(STREAKS_KEY, String(next));
    }, []);

    const summaries = useMemo(() => ({
        appearance: appearanceSummary(theme, emojiStyle),
        color: colorThemeSummary(colorTheme),
        generation: generationSummary(generation.settings),
        customAi: customAiSummary(customAi.settings),
        data: dataManagementSummary(Boolean(latestBackup)),
        identity: identitySettingsSummary(identity.profile),
        memory: memorySummary(memory.atoms.length),
        account: accountSummary(),
        about: aboutSummary(),
    }), [
        theme,
        emojiStyle,
        colorTheme,
        generation.settings,
        customAi.settings,
        latestBackup,
        identity.profile,
        memory.atoms.length,
    ]);

    const handleExportJournalJson = async () => {
        try {
            const data = await exportAsJson();
            const day = new Date().toISOString().slice(0, 10);
            await shareJson(data, `blackrose-journal-${day}.json`);
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Failed to export data.';
            notifyUser('Couldn’t save a copy', message);
        }
    };

    const confirmDevAction = (title: string, message: string, run: () => void) => {
        if (!isDemoSeedEnabled()) return;
        if (typeof window !== 'undefined' && typeof window.confirm === 'function') {
            if (window.confirm(message)) run();
            return;
        }
        Alert.alert(title, message, [
            { text: 'Cancel', style: 'cancel' },
            { text: 'OK', onPress: run },
        ]);
    };

    const handleSeedDemoData = () => {
        confirmDevAction(
            'Add sample data',
            'Dev only. Adds sample journal entries, check-ins, goals and memories. Replaces the previous sample.',
            () => {
                void (async () => {
                    try {
                        await seedDemoData();
                        await markDemoDataSeeded();
                        goToTab('entries');
                        notifyUser('Demo data added', 'Sample content ready to explore.');
                    } catch {
                        notifyUser('Adding sample data failed', 'Couldn’t add sample data.');
                    }
                })();
            },
        );
    };

    const handleSeedBulkProbe = () => {
        confirmDevAction(
            'Add 365 test entries',
            'Dev only. Adds about 365 journal entries and daily summaries (tracked, clearable). Replaces the previous sample.',
            () => {
                void (async () => {
                    try {
                        const n = await seedBulkProbe(365);
                        await markDemoDataSeeded();
                        goToTab('entries');
                        notifyUser('Test entries added', `${n} entries and daily summaries.`);
                    } catch {
                        notifyUser('Adding test entries failed', 'Couldn’t add test entries.');
                    }
                })();
            },
        );
    };

    const handleClearDemoData = () => {
        confirmDevAction(
            'Remove sample data',
            'Remove only the sample entries? Your real entries stay.',
            () => {
                void (async () => {
                    try {
                        await clearDemoData();
                        goToTab('entries');
                        notifyUser('Demo cleared', 'Sample entries removed; your real data is intact.');
                    } catch {
                        notifyUser('Clear failed', 'Couldn’t remove sample data.');
                    }
                })();
            },
        );
    };

    const handleCloseAll = useCallback(() => {
        setActiveSheet(null);
        handleBack();
    }, [handleBack]);

    const renderSheetBody = () => {
        switch (activeSheet) {
            case 'account':
                return <AccountSettingsSection embedded />;
            case 'identity':
                return (
                    <IdentitySettingsSection
                        scalarRows={identity.scalarRows}
                        pendingRows={identity.pendingRows}
                        collectionRows={identity.collectionRows}
                        isBusy={identity.isLoading || identity.isMutating}
                        onConfirmPending={identity.confirmPending}
                        onDismissPending={identity.dismissPending}
                        embedded
                    />
                );
            case 'memory':
                return (
                    <MemorySettingsSection
                        atoms={memory.atoms}
                        isBusy={memory.isLoading}
                        onOpenMemoryHub={() => {
                            setActiveSheet(null);
                            goToTab('explore');
                        }}
                        embedded
                    />
                );
            case 'appearance':
                return (
                    <View style={{ gap: 20 }}>
                        <AppearanceSettingsSection
                            theme={theme}
                            emojiStyle={emojiStyle}
                            onThemeChange={setTheme}
                            onEmojiStyleChange={setEmojiStyle}
                            embedded
                        />
                        <SettingsSeam />
                        <ColorThemeSettingsSection
                            colorTheme={colorTheme}
                            onPresetChange={setColorThemePreset}
                            onPickerConfirm={applyColorThemeEdit}
                            onReset={resetColorTheme}
                            embedded
                        />
                    </View>
                );
            case 'generation':
                return <GenerationSettingsSection {...generation} embedded />;
            case 'customAi':
                return <CustomModelSettingsSection {...customAi} embedded />;
            case 'data':
                return (
                    <DataManagementSection
                        latestBackup={latestBackup}
                        isBusy={isBusy}
                        isClearingHistory={isClearingHistory}
                        onCreateBackup={handleCreateBackup}
                        onRestoreLatestBackup={handleRestoreLatestBackup}
                        onExportJournalJson={handleExportJournalJson}
                        showDemoSeedControls={isDemoSeedEnabled()}
                        onSeedDemoData={handleSeedDemoData}
                        onSeedBulkProbe={handleSeedBulkProbe}
                        onClearDemoData={handleClearDemoData}
                        seedProgress={seedProgress}
                        isSeeding={isSeeding}
                        onClearHistory={handleClearHistory}
                        embedded
                    />
                );
            default:
                return null;
        }
    };

    return (
        <View style={{ flex: 1, backgroundColor: ROSEBUD_SETTINGS_COLORS.canvas }}>
            <View
                className="flex-1 max-w-md mx-auto w-full relative"
                style={{ backgroundColor: ROSEBUD_SETTINGS_COLORS.canvas }}
            >
                <SettingsTopBar
                    title="Settings"
                    onBack={handleBack}
                    onClose={handleBack}
                />

                <ScrollView
                    style={{ flex: 1 }}
                    contentContainerStyle={{
                        paddingBottom: Math.max(48, insets.bottom + 48),
                    }}
                    showsVerticalScrollIndicator={false}
                >
                    <SettingsPromoCard onPress={() => setActiveSheet('customAi')} />

                    <SettingsGroupHeader title="Account" />
                    <SettingsGroupCard>
                        <SettingsGroupRow
                            testID="settings-row-account"
                            label="Manage account"
                            value={summaries.account}
                            onPress={() => setActiveSheet('account')}
                        />
                    </SettingsGroupCard>

                    <SettingsGroupHeader title="Personalize" />
                    <SettingsGroupCard>
                        <SettingsRitualTilePair
                            onMorningPress={() =>
                                router.push({ pathname: '/intentions/chat', params: { type: 'morning' } })
                            }
                            onEveningPress={() =>
                                router.push({ pathname: '/intentions/chat', params: { type: 'evening' } })
                            }
                        />
                        <SettingsSeam />
                        <SettingsGroupRow
                            testID="settings-row-identity"
                            label="About me"
                            value={summaries.identity}
                            onPress={() => setActiveSheet('identity')}
                        />
                        <SettingsSeam />
                        <SettingsGroupRow
                            testID="settings-row-memory"
                            label="Memory & Preferences"
                            value={summaries.memory}
                            onPress={() => setActiveSheet('memory')}
                        />
                        <SettingsSeam />
                        <SettingsGroupRow
                            testID="settings-row-appearance"
                            label="Appearance & Theme"
                            swatchColor={colorTheme.colors.accentDark}
                            value={`${summaries.color} · ${summaries.appearance.split(' · ')[0]}`}
                            onPress={() => setActiveSheet('appearance')}
                        />
                    </SettingsGroupCard>

                    <SettingsGroupHeader title="AI & Models" />
                    <SettingsGroupCard>
                        <SettingsGroupRow
                            testID="settings-row-generation"
                            label="Writing style"
                            value={summaries.generation}
                            onPress={() => setActiveSheet('generation')}
                        />
                        <SettingsSeam />
                        <SettingsGroupRow
                            testID="settings-row-custom-ai"
                            label="AI provider & custom models"
                            value={summaries.customAi}
                            onPress={() => setActiveSheet('customAi')}
                        />
                    </SettingsGroupCard>

                    <SettingsGroupHeader title="Data & Privacy" />
                    <SettingsGroupCard>
                        <SettingsGroupRow
                            testID="settings-row-data"
                            label="Export & backup"
                            value={summaries.data}
                            onPress={() => setActiveSheet('data')}
                        />
                        <SettingsSeam />
                        <SettingsGroupRow
                            testID="settings-row-privacy"
                            label="Privacy Policy"
                            onPress={() => notifyUser('Privacy Policy', APP_PRIVACY_COPY)}
                        />
                    </SettingsGroupCard>

                    <SettingsGroupHeader title="More" />
                    <SettingsGroupCard>
                        <SettingsToggleRow
                            testID="settings-toggle-haptics"
                            label="Haptics"
                            value={hapticsEnabled}
                            onValueChange={handleToggleHaptics}
                        />
                        <SettingsSeam />
                        <SettingsToggleRow
                            testID="settings-toggle-streaks"
                            label="Streaks"
                            value={streaksEnabled}
                            onValueChange={handleToggleStreaks}
                        />
                        <SettingsSeam />
                        <SettingsGroupRow
                            testID="settings-row-crash-logs"
                            label="Crash logs"
                            onPress={() => router.push('/crash-logs')}
                        />
                        <SettingsSeam />
                        <SettingsGroupRow
                            testID="settings-row-about"
                            label="About"
                            value={summaries.about}
                            onPress={() => notifyUser('About', APP_ABOUT_COPY)}
                        />
                    </SettingsGroupCard>
                </ScrollView>

                {activeSheet ? (
                    <SettingsDetailSheet
                        title={SHEET_TITLES[activeSheet]}
                        onBack={() => setActiveSheet(null)}
                        onClose={handleCloseAll}
                    >
                        {renderSheetBody()}
                    </SettingsDetailSheet>
                ) : null}
            </View>
        </View>
    );
}
