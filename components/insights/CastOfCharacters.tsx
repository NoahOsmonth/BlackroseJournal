import React from 'react';
import { Text, View } from 'react-native';

interface CastOfCharactersProps {
    characters: string[];
}

export function CastOfCharacters({ characters }: CastOfCharactersProps) {
    const list = (characters ?? []).map((c) => c.trim()).filter(Boolean);

    return (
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
                Cast of Characters
            </Text>

            {list.length === 0 ? (
                <Text
                    style={{
                        fontFamily: 'PlusJakartaSansRegular',
                        fontSize: 14,
                        color: '#878887',
                        textAlign: 'center',
                        paddingVertical: 24,
                    }}
                >
                    Not enough data
                </Text>
            ) : (
                <View style={{ marginTop: 12, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    {list.map((name) => (
                        <View
                            key={name}
                            style={{
                                backgroundColor: '#0A0C0A',
                                borderRadius: 6,
                                paddingHorizontal: 10,
                                paddingVertical: 5,
                            }}
                        >
                            <Text
                                style={{
                                    fontFamily: 'PlusJakartaSansMedium',
                                    fontSize: 13,
                                    color: '#B6B8B4',
                                }}
                            >
                                {name}
                            </Text>
                        </View>
                    ))}
                </View>
            )}
        </View>
    );
}
