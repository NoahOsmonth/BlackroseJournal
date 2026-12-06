import React from 'react';
import { Text, View } from 'react-native';

interface KeyThemesProps {
    themes: string[];
}

export function KeyThemes({ themes }: KeyThemesProps) {
    const list = (themes ?? []).map((t) => t.trim()).filter(Boolean);
    const primaryTheme = list[0];
    const subThemes = list.slice(1);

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
                Key Themes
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
                <View style={{ marginTop: 12, gap: 10 }}>
                    <Text
                        style={{
                            fontFamily: 'PlusJakartaSansSemiBold',
                            fontSize: 20,
                            lineHeight: 26,
                            color: '#E1E3DE',
                        }}
                    >
                        {primaryTheme}
                    </Text>

                    {subThemes.length > 0 ? (
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                            {subThemes.map((theme) => (
                                <View
                                    key={theme}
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
                                        {theme}
                                    </Text>
                                </View>
                            ))}
                        </View>
                    ) : null}
                </View>
            )}
        </View>
    );
}
