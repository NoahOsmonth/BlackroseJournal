import React from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, Text, View } from 'react-native';

import { RoseMark } from '@/components/ui/RoseMark';
import { BLACKROSE_PALETTE } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface JournalChatHeaderProps {
    ritual?: boolean;
    persona: string;
    onPersona: () => void;
    onDrafts: () => void;
    onClose: () => void;
    modelControl: React.ReactNode;
    showThinking: boolean;
    onToggleThinking?: () => void;
}

export function JournalChatHeader({
    ritual = false, persona, onPersona, onDrafts, onClose, modelControl, showThinking, onToggleThinking,
}: JournalChatHeaderProps) {
    const colors = BLACKROSE_PALETTE[useColorScheme() === 'dark' ? 'dark' : 'light'];
    const button = 'h-11 w-11 items-center justify-center active:opacity-60';
    return (
        <View style={{ paddingTop: 8, borderBottomWidth: 1, borderColor: colors.hairlineSubtle }}>
            <View className="flex-row items-center justify-between gap-2 px-2">
                <Pressable accessibilityLabel="Open drafts" accessibilityRole="button" className={ritual ? "min-h-[44px] min-w-[55px] items-center justify-center" : button} onPress={onDrafts}>
                    {ritual ? (
                        <Text style={{ color: colors.text, fontFamily: 'PlusJakartaSansMedium', fontSize: 14 }}>Drafts</Text>
                    ) : <Ionicons name="documents-outline" size={20} color={colors.text} />}
                </Pressable>
                <Pressable
                    accessibilityLabel={ritual ? 'Choose persona' : `Persona: ${persona}. Tap to switch.`}
                    accessibilityRole="button"
                    onPress={onPersona}
                    className="min-h-[44px] min-w-0 flex-1 flex-row items-center justify-center gap-2 active:opacity-70"
                >
                    <View testID={ritual ? 'intention-chat-persona-badge' : undefined}>
                        <RoseMark size={25} color={colors.roseMuted} variant="bloom" strokeWidth={1} />
                    </View>
                    <Text
                        numberOfLines={1}
                        style={{ color: colors.text, fontFamily: 'PlayfairDisplayRegular', fontSize: 26, lineHeight: 36, flexShrink: 1 }}
                    >
                        {persona}
                    </Text>
                    <Ionicons name="chevron-down" size={16} color={colors.text2} />
                </Pressable>
                <Pressable accessibilityLabel="Close chat" accessibilityRole="button" className={button} onPress={onClose}>
                    <Ionicons name="close" size={24} color={colors.text} />
                </Pressable>
            </View>
            <View className="flex-row items-center justify-between gap-3 px-5">
                <View className="min-w-0 flex-1">
                    {modelControl}
                </View>
                {onToggleThinking && (
                    <Pressable
                        onPress={onToggleThinking}
                        accessibilityRole="switch"
                        aria-checked={showThinking}
                        accessibilityState={{ checked: showThinking }}
                        accessibilityLabel={showThinking ? 'Hide thinking' : 'Show thinking'}
                        className="min-h-[44px] flex-row items-center gap-1.5 active:opacity-60"
                    >
                        <Ionicons
                            name={showThinking ? 'bulb' : 'bulb-outline'}
                            size={15}
                            color={showThinking ? colors.roseMuted : colors.text2}
                        />
                        <Text style={{ color: showThinking ? colors.roseMuted : colors.text2, fontSize: 13, fontFamily: 'PlusJakartaSansMedium' }}>
                            {showThinking ? 'Thinking on' : 'Thinking off'}
                        </Text>
                    </Pressable>
                )}
            </View>
        </View>
    );
}
