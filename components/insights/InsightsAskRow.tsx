import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

interface InsightsAskRowProps {
    onPress: () => void;
}

export function InsightsAskRow({ onPress }: InsightsAskRowProps) {
    const [pressed, setPressed] = useState(false);

    return (
        <Pressable
            onPress={onPress}
            onPressIn={() => setPressed(true)}
            onPressOut={() => setPressed(false)}
            accessibilityRole="button"
            accessibilityLabel="Ask about your journal"
            style={{
                backgroundColor: '#1E1E20',
                borderRadius: 14,
                padding: 16,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                opacity: pressed ? 0.85 : 1,
            }}
        >
            <View style={{ flex: 1 }}>
                <Text
                    style={{
                        fontFamily: 'PlusJakartaSansSemiBold',
                        fontSize: 15,
                        color: '#E1E3DE',
                    }}
                >
                    Ask about your journal
                </Text>
                <Text
                    style={{
                        fontFamily: 'PlusJakartaSansRegular',
                        fontSize: 13,
                        color: '#878887',
                        marginTop: 2,
                    }}
                >
                    Patterns across entries, moods, and people
                </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#878887" />
        </Pressable>
    );
}
