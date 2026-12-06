/**
 * Settings → Identity: confirmed fields + pendingCandidate Confirm/Dismiss.
 * Only overwrite path for confirmed identity is confirmIdentityPendingField.
 */

import React, { useCallback } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';

import type { IdentityScalarField } from '@/services/memory/identityProfile.types';
import { webConfirm } from '@/components/ui/webConfirm';
import type {
    IdentityCollectionRow,
    IdentityScalarRow,
} from '@/services/memory/identityProfileView';
import { SettingsSection } from './SettingsSection';

const SECONDARY = 'text-ink-2-light dark:text-ink-2-dark';
const MUTED_LABEL = 'font-sans-medium text-[13px] text-text-muted-light dark:text-text-muted-dark';
const BODY = 'text-text-light dark:text-text-dark';
const ROW_SEAM = 'border-b border-background-light dark:border-background-dark';

export interface IdentitySettingsSectionProps {
    readonly scalarRows: readonly IdentityScalarRow[];
    readonly pendingRows: readonly IdentityScalarRow[];
    readonly collectionRows: readonly IdentityCollectionRow[];
    readonly isBusy?: boolean;
    readonly onConfirmPending: (field: IdentityScalarField) => void | Promise<unknown>;
    readonly onDismissPending: (field: IdentityScalarField) => void | Promise<unknown>;
    readonly embedded?: boolean;
}

function ConfirmedFieldRow({
    row,
    showSeam,
}: {
    readonly row: IdentityScalarRow;
    readonly showSeam: boolean;
}) {
    return (
        <View
            className={`px-4 py-3.5 ${showSeam ? ROW_SEAM : ''}`}
            testID={`identity-confirmed-${row.key}`}
        >
            <Text className="font-sans-medium text-[12px] text-text-muted-light dark:text-text-muted-dark">
                {row.label}
            </Text>
            <Text className={`mt-1 font-sans text-[15px] ${BODY}`}>
                {row.field.value}
            </Text>
        </View>
    );
}

function CollectionRow({
    row,
    showSeam,
}: {
    readonly row: IdentityCollectionRow;
    readonly showSeam: boolean;
}) {
    return (
        <View
            className={`px-4 py-3.5 ${showSeam ? ROW_SEAM : ''}`}
            testID={`identity-collection-${row.id}`}
        >
            <Text className="font-sans-medium text-[12px] text-text-muted-light dark:text-text-muted-dark">
                {row.label}
            </Text>
            <Text className={`mt-1 font-sans text-[15px] ${BODY}`}>
                {row.value}
            </Text>
        </View>
    );
}

function PendingCandidateCard({
    row,
    disabled,
    onConfirm,
    onDismiss,
}: {
    readonly row: IdentityScalarRow;
    readonly disabled: boolean;
    readonly onConfirm: () => void;
    readonly onDismiss: () => void;
}) {
    const proposed = row.field.pendingCandidate ?? '';
    return (
        <View
            className="mb-3 rounded-[14px] bg-surface-light p-4 dark:bg-surface-dark"
            testID={`identity-pending-${row.key}`}
            accessibilityLabel={`Pending change for ${row.label}`}
        >
            <Text className={MUTED_LABEL}>
                Pending · {row.label}
            </Text>
            <View className="mt-3 gap-1">
                <Text className={`font-sans text-[13px] ${SECONDARY}`}>
                    Current confirmed
                </Text>
                <Text className={`font-sans-medium text-[15px] ${BODY}`}>
                    {row.field.value}
                </Text>
            </View>
            <View className="mt-3 gap-1">
                <Text className={`font-sans text-[13px] ${SECONDARY}`}>
                    Proposed
                </Text>
                <Text
                    className={`font-sans-semibold text-[16px] ${BODY}`}
                    testID={`identity-proposed-${row.key}`}
                >
                    {proposed}
                </Text>
            </View>
            <View className="mt-4 flex-row gap-2.5">
                <Pressable
                    onPress={onConfirm}
                    disabled={disabled}
                    className={`min-h-11 flex-1 items-center justify-center rounded-[10px] bg-bone-light active:opacity-80 dark:bg-bone-dark ${disabled ? 'opacity-50' : ''}`}
                    accessibilityRole="button"
                    accessibilityLabel={`Confirm ${row.label} change to ${proposed}`}
                    testID={`identity-confirm-${row.key}`}
                >
                    <Text className="font-sans-semibold text-[15px] text-on-bone-light dark:text-on-bone-dark">Confirm</Text>
                </Pressable>
                <Pressable
                    onPress={onDismiss}
                    disabled={disabled}
                    className={`min-h-11 flex-1 items-center justify-center rounded-[10px] bg-background-light active:opacity-80 dark:bg-background-dark ${disabled ? 'opacity-50' : ''}`}
                    accessibilityRole="button"
                    accessibilityLabel={`Dismiss proposed ${row.label} change`}
                    testID={`identity-dismiss-${row.key}`}
                >
                    <Text className={`font-sans-medium text-[15px] ${BODY}`}>Dismiss</Text>
                </Pressable>
            </View>
        </View>
    );
}

export function IdentitySettingsSection({
    scalarRows,
    pendingRows,
    collectionRows,
    isBusy = false,
    onConfirmPending,
    onDismissPending,
    embedded = false,
}: IdentitySettingsSectionProps) {
    const confirmedOnly = scalarRows.filter((row) => !row.hasPending);
    const empty = scalarRows.length === 0
        && collectionRows.length === 0
        && pendingRows.length === 0;

    const requestConfirm = useCallback((row: IdentityScalarRow) => {
        const proposed = row.field.pendingCandidate ?? '';
        const message = `Replace confirmed ${row.label.toLowerCase()} "${row.field.value}" with "${proposed}"? This is the only way a confirmed identity value is overwritten.`;
        const web = webConfirm(message);
        if (web === true) {
            void onConfirmPending(row.key);
            return;
        }
        if (web === false) return;
        Alert.alert('Confirm identity change', message, [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Confirm',
                style: 'destructive',
                onPress: () => {
                    void onConfirmPending(row.key);
                },
            },
        ]);
    }, [onConfirmPending]);

    const requestDismiss = useCallback((row: IdentityScalarRow) => {
        const proposed = row.field.pendingCandidate ?? '';
        const message = `Dismiss proposed ${row.label.toLowerCase()} "${proposed}"? Confirmed value stays "${row.field.value}".`;
        const web = webConfirm(message);
        if (web === true) {
            void onDismissPending(row.key);
            return;
        }
        if (web === false) return;
        Alert.alert('Dismiss proposed change', message, [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Dismiss',
                style: 'destructive',
                onPress: () => {
                    void onDismissPending(row.key);
                },
            },
        ]);
    }, [onDismissPending]);

    return (
        <SettingsSection title="Identity" embedded={embedded}>
            {empty ? (
                <View
                    className="rounded-[14px] bg-surface-light p-4 dark:bg-surface-dark"
                    testID="identity-empty-state"
                    accessibilityLabel="No identity on device yet"
                >
                    <Text className={`font-sans text-[14px] leading-6 ${SECONDARY}`}>
                        No identity facts on this device yet. When you introduce yourself
                        in a journal entry, confirmed details appear here. Contradictions
                        wait for your Confirm or Dismiss.
                    </Text>
                </View>
            ) : null}

            {pendingRows.length > 0 ? (
                <View className="mb-4" testID="identity-pending-list">
                    <Text className={`mb-2 ${MUTED_LABEL}`}>
                        Needs your decision
                    </Text>
                    {pendingRows.map((row) => (
                        <PendingCandidateCard
                            key={row.key}
                            row={row}
                            disabled={isBusy}
                            onConfirm={() => requestConfirm(row)}
                            onDismiss={() => requestDismiss(row)}
                        />
                    ))}
                </View>
            ) : (
                <View testID="identity-no-pending" className="mb-3">
                    <Text className={`font-sans text-[14px] ${SECONDARY}`}>
                        No pending changes.
                    </Text>
                </View>
            )}

            {confirmedOnly.length > 0 || collectionRows.length > 0 ? (
                <View testID="identity-confirmed-list">
                    <Text className={`mb-2 ${MUTED_LABEL}`}>
                        Confirmed on this device
                    </Text>
                    <View className="overflow-hidden rounded-[14px] bg-surface-light dark:bg-surface-dark">
                        {confirmedOnly.map((row, index) => (
                            <ConfirmedFieldRow
                                key={row.key}
                                row={row}
                                showSeam={index < confirmedOnly.length - 1 || collectionRows.length > 0}
                            />
                        ))}
                        {/* Pending fields still show confirmed value inside the pending card only. */}
                        {scalarRows
                            .filter((row) => row.hasPending)
                            .map((row) => (
                                <View key={`confirmed-shadow-${row.key}`} className={`px-4 py-2.5 opacity-70 ${ROW_SEAM}`}>
                                    <Text className={`font-sans text-[12px] ${SECONDARY}`}>
                                        {row.label} (active while pending): {row.field.value}
                                    </Text>
                                </View>
                            ))}
                        {collectionRows.map((row, index) => (
                            <CollectionRow
                                key={row.id}
                                row={row}
                                showSeam={index < collectionRows.length - 1}
                            />
                        ))}
                    </View>
                </View>
            ) : null}
        </SettingsSection>
    );
}
