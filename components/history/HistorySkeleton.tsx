import React from 'react';
import { View } from 'react-native';

import { LoadingStatus } from '@/components/ui/LoadingStatus';
import { Skeleton } from '@/components/ui/Skeleton';
import { BLACKROSE_PALETTE } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { arrangeTiles, historyLayout, tileWidth, type HistoryLayout } from './historyLayout';

export function HistorySkeleton({ layout = historyLayout(390, 1) }: { layout?: HistoryLayout }) {
    const colors = BLACKROSE_PALETTE[useColorScheme() === 'dark' ? 'dark' : 'light'];
    return (
        <View style={{ gap: layout.gap }} accessibilityLabel="Loading history">
            <LoadingStatus label="Loading your history" compact />
            <Skeleton className="h-4 w-36 rounded-md" />
            {arrangeTiles([0, 1, 2], layout.columns).map((row) => (
                <View key={row[0]} style={{ flexDirection: 'row', gap: layout.gap }}>
                    {row.map((id, index) => (
                        <View
                            key={id}
                            style={{
                                flex: tileWidth(layout, row.length, index), padding: 16, gap: 16,
                                borderRadius: 20, backgroundColor: colors.surface,
                            }}
                        >
                            <Skeleton className="h-3 w-1/2 rounded-md" />
                            <Skeleton className="h-6 w-3/4 rounded-md" />
                            <Skeleton className="h-4 w-full rounded-md" />
                            <Skeleton className="h-4 w-2/3 rounded-md" />
                            <Skeleton className="h-3 w-1/3 rounded-md" />
                        </View>
                    ))}
                </View>
            ))}
        </View>
    );
}
