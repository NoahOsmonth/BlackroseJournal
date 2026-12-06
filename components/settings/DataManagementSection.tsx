import React from 'react';
import { Pressable, Text, View } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { notifyUser } from '@/components/ui/webConfirm';
import { useDriveBackup } from '@/hooks/backup/useDriveBackup';
import { BLACKROSE_PALETTE } from '@/constants/theme';
import type { LocalBackupManifest } from '@/services/backup/localBackup';
import { SettingsSection } from './SettingsSection';

interface DataManagementSectionProps {
    readonly latestBackup: LocalBackupManifest | null;
    readonly isBusy: boolean;
    readonly isClearingHistory?: boolean;
    readonly onCreateBackup: () => void;
    readonly onRestoreLatestBackup: () => void;
    readonly onExportJournalJson: () => void;
    /** Dev-only: omit or no-op in production builds. */
    readonly onSeedDemoData?: () => void;
    /** Dev-only: bulk ~365 probe journal entries for prompt-budget. */
    readonly onSeedBulkProbe?: () => void;
    /** Dev-only: remove tracked seed IDs only. */
    readonly onClearDemoData?: () => void;
    /** Dev-only: row progress while a demo seed runs. */
    readonly seedProgress?: { readonly completed: number; readonly total: number } | null;
    readonly showDemoSeedControls?: boolean;
    readonly onClearHistory: () => void;
    readonly embedded?: boolean;
    /** True while any data operation (incl. a demo seed) is in flight. */
    readonly isSeeding?: boolean;
}

const ROW_SEAM = 'border-background-light dark:border-background-dark';

interface SettingsRowProps {
    readonly label: string;
    readonly detail?: string;
    readonly destructive?: boolean;
    readonly disabled?: boolean;
    readonly showBorder?: boolean;
    readonly onPress: () => void;
}

/** One data row: label + detail on the left, chevron right, 1px canvas seam between. */
function SettingsRow({
    label,
    detail,
    destructive = false,
    disabled = false,
    showBorder = true,
    onPress,
}: SettingsRowProps) {
    const isDark = useColorScheme() === 'dark';
    const chevronColor = isDark ? BLACKROSE_PALETTE.dark.text2 : BLACKROSE_PALETTE.light.text2;
    const textClass = destructive
        ? 'font-sans-medium text-[15px] text-danger-light dark:text-danger-dark'
        : 'font-sans-medium text-[15px] text-text-light dark:text-text-dark';

    return (
        <Pressable
            onPress={onPress}
            disabled={disabled}
            className={`min-h-12 flex-row items-center justify-between gap-3 px-4 py-3.5 active:opacity-75 ${
                showBorder ? `border-b ${ROW_SEAM}` : ''
            } ${disabled ? 'opacity-50' : ''}`}
            accessibilityRole="button"
            accessibilityState={{ disabled }}
        >
            <View className="min-w-0 flex-1">
                <Text className={textClass}>{label}</Text>
                {detail ? (
                    <Text className="mt-1 font-sans text-[13px] leading-5 text-ink-2-light dark:text-ink-2-dark">
                        {detail}
                    </Text>
                ) : null}
            </View>
            <MaterialIcons name="chevron-right" size={20} color={chevronColor} />
        </Pressable>
    );
}

export function DataManagementSection({
    latestBackup,
    isBusy,
    isClearingHistory = false,
    onCreateBackup,
    onRestoreLatestBackup,
    onExportJournalJson,
    onSeedDemoData,
    onSeedBulkProbe,
    onClearDemoData,
    seedProgress = null,
    showDemoSeedControls = false,
    onClearHistory,
    embedded = false,
    isSeeding = false,
}: DataManagementSectionProps) {
    const latestLabel = latestBackup ? `Latest: ${latestBackup.name}` : 'No backup yet';
    const showSeed = showDemoSeedControls && typeof onSeedDemoData === 'function';
    const showBulk = showDemoSeedControls && typeof onSeedBulkProbe === 'function';
    const showClearDemo = showDemoSeedControls && typeof onClearDemoData === 'function';
    const drive = useDriveBackup();
    const driveBusy = drive.status === 'busy';
    const driveDetail = drive.status === 'not-configured'
        ? 'Google Drive backup isn’t set up on this device.'
        : drive.detail ?? 'Manual backup file in your Drive app folder.';

    const handleDriveBackup = () => {
        void drive.backupNow().then((message) => {
            notifyUser(message ? 'Drive backup done' : 'Drive backup', message ?? 'Google Drive backup failed.');
        });
    };

    const handleDriveRestore = () => {
        void drive.restoreLatest().then((message) => {
            notifyUser(message ? 'Drive restore done' : 'Drive restore', message ?? 'Google Drive restore failed.');
        });
    };

    return (
        <SettingsSection title="Your data" embedded={embedded}>
            <View className="overflow-hidden rounded-[14px] bg-surface-light dark:bg-surface-dark">
                <SettingsRow
                    label="Create local backup"
                    detail="Saves journal, goals, intentions, insights, personas, and settings on this device."
                    disabled={isBusy}
                    onPress={onCreateBackup}
                />
                <SettingsRow
                    label="Restore latest backup"
                    detail={latestLabel}
                    disabled={isBusy || !latestBackup}
                    onPress={onRestoreLatestBackup}
                />
                <SettingsRow
                    label="Save journal file"
                    detail="Saves a copy of your journal entries as a file you can share."
                    disabled={isBusy}
                    onPress={onExportJournalJson}
                />
                {showSeed ? (
                    <SettingsRow
                        label="Add sample data"
                        detail={seedProgress
                            ? `Adding… ${seedProgress.completed}/${seedProgress.total} rows`
                            : 'Dev only. Adds sample journal entries and check-ins without removing your own; replaces the previous sample.'}
                        disabled={isBusy || isSeeding}
                        onPress={onSeedDemoData}
                    />
                ) : null}
                {showBulk ? (
                    <SettingsRow
                        label="Add 365 test entries"
                        detail="Dev only. Adds many journal entries and daily summaries for testing (tracked, clearable)."
                        disabled={isBusy}
                        onPress={onSeedBulkProbe}
                    />
                ) : null}
                {showClearDemo ? (
                    <SettingsRow
                        label="Remove sample data"
                        detail="Dev only. Removes the sample entries only — your own entries stay."
                        disabled={isBusy}
                        onPress={onClearDemoData}
                    />
                ) : null}
                <SettingsRow
                    label="Back up memory to Google Drive"
                    detail={driveDetail}
                    disabled={isBusy || driveBusy}
                    onPress={handleDriveBackup}
                />
                <SettingsRow
                    label="Restore memory from Google Drive"
                    detail={drive.remoteFiles[0] ? `Latest: ${drive.remoteFiles[0].name}` : 'Uses the newest Drive backup.'}
                    disabled={isBusy || driveBusy}
                    onPress={handleDriveRestore}
                />
                <SettingsRow
                    label="Clear history & memories"
                    detail="Removes journal entries, intentions, saved chats, insights and saved memories."
                    destructive
                    disabled={isBusy || isClearingHistory}
                    showBorder={false}
                    onPress={onClearHistory}
                />
            </View>
        </SettingsSection>
    );
}
