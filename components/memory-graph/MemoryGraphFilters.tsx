import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { BLACKROSE_PALETTE, memoryLayerShades } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { LayerMark } from './LayerMark';
import type { MemoryLayer } from '@/services/memory/memoryGraph.types';

interface FilterProps {
    activeLayers: Set<MemoryLayer>;
    onToggle: (layer: MemoryLayer) => void;
}

/** Concept shows exactly three chips: Moments · Themes · About you. */
const LAYERS: MemoryLayer[] = ['episodic', 'semantic', 'profile'];

const LABELS: Record<string, string> = {
    episodic: 'Moments',
    semantic: 'Themes',
    profile: 'About you',
};

/** Each toggle doubles as the key to the corresponding shape and color. */
export function MemoryGraphFilters({ activeLayers, onToggle }: FilterProps) {
    const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
    return (
        <View
            testID="memory-layer-filters"
            className="min-h-14 flex-row items-center justify-center gap-2 px-3"
        >
            {LAYERS.map((layer) => {
                const isActive = activeLayers.has(layer);
                const ink = memoryLayerShades(layer, scheme).base;
                return (
                    <Pressable
                        key={layer}
                        testID={`memory-layer-filter-${layer}`}
                        accessibilityLabel={`Show or hide ${LABELS[layer]}`}
                        accessibilityRole="button"
                        accessibilityState={{ selected: isActive }}
                        className={
                            isActive
                                ? 'min-w-0 flex-1 flex-row items-center justify-center gap-1.5 rounded-full border border-bone-light px-1 py-2.5 dark:border-bone-dark'
                                : 'min-w-0 flex-1 flex-row items-center justify-center gap-1.5 rounded-full border border-hairline-light px-1 py-2.5 dark:border-hairline-dark'
                        }
                        hitSlop={{ top: 3, bottom: 3 }}
                        style={isActive ? { borderColor: ink + '55', backgroundColor: ink + '12' } : undefined}
                        onPress={() => onToggle(layer)}
                    >
                        <LayerMark layer={layer} color={isActive ? ink : BLACKROSE_PALETTE[scheme].textMuted} />
                        <Text
                            numberOfLines={1}
                            className={
                                isActive
                                    ? 'text-[13px] text-text-light dark:text-text-dark'
                                    : 'text-[13px] text-text-secondary-light dark:text-text-secondary-dark'
                            }
                            style={{ lineHeight: 16, flexShrink: 1 }}
                        >
                            {LABELS[layer]}
                        </Text>
                    </Pressable>
                );
            })}
        </View>
    );
}
