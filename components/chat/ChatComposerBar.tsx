import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Image } from 'expo-image';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { BLACKROSE_PALETTE } from '@/constants/theme';
import { FooterActions } from '@/components/FooterActions';
import type { ChatImageAttachment } from '@/services/ai/chatImage';

interface ChatComposerBarProps {
    onGoDeeper: () => void;
    onFinishEntry?: () => void;
    disabled?: boolean;
    canGoDeeper?: boolean;
    canFinish?: boolean;
    isSaving?: boolean;
    savingLabel?: string;
    isStreaming?: boolean;
    onStop?: () => void;
    /** Optional microphone button handler on the left of the utility row. */
    onMicPress?: () => void;
    /** Photo attached to the next turn. */
    pendingImage?: ChatImageAttachment | null;
    onPickImage?: () => void;
    onRemoveImage?: () => void;
    isPickingImage?: boolean;
    /**
     * The speaker in the icon row. `enabled` paints the icon live; `label`
     * describes what a press does (read aloud / mute). Omit for no control.
     */
    voice?: { enabled: boolean; label: string; onPress: () => void; speaking?: boolean };
    /** Optional disclaimer centered above the utility icon row. */
    children?: React.ReactNode;
}

/**
 * The pinned composer, matching Rosebud 2026:
 * (1) optional disclaimer centered above,
 * (2) 40px utility icon row (left Mic/Photo outline icons, right Speaker mute/unmute),
 * (3) 1px full-width hairline divider,
 * (4) FooterActions button row.
 */
export function ChatComposerBar({
    onGoDeeper,
    onFinishEntry,
    disabled = false,
    canGoDeeper = false,
    canFinish = false,
    isSaving = false,
    savingLabel,
    isStreaming = false,
    onStop,
    onMicPress,
    pendingImage,
    onPickImage,
    onRemoveImage,
    isPickingImage = false,
    voice,
    children,
}: ChatComposerBarProps) {
    const isDark = useColorScheme() === 'dark';
    const iconColor = isDark ? '#878887' : BLACKROSE_PALETTE.light.text2;
    const activeIconColor = isDark ? '#E1E3DE' : BLACKROSE_PALETTE.light.accent;
    const dividerColor = isDark ? '#25242C' : BLACKROSE_PALETTE.light.hairline;
    const disclaimerColor = isDark ? '#6C6D6C' : BLACKROSE_PALETTE.light.text2;

    return (
        <View className="bg-background-light dark:bg-[#0A0C0A]">
            {children ? (
                <View className="items-center px-4 pb-1 pt-2">
                    {typeof children === 'string' ? (
                        <Text
                            className="text-center"
                            style={{
                                fontFamily: 'PlusJakartaSansRegular',
                                fontSize: 11.5,
                                color: disclaimerColor,
                            }}
                        >
                            {children}
                        </Text>
                    ) : (
                        children
                    )}
                </View>
            ) : null}

            <View className="h-[40px] flex-row items-center justify-between px-4">
                <View className="flex-row items-center gap-4">
                    {onMicPress ? (
                        <Pressable
                            onPress={onMicPress}
                            disabled={disabled}
                            accessibilityRole="button"
                            accessibilityLabel="Voice input"
                            hitSlop={8}
                            className={disabled ? 'opacity-40' : ''}
                        >
                            <Ionicons name="mic-outline" size={21} color={iconColor} />
                        </Pressable>
                    ) : null}

                    {onPickImage ? (
                        <Pressable
                            onPress={onPickImage}
                            disabled={disabled || isPickingImage}
                            accessibilityRole="button"
                            accessibilityLabel="Attach a photo"
                            hitSlop={8}
                            className={disabled || isPickingImage ? 'opacity-40' : ''}
                        >
                            {isPickingImage ? (
                                <ActivityIndicator size="small" color={iconColor} />
                            ) : (
                                <Ionicons name="image-outline" size={21} color={iconColor} />
                            )}
                        </Pressable>
                    ) : null}

                    {pendingImage?.uri ? (
                        <Pressable
                            onPress={onRemoveImage}
                            accessibilityRole="button"
                            accessibilityLabel="Remove attached photo"
                            hitSlop={6}
                            className="flex-row items-center gap-1.5 rounded-control border border-hairline-light px-1.5 py-1 dark:border-hairline-dark"
                        >
                            <Image
                                source={{ uri: pendingImage.uri }}
                                className="h-6 w-6 rounded-[4px]"
                                contentFit="cover"
                                accessibilityLabel="Attached photo preview"
                            />
                            <MaterialIcons name="close" size={14} color={iconColor} accessibilityElementsHidden />
                        </Pressable>
                    ) : null}
                </View>

                {voice ? (
                    <Pressable
                        onPress={voice.onPress}
                        accessibilityRole="button"
                        accessibilityLabel={voice.label}
                        hitSlop={8}
                    >
                        <Ionicons
                            name={voice.speaking ? 'volume-high-outline' : 'volume-mute-outline'}
                            size={21}
                            color={voice.speaking ? activeIconColor : iconColor}
                        />
                    </Pressable>
                ) : null}
            </View>

            <View style={{ height: 1, width: '100%', backgroundColor: dividerColor }} />

            <View className="px-4 pb-3 pt-3">
                <FooterActions
                    onGoDeeper={onGoDeeper}
                    onFinishEntry={onFinishEntry}
                    disabled={disabled}
                    canGoDeeper={canGoDeeper}
                    canFinish={canFinish}
                    isSaving={isSaving}
                    savingLabel={savingLabel}
                    isStreaming={isStreaming}
                    onStop={onStop}
                />
            </View>
        </View>
    );
}
