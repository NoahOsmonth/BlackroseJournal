import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Image } from 'expo-image';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { BLACKROSE_PALETTE } from '@/constants/theme';
import { journalPage } from './journalPage';
import { FooterActions } from '@/components/FooterActions';
import type { ChatImageAttachment } from '@/services/ai/chatImage';

interface ChatComposerBarProps {
    journal?: boolean;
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
    voice?: { disabled?: boolean; enabled: boolean; label: string; onPress: () => void; speaking?: boolean };
    /** Optional disclaimer centered above the utility icon row. */
    children?: React.ReactNode;
}

// Both writing fields live in their transcripts. Only actions remain pinned.
export function ChatComposerBar({
    journal = false,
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
    const colors = isDark ? BLACKROSE_PALETTE.dark : BLACKROSE_PALETTE.light;
    const page = journalPage(isDark);
    const iconColor = journal ? page.secondary : colors.accent;
    const activeIconColor = journal ? page.control : colors.roseMuted;
    const utility = journal ? 'items-center justify-center' : 'h-11 w-11 items-center justify-center active:opacity-60';
    const divider = journal ? page.rule : colors.hairlineSubtle;

    return (
        <View style={{ backgroundColor: journal ? page.paper : colors.bg, paddingHorizontal: 16, paddingBottom: 12, paddingTop: journal ? 0 : 6 }}>
            {children ? (
                <View className="items-center px-4 pb-1 pt-2">
                    {typeof children === 'string' ? (
                        <Text
                            className="text-center"
                            style={{
                                fontFamily: 'PlusJakartaSansRegular',
                                fontSize: 11.5,
                                color: colors.text2,
                            }}
                        >
                            {children}
                        </Text>
                    ) : (
                        children
                    )}
                </View>
            ) : null}

            <View style={{ marginBottom: journal ? 12 : 10, borderBottomWidth: 1, borderColor: divider }}>
                <View className="flex-row items-center justify-between" style={journal ? { height: 48, paddingHorizontal: 4 } : undefined}>
                    <View className="flex-row items-center" style={journal ? { gap: 16 } : undefined}>
                        {onMicPress ? (
                            <Pressable
                                onPress={onMicPress}
                                disabled={disabled}
                                accessibilityRole="button"
                                accessibilityLabel="Voice input"
                                hitSlop={journal ? 8 : undefined}
                                className={utility}
                                style={{ opacity: disabled ? 0.4 : 1 }}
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
                                hitSlop={journal ? 8 : undefined}
                                className={utility}
                                style={{ opacity: disabled || isPickingImage ? 0.4 : 1 }}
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
                            disabled={voice.disabled}
                            accessibilityState={{ disabled: !!voice.disabled }}
                            hitSlop={journal ? 8 : undefined}
                            className={utility}
                            style={{ opacity: voice.disabled && !journal ? 0.4 : 1 }}
                        >
                            <Ionicons
                                name={journal
                                    ? (voice.speaking ? 'volume-high-outline' : 'volume-mute-outline')
                                    : (voice.speaking ? 'stop-circle-outline' : voice.disabled || !voice.enabled ? 'volume-mute-outline' : 'volume-medium-outline')}
                                size={21}
                                color={voice.speaking ? activeIconColor : iconColor}
                            />
                        </Pressable>
                    ) : null}
                </View>
            </View>
            <View>
                <FooterActions
                    journal={journal}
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
