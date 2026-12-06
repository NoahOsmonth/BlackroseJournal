import { useFocusEffect } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FinishBackgroundBanner } from '@/components/entries/FinishBackgroundBanner';
import { HistoryEmpty } from '@/components/history/HistoryEmpty';
import { HistoryMonthBreak } from '@/components/history/HistoryMonthBreak';
import { HistorySection } from '@/components/history/HistorySection';
import { HistorySkeleton } from '@/components/history/HistorySkeleton';
import { BottomNav, ResumeSessionBanner } from '@/components/journal';
import { RevealItem } from '@/components/ui/RevealItem';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { StaggerEntranceItem } from '@/components/ui/StaggerEntrance';
import { useScrollReveal } from '@/components/ui/useScrollReveal';
import {
    filterHistorySectionsByQuery,
    HistoryItem,
    HistorySection as HistorySectionModel,
} from '@/hooks/history/historyUtils';
import { useHistoryFeed } from '@/hooks/history/useHistoryFeed';
import { useTabNavigation } from '@/hooks/navigation/useTabNavigation';
import {
    getMostRecentActiveSession,
    type ChatSession,
} from '@/services/ai/sessionStorage';

const STAGGER_CAP = 6;

function getWeekWindow(weekOffset: number): { startMs: number; endMs: number; label: string } {
    const now = new Date();
    const start = new Date(now);
    start.setDate(now.getDate() - now.getDay() + weekOffset * 7);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);
    const fmt = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return { startMs: start.getTime(), endMs: end.getTime(), label: `${fmt(start)} - ${fmt(end)}` };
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

type FeedRow =
    | { kind: 'month'; key: string; label: string }
    | { kind: 'section'; key: string; section: HistorySectionModel };

function buildFeedRows(sections: HistorySectionModel[]): FeedRow[] {
    const rows: FeedRow[] = [];
    let previousMonthKey: string | null = null;

    sections.forEach((section) => {
        if (previousMonthKey !== null && section.monthKey !== previousMonthKey) {
            rows.push({
                kind: 'month',
                key: `month-${section.monthKey}-${section.dateKey}`,
                label: section.monthLabel,
            });
        }
        previousMonthKey = section.monthKey;
        rows.push({
            kind: 'section',
            key: section.dateKey,
            section,
        });
    });

    return rows;
}

export default function EntriesScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { scrollY, onScroll } = useScrollReveal();
    const { sections, isLoading, refresh: refreshFeed } = useHistoryFeed();
    const { goToTab } = useTabNavigation();

    const [weekOffset, setWeekOffset] = useState(0);
    const [weekFilterActive, setWeekFilterActive] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [activeSession, setActiveSession] = useState<ChatSession | null>(null);
    const [dismissedId, setDismissedId] = useState<string | null>(null);

    const weekWindow = useMemo(() => getWeekWindow(weekOffset), [weekOffset]);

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
        () => filterHistorySectionsByQuery(weekScopedSections, query),
        [weekScopedSections, query]
    );

    const feedRows = useMemo(
        () => buildFeedRows(filteredSections),
        [filteredSections]
    );

    const handlePrevWeek = () => {
        setWeekFilterActive(true);
        setWeekOffset((prev) => prev - 1);
    };

    const handleNextWeek = () => {
        if (weekOffset >= 0) return;
        const next = weekOffset + 1;
        setWeekOffset(next);
        if (next === 0) {
            setWeekFilterActive(false);
        }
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
        <ScreenContainer edges="top" className="bg-[#0A0C0A]">
            <View style={{ flex: 1, backgroundColor: '#0A0C0A', paddingTop: 8 }}>
                <View
                    style={{
                        height: 48,
                        borderRadius: 14,
                        marginHorizontal: 12,
                        backgroundColor: '#1E1E20',
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        paddingHorizontal: 12,
                    }}
                >
                    <Pressable
                        onPress={handlePrevWeek}
                        hitSlop={10}
                        accessibilityRole="button"
                        accessibilityLabel="Previous week"
                        style={({ pressed }) => ({
                            width: 32,
                            height: 32,
                            alignItems: 'center',
                            justifyContent: 'center',
                            opacity: pressed ? 0.65 : 1,
                        })}
                    >
                        <Ionicons name="chevron-back" size={18} color="#878887" />
                    </Pressable>

                    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                        <Text
                            numberOfLines={1}
                            style={{
                                fontFamily: 'PlusJakartaSansMedium',
                                fontSize: 15,
                                color: '#E1E3DE',
                            }}
                        >
                            {weekWindow.label}
                        </Text>
                    </View>

                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                        <Pressable
                            onPress={handleNextWeek}
                            disabled={weekOffset >= 0}
                            hitSlop={10}
                            accessibilityRole="button"
                            accessibilityLabel="Next week"
                            style={({ pressed }) => ({
                                width: 32,
                                height: 32,
                                alignItems: 'center',
                                justifyContent: 'center',
                                opacity: weekOffset >= 0 ? 0.3 : pressed ? 0.65 : 1,
                            })}
                        >
                            <Ionicons name="chevron-forward" size={18} color="#878887" />
                        </Pressable>

                        <Pressable
                            onPress={() => setSearchOpen((open) => !open)}
                            hitSlop={10}
                            accessibilityRole="button"
                            accessibilityLabel="Search entries"
                            style={({ pressed }) => ({
                                width: 32,
                                height: 32,
                                alignItems: 'center',
                                justifyContent: 'center',
                                opacity: pressed ? 0.65 : 1,
                            })}
                        >
                            <Ionicons
                                name={searchOpen ? 'close' : 'search-outline'}
                                size={18}
                                color={searchOpen ? '#E1E3DE' : '#878887'}
                            />
                        </Pressable>
                    </View>
                </View>

                {searchOpen ? (
                    <View style={{ paddingHorizontal: 12, paddingTop: 8 }}>
                        <View
                            style={{
                                backgroundColor: '#1E1E20',
                                borderRadius: 14,
                                paddingHorizontal: 14,
                                height: 44,
                                flexDirection: 'row',
                                alignItems: 'center',
                            }}
                        >
                            <TextInput
                                value={query}
                                onChangeText={setQuery}
                                placeholder="Search entries..."
                                placeholderTextColor="#878887"
                                style={{
                                    flex: 1,
                                    fontFamily: 'PlusJakartaSansRegular',
                                    fontSize: 15,
                                    color: '#E1E3DE',
                                }}
                                accessibilityLabel="Search entries"
                                autoFocus
                            />
                        </View>
                    </View>
                ) : null}

                <FinishBackgroundBanner />

                <Animated.ScrollView
                    style={{ flex: 1 }}
                    contentContainerStyle={{
                        paddingHorizontal: 12,
                        paddingTop: 16,
                        paddingBottom: Math.max(112, insets.bottom + 96),
                    }}
                    showsVerticalScrollIndicator={false}
                    onScroll={onScroll}
                    scrollEventThrottle={16}
                >
                    {showBanner && activeSession ? (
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
                            onWritePress={() => router.push('/chat')}
                        />
                    ) : (
                        <View style={{ gap: 20 }}>
                            {feedRows.map((row, index) => {
                                const content = row.kind === 'month' ? (
                                    <HistoryMonthBreak label={row.label} />
                                ) : (
                                    <HistorySection
                                        section={row.section}
                                        onPressItem={handlePressItem}
                                    />
                                );

                                if (index >= STAGGER_CAP) {
                                    return <View key={row.key}>{content}</View>;
                                }

                                return (
                                    <StaggerEntranceItem
                                        key={row.key}
                                        index={index}
                                        columns={1}
                                        totalItems={Math.min(feedRows.length, STAGGER_CAP)}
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
