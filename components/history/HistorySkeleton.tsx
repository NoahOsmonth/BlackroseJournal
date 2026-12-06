import React from 'react';
import { View } from 'react-native';
import { Skeleton } from '@/components/ui/Skeleton';
import { LoadingStatus } from '@/components/ui/LoadingStatus';

function DaySkeleton() {
    return (
        <View style={{ gap: 10 }}>
            <View style={{ alignItems: 'center' }}>
                <Skeleton className="h-4 w-36" />
            </View>
            <View
                style={{
                    backgroundColor: '#1E1E20',
                    borderRadius: 14,
                    padding: 16,
                    gap: 10,
                }}
            >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="h-3 w-14" />
                </View>
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-20" />
            </View>
        </View>
    );
}

export function HistorySkeleton() {
    return (
        <View style={{ gap: 20 }} accessibilityLabel="Loading history">
            <LoadingStatus label="Loading your history" compact />
            <DaySkeleton />
            <DaySkeleton />
        </View>
    );
}
