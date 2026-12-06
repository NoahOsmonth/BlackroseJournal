import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

interface InsightsHeaderProps {
    dateRange: string;
    onPrevWeek?: () => void;
    onNextWeek?: () => void;
    canGoNext?: boolean;
}

export function InsightsHeader({
    dateRange,
    onPrevWeek,
    onNextWeek,
    canGoNext = false,
}: InsightsHeaderProps) {
    return (
        <View
            style={{
                height: 48,
                borderRadius: 14,
                marginHorizontal: 12,
                backgroundColor: '#1E1E20',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingHorizontal: 12,
            }}
        >
            <Pressable
                onPress={onPrevWeek}
                disabled={!onPrevWeek}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Previous week"
                style={({ pressed }) => ({
                    width: 32,
                    height: 32,
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: !onPrevWeek ? 0.35 : pressed ? 0.65 : 1,
                })}
            >
                <Ionicons name="chevron-back" size={18} color="#878887" />
            </Pressable>
            <Text
                numberOfLines={1}
                style={{
                    fontFamily: 'PlusJakartaSansMedium',
                    fontSize: 15,
                    color: '#E1E3DE',
                }}
            >
                {dateRange}
            </Text>

            <Pressable
                onPress={onNextWeek}
                disabled={!onNextWeek || !canGoNext}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Next week"
                style={({ pressed }) => ({
                    width: 32,
                    height: 32,
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: !onNextWeek || !canGoNext ? 0.3 : pressed ? 0.65 : 1,
                })}
            >
                <Ionicons name="chevron-forward" size={18} color="#878887" />
            </Pressable>
        </View>
    );
}
