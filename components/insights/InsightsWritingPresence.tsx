import React from 'react';
import { Text, View } from 'react-native';

const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const BAR_MAX = 88;
const BAR_MIN = 8;

interface InsightsWritingPresenceProps {
    words: number;
    entries: number;
    dailyWords: number[];
    maxWords: number;
}

function proseLine(words: number, entries: number, dailyWords: number[]): string {
    const activeDays = dailyWords.filter((count) => count > 0).length;
    const entryWord = entries === 1 ? 'entry' : 'entries';
    const dayWord = activeDays === 1 ? 'day' : 'days';
    if (entries === 0 && words === 0) {
        return 'No writing yet this week';
    }
    const wordPart = words > 0 ? `${words.toLocaleString()} words · ` : '';
    return `${wordPart}${entries} ${entryWord} · ${activeDays} ${dayWord}`;
}

export function InsightsWritingPresence({
    words,
    entries,
    dailyWords,
    maxWords,
}: InsightsWritingPresenceProps) {
    const scaleMax = maxWords > 0 ? Math.ceil(maxWords / 10) * 10 : 100;
    const scaleMid = Math.round(scaleMax / 2);
    const ceiling = Math.max(scaleMax, 1);
    const line = proseLine(words, entries, dailyWords);

    return (
        <View style={{ gap: 8 }} accessibilityLabel={line}>
            <Text
                style={{
                    fontFamily: 'PlusJakartaSansMedium',
                    fontSize: 14,
                    color: '#646C6A',
                    textAlign: 'center',
                    marginBottom: 2,
                }}
            >
                Writing stats
            </Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
                <View
                    style={{
                        flex: 1,
                        backgroundColor: '#1E1E20',
                        borderRadius: 14,
                        padding: 16,
                    }}
                >
                    <Text
                        style={{
                            fontFamily: 'PlusJakartaSansRegular',
                            fontSize: 13,
                            color: '#878887',
                        }}
                    >
                        Words
                    </Text>
                    <Text
                        style={{
                            fontFamily: 'PlusJakartaSansBold',
                            fontSize: 24,
                            color: '#E1E3DE',
                            marginTop: 4,
                        }}
                    >
                        {words.toLocaleString()}
                    </Text>
                </View>

                <View
                    style={{
                        flex: 1,
                        backgroundColor: '#1E1E20',
                        borderRadius: 14,
                        padding: 16,
                    }}
                >
                    <Text
                        style={{
                            fontFamily: 'PlusJakartaSansRegular',
                            fontSize: 13,
                            color: '#878887',
                        }}
                    >
                        Entries
                    </Text>
                    <Text
                        style={{
                            fontFamily: 'PlusJakartaSansBold',
                            fontSize: 24,
                            color: '#E1E3DE',
                            marginTop: 4,
                        }}
                    >
                        {entries}
                    </Text>
                </View>
            </View>
            <View
                style={{
                    backgroundColor: '#1E1E20',
                    borderRadius: 14,
                    padding: 16,
                }}
            >
                <Text
                    style={{
                        fontFamily: 'PlusJakartaSansSemiBold',
                        fontSize: 16,
                        color: '#E1E3DE',
                    }}
                >
                    Daily words
                </Text>

                <View style={{ marginTop: 16, flexDirection: 'row', alignItems: 'flex-end' }}>
                    <View style={{ flex: 1 }}>
                        <View
                            style={{
                                height: BAR_MAX,
                                flexDirection: 'row',
                                alignItems: 'flex-end',
                                justifyContent: 'space-between',
                            }}
                        >
                            {dailyWords.map((count, index) => {
                                const ratio = count / ceiling;
                                const height = count > 0
                                    ? Math.max(Math.round(ratio * BAR_MAX), BAR_MIN)
                                    : 0;
                                return (
                                    <View
                                        key={DAY_NAMES[index]}
                                        style={{
                                            flex: 1,
                                            alignItems: 'center',
                                            justifyContent: 'flex-end',
                                            height: BAR_MAX,
                                        }}
                                    >
                                        <View
                                            testID={`daily-words-bar-${index}`}
                                            accessibilityLabel={`${DAY_NAMES[index]} ${count} words`}
                                            style={
                                                count > 0
                                                    ? {
                                                        width: 14,
                                                        height,
                                                        backgroundColor: '#DCDCDC',
                                                        borderTopLeftRadius: 6,
                                                        borderTopRightRadius: 6,
                                                    }
                                                    : { height: 0 }
                                            }
                                        />
                                    </View>
                                );
                            })}
                        </View>

                        <View style={{ height: 1, backgroundColor: '#323234', width: '100%' }} />

                        <View style={{ marginTop: 8, flexDirection: 'row', justifyContent: 'space-between' }}>
                            {DAY_LABELS.map((label, index) => (
                                <Text
                                    key={`${label}-${index}`}
                                    style={{
                                        flex: 1,
                                        textAlign: 'center',
                                        fontFamily: 'PlusJakartaSansRegular',
                                        fontSize: 12,
                                        color: '#878887',
                                    }}
                                >
                                    {label}
                                </Text>
                            ))}
                        </View>
                    </View>

                    <View
                        style={{
                            height: BAR_MAX,
                            marginLeft: 10,
                            marginBottom: 24,
                            justifyContent: 'space-between',
                            alignItems: 'flex-end',
                            minWidth: 28,
                        }}
                    >
                        <Text style={{ fontFamily: 'PlusJakartaSansRegular', fontSize: 11, color: '#878887' }}>
                            {scaleMax}
                        </Text>
                        <Text style={{ fontFamily: 'PlusJakartaSansRegular', fontSize: 11, color: '#878887' }}>
                            {scaleMid}
                        </Text>
                        <Text style={{ fontFamily: 'PlusJakartaSansRegular', fontSize: 11, color: '#878887' }}>
                            0
                        </Text>
                    </View>
                </View>
            </View>
        </View>
    );
}
