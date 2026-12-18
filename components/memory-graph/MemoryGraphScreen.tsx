import { useRouter } from 'expo-router';
import React, { useCallback } from 'react';
import { View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { FinishBackgroundBanner } from '@/components/entries/FinishBackgroundBanner';
import { BottomNav } from '@/components/journal';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingStatus } from '@/components/ui/LoadingStatus';
import { useMemoryGraph } from '@/hooks/memory/useMemoryGraph';
import { useMemorySourcePreview } from '@/hooks/memory/useMemorySourcePreview';
import { useTabNavigation } from '@/hooks/navigation/useTabNavigation';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { navAwareBottomPadding } from '@/constants/spacing';
import { BLACKROSE_PALETTE } from '@/constants/theme';
import type { MemoryLayer } from '@/services/memory/memoryGraph.types';
import { MemoryGraphFilters } from './MemoryGraphFilters';
import { MemoryGraphHeader } from './MemoryGraphHeader';
import { MemoryGraphRangeRail } from './MemoryGraphRangeRail';
import { MemoryGraphSheet } from './MemoryGraphSheet';
import { MemoryGraphStats } from './MemoryGraphStats';
import { MemoryGraphWebView } from './MemoryGraphWebView';

interface MemoryGraphScreenProps {
    showBottomNav?: boolean;
    initialLayer?: MemoryLayer;
    initialQuery?: string;
    onBack?: () => void;
}

export function MemoryGraphScreen({
    showBottomNav = false,
    initialLayer,
    initialQuery,
    onBack,
}: MemoryGraphScreenProps) {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { goToTab } = useTabNavigation();
    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';
    const graph = useMemoryGraph({ initialLayer, initialQuery });
    const source = useMemorySourcePreview(graph.selectedAtom);
    // Match the constellation engine page background (Blackrose void / paper).
    const stageBackground = isDark ? BLACKROSE_PALETTE.dark.bg : BLACKROSE_PALETTE.light.bg;

    const handleTabPress = (tab: 'today' | 'explore' | 'entries' | 'settings' | 'insights') => {
        if (tab !== 'explore') goToTab(tab);
    };

    const handleOpenSource = useCallback(() => {
        const preview = source.preview;
        if (!preview) return;
        if (preview.kind === 'journal_entry') {
            router.push({ pathname: '/entry-detail', params: { id: preview.id } });
            return;
        }
        router.push({ pathname: '/checkin-detail', params: { id: preview.id } });
    }, [router, source.preview]);

    return (
        <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark" edges={['top']}>
            <View
                className="min-h-0 flex-1"
                style={{ paddingBottom: showBottomNav ? navAwareBottomPadding(insets.bottom) + 10 : 12 }}
            >
                <View className="w-full max-w-xl self-center">
                    <MemoryGraphHeader
                        query={graph.searchQuery}
                        onQueryChange={graph.setSearchQuery}
                        onBack={onBack}
                    />
                    {graph.atoms.length > 0 && (
                        <MemoryGraphStats
                            memories={graph.atoms.length}
                            links={graph.connections.length}
                            themes={graph.atoms.filter((atom) => atom.layer === 'semantic').length}
                        />
                    )}
                    <MemoryGraphFilters activeLayers={graph.activeLayers} onToggle={graph.toggleLayer} />
                    {!graph.selectedAtom && (
                        <MemoryGraphRangeRail value={graph.rangeIndex} onChange={graph.setRangeIndex} />
                    )}
                    <FinishBackgroundBanner />
                </View>

                <View
                    testID="memory-graph-stage"
                    className="flex-1"
                    style={{ backgroundColor: stageBackground }}
                >
                    <MemoryGraphWebView
                        atoms={graph.atoms}
                        connections={graph.connections}
                        colorScheme={isDark ? 'dark' : 'light'}
                        selectedId={graph.selectedAtom?.id ?? null}
                        onSelectNode={graph.setSelectedNodeId}
                    />

                    {graph.isLoading ? (
                        <View className="absolute inset-0 items-center justify-center px-6">
                            <LoadingStatus label="Mapping your memories" detail="Connecting moments, people, and patterns." />
                        </View>
                    ) : null}

                    {!graph.isLoading && graph.atoms.length === 0 ? (
                        <View className="absolute inset-0 items-center justify-center px-8">
                            <EmptyState
                                icon="hub"
                                title={graph.hasMemories ? 'No matching memories' : 'No threads yet'}
                                message={graph.hasMemories
                                    ? 'Try another word, time range or memory type.'
                                    : 'Finish a journal entry or check-in to see your first memory here.'}
                                actionLabel={graph.hasMemories ? 'Show all memories' : undefined}
                                onActionPress={graph.resetFilters}
                            />
                        </View>
                    ) : null}
                </View>

                {graph.selectedAtom ? (
                    <MemoryGraphSheet
                        key={graph.selectedAtom.id}
                        atom={graph.selectedAtom}
                        localInsight={graph.localInsight}
                        isGlanceLoading={graph.isGlanceLoading}
                        remoteInsight={graph.remoteInsight}
                        isDeepening={graph.isSynthesizing}
                        sourcePreview={source.preview}
                        isSourceLoading={source.isLoading}
                        sourceMissing={source.missing}
                        relatedAtoms={graph.relatedAtoms}
                        onClose={graph.closeSelectedAtom}
                        onDeepen={graph.deepenSelectedAtom}
                        onOpenSource={handleOpenSource}
                        onSelectRelated={graph.setSelectedNodeId}
                    />
                ) : null}
            </View>

            {showBottomNav ? (
                <BottomNav
                    activeTab="explore"
                    onTabPress={handleTabPress}
                    onFabPress={() => router.push('/chat')}
                />
            ) : null}
        </SafeAreaView>
    );
}
