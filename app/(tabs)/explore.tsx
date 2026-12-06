import { useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
    ExploreForYouSection,
    ExplorePersonalizeCard,
    ExploreTileGrid,
} from '@/components/explore';
import { BottomNav } from '@/components/journal';
import { ChatPersonaSheet } from '@/components/personas/ChatPersonaSheet';
import { useTabNavigation } from '@/hooks/navigation/useTabNavigation';
import { usePersonas } from '@/hooks/personas/usePersonas';

export default function ExploreScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { goToTab } = useTabNavigation();
    const { personas, activePersona, setActive } = usePersonas();
    const [personaSheetOpen, setPersonaSheetOpen] = useState(false);

    const handleReadTopic = useCallback(
        (topic: string) => {
            router.push({ pathname: '/chat', params: { topic } });
        },
        [router]
    );

    const handleOpenSettings = useCallback(() => {
        router.navigate('/(tabs)/settings');
    }, [router]);

    return (
        <View style={styles.screen}>
            <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) + 8 }]}>
                <Text style={styles.headerTitle}>Explore</Text>
            </View>
            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <ExploreTileGrid
                    onPromptsPress={() => router.push('/suggestions')}
                    onJournalsPress={() => router.push('/intentions/select')}
                    onPersonasPress={() => setPersonaSheetOpen(true)}
                    onAskRosebudPress={() => router.push('/ask-rosebud')}
                />
                <ExploreForYouSection
                    onSettingsPress={handleOpenSettings}
                    onReadPress={handleReadTopic}
                />
                <ExplorePersonalizeCard
                    onCustomizePress={handleOpenSettings}
                    onMemoryGraphPress={() => router.push('/memory-graph')}
                />
            </ScrollView>

            <BottomNav
                activeTab="explore"
                onTabPress={goToTab}
                onFabPress={() => router.push('/chat')}
            />
            <ChatPersonaSheet
                visible={personaSheetOpen}
                personas={personas}
                activePersona={activePersona}
                onClose={() => setPersonaSheetOpen(false)}
                onSelect={setActive}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: '#0A0C0A' },
    header: { alignItems: 'center', justifyContent: 'center', paddingBottom: 14, backgroundColor: '#0A0C0A' },
    headerTitle: { color: '#E1E3DE', fontSize: 17, fontFamily: 'PlusJakartaSansSemiBold' },
    scroll: { flex: 1 },
    scrollContent: { paddingBottom: 112 },
});
