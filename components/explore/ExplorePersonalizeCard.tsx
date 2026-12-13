import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

interface ExplorePersonalizeCardProps {
    onCustomizePress: () => void;
    onMemoryGraphPress: () => void;
}

export function ExplorePersonalizeCard({
    onCustomizePress,
    onMemoryGraphPress,
}: ExplorePersonalizeCardProps) {
    const [pressedKey, setPressedKey] = useState<'customize' | 'memory' | null>(null);

    return (
        <View style={styles.wrapper}>
            <View style={styles.card}>
                <Text style={styles.title}>Content made for you</Text>
                <Text style={styles.body}>
                    You will see personalized content recommendations based on
                    your activity.
                </Text>
                <Pressable
                    onPress={onCustomizePress}
                    onPressIn={() => setPressedKey('customize')}
                    onPressOut={() => setPressedKey((c) => (c === 'customize' ? null : c))}
                    accessibilityRole="button"
                    accessibilityLabel="Customize recommendations"
                    style={[
                        styles.customizeButton,
                        pressedKey === 'customize' && styles.pressed,
                    ]}
                >
                    <Text style={styles.customizeLabel}>Customize</Text>
                </Pressable>
            </View>

            <Pressable
                onPress={onMemoryGraphPress}
                onPressIn={() => setPressedKey('memory')}
                onPressOut={() => setPressedKey((c) => (c === 'memory' ? null : c))}
                accessibilityRole="button"
                accessibilityLabel="Open Memory Graph"
                style={[
                    styles.memoryLink,
                    pressedKey === 'memory' && styles.pressed,
                ]}
            >
                <View style={styles.memoryLinkLeft}>
                    <Ionicons
                        name="git-network-outline"
                        size={16}
                        color="#878887"
                    />
                    <Text style={styles.memoryLinkText}>Memory Graph</Text>
                </View>
                <Ionicons name="chevron-forward" size={15} color="#6C6D6C" />
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: { marginHorizontal: 12, marginTop: 12, gap: 10 },
    card: {
        backgroundColor: '#1E1E20',
        borderRadius: 14,
        padding: 18,
    },
    title: {
        color: '#E1E3DE',
        fontSize: 15,
        fontFamily: 'PlusJakartaSansSemiBold',
        marginBottom: 6,
    },
    body: {
        color: '#878887',
        fontSize: 14,
        lineHeight: 20,
        fontFamily: 'PlusJakartaSansRegular',
        marginBottom: 14,
    },
    customizeButton: {
        height: 40,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#474747',
        backgroundColor: 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
    },
    customizeLabel: { color: '#E1E3DE', fontSize: 14, fontFamily: 'PlusJakartaSansSemiBold' },
    memoryLink: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 6, paddingVertical: 8 },
    memoryLinkLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    memoryLinkText: { color: '#878887', fontSize: 13, fontFamily: 'PlusJakartaSansMedium' },
    pressed: { opacity: 0.78 },
});
