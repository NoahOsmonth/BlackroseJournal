import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

interface HistoryEmptyProps {
    hasAnyItems: boolean;
    isSearching: boolean;
    onWritePress: () => void;
}

export function HistoryEmpty({ hasAnyItems, isSearching, onWritePress }: HistoryEmptyProps) {
    const [writePressed, setWritePressed] = useState(false);
    const title = isSearching
        ? 'Nothing found'
        : hasAnyItems
            ? 'No entries for this week'
            : 'Nothing written yet';

    const message = isSearching
        ? 'Try a different word, or clear the search to see every entry.'
        : 'Finished journal entries and check-ins will appear here.';

    return (
        <View
            style={{
                alignItems: 'center',
                paddingHorizontal: 24,
                paddingVertical: 48,
            }}
            accessibilityLabel={`${title}. ${message}`}
        >
            <Text
                style={{
                    fontFamily: 'PlusJakartaSansSemiBold',
                    fontSize: 18,
                    color: '#E1E3DE',
                    textAlign: 'center',
                }}
            >
                {title}
            </Text>
            <Text
                style={{
                    fontFamily: 'PlusJakartaSansRegular',
                    fontSize: 14,
                    lineHeight: 20,
                    color: '#878887',
                    textAlign: 'center',
                    marginTop: 8,
                    maxWidth: 280,
                }}
            >
                {message}
            </Text>
            {!isSearching ? (
                <Pressable
                    onPress={onWritePress}
                    onPressIn={() => setWritePressed(true)}
                    onPressOut={() => setWritePressed(false)}
                    accessibilityRole="button"
                    accessibilityLabel="Write an entry"
                    style={{
                        marginTop: 20,
                        minHeight: 44,
                        paddingHorizontal: 24,
                        borderRadius: 14,
                        backgroundColor: '#1E1E20',
                        alignItems: 'center',
                        justifyContent: 'center',
                        opacity: writePressed ? 0.8 : 1,
                    }}
                >
                    <Text
                        style={{
                            fontFamily: 'PlusJakartaSansMedium',
                            fontSize: 14,
                            color: '#E1E3DE',
                        }}
                    >
                        Write an entry
                    </Text>
                </Pressable>
            ) : null}
        </View>
    );
}
