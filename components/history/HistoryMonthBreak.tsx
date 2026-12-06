import React from 'react';
import { Text, View } from 'react-native';

interface HistoryMonthBreakProps {
    label: string;
}

export function HistoryMonthBreak({ label }: HistoryMonthBreakProps) {
    return (
        <View
            style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                paddingVertical: 4,
            }}
            accessibilityRole="header"
            accessibilityLabel={label}
        >
            <View style={{ height: 1, flex: 1, backgroundColor: '#1E1E20' }} />
            <Text
                style={{
                    fontFamily: 'PlusJakartaSansMedium',
                    fontSize: 12,
                    letterSpacing: 1,
                    textTransform: 'uppercase',
                    color: '#646C6A',
                }}
            >
                {label}
            </Text>
            <View style={{ height: 1, flex: 1, backgroundColor: '#1E1E20' }} />
        </View>
    );
}
