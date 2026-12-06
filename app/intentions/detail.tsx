import React, { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

import { BLACKROSE_PALETTE } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { getIntentionAreaConfig } from '@/constants/intentions';
import { getLocalDateKey } from '@/utils/date';
import { useIntentionDetail } from '@/hooks/intentions/useIntentionDetail';
import { useIntentions } from '@/hooks/intentions/useIntentions';
import { useNavBack } from '@/hooks/navigation/useNavBack';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingStatus } from '@/components/ui/LoadingStatus';
import { StaggerEntranceItem } from '@/components/ui/StaggerEntrance';
import { WreathMark } from '@/components/intentions/WreathMark';
import { webConfirm } from '@/components/ui/webConfirm';

const FONT_MEDIUM = { fontFamily: 'PlusJakartaSansMedium' };
const FONT_SEMIBOLD = { fontFamily: 'PlusJakartaSansSemiBold' };
const FONT_BOLD = { fontFamily: 'PlusJakartaSansBold' };

export default function IntentionDetailScreen() {
    const router = useRouter();
    const goBack = useNavBack('/(tabs)/today');
    const params = useLocalSearchParams<{ id?: string }>();
    const intentionId = Array.isArray(params.id) ? params.id[0] : params.id;

    const { intention, latestCheckIn, isLoading } = useIntentionDetail(intentionId);
    const { archive, remove } = useIntentions();
    const isDark = useColorScheme() === 'dark';
    const inkColor = isDark ? BLACKROSE_PALETTE.dark.text : BLACKROSE_PALETTE.light.text;
    const mutedColor = isDark ? BLACKROSE_PALETTE.dark.text2 : BLACKROSE_PALETTE.light.text2;
    const accentColor = isDark ? BLACKROSE_PALETTE.dark.accent : BLACKROSE_PALETTE.light.accent;
    const [moreVisible, setMoreVisible] = useState(false);

    const areaConfig = useMemo(
        () => (intention ? getIntentionAreaConfig(intention.area) : undefined),
        [intention]
    );

    const checkInDateLabel = useMemo(() => {
        if (!latestCheckIn) return null;
        const date = new Date(latestCheckIn.createdAt);
        const isToday = getLocalDateKey(date) === getLocalDateKey(new Date());
        const formatted = date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
        return isToday ? `Today · ${formatted}` : formatted;
    }, [latestCheckIn]);

    const handleBack = () => {
        goBack();
    };

    const handleResume = () => {
        if (!intentionId) return;
        router.push({ pathname: '/intentions/chat', params: { intentionId } });
    };

    const handleArchive = async () => {
        if (!intentionId) return;
        await archive(intentionId);
        setMoreVisible(false);
        goBack();
    };

    const handleDelete = () => {
        if (!intentionId) return;
        const runDelete = async () => {
            await remove(intentionId);
            setMoreVisible(false);
            goBack();
        };
        const message = 'This will remove the intention and its check-ins from this device.';
        const confirmed = webConfirm(message);
        if (confirmed !== null) {
            if (confirmed) void runDelete();
            return;
        }
        Alert.alert('Delete intention', message, [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: runDelete },
        ]);
    };

    if (isLoading) {
        return (
            <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark">
                <View className="flex-1 max-w-md mx-auto w-full items-center justify-center">
                    <LoadingStatus label="Loading your intention" detail="Bringing your latest check-in into view." />
                </View>
            </SafeAreaView>
        );
    }

    if (!intention) {
        return (
            <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark">
                <View className="flex-1 max-w-md mx-auto w-full items-center justify-center px-6">
                    <EmptyState
                        icon="event-busy"
                        title="Intention not found"
                        message="This intention may have been deleted or is no longer available."
                        actionLabel="Go back"
                        onActionPress={handleBack}
                    />
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark" edges={['top']}>
            <View className="flex-1 max-w-md mx-auto w-full">
                <View className="min-h-[56px] flex-row items-center justify-between bg-surface-light px-4 py-2 dark:bg-surface-dark">
                    <Pressable
                        onPress={handleBack}
                        className="h-11 w-11 items-center justify-center"
                        accessibilityRole="button"
                        accessibilityLabel="Back"
                    >
                        <MaterialIcons name="arrow-back" size={24} color={inkColor} />
                    </Pressable>
                    <Text
                        className="flex-1 text-center font-sans-semibold text-[18px] text-text-light dark:text-text-dark"
                        style={FONT_SEMIBOLD}
                    >
                        Intention
                    </Text>
                    <Pressable
                        className="h-11 w-11 items-center justify-center"
                        accessibilityRole="button"
                        accessibilityLabel="More options"
                        onPress={() => setMoreVisible(true)}
                    >
                        <MaterialIcons name="more-vert" size={24} color={inkColor} />
                    </Pressable>
                </View>

                <ScrollView
                    className="flex-1 px-5"
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingTop: 16, paddingBottom: 24 }}
                >
                    <View className="rounded-[14px] bg-surface-light p-5 dark:bg-surface-dark">
                        <WreathMark size={56} color={accentColor} />

                        <View className="mt-4 self-start rounded-[6px] bg-surface-2-light px-3 py-1 dark:bg-background-dark">
                            <Text
                                className="font-sans-medium text-[13px] text-text-secondary-light dark:text-[#B6B8B4]"
                                style={FONT_MEDIUM}
                            >
                                {areaConfig?.label ?? 'Intention'}
                            </Text>
                        </View>

                        <Text
                            className="mt-3.5 font-sans-bold text-[22px] leading-[30px] text-text-light dark:text-text-dark"
                            style={FONT_BOLD}
                        >
                            {intention.title}
                        </Text>

                        <Text className="mt-3 font-sans text-[15px] leading-[23px] text-text-secondary-light dark:text-text-secondary-dark">
                            {intention.description}
                        </Text>

                        <Text className="mt-4 font-sans text-[13px] text-text-secondary-light dark:text-text-secondary-dark">
                            {intention.description.length} / 280
                        </Text>
                    </View>

                    {latestCheckIn && (
                        <View className="mt-7">
                            <Text
                                className="mb-3 font-sans-semibold text-[15px] text-text-light dark:text-text-dark"
                                style={FONT_SEMIBOLD}
                            >
                                {checkInDateLabel}
                            </Text>
                            <StaggerEntranceItem
                                index={0}
                                columns={1}
                                totalItems={1}
                                staggerType="diagonal"
                                baseDelayMs={30}
                                delayFactorMs={40}
                                className="w-full"
                            >
                                <View className="rounded-[14px] bg-surface-light p-5 dark:bg-surface-dark">
                                    <View className="flex-row items-center gap-3.5">
                                        <View className="h-12 w-12 items-center justify-center rounded-full bg-surface-2-light dark:bg-background-dark">
                                            <MaterialIcons name="menu-book" size={22} color={accentColor} />
                                        </View>
                                        <View className="min-w-0 flex-1">
                                            <Text className="font-sans-medium text-[11px] uppercase tracking-[1.2px] text-text-secondary-light dark:text-text-secondary-dark">
                                                Intention setting
                                            </Text>
                                            <Text
                                                className="mt-1 font-sans-semibold text-[17px] leading-[24px] text-text-light dark:text-text-dark"
                                                style={FONT_SEMIBOLD}
                                            >
                                                {latestCheckIn.title}
                                            </Text>
                                        </View>
                                        <MaterialIcons name="chevron-right" size={22} color={mutedColor} />
                                    </View>

                                    <Text className="mt-3.5 font-sans text-[14px] leading-[22px] text-text-secondary-light dark:text-text-secondary-dark">
                                        {latestCheckIn.summary}
                                    </Text>
                                </View>
                            </StaggerEntranceItem>
                        </View>
                    )}
                </ScrollView>

                <View className="px-5 pb-8 pt-4">
                    <Pressable
                        onPress={handleResume}
                        accessibilityRole="button"
                        accessibilityLabel="Resume check-in"
                        className="min-h-[52px] w-full flex-row items-center justify-center rounded-control bg-bone-light active:opacity-85 dark:bg-bone-dark"
                    >
                        <Text
                            className="font-sans-semibold text-[16px] text-on-bone-light dark:text-on-bone-dark"
                            style={FONT_SEMIBOLD}
                        >
                            Resume check-in
                        </Text>
                    </Pressable>
                </View>

                {moreVisible && (
                    <View className="absolute inset-0 justify-end bg-black/50">
                        <Pressable
                            className="flex-1"
                            onPress={() => setMoreVisible(false)}
                            accessibilityLabel="Close intention options"
                        />
                        <View className="overflow-hidden rounded-t-[20px] bg-surface-light px-5 pb-8 pt-5 dark:bg-surface-dark">
                            <Text
                                className="mb-3 font-sans-medium text-[13px] text-text-muted-light dark:text-text-muted-dark"
                                style={FONT_MEDIUM}
                            >
                                Intention options
                            </Text>
                            <Pressable
                                onPress={() => {
                                    setMoreVisible(false);
                                    if (intentionId) {
                                        router.push({
                                            pathname: '/intentions/chat',
                                            params: { intentionId, mode: 'refine' },
                                        });
                                    }
                                }}
                                className="min-h-[52px] justify-center border-t border-background-light dark:border-background-dark"
                            >
                                <Text
                                    className="font-sans-medium text-[16px] text-text-light dark:text-text-dark"
                                    style={FONT_MEDIUM}
                                >
                                    Refine with Blackrose
                                </Text>
                            </Pressable>
                            <Pressable
                                onPress={() => {
                                    setMoreVisible(false);
                                    if (intentionId) {
                                        router.push({
                                            pathname: '/intentions/edit',
                                            params: { id: intentionId, advanced: '1' },
                                        });
                                    }
                                }}
                                className="min-h-[52px] justify-center border-t border-background-light dark:border-background-dark"
                            >
                                <Text
                                    className="font-sans-medium text-[16px] text-text-light dark:text-text-dark"
                                    style={FONT_MEDIUM}
                                >
                                    Advanced direct edit
                                </Text>
                            </Pressable>
                            <Pressable
                                onPress={handleArchive}
                                className="min-h-[52px] justify-center border-t border-background-light dark:border-background-dark"
                            >
                                <Text
                                    className="font-sans-medium text-[16px] text-text-light dark:text-text-dark"
                                    style={FONT_MEDIUM}
                                >
                                    Archive
                                </Text>
                            </Pressable>
                            <Pressable
                                onPress={handleDelete}
                                className="min-h-[52px] justify-center border-t border-background-light dark:border-background-dark"
                            >
                                <Text
                                    className="font-sans-medium text-[16px] text-danger-light dark:text-danger-dark"
                                    style={FONT_MEDIUM}
                                >
                                    Delete
                                </Text>
                            </Pressable>
                            <Pressable
                                onPress={() => setMoreVisible(false)}
                                className="min-h-[52px] justify-center border-t border-background-light dark:border-background-dark"
                            >
                                <Text
                                    className="font-sans-medium text-[16px] text-text-secondary-light dark:text-text-secondary-dark"
                                    style={FONT_MEDIUM}
                                >
                                    Cancel
                                </Text>
                            </Pressable>
                        </View>
                    </View>
                )}
            </View>
        </SafeAreaView>
    );
}
