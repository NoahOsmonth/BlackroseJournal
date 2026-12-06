import React from 'react';
import { Pressable, Text, View } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { BLACKROSE_PALETTE } from '@/constants/theme';
import type { LocalMemoryAtom } from '@/services/memory/localMemory.types';
import { SettingsSection } from './SettingsSection';

interface MemorySettingsSectionProps {
    readonly atoms: LocalMemoryAtom[];
    readonly isBusy: boolean;
    readonly onOpenMemoryHub: () => void;
    readonly embedded?: boolean;
}

const SEAM = 'border-background-light dark:border-background-dark';

function findProfilePreview(atoms: readonly LocalMemoryAtom[]): string {
    const profile = atoms.find((atom) => atom.layer === 'profile');
    return profile?.content ?? 'Blackrose has not saved an about-me memory yet.';
}

function countLayer(atoms: readonly LocalMemoryAtom[], layer: LocalMemoryAtom['layer']): number {
    return atoms.filter((atom) => atom.layer === layer).length;
}

/** One metric cell, clean geometric sans numeral inside the grouped strip. */
function MemoryMetric({ label, value, isFirst }: {
    readonly label: string;
    readonly value: number;
    readonly isFirst: boolean;
}) {
    return (
        <View
            className={`flex-1 items-center ${isFirst ? '' : `border-l ${SEAM}`}`}
        >
            <Text className="font-sans-bold text-[24px] leading-8 text-text-light dark:text-text-dark">
                {value}
            </Text>
            <Text className="mt-0.5 font-sans text-[13px] text-text-muted-light dark:text-text-muted-dark">
                {label}
            </Text>
        </View>
    );
}

export function MemorySettingsSection({
    atoms,
    isBusy,
    onOpenMemoryHub,
    embedded = false,
}: MemorySettingsSectionProps) {
    const isDark = useColorScheme() === 'dark';
    const onAccentColor = isDark ? BLACKROSE_PALETTE.dark.onAccent : BLACKROSE_PALETTE.light.onAccent;

    return (
        <SettingsSection title="Memory" embedded={embedded}>
            <View className="flex-row items-center rounded-[14px] bg-surface-light py-4 dark:bg-surface-dark">
                <MemoryMetric label="Total" value={atoms.length} isFirst />
                <MemoryMetric label="About you" value={countLayer(atoms, 'profile')} isFirst={false} />
                <MemoryMetric label="Notes" value={countLayer(atoms, 'note')} isFirst={false} />
            </View>

            <View className="mt-4">
                <Text className="mb-2 font-sans-medium text-[13px] text-text-muted-light dark:text-text-muted-dark">
                    About you
                </Text>
                <View className="rounded-[14px] bg-surface-light p-4 dark:bg-surface-dark">
                    <Text className="font-sans text-[15px] leading-6 text-text-light dark:text-text-dark">
                        {findProfilePreview(atoms)}
                    </Text>
                </View>
            </View>

            <Pressable
                onPress={onOpenMemoryHub}
                disabled={isBusy}
                className={`mt-4 min-h-12 flex-row items-center justify-between rounded-[12px] bg-bone-light px-4 active:opacity-80 dark:bg-bone-dark ${
                    isBusy ? 'opacity-50' : ''
                }`}
                accessibilityRole="button"
                accessibilityState={{ disabled: isBusy }}
                accessibilityLabel="See all memories"
            >
                <Text className="font-sans-semibold text-[15px] text-on-bone-light dark:text-on-bone-dark">
                    See all memories
                </Text>
                <MaterialIcons name="chevron-right" size={20} color={onAccentColor} />
            </Pressable>
        </SettingsSection>
    );
}
