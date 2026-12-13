import React, { useState } from 'react';
import {
    Image,
    ImageSourcePropType,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

export interface ExploreTileItem {
    id: 'prompts' | 'journals' | 'personas' | 'ask-rosebud';
    label: string;
    icon: ImageSourcePropType;
    onPress: () => void;
}

interface ExploreTileGridProps {
    onPromptsPress: () => void;
    onJournalsPress: () => void;
    onPersonasPress: () => void;
    onAskRosebudPress: () => void;
}

const PROMPTS_ICON = require('../../assets/icons/explore-prompts.png');
const JOURNALS_ICON = require('../../assets/icons/explore-journals.png');
const PERSONAS_ICON = require('../../assets/icons/explore-personas.png');
const ASK_ROSEBUD_ICON = require('../../assets/icons/explore-ask-rosebud.png');

export function ExploreTileGrid({
    onPromptsPress,
    onJournalsPress,
    onPersonasPress,
    onAskRosebudPress,
}: ExploreTileGridProps) {
    const topRow: ExploreTileItem[] = [
        { id: 'prompts', label: 'Prompts', icon: PROMPTS_ICON, onPress: onPromptsPress },
        { id: 'journals', label: 'Journals', icon: JOURNALS_ICON, onPress: onJournalsPress },
    ];
    const bottomRow: ExploreTileItem[] = [
        { id: 'personas', label: 'Personas', icon: PERSONAS_ICON, onPress: onPersonasPress },
        { id: 'ask-rosebud', label: 'Ask Blackrose', icon: ASK_ROSEBUD_ICON, onPress: onAskRosebudPress },
    ];
    const [pressedId, setPressedId] = useState<string | null>(null);
    const renderTile = (item: ExploreTileItem) => (
        <Pressable
            key={item.id}
            testID={`explore-tile-${item.id}`}
            onPress={item.onPress}
            onPressIn={() => setPressedId(item.id)}
            onPressOut={() => setPressedId((curr) => (curr === item.id ? null : curr))}
            accessibilityRole="button"
            accessibilityLabel={item.label}
            style={[styles.tile, pressedId === item.id && styles.tilePressed]}
        >
            <Image source={item.icon} style={styles.icon} resizeMode="contain" />
            <Text style={styles.label} numberOfLines={1}>
                {item.label}
            </Text>
        </Pressable>
    );

    return (
        <View style={styles.grid}>
            <View style={styles.row}>{topRow.map(renderTile)}</View>
            <View style={styles.row}>{bottomRow.map(renderTile)}</View>
        </View>
    );
}

const styles = StyleSheet.create({
    grid: { marginHorizontal: 12, gap: 4 },
    row: { flexDirection: 'row', gap: 4 },
    tile: {
        flex: 1,
        height: 120,
        backgroundColor: '#1E1E20',
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        paddingHorizontal: 12,
    },
    tilePressed: { opacity: 0.82 },
    icon: { width: 44, height: 44 },
    label: { color: '#E1E3DE', fontSize: 15, fontFamily: 'PlusJakartaSansSemiBold' },
});
