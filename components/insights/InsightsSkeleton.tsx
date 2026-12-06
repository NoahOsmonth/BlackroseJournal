import React from 'react';
import { View } from 'react-native';
import { Skeleton } from '@/components/ui/Skeleton';

export function InsightsSkeleton() {
    return (
        <View style={{ gap: 12 }} accessibilityLabel="Loading insights">
            <View
                style={{
                    backgroundColor: '#1E1E20',
                    borderRadius: 14,
                    padding: 16,
                    gap: 12,
                }}
            >
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-4 w-36" />
            </View>
            <View
                style={{
                    backgroundColor: '#1E1E20',
                    borderRadius: 14,
                    padding: 16,
                    gap: 12,
                }}
            >
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-16 w-full" />
            </View>
        </View>
    );
}
