import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { BLACKROSE_PALETTE } from '@/constants/theme';

interface HeaderProps {
    query: string;
    onQueryChange: (text: string) => void;
    onBack?: () => void;
}

/** Search takes the title's place, rather than taking a row away from the map. */
export function MemoryGraphHeader({ query, onQueryChange, onBack }: HeaderProps) {
    const palette = BLACKROSE_PALETTE[useColorScheme() === 'dark' ? 'dark' : 'light'];
    const [editing, setEditing] = useState(false);
    const open = editing || query.length > 0;

    return (
        <View className="flex-row items-center justify-between gap-2 px-2 pt-2">
            <View className="h-11 w-11">
                {onBack && (
                    <Pressable
                        onPress={onBack}
                        accessibilityRole="button"
                        accessibilityLabel="Back from the memory map"
                        className="h-11 w-11 items-center justify-center"
                    >
                        <MaterialIcons name="chevron-left" size={28} color={palette.text} />
                    </Pressable>
                )}
            </View>
            {open ? (
                <TextInput
                    accessibilityLabel="Search the memory map"
                    className="h-11 min-w-0 flex-1 border-b border-hairline-light text-[16px] text-text-light dark:border-hairline-dark dark:text-text-dark"
                    placeholder="Search memories or tags"
                    placeholderTextColor={palette.text2}
                    value={query}
                    onChangeText={onQueryChange}
                    autoFocus={editing}
                    returnKeyType="search"
                    autoCorrect={false}
                />
            ) : (
                <Text
                    accessibilityRole="header"
                    className="text-[28px] leading-10 text-text-light dark:text-text-dark"
                    style={{ fontFamily: 'PlayfairDisplayRegular' }}
                >
                    Threads
                </Text>
            )}
            <Pressable
                accessibilityLabel={open ? 'Close search and clear query' : 'Search memories'}
                accessibilityRole="button"
                className="h-11 w-11 items-center justify-center"
                onPress={() => {
                    if (open) onQueryChange('');
                    setEditing(!open);
                }}
            >
                <MaterialIcons name={open ? 'close' : 'search'} size={23} color={palette.text} />
            </Pressable>
        </View>
    );
}
