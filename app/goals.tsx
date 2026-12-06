import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

import { BLACKROSE_PALETTE } from '@/constants/theme';
import { navAwareBottomPadding } from '@/constants/spacing';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useGoals } from '@/hooks/goals/useGoals';
import { useNavBack } from '@/hooks/navigation/useNavBack';
import { GoalGroup } from '@/components/goals/GoalGroup';
import { GoalQuickAddModal } from '@/components/goals/GoalQuickAddModal';
import { GoalEditModal } from '@/components/goals/GoalEditModal';
import { getLocalDateKey } from '@/utils/date';
import { habitCurrentStreak } from '@/utils/streakStats';
import { Skeleton } from '@/components/ui/Skeleton';
import { LoadingStatus } from '@/components/ui/LoadingStatus';

export default function GoalsScreen() {
    const goBack = useNavBack('/(tabs)/today');
    const insets = useSafeAreaInsets();
    const isDark = useColorScheme() === 'dark';
    const iconColor = isDark ? BLACKROSE_PALETTE.dark.text : BLACKROSE_PALETTE.light.text;
    const { goals, habits, toggle, create, update, remove, isLoading } = useGoals();
    const [showAdd, setShowAdd] = useState(false);
    const [editingGoal, setEditingGoal] = useState<{ id: string; title: string; type: 'goal' | 'habit' } | null>(null);

    const handleSaveEdit = async (id: string, title: string) => {
        await update(id, { title });
        setEditingGoal(null);
    };

    const handleDeleteEdit = async (id: string) => {
        await remove(id);
        setEditingGoal(null);
    };

    const dateKey = useMemo(() => getLocalDateKey(new Date()), []);

    if (isLoading) {
        return (
            <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark" edges={['top']}>
                <View className="w-full max-w-md flex-1 self-center">
                    <View className="min-h-[56px] flex-row items-center gap-2 bg-surface-light px-4 py-3 dark:bg-surface-dark">
                        <Pressable
                            onPress={goBack}
                            className="h-10 w-10 items-center justify-center"
                            accessibilityRole="button"
                            accessibilityLabel="Back"
                            hitSlop={8}
                        >
                            <MaterialIcons name="arrow-back" size={24} color={iconColor} />
                        </Pressable>
                        <Text
                            className="flex-1 text-[20px] text-text-light dark:text-text-dark"
                            style={{ fontFamily: 'PlusJakartaSansSemiBold' }}
                            numberOfLines={1}
                        >
                            Goals & Habits
                        </Text>
                    </View>
                    <ScrollView className="flex-1 px-4 pt-4" showsVerticalScrollIndicator={false}>
                        <View className="gap-5 pb-10">
                            <LoadingStatus label="Loading goals" compact />
                            <View className="gap-3">
                                <Skeleton className="h-3 w-16" accessibilityLabel="Loading goals header" />
                                {[1, 2, 3].map((index) => (
                                    <Skeleton key={index} className="h-12 w-full rounded-[14px] bg-surface-light dark:bg-surface-dark" accessibilityLabel={`Loading goal ${index}`} />
                                ))}
                            </View>
                            <View className="mt-4 gap-3">
                                <Skeleton className="h-3 w-16" accessibilityLabel="Loading habits header" />
                                {[1, 2].map((index) => (
                                    <Skeleton key={index} className="h-12 w-full rounded-[14px] bg-surface-light dark:bg-surface-dark" accessibilityLabel={`Loading habit ${index}`} />
                                ))}
                            </View>
                        </View>
                    </ScrollView>
                </View>
            </SafeAreaView>
        );
    }

    const todayGoals = goals.filter((goal) => goal.type === 'goal' && goal.dateKey === dateKey);

    const handleAdd = async (title: string, type: 'goal' | 'habit') => {
        await create({ title, type, dateKey: type === 'goal' ? dateKey : undefined });
        setShowAdd(false);
    };

    return (
        <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark" edges={['top']}>
            <View className="w-full max-w-md flex-1 self-center">
                <View className="min-h-[56px] flex-row items-center justify-between bg-surface-light px-4 py-3 dark:bg-surface-dark">
                    <View className="flex-1 flex-row items-center gap-2">
                        <Pressable
                            onPress={goBack}
                            className="h-10 w-10 items-center justify-center"
                            accessibilityRole="button"
                            accessibilityLabel="Back"
                            hitSlop={8}
                        >
                            <MaterialIcons name="arrow-back" size={24} color={iconColor} />
                        </Pressable>
                        <Text
                            className="flex-1 text-[20px] text-text-light dark:text-text-dark"
                            style={{ fontFamily: 'PlusJakartaSansSemiBold' }}
                            numberOfLines={1}
                        >
                            Goals & Habits
                        </Text>
                    </View>
                    <Pressable
                        onPress={() => setShowAdd(true)}
                        className="h-10 w-10 items-center justify-center"
                        accessibilityRole="button"
                        accessibilityLabel="Add goal or habit"
                        hitSlop={8}
                    >
                        <MaterialIcons name="add" size={24} color={iconColor} />
                    </Pressable>
                </View>

                <ScrollView
                    className="flex-1 px-4 pt-4"
                    contentContainerStyle={{ paddingBottom: navAwareBottomPadding(insets.bottom) }}
                    showsVerticalScrollIndicator={false}
                >
                    <View className="gap-4">
                        <View className="rounded-[14px] bg-surface-light p-4 dark:bg-surface-dark">
                            <GoalGroup
                                label="Today"
                                items={todayGoals.map((goal) => ({
                                    id: goal.id,
                                    title: goal.title,
                                    completed: goal.completed,
                                    type: 'goal' as const,
                                }))}
                                emptyMessage="Nothing set for today yet."
                                onToggle={(id) => void toggle(id)}
                                onLongPressItem={(item) => setEditingGoal({ id: item.id, title: item.title, type: item.type })}
                            />
                        </View>

                        <View className="rounded-[14px] bg-surface-light p-4 dark:bg-surface-dark">
                            <GoalGroup
                                label="Habits"
                                items={habits.map((habit) => {
                                    const completionKeys = habit.habitCompletions ?? [];
                                    const streak = habitCurrentStreak(completionKeys, dateKey);
                                    return {
                                        id: habit.id,
                                        title: habit.title,
                                        completed: completionKeys.includes(dateKey),
                                        meta: streak > 1 ? `${streak} day streak` : undefined,
                                        type: 'habit' as const,
                                    };
                                })}
                                emptyMessage="No habits yet."
                                onToggle={(id) => void toggle(id, dateKey)}
                                onLongPressItem={(item) => setEditingGoal({ id: item.id, title: item.title, type: item.type })}
                            />
                        </View>

                        <Text
                            className="py-2 text-center text-[14px] text-text-secondary-light dark:text-text-secondary-dark"
                            style={{ fontFamily: 'PlusJakartaSansRegular' }}
                        >
                            Consistency builds quietly.
                        </Text>
                    </View>
                </ScrollView>

                <View className="px-4 py-4">
                    <Pressable
                        onPress={() => setShowAdd(true)}
                        accessibilityRole="button"
                        accessibilityLabel="Add goal or habit"
                        className="min-h-[50px] items-center justify-center rounded-[14px] bg-bone-light active:opacity-85 dark:bg-bone-dark"
                    >
                        <Text
                            className="text-[15px] text-on-bone-light dark:text-on-bone-dark"
                            style={{ fontFamily: 'PlusJakartaSansSemiBold' }}
                        >
                            Add goal or habit
                        </Text>
                    </Pressable>
                </View>

                <GoalQuickAddModal
                    visible={showAdd}
                    onClose={() => setShowAdd(false)}
                    onSubmit={handleAdd}
                />

                <GoalEditModal
                    visible={editingGoal !== null}
                    goal={editingGoal}
                    onClose={() => setEditingGoal(null)}
                    onSave={(id, title) => void handleSaveEdit(id, title)}
                    onDelete={(id) => void handleDeleteEdit(id)}
                />
            </View>
        </SafeAreaView>
    );
}
