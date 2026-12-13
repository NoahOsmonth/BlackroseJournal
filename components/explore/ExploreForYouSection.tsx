import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export const FOR_YOU_TITLE =
    'Present moment awareness: Trusting Your Inner Wisdom';

const FOR_YOU_EXCERPT =
    'Slowing down to notice what you feel right now helps separate quiet intuition from passing noise. When you pause without rushing to fix a thought, clarity tends to surface on its own.';

interface ExploreForYouSectionProps {
    onSettingsPress: () => void;
    onReadPress: (topic: string) => void;
}

export function ExploreForYouSection({
    onSettingsPress,
    onReadPress,
}: ExploreForYouSectionProps) {
    const [showListenNotice, setShowListenNotice] = useState(false);
    const [pressedKey, setPressedKey] = useState<'settings' | 'read' | 'listen' | null>(null);

    return (
        <View style={styles.section}>
            <View style={styles.headerRow}>
                <View style={styles.headerSide} />
                <Text style={styles.sectionTitle}>For you</Text>
                <Pressable
                    onPress={onSettingsPress}
                    onPressIn={() => setPressedKey('settings')}
                    onPressOut={() => setPressedKey((c) => (c === 'settings' ? null : c))}
                    accessibilityRole="button"
                    accessibilityLabel="Explore settings"
                    hitSlop={8}
                    style={[
                        styles.headerSide,
                        styles.settingsButton,
                        pressedKey === 'settings' && styles.pressed,
                    ]}
                >
                    <Ionicons
                        name="settings-outline"
                        size={20}
                        color="#6C6D6C"
                    />
                </Pressable>
            </View>
            <View style={styles.card}>
                <Text style={styles.category}>Psychology</Text>
                <Text style={styles.title}>{FOR_YOU_TITLE}</Text>
                <Text style={styles.excerpt} numberOfLines={3}>
                    {FOR_YOU_EXCERPT}
                </Text>

                <View style={styles.buttonRow}>
                    <Pressable
                        testID="explore-for-you-read"
                        onPress={() => onReadPress(FOR_YOU_TITLE)}
                        onPressIn={() => setPressedKey('read')}
                        onPressOut={() => setPressedKey((c) => (c === 'read' ? null : c))}
                        accessibilityRole="button"
                        accessibilityLabel="Read reflection"
                        style={[
                            styles.readButton,
                            pressedKey === 'read' && styles.pressed,
                        ]}
                    >
                        <Text style={styles.readLabel}>Read</Text>
                    </Pressable>

                    <Pressable
                        testID="explore-for-you-listen"
                        onPress={() => setShowListenNotice((prev) => !prev)}
                        onPressIn={() => setPressedKey('listen')}
                        onPressOut={() => setPressedKey((c) => (c === 'listen' ? null : c))}
                        accessibilityRole="button"
                        accessibilityLabel="Listen to reflection"
                        style={[
                            styles.listenButton,
                            pressedKey === 'listen' && styles.pressed,
                        ]}
                    >
                        <Ionicons name="lock-closed" size={14} color="#000000" />
                        <Text style={styles.listenLabel}>Listen</Text>
                    </Pressable>
                </View>

                {showListenNotice ? (
                    <Text style={styles.listenNotice}>
                        Audio reflections will unlock in a future update.
                    </Text>
                ) : null}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    section: { marginTop: 22 },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginHorizontal: 12,
        marginBottom: 12,
    },
    headerSide: { width: 36, height: 32 },
    settingsButton: { alignItems: 'flex-end', justifyContent: 'center' },
    sectionTitle: {
        color: '#646C6A',
        fontSize: 14,
        fontFamily: 'PlusJakartaSansMedium',
        textAlign: 'center',
    },
    card: {
        backgroundColor: '#1E1E20',
        borderRadius: 14,
        padding: 18,
        marginHorizontal: 12,
    },
    category: {
        color: '#878887',
        fontSize: 13,
        fontFamily: 'PlusJakartaSansMedium',
        marginBottom: 6,
    },
    title: {
        color: '#E1E3DE',
        fontSize: 16,
        lineHeight: 22,
        fontFamily: 'PlusJakartaSansSemiBold',
        marginBottom: 8,
    },
    excerpt: {
        color: '#E1E3DE',
        fontSize: 14,
        lineHeight: 20,
        fontFamily: 'PlusJakartaSansRegular',
    },
    buttonRow: { flexDirection: 'row', gap: 8, marginTop: 14 },
    readButton: {
        flex: 1,
        height: 42,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#474747',
        backgroundColor: 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
    },
    readLabel: {
        color: '#E1E3DE',
        fontSize: 14,
        fontFamily: 'PlusJakartaSansSemiBold',
    },
    listenButton: {
        flex: 1,
        height: 42,
        borderRadius: 10,
        backgroundColor: '#DCDCDC',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
    },
    listenLabel: {
        color: '#000000',
        fontSize: 14,
        fontFamily: 'PlusJakartaSansSemiBold',
    },
    listenNotice: {
        color: '#878887',
        fontSize: 12,
        fontFamily: 'PlusJakartaSansRegular',
        marginTop: 10,
        textAlign: 'center',
    },
    pressed: { opacity: 0.78 },
});
