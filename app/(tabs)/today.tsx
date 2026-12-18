/**
 * Today Screen (Rosebud dark spec)
 * Daily home: 7-day calendar strip, 2-column illustrated morning/evening
 * ritual cards, centered My intentions grid, and Weekly series card.
 */

import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import React, { useCallback, useMemo, useRef } from 'react';
import { Platform, View, useWindowDimensions } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomNav } from '@/components/journal';
import { AppHeader } from '@/components/navigation';
import { CrashReportBanner } from '@/components/system/CrashReportBanner';
import {
    DEFAULT_WEEKLY_SERIES_PROMPT,
    MyIntentionsSection,
    TodayRitualCards,
    WeekCalendarStrip,
    WeeklySeriesCard,
} from '@/components/today';
import { TodaySkeleton } from '@/components/today/TodaySkeleton';
import { RevealItem } from '@/components/ui/RevealItem';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { SpatialView } from '@/components/ui/SpatialView';
import { useScrollReveal } from '@/components/ui/useScrollReveal';
import { useIntentionCheckIns } from '@/hooks/intentions/useIntentionCheckIns';
import { useIntentions } from '@/hooks/intentions/useIntentions';
import { useJournalEntries } from '@/hooks/journal/useJournalEntries';
import { useHeaderActions } from '@/hooks/navigation/useHeaderActions';
import { useTabNavigation } from '@/hooks/navigation/useTabNavigation';
import { useSavedInsights } from '@/hooks/saved-insights/useSavedInsights';
import { useSelectedDay } from '@/hooks/today/useSelectedDay';
import { listCheckInDrafts } from '@/services/intentions/intentionsStorage';
import { getLocalDateKey } from '@/utils/date';
import { calculateStreakStats } from '@/utils/streakStats';

export default function TodayScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { height } = useWindowDimensions();
    const { scrollY, onScroll } = useScrollReveal();
    const { selectedDay, weekDays, selectDay } = useSelectedDay();
    const {
        completed: entries,
        drafts: entryDrafts,
        refresh: refreshEntries,
        isLoading: entriesLoading,
    } = useJournalEntries();
    const {
        completed: checkIns,
        drafts: checkInDrafts,
        refresh: refreshCheckIns,
        isLoading: checkInsLoading,
    } = useIntentionCheckIns();
    const {
        activeIntentions,
        refresh: refreshIntentions,
        isLoading: intentionsLoading,
    } = useIntentions();
    const { add: saveInsight, isLoading: insightsLoading } = useSavedInsights();
    const { openStreakView, openSettings } = useHeaderActions();
    const { goToTab } = useTabNavigation();

    const isLoading =
        entriesLoading || checkInsLoading || intentionsLoading || insightsLoading;

    const refreshAll = useCallback(() => {
        void refreshEntries();
        void refreshCheckIns();
        void refreshIntentions();
    }, [refreshEntries, refreshCheckIns, refreshIntentions]);

    useFocusEffect(refreshAll);

    const scrollRef = useRef<React.ComponentRef<typeof Animated.ScrollView>>(null);
    const dateKey = useMemo(() => getLocalDateKey(selectedDay.date), [selectedDay.date]);

    const completionKeys = useMemo(() => {
        const keys = new Set<string>();
        entries.forEach((entry) => keys.add(getLocalDateKey(new Date(entry.createdAt))));
        checkIns.forEach((checkIn) =>
            keys.add(getLocalDateKey(new Date(checkIn.createdAt)))
        );
        return keys;
    }, [entries, checkIns]);

    const streakCount = useMemo(
        () => calculateStreakStats(completionKeys).currentStreak,
        [completionKeys]
    );

    const draftCount = entryDrafts.length + checkInDrafts.length;

    const morningCompleted = useMemo(
        () =>
            checkIns.some(
                (checkIn) =>
                    checkIn.type === 'morning' &&
                    getLocalDateKey(new Date(checkIn.createdAt)) === dateKey
            ),
        [checkIns, dateKey]
    );

    const eveningCompleted = useMemo(
        () =>
            checkIns.some(
                (checkIn) =>
                    checkIn.type === 'evening' &&
                    getLocalDateKey(new Date(checkIn.createdAt)) === dateKey
            ),
        [checkIns, dateKey]
    );

    const handleTabPress = (
        tab: 'today' | 'explore' | 'entries' | 'settings' | 'insights'
    ) => {
        if (tab !== 'today') {
            goToTab(tab);
        }
    };

    const openDailyCheckIn = async (type: 'morning' | 'evening') => {
        const todayKey = getLocalDateKey(new Date());
        const draftsList = await listCheckInDrafts();
        const draft = draftsList.find(
            (item) =>
                item.type === type &&
                getLocalDateKey(new Date(item.updatedAt)) === todayKey
        );
        if (draft) {
            router.push({
                pathname: '/intentions/chat',
                params: {
                    draftId: draft.id,
                    type,
                    ...(draft.intentionId ? { intentionId: draft.intentionId } : {}),
                },
            });
            return;
        }
        router.push({ pathname: '/intentions/chat', params: { type } });
    };

    const handleWritePress = () => {
        router.push('/chat');
    };

    const handleMorningPress = () => {
        void openDailyCheckIn('morning');
    };

    const handleEveningPress = () => {
        void openDailyCheckIn('evening');
    };

    const handleAddIntention = () => {
        router.push('/intentions/select');
    };

    const handleSelectIntention = (id: string) => {
        router.push({ pathname: '/intentions/detail', params: { id } });
    };

    const handleWeeklySeriesPress = () => {
        router.push({
            pathname: '/chat',
            params: { topic: DEFAULT_WEEKLY_SERIES_PROMPT },
        });
    };

    const handleWeeklySeriesBookmark = async () => {
        await saveInsight({
            question: DEFAULT_WEEKLY_SERIES_PROMPT,
            sourceDate: dateKey,
        });
    };

    return (
        <ScreenContainer edges="top">
            <AppHeader
                variant="today"
                streakCount={streakCount}
                draftCount={draftCount}
                onLeftPress={openStreakView}
                onRightPress={openSettings}
            />

            {isLoading ? (
                <TodaySkeleton />
            ) : (
                <>
                    <Animated.ScrollView
                        ref={scrollRef}
                        className="flex-1"
                        contentContainerStyle={{
                            paddingTop: 4,
                            paddingBottom:
                                60 +
                                14 +
                                (Platform.OS === 'android'
                                    ? Math.max(insets.bottom, 52)
                                    : Math.max(insets.bottom, 8)) +
                                28,
                        }}
                        showsVerticalScrollIndicator={false}
                        onScroll={onScroll}
                        scrollEventThrottle={16}
                    >
                        <SpatialView visible={true}>
                            <View style={{ gap: height < 720 ? 16 : 24 }}>
                                <CrashReportBanner />

                                <WeekCalendarStrip
                                    weekDays={weekDays}
                                    selectedDayIndex={selectedDay.dayIndex}
                                    onSelectDay={selectDay}
                                />

                                <RevealItem scrollY={scrollY}>
                                    <TodayRitualCards
                                        onMorningPress={handleMorningPress}
                                        onEveningPress={handleEveningPress}
                                        morningCompleted={morningCompleted}
                                        eveningCompleted={eveningCompleted}
                                    />
                                </RevealItem>

                                <RevealItem scrollY={scrollY}>
                                    <MyIntentionsSection
                                        intentions={activeIntentions}
                                        onAdd={handleAddIntention}
                                        onSelect={(intention) =>
                                            handleSelectIntention(intention.id)
                                        }
                                    />
                                </RevealItem>

                                <RevealItem scrollY={scrollY}>
                                    <WeeklySeriesCard
                                        onPress={handleWeeklySeriesPress}
                                        onBookmark={handleWeeklySeriesBookmark}
                                    />
                                </RevealItem>
                            </View>
                        </SpatialView>
                    </Animated.ScrollView>

                    <BottomNav
                        activeTab="today"
                        onTabPress={handleTabPress}
                        onFabPress={handleWritePress}
                    />
                </>
            )}
        </ScreenContainer>
    );
}
