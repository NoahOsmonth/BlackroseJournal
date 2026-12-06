import React from 'react';
import { View } from 'react-native';

import { Skeleton } from '@/components/ui/Skeleton';
import { SkeletonText } from '@/components/ui/SkeletonText';
import { LoadingStatus } from '@/components/ui/LoadingStatus';

/** Mirrors the model + imagination rows of app/persona/advanced.tsx. */
export function PersonaAdvancedSkeleton() {
    return (
        <View className="flex-1 gap-4" accessibilityLabel="Loading advanced settings">
            <LoadingStatus label="Loading advanced settings" compact />

            <View className="min-h-14 flex-row items-center justify-between rounded-[14px] bg-surface-light px-4 py-3.5 dark:bg-surface-dark">
                <Skeleton className="h-5 w-24" accessibilityLabel="Loading AI voice label" />
                <Skeleton className="h-5 w-24" accessibilityLabel="Loading AI voice value" />
            </View>

            <View className="rounded-[14px] bg-surface-light p-4 dark:bg-surface-dark">
                <View className="mb-4 flex-row items-center justify-between">
                    <Skeleton className="h-5 w-28" accessibilityLabel="Loading imagination label" />
                    <Skeleton className="h-5 w-20" accessibilityLabel="Loading imagination value" />
                </View>
                <Skeleton className="h-8 w-full rounded-full" accessibilityLabel="Loading imagination slider" />
                <View className="mt-4">
                    <SkeletonText lines={2} accessibilityLabel="Loading imagination hint" />
                </View>
            </View>
        </View>
    );
}
