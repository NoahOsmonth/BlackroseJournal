/**
 * Insights Screen — Rosebud-inspired weekly report, writing stats, and patterns.
 */

import React, { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { CastOfCharacters } from '@/components/insights/CastOfCharacters';
import { EmotionalLandscapeChart } from '@/components/insights/EmotionalLandscapeChart';
import { InsightsAskRow } from '@/components/insights/InsightsAskRow';
import { InsightsHeader } from '@/components/insights/InsightsHeader';
import { InsightsSkeleton } from '@/components/insights/InsightsSkeleton';
import { InsightsWeekLetter, INSIGHTS_UNLOCK_AT } from '@/components/insights/InsightsWeekLetter';
import { InsightsWritingPresence } from '@/components/insights/InsightsWritingPresence';
import { KeyThemes } from '@/components/insights/KeyThemes';
import { BottomNav } from '@/components/journal';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { RevealItem } from '@/components/ui/RevealItem';
import { useScrollReveal } from '@/components/ui/useScrollReveal';
import { StaggerEntranceItem } from '@/components/ui/StaggerEntrance';
import { useIntentionCheckIns } from '@/hooks/intentions/useIntentionCheckIns';
import { useJournalEntries } from '@/hooks/journal/useJournalEntries';
import { useThemeSettings } from '@/hooks/useThemeSettings';
import { useWeeklyInsights } from '@/hooks/useWeeklyInsights';
import { useTabNavigation } from '@/hooks/navigation/useTabNavigation';

function getWeekWindow(weekOffset: number): { start: Date; end: Date; label: string } {
    const now = new Date();
    const start = new Date(now);
    start.setDate(now.getDate() - now.getDay() + weekOffset * 7);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);
    const fmt = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return { start, end, label: `${fmt(start)} - ${fmt(end)}` };
}
export default function InsightsScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { scrollY, onScroll } = useScrollReveal();
    const { goToTab } = useTabNavigation();
    const { insights, weeklyStats, isLoading } = useWeeklyInsights();
    const { completed: journalEntries } = useJournalEntries();
    const { completed: checkIns } = useIntentionCheckIns();
    const { emojiStyle } = useThemeSettings();

    const [weekOffset, setWeekOffset] = useState(0);
    const weekWindow = useMemo(() => getWeekWindow(weekOffset), [weekOffset]);

    const activeStats = useMemo(() => {
        if (weekOffset === 0) return weeklyStats;
        const startMs = weekWindow.start.getTime();
        const endMs = weekWindow.end.getTime();
        const allItems = [...journalEntries, ...checkIns].filter(
            (item) => item.createdAt >= startMs && item.createdAt <= endMs
        );
        const dailyWords = [0, 0, 0, 0, 0, 0, 0];
        let totalWords = 0;
        allItems.forEach((item) => {
            const messages = item.messages ?? [];
            const words = messages
                .filter((m) => m.role === 'user')
                .reduce((acc, m) => acc + m.content.split(/\s+/).filter(Boolean).length, 0);
            totalWords += words;
            dailyWords[new Date(item.createdAt).getDay()] += words;
        });
        return {
            entriesCount: allItems.length,
            totalWords,
            dailyWords,
            maxWords: Math.max(...dailyWords, 0),
        };
    }, [weekOffset, weeklyStats, weekWindow, journalEntries, checkIns]);

    const activeInsights = weekOffset === 0 ? insights : null;
    const isUnlocked = activeStats.entriesCount >= INSIGHTS_UNLOCK_AT;

    const fallbackEmotions = useMemo(() => {
        const startMs = weekWindow.start.getTime();
        const endMs = weekWindow.end.getTime();
        const counts = new Map<string, number>();
        [...journalEntries, ...checkIns].forEach((item) => {
            if (item.createdAt < startMs || item.createdAt > endMs) return;
            const mood = (item as { mood?: string; aiAnalysis?: { mood?: string } }).mood
                || (item as { aiAnalysis?: { mood?: string } }).aiAnalysis?.mood;
            if (!mood) return;
            const clean = mood.trim();
            if (clean) counts.set(clean, (counts.get(clean) ?? 0) + 1);
        });
        return Array.from(counts.entries())
            .sort((a, b) => b[1] - a[1])
            .map(([emotion, count]) => ({ emotion, score: count * 30, emoji: '' }));
    }, [journalEntries, checkIns, weekWindow]);

    const emotionData =
        activeInsights?.emotionalLandscape && activeInsights.emotionalLandscape.length > 0
            ? activeInsights.emotionalLandscape
            : fallbackEmotions;

    const handleTabPress = (tab: 'today' | 'explore' | 'entries' | 'settings' | 'insights') => {
        if (tab !== 'insights') {
            goToTab(tab);
        }
    };

    return (
        <ScreenContainer edges="top" className="bg-[#0A0C0A]">
            <View style={{ flex: 1, backgroundColor: '#0A0C0A', paddingTop: 8 }}>
                <InsightsHeader
                    dateRange={weekWindow.label}
                    onPrevWeek={() => setWeekOffset((prev) => prev - 1)}
                    onNextWeek={() => setWeekOffset((prev) => Math.min(0, prev + 1))}
                    canGoNext={weekOffset < 0}
                />

                <Animated.ScrollView
                    style={{ flex: 1 }}
                    contentContainerStyle={{
                        paddingHorizontal: 12,
                        paddingTop: 16,
                        paddingBottom: Math.max(132, insets.bottom + 112),
                    }}
                    showsVerticalScrollIndicator={false}
                    onScroll={onScroll}
                    scrollEventThrottle={16}
                >
                    <View style={{ gap: 16 }}>
                        <RevealItem scrollY={scrollY}>
                            <StaggerEntranceItem index={0} totalItems={4} staggerType="linear" columns={1}>
                                <InsightsWeekLetter
                                    isUnlocked={isUnlocked}
                                    entriesCount={activeStats.entriesCount}
                                    weeklySummary={activeInsights?.weeklySummary}
                                    onWritePress={() => router.push('/chat')}
                                />
                            </StaggerEntranceItem>
                        </RevealItem>

                        <RevealItem scrollY={scrollY}>
                            <StaggerEntranceItem index={1} totalItems={4} staggerType="linear" columns={1}>
                                <InsightsWritingPresence
                                    words={activeStats.totalWords}
                                    entries={activeStats.entriesCount}
                                    dailyWords={activeStats.dailyWords}
                                    maxWords={activeStats.maxWords}
                                />
                            </StaggerEntranceItem>
                        </RevealItem>

                        <RevealItem scrollY={scrollY}>
                            {isUnlocked && isLoading && weekOffset === 0 ? (
                                <InsightsSkeleton />
                            ) : (
                                <View style={{ gap: 12 }}>
                                    <View
                                        style={{
                                            backgroundColor: '#1E1E20',
                                            borderRadius: 14,
                                            padding: 16,
                                        }}
                                    >
                                        <Text
                                            style={{
                                                fontFamily: 'PlusJakartaSansSemiBold',
                                                fontSize: 16,
                                                color: '#E1E3DE',
                                                marginBottom: 12,
                                            }}
                                        >
                                            Emotional Landscape
                                        </Text>
                                        <EmotionalLandscapeChart
                                            data={emotionData}
                                            emojiStyle={emojiStyle}
                                        />
                                    </View>
                                    <KeyThemes themes={activeInsights?.keyThemes || []} />
                                    <CastOfCharacters characters={activeInsights?.castOfCharacters || []} />
                                </View>
                            )}
                        </RevealItem>

                        <RevealItem scrollY={scrollY}>
                            <InsightsAskRow onPress={() => router.push('/ask-rosebud')} />
                        </RevealItem>
                    </View>
                </Animated.ScrollView>
            </View>

            <BottomNav
                activeTab="insights"
                onTabPress={handleTabPress}
                onFabPress={() => router.push('/chat')}
            />
        </ScreenContainer>
    );
}
