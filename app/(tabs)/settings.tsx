import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { APP_ABOUT_COPY, APP_PRIVACY_COPY } from '@/constants/appInfo';
import {
    AboutSettingsSection,
    AccountSettingsSection,
    AppearanceSettingsSection,
    ColorThemeSettingsSection,
    CustomModelSettingsSection,
    DataManagementSection,
    GenerationSettingsSection,
    IdentitySettingsSection,
    MemorySettingsSection,
    useSettingsColors,
    SettingsDetailSheet,
    SettingsGroupCard,
    SettingsGroupHeader,
    SettingsGroupRow,
    ThemeGallery,
    SettingsRitualTilePair,
    SettingsSeam,
    SettingsToggleRow,
    SettingsTopBar,
    aboutSummary,
    accountSummary,
    colorThemeSummary,
    customAiSummary,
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
import { useColorScheme } from '@/hooks/use-color-scheme';
import {
    clearDemoData,
    isDemoSeedEnabled,
    markDemoDataSeeded,
} from '@/services/seed/seedDemoData';

type SettingsSheetId = 'about' | 'account' | 'identity' | 'memory' | 'appearance' | 'generation' | 'customAi' | 'data';

const SHEET_TITLES: Record<SettingsSheetId, string> = {
    account: 'Journal storage',
    about: 'About',
    identity: 'About me',
    memory: 'Memory & Preferences',
    appearance: 'Appearance & Theme',
    generation: 'Writing style',
    customAi: 'AI services',
    data: 'Export & backup',
};

const HAPTICS_KEY = '@blackrose/pref_haptics';
const STREAKS_KEY = '@blackrose/pref_streaks';

export default function SettingsScreen() {
    const router = useRouter();
    const colors = useSettingsColors();
    const scheme = useColorScheme();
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
        color: colorThemeSummary(colorTheme),
        generation: generationSummary(generation.settings),
        customAi: customAiSummary(customAi.settings),
        identity: identitySettingsSummary(identity.profile),
        memory: memorySummary(memory.atoms.length),
        account: accountSummary(),
        about: aboutSummary(),
    }), [colorTheme, generation.settings, customAi.settings, identity.profile, memory.atoms.length]);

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
            case 'about':
                return (
                    <AboutSettingsSection
                        embedded
                        onAboutPress={() => notifyUser('About', APP_ABOUT_COPY)}
                        onPrivacyPress={() => notifyUser('Privacy Policy', APP_PRIVACY_COPY)}
                        onCrashLogsPress={() => router.push('/crash-logs')}
                    />
                );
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
        <View style={{ flex: 1, backgroundColor: colors.bg }}>
            <View className="relative mx-auto w-full max-w-md flex-1">
                <View
                    style={{ flex: 1, display: activeSheet ? 'none' : 'flex' }}
                    importantForAccessibility={activeSheet ? 'no-hide-descendants' : 'auto'}
                >
                    <SettingsTopBar title="Settings" onBack={handleBack} />
                    <ScrollView
                        style={{ flex: 1 }}
                        contentContainerStyle={{ paddingBottom: Math.max(48, insets.bottom + 48) }}
                        showsVerticalScrollIndicator={false}
                    >
                        <SettingsGroupHeader title="Appearance" />
                        <ThemeGallery theme={theme} onChange={setTheme} />
                        <SettingsGroupCard>
                            <SettingsGroupRow
                                icon="color-palette-outline"
                                testID="settings-row-appearance"
                                label="Colors & emoji"
                                swatchColor={scheme === 'light' ? colorTheme.colors.accentLight : colorTheme.colors.accentDark}
                                value={summaries.color}
                                onPress={() => setActiveSheet('appearance')}
                            />
                        </SettingsGroupCard>

                        <SettingsGroupHeader title="Your journal" />
                        <SettingsGroupCard>
                            <SettingsGroupRow
                                icon="person-outline"
                                testID="settings-row-identity"
                                label="About me"
                                value={summaries.identity}
                                onPress={() => setActiveSheet('identity')}
                            />
                            <SettingsSeam inset />
                            <SettingsGroupRow
                                icon="git-network-outline"
                                testID="settings-row-memory"
                                label="Memory"
                                value={summaries.memory}
                                onPress={() => setActiveSheet('memory')}
                            />
                            <SettingsSeam inset />
                            <SettingsToggleRow
                                icon="phone-portrait-outline"
                                testID="settings-toggle-haptics"
                                label="Haptics"
                                value={hapticsEnabled}
                                onValueChange={handleToggleHaptics}
                            />
                            <SettingsSeam inset />
                            <SettingsToggleRow
                                icon="flame-outline"
                                testID="settings-toggle-streaks"
                                label="Streaks"
                                value={streaksEnabled}
                                onValueChange={handleToggleStreaks}
                            />
                        </SettingsGroupCard>

                        <SettingsGroupHeader title="Companion" />
                        <SettingsGroupCard>
                            <SettingsGroupRow
                                icon="chatbubbles-outline"
                                testID="settings-row-custom-ai"
                                label="AI services"
                                value={summaries.customAi}
                                onPress={() => setActiveSheet('customAi')}
                            />
                            <SettingsSeam inset />
                            <SettingsGroupRow
                                icon="pencil-outline"
                                testID="settings-row-generation"
                                label="Writing style"
                                value={summaries.generation}
                                onPress={() => setActiveSheet('generation')}
                            />
                        </SettingsGroupCard>

                        <SettingsGroupHeader title="Data & privacy" />
                        <SettingsGroupCard>
                            <SettingsGroupRow
                                icon="folder-outline"
                                testID="settings-row-account"
                                label="Storage"
                                value={summaries.account}
                                onPress={() => setActiveSheet('account')}
                            />
                            <SettingsSeam inset />
                            <SettingsGroupRow
                                icon="download-outline"
                                testID="settings-row-data"
                                label="Export & backup"
                                value={latestBackup ? 'Backup saved' : 'No backup yet'}
                                onPress={() => setActiveSheet('data')}
                            />
                            <SettingsSeam inset />
                            <SettingsGroupRow
                                icon="information-circle-outline"
                                testID="settings-row-about"
                                label="About"
                                value={summaries.about}
                                onPress={() => setActiveSheet('about')}
                            />
                        </SettingsGroupCard>

                        <SettingsGroupHeader title="Start a ritual" />
                        <SettingsGroupCard>
                            <SettingsRitualTilePair
                                onMorningPress={() =>
                                    router.push({ pathname: '/intentions/chat', params: { type: 'morning' } })
                                }
                                onEveningPress={() =>
                                    router.push({ pathname: '/intentions/chat', params: { type: 'evening' } })
                                }
                            />
                        </SettingsGroupCard>
                    </ScrollView>
                </View>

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
