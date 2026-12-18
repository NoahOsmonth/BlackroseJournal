import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FinishBackgroundBanner } from '@/components/entries/FinishBackgroundBanner';
import { HistoryHeader } from '@/components/history/HistoryHeader';
import { HistoryEmpty } from '@/components/history/HistoryEmpty';
import { HistorySection } from '@/components/history/HistorySection';
import { HistorySkeleton } from '@/components/history/HistorySkeleton';
import { BottomNav, ResumeSessionBanner } from '@/components/journal';
import { RevealItem } from '@/components/ui/RevealItem';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { StaggerEntranceItem } from '@/components/ui/StaggerEntrance';
import { useScrollReveal } from '@/components/ui/useScrollReveal';
import {
    filterHistorySections,
    filterHistorySectionsByQuery,
    HistoryFilter,
    HistoryItem,
} from '@/hooks/history/historyUtils';
import { useHistoryFeed } from '@/hooks/history/useHistoryFeed';
import { useTabNavigation } from '@/hooks/navigation/useTabNavigation';
import {
    getMostRecentActiveSession,
    type ChatSession,
} from '@/services/ai/sessionStorage';

const STAGGER_CAP = 6;

function getWeekWindow(weekOffset: number, now: Date) {
    const start = new Date(now);
    start.setDate(now.getDate() - now.getDay() + weekOffset * 7);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);
    const fmt = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return { startMs: start.getTime(), endMs: end.getTime(), label: `${fmt(start)} – ${fmt(end)}${end.getFullYear() === now.getFullYear() ? '' : ', ' + end.getFullYear()}` };
}

function sessionTitle(session: ChatSession): string {
    const lastUser = [...session.messages].reverse().find((m) => m.role === 'user');
    const text = (lastUser ?? session.messages[session.messages.length - 1])?.content.trim() ?? '';
    if (!text) return 'Tap to continue';
    return text.length > 80 ? `${text.slice(0, 80).trim()}...` : text;
}

function isIntentionSession(session: ChatSession): boolean {
    return session.mode === 'morning'
        || session.mode === 'evening'
        || session.mode === 'intention';
}

export default function EntriesScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { scrollY, onScroll } = useScrollReveal();
    const { sections, draftCount, isLoading, refresh: refreshFeed } = useHistoryFeed();
    const { goToTab } = useTabNavigation();

    const [weekOffset, setWeekOffset] = useState(0);
    const [weekFilterActive, setWeekFilterActive] = useState(false);
    const [filter, setFilter] = useState<HistoryFilter>('all');
    const listRef = useRef<React.ComponentRef<typeof Animated.ScrollView>>(null);
    const [query, setQuery] = useState('');
    const [activeSession, setActiveSession] = useState<ChatSession | null>(null);
    const [dismissedId, setDismissedId] = useState<string | null>(null);

    const today = new Date();
    const dayStart = today.setHours(0, 0, 0, 0);
    const weekWindow = useMemo(() => getWeekWindow(weekOffset, new Date(dayStart)), [weekOffset, dayStart]);

    useFocusEffect(
        useCallback(() => {
            let isActive = true;
            void refreshFeed();
            getMostRecentActiveSession().then((session) => {
                if (isActive) setActiveSession(session);
            });
            return () => {
                isActive = false;
            };
        }, [refreshFeed])
    );

    const showBanner = activeSession !== null
        && activeSession.conversationId !== dismissedId;

    const weekScopedSections = useMemo(() => {
        if (!weekFilterActive) return sections;
        return sections
            .map((section) => ({
                ...section,
                items: section.items.filter(
                    (item) => item.createdAt >= weekWindow.startMs && item.createdAt <= weekWindow.endMs
                ),
            }))
            .filter((section) => section.items.length > 0);
    }, [sections, weekFilterActive, weekWindow]);

    const filteredSections = useMemo(
        () => filterHistorySectionsByQuery(filterHistorySections(weekScopedSections, filter), query),
        [weekScopedSections, filter, query]
    );

    React.useEffect(() => {
        listRef.current?.scrollTo({ y: 0, animated: false });
    }, [filter, weekOffset, weekFilterActive, query]);

    const clearFilters = () => {
        setQuery('');
        setFilter('all');
        setWeekOffset(0);
        setWeekFilterActive(false);
    };

    const handleResumeSession = () => {
        if (!activeSession) return;
        if (isIntentionSession(activeSession)) {
            router.push({
                pathname: '/intentions/chat',
                params: { resume: activeSession.conversationId, ...activeSession.routeParams },
            });
            return;
        }
        router.push({ pathname: '/chat', params: { resume: activeSession.conversationId } });
    };

    const handleTabPress = (tab: 'today' | 'explore' | 'entries' | 'settings' | 'insights') => {
        if (tab !== 'entries') {
            goToTab(tab);
        }
    };

    const handlePressItem = useCallback((item: HistoryItem) => {
        if (item.type === 'journal') {
            router.push({ pathname: '/entry-detail', params: { id: item.sourceId } });
            return;
        }
        if (item.intentionId) {
            router.push({ pathname: '/intentions/detail', params: { id: item.intentionId } });
            return;
        }
        router.push({ pathname: '/checkin-detail', params: { id: item.sourceId } });
    }, [router]);

    const hasAnyItems = sections.length > 0;
    const isSearching = query.trim().length > 0;
    const isEmpty = !isLoading && filteredSections.length === 0;

    return (
        <ScreenContainer edges="top">
            <View style={{ flex: 1 }}>
                <HistoryHeader
                    filter={filter}
                    onFilter={setFilter}
                    draftCount={draftCount}
                    onDrafts={() => router.push('/drafts')}
                    query={query}
                    onQuery={setQuery}
                    week={weekFilterActive ? weekWindow.label : null}
                    canGoForward={weekOffset < 0}
                    onPrevWeek={() => setWeekOffset((offset) => offset - 1)}
                    onNextWeek={() => setWeekOffset((offset) => Math.min(0, offset + 1))}
                    onToggleWeek={() => {
                        setWeekFilterActive((active) => !active);
                        setWeekOffset(0);
                    }}
                />

                <FinishBackgroundBanner />

                <Animated.ScrollView
                    ref={listRef}
                    keyboardShouldPersistTaps="handled"
                    keyboardDismissMode="on-drag"
                    style={{ flex: 1 }}
                    contentContainerStyle={{
                        paddingHorizontal: 20,
                        paddingTop: 20,
                        paddingBottom: Math.max(112, insets.bottom + 96),
                    }}
                    showsVerticalScrollIndicator={false}
                    onScroll={onScroll}
                    scrollEventThrottle={16}
                >
                    {showBanner && !isSearching && !weekFilterActive && filter === 'all' && activeSession ? (
                        <RevealItem scrollY={scrollY}>
                            <View style={{ marginBottom: 12 }}>
                                <ResumeSessionBanner
                                    title={sessionTitle(activeSession)}
                                    onResume={handleResumeSession}
                                    onDismiss={() => setDismissedId(activeSession.conversationId)}
                                />
                            </View>
                        </RevealItem>
                    ) : null}

                    {isLoading && !hasAnyItems ? (
                        <HistorySkeleton />
                    ) : isEmpty ? (
                        <HistoryEmpty
                            hasAnyItems={hasAnyItems}
                            isSearching={isSearching}
                            category={filter}
                            onClear={isSearching || filter !== 'all' || weekFilterActive ? clearFilters : undefined}
                            onWritePress={() => router.push('/chat')}
                        />
                    ) : (
                        <View style={{ gap: 26 }}>
                            {filteredSections.map((section, index) => {
                                const content = <HistorySection section={section} onPressItem={handlePressItem} />;

                                if (index >= STAGGER_CAP || isSearching || weekFilterActive || filter !== 'all') {
                                    return <View key={section.dateKey}>{content}</View>;
                                }

                                return (
                                    <StaggerEntranceItem
                                        key={section.dateKey}
                                        index={index}
                                        columns={1}
                                        totalItems={Math.min(filteredSections.length, STAGGER_CAP)}
                                        staggerType="linear"
                                        baseDelayMs={30}
                                        delayFactorMs={50}
                                        className="w-full"
                                    >
                                        {content}
                                    </StaggerEntranceItem>
                                );
                            })}
                        </View>
                    )}
                </Animated.ScrollView>
            </View>

            <BottomNav
                activeTab="entries"
                onTabPress={handleTabPress}
                onFabPress={() => router.push('/chat')}
            />
        </ScreenContainer>
    );
}
