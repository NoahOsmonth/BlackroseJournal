import React from 'react';
import { Text, View } from 'react-native';

const UNLOCK_AT = 5;

interface InsightsWeekLetterProps {
    isUnlocked: boolean;
    entriesCount: number;
    weeklySummary?: string;
    onWritePress?: () => void;
}

export function InsightsWeekLetter({
    isUnlocked,
    entriesCount,
    weeklySummary,
}: InsightsWeekLetterProps) {
    const remaining = Math.max(0, UNLOCK_AT - entriesCount);
    const summary = weeklySummary?.trim() ?? '';
    const hasLetter = isUnlocked
        && summary.length > 0
        && summary !== 'No entries yet this week.';

    const heading = hasLetter
        ? 'Your Weekly Report'
        : entriesCount >= UNLOCK_AT
            ? 'Preparing your weekly report'
            : `Unlocks with ${remaining} more ${remaining === 1 ? 'entry' : 'entries'}`;

    const subtitle = hasLetter
        ? summary
        : 'Get a weekly in-depth analysis of your themes, patterns, and more.';

    return (
        <View style={{ gap: 10 }}>
            <Text
                style={{
                    fontFamily: 'PlusJakartaSansMedium',
                    fontSize: 14,
                    color: '#646C6A',
                    textAlign: 'center',
                }}
            >
                Weekly Report
            </Text>
            <View
                style={{
                    backgroundColor: '#1E1E20',
                    borderRadius: 14,
                    padding: 20,
                    alignItems: 'center',
                    position: 'relative',
                }}
                accessibilityLabel={`Weekly Report. ${heading}`}
            >
                <View
                    style={{
                        position: 'absolute',
                        top: 14,
                        right: 14,
                        width: 8,
                        height: 8,
                        borderRadius: 4,
                        backgroundColor: '#F5A69E',
                    }}
                />

                <View
                    style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                        marginBottom: 12,
                    }}
                >
                    <Text style={{ fontSize: 13, color: '#F6D365' }}>✦</Text>
                    <Text style={{ fontSize: 19, color: '#F6D365' }}>✦</Text>
                    <Text style={{ fontSize: 13, color: '#F6D365' }}>✦</Text>
                </View>

                <Text
                    style={{
                        fontFamily: 'PlusJakartaSansSemiBold',
                        fontSize: 16,
                        color: '#E1E3DE',
                        textAlign: 'center',
                    }}
                >
                    {heading}
                </Text>

                <Text
                    style={{
                        fontFamily: 'PlusJakartaSansRegular',
                        fontSize: 14,
                        lineHeight: 20,
                        color: '#878887',
                        textAlign: 'center',
                        marginTop: 6,
                    }}
                >
                    {subtitle}
                </Text>
            </View>
        </View>
    );
}

export const INSIGHTS_UNLOCK_AT = UNLOCK_AT;
