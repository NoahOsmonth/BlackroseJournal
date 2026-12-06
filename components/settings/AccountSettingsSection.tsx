import React from 'react';
import { Text, View } from 'react-native';

import { SettingsSection } from './SettingsSection';

interface AccountSettingsSectionProps {
    readonly embedded?: boolean;
}

const BODY = 'font-sans text-[14px] leading-6 text-ink-2-light dark:text-ink-2-dark';

/**
 * Account body for the local-only build: there is no sign-in, no remote
 * account and no sync, so the section documents where the data lives instead
 * of offering sign-in/sign-out actions that no longer exist.
 */
export function AccountSettingsSection({
    embedded = false,
}: AccountSettingsSectionProps) {
    return (
        <SettingsSection title="Account" embedded={embedded}>
            <View className="rounded-[14px] bg-surface-light p-4 dark:bg-surface-dark">
                <Text className="font-sans-medium text-[12px] text-text-muted-light dark:text-text-muted-dark">
                    Storage
                </Text>
                <Text className="mt-1 font-sans-semibold text-[16px] text-text-light dark:text-text-dark">
                    This device
                </Text>
                <Text className={`mt-2 ${BODY}`}>
                    Your journal, memories and identity live only on this device. There is no
                    account to sign in to and nothing is uploaded, so clearing your browser or
                    app data is permanent — keep a backup from Your data.
                </Text>
            </View>
        </SettingsSection>
    );
}
