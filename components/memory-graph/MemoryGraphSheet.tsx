import { MEMORY_LAYER_LABELS } from '@/components/memory/memoryDisplay';
import { LoadingBar } from '@/components/ui/LoadingBar';
import { SkeletonText } from '@/components/ui/SkeletonText';
import { BLACKROSE_PALETTE, memoryLayerShades } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { LocalMemorySource } from '@/services/memory/localMemory.types';
import type {
    MemoryGraphAtom,
    MemorySourcePreview,
} from '@/services/memory/memoryGraph.types';
import { truncateToWordCount } from '@/services/memory/memoryGraphUtils';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useMemo } from 'react';
import {
    Pressable,
    ScrollView,
    Text,
    useWindowDimensions,
    View,
} from 'react-native';
import { LayerMark } from './LayerMark';
import { MemoryGraphSourceCard } from './MemoryGraphSourceCard';

const SERIF = 'PlayfairDisplayRegular';
const SECONDARY_TEXT = 'text-text-secondary-light dark:text-text-secondary-dark';
const HAIRLINE = 'border-hairline-light dark:border-hairline-dark';
const SECTION = `mt-4 border-t pt-3 ${HAIRLINE}`;
function sourceLabel(source: LocalMemorySource): string {
    switch (source) {
        case 'journal': return 'Journal';
        case 'intention': return 'Intention';
        case 'feedback': return 'Feedback';
        case 'manual': return 'Note';
        case 'system': return 'Automatic';
        default: return 'Saved memory';
    }
}

function formatRelativeDate(iso: string): string {
    const ts = Date.parse(iso);
    if (Number.isNaN(ts)) return '';
    const days = Math.floor((Date.now() - ts) / 86_400_000);
    if (days <= 0) return 'Today';
    if (days === 1) return '1d ago';
    if (days < 30) return `${days}d ago`;
    return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function SectionHeading({ children }: { children: string }) {
    return (
        <Text className="text-[19px] text-text-light dark:text-text-dark" style={{ fontFamily: SERIF }}>
            {children}
        </Text>
    );
}

interface SheetProps {
    atom: MemoryGraphAtom;
    localInsight: string | null;
    isGlanceLoading?: boolean;
    remoteInsight: string | null;
    isDeepening: boolean;
    sourcePreview: MemorySourcePreview | null;
    isSourceLoading: boolean;
    sourceMissing: boolean;
    relatedAtoms: readonly MemoryGraphAtom[];
    onClose: () => void;
    onDeepen: () => void;
    onOpenSource: () => void;
    onSelectRelated?: (id: string) => void;
}

/** A bounded in-flow sheet leaves the selected branch visible above it. */
export function MemoryGraphSheet({
    atom,
    localInsight,
    isGlanceLoading = false,
    remoteInsight,
    isDeepening,
    sourcePreview,
    isSourceLoading,
    sourceMissing,
    relatedAtoms,
    onClose,
    onDeepen,
    onOpenSource,
    onSelectRelated,
}: SheetProps) {
    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';
    const { height: windowHeight } = useWindowDimensions();
    const sheetMaxHeight = Math.min(420, Math.round(windowHeight * 0.45));
    const sourceText = atom.content.trim();
    // The offline glance fallback is the same excerpt, not another insight.
    const showInsight = localInsight && localInsight !== sourceText &&
        !(localInsight.endsWith('…') && sourceText.startsWith(localInsight.slice(0, -1)));
    const scheme = isDark ? 'dark' : 'light';
    const palette = isDark ? BLACKROSE_PALETTE.dark : BLACKROSE_PALETTE.light;
    const displayedRemote = useMemo(
        () => (remoteInsight ? truncateToWordCount(remoteInsight, 50) : null),
        [remoteInsight]
    );
    const dateLabel = formatRelativeDate(atom.createdAt);

    return (
        <View className="items-center px-3">
            <View
                className={`w-full max-w-xl overflow-hidden rounded-sheet border bg-surface-light dark:bg-surface-dark ${HAIRLINE}`}
                style={{ maxHeight: sheetMaxHeight }}
            >
                <View className="min-h-0 min-w-0 flex-1">
                    <View className="flex-row items-start gap-2 pl-5 pr-2 pt-4">
                        <View className="min-w-0 flex-1 gap-1">
                            <View className="flex-row items-center gap-2">
                                <LayerMark layer={atom.layer} color={memoryLayerShades(atom.layer, scheme).deep} />
                                <Text className="text-[13px] text-text-secondary-light dark:text-text-secondary-dark">
                                    {MEMORY_LAYER_LABELS[atom.layer]} · {sourceLabel(atom.source)}
                                    {dateLabel ? ' · ' + dateLabel : ''}
                                </Text>
                            </View>
                            <Text
                                className="text-[26px] leading-9 text-text-light dark:text-text-dark"
                                numberOfLines={2}
                                style={{ fontFamily: SERIF }}
                            >
                                {atom.title}
                            </Text>
                        </View>
                        <Pressable
                            accessibilityLabel="Close memory detail"
                            accessibilityRole="button"
                            className="h-11 w-11 items-center justify-center"
                            onPress={onClose}
                        >
                            <MaterialIcons name="close" size={20} color={palette.text} />
                        </Pressable>
                    </View>

                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20 }}
                    >
                        <Text
                            className="mt-2 text-[15px] leading-6 text-text-light dark:text-text-dark"
                        >
                            {atom.content}
                        </Text>

                        {atom.tags.length > 0 && (
                            <Text className="mt-2 text-[13px] leading-5 text-text-secondary-light dark:text-text-secondary-dark">
                                {atom.tags.slice(0, 4).map((tag) => '#' + tag).join('   ')}
                            </Text>
                        )}

                        {isGlanceLoading || showInsight ? (
                            <View className={SECTION}>
                                <SectionHeading>At a glance</SectionHeading>
                                {isGlanceLoading && !localInsight ? (
                                    <SkeletonText
                                        lines={2}
                                        lineClassName="h-4"
                                        className="mt-3 gap-2"
                                        accessibilityLabel="Writing insight"
                                    />
                                ) : (
                                    <Text className={`mt-2 text-[15px] leading-6 ${SECONDARY_TEXT}`}>
                                        {localInsight}
                                    </Text>
                                )}
                            </View>
                        ) : null}

                        <MemoryGraphSourceCard
                            preview={sourcePreview}
                            isLoading={isSourceLoading}
                            missing={sourceMissing}
                            onOpen={onOpenSource}
                        />

                        {relatedAtoms.length > 0 ? (
                            <View className={SECTION}>
                                <SectionHeading>Related memories</SectionHeading>
                                <View className={`mt-2 overflow-hidden rounded-card border ${HAIRLINE}`}>
                                    {relatedAtoms.map((related, index) => (
                                        <Pressable
                                            key={related.id}
                                            accessibilityLabel={`Open related memory ${related.title}`}
                                            accessibilityRole="button"
                                            className={
                                                index > 0
                                                    ? `flex-row items-center gap-3 border-t px-4 py-2.5 min-h-11 ${HAIRLINE}`
                                                    : 'flex-row items-center gap-3 px-4 py-2.5 min-h-11'
                                            }
                                            onPress={() => onSelectRelated?.(related.id)}
                                        >
                                            <LayerMark
                                                layer={related.layer}
                                                color={memoryLayerShades(related.layer, scheme).deep}
                                            />
                                            <Text
                                                className="min-w-0 flex-1 text-[15px] text-text-light dark:text-text-dark"
                                                numberOfLines={1}
                                                style={{ fontFamily: SERIF }}
                                            >
                                                {related.title}
                                            </Text>
                                            <MaterialIcons
                                                name="chevron-right"
                                                size={20}
                                                color={palette.text2}
                                            />
                                        </Pressable>
                                    ))}
                                </View>
                            </View>
                        ) : null}

                        {displayedRemote ? (
                            <View className={SECTION}>
                                <SectionHeading>Deeper read</SectionHeading>
                                <Text className={`mt-2 text-[15px] leading-6 ${SECONDARY_TEXT}`}>
                                    {displayedRemote}
                                </Text>
                            </View>
                        ) : null}

                        <Pressable
                            accessibilityLabel="Deepen with AI"
                            accessibilityRole="button"
                            className={`mt-5 min-h-12 flex-row items-center justify-center gap-2 rounded-control border px-4 ${HAIRLINE}`}
                            disabled={isDeepening}
                            onPress={onDeepen}
                        >
                            {isDeepening ? (
                                <LoadingBar size="sm" accessibilityLabel="Deepening with AI" />
                            ) : (
                                <>
                                    <MaterialIcons
                                        name="auto-awesome"
                                        size={18}
                                        color={palette.accent}
                                    />
                                    <Text
                                        className="text-[15px] text-text-light dark:text-text-dark"
                                        style={{ fontFamily: SERIF }}
                                    >
                                        Deepen with AI
                                    </Text>
                                </>
                            )}
                        </Pressable>
                    </ScrollView>
                </View>
            </View>
        </View>
    );
}
