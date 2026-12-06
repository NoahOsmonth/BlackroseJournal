import React from 'react';
import { View } from 'react-native';

import { LoadingStatus } from '@/components/ui/LoadingStatus';
import { Skeleton } from '@/components/ui/Skeleton';

/** Mirrors the Rosebud Today layout: 7-day strip, ritual cards, intentions grid, weekly series. */
export function TodaySkeleton() {
    return (
        <View className="flex-1 gap-6 px-3 pt-2" accessibilityLabel="Loading today screen">
            <LoadingStatus label="Loading your day" compact />

            {/* 7-day horizontal calendar strip */}
            <View className="flex-row items-center justify-between gap-2">
                {[1, 2, 3, 4, 5, 6, 7].map((index) => (
                    <Skeleton
                        key={index}
                        className="flex-1 h-14 rounded-[14px]"
                        accessibilityLabel={`Loading day ${index}`}
                    />
                ))}
            </View>

            {/* 2-column illustrated ritual cards */}
            <View className="flex-row gap-1">
                <Skeleton className="flex-1 h-[220px] rounded-[14px]" accessibilityLabel="Loading morning ritual" />
                <Skeleton className="flex-1 h-[220px] rounded-[14px]" accessibilityLabel="Loading evening ritual" />
            </View>

            {/* Centered My intentions grid */}
            <View className="gap-3">
                <Skeleton className="h-4 w-24 self-center" accessibilityLabel="Loading intentions header" />
                <View className="flex-row gap-2">
                    <Skeleton className="flex-1 h-[112px] rounded-[14px]" accessibilityLabel="Loading intention 1" />
                    <Skeleton className="flex-1 h-[112px] rounded-[14px]" accessibilityLabel="Loading intention 2" />
                </View>
            </View>

            {/* Centered Weekly series card */}
            <View className="gap-3">
                <Skeleton className="h-4 w-24 self-center" accessibilityLabel="Loading weekly series header" />
                <Skeleton className="h-[132px] rounded-[14px]" accessibilityLabel="Loading weekly series card" />
            </View>
        </View>
    );
}
