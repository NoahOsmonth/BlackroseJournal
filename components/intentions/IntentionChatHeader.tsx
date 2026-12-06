import React from 'react';
import { Pressable, Text, View } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ModelHeaderControl } from '@/components/ai/ModelHeaderControl';
import { RoseMark } from '@/components/ui/RoseMark';
import { BLACKROSE_PALETTE } from '@/constants/theme';

interface IntentionChatHeaderProps {
    personaName: string;
    onOpenPersona: () => void;
    onOpenDrafts: () => void;
    onClose: () => void;
    onOpenModelPicker?: () => void;
    modelPickerDisabled?: boolean;
    /** Whether the transcript shows the companion's reasoning + tool calls. */
    showThinking?: boolean;
    /** Flips the transcript's thinking/tool layer. Omit to hide the control. */
    onToggleThinking?: () => void;
}

/**
 * Check-in header, same skeleton as the journal chat header: back chevron,
 * small rose mark, serif sitting name, one trailing verb.
 */
export function IntentionChatHeader({
    personaName,
    onOpenPersona,
    onOpenDrafts,
    onClose,
    onOpenModelPicker,
    modelPickerDisabled = false,
    showThinking = true,
    onToggleThinking,
}: IntentionChatHeaderProps) {
    const isDark = useColorScheme() === 'dark';
    const markColor = isDark ? BLACKROSE_PALETTE.dark.accent : BLACKROSE_PALETTE.light.accent;
    const textColor = isDark ? '#E1E3DE' : BLACKROSE_PALETTE.light.text;
    const chevronColor = isDark ? '#9A9C98' : BLACKROSE_PALETTE.light.text2;
    const pillBorderColor = isDark ? '#323234' : '#D4D6D1';
    const pillBgColor = isDark ? '#1E1E20' : undefined;
    const thinkingOnColor = isDark ? BLACKROSE_PALETTE.dark.accent : BLACKROSE_PALETTE.light.accent;
    const thinkingOffColor = isDark ? BLACKROSE_PALETTE.dark.text2 : BLACKROSE_PALETTE.light.text2;

    return (
        <View
            className="overflow-hidden bg-background-light pb-2 pt-3 dark:bg-[#0A0C0A]"
            style={isDark ? { backgroundColor: '#0A0C0A' } : undefined}
        >
            <View className="flex-row items-center justify-between gap-3 px-4">
                <Pressable
                    onPress={onOpenPersona}
                    accessibilityRole="button"
                    accessibilityLabel="Choose persona"
                    className="min-w-0 shrink flex-row items-center gap-2"
                    style={{
                        height: 34,
                        borderRadius: 10,
                        borderWidth: 1,
                        borderColor: pillBorderColor,
                        paddingHorizontal: 10,
                    }}
                >
                    <View
                        testID="intention-chat-persona-badge"
                        className="h-5 w-5 items-center justify-center rounded-full"
                        style={{ backgroundColor: isDark ? '#1E1E20' : '#EFEFEF' }}
                    >
                        <RoseMark size={13} color={markColor} variant="bloom" />
                    </View>
                    <Text
                        className="shrink text-[14px]"
                        style={{ fontFamily: 'PlusJakartaSansSemiBold', color: textColor }}
                        numberOfLines={1}
                    >
                        {personaName}
                    </Text>
                    <MaterialIcons name="keyboard-arrow-down" size={16} color={chevronColor} />
                </Pressable>

                <View className="shrink-0 flex-row items-center gap-4">
                    <Pressable
                        onPress={onOpenDrafts}
                        accessibilityRole="button"
                        accessibilityLabel="Open drafts"
                        hitSlop={8}
                    >
                        <Text
                            className="text-[15px]"
                            style={{ fontFamily: 'PlusJakartaSansMedium', color: textColor }}
                        >
                            Drafts
                        </Text>
                    </Pressable>

                    <Pressable
                        onPress={onClose}
                        accessibilityRole="button"
                        accessibilityLabel="Close"
                        hitSlop={10}
                        className="h-8 w-8 items-center justify-center"
                    >
                        <MaterialIcons name="close" size={20} color={textColor} />
                    </Pressable>
                </View>
            </View>

            {/* Secondary control row: model picker + thinking toggle, aligned left
                with uniform compact pill height. */}
            <View className="flex-row items-center justify-start gap-2 px-4 pt-2">
                <View
                    className="items-center justify-center bg-surface-2-light"
                    style={{
                        height: 28,
                        borderRadius: 8,
                        backgroundColor: pillBgColor,
                        paddingHorizontal: 6,
                    }}
                >
                    <ModelHeaderControl
                        onPress={onOpenModelPicker}
                        disabled={modelPickerDisabled}
                    />
                </View>
                {onToggleThinking ? (
                    <Pressable
                        onPress={onToggleThinking}
                        accessibilityRole="switch"
                        accessibilityState={{ checked: showThinking }}
                        accessibilityLabel={showThinking
                            ? 'Hide thinking'
                            : 'Show thinking'}
                        hitSlop={8}
                        className="flex-row items-center justify-center gap-1 bg-surface-2-light px-2.5"
                        style={{
                            height: 28,
                            borderRadius: 8,
                            backgroundColor: pillBgColor,
                        }}
                    >
                        <MaterialIcons
                            name="psychology"
                            size={14}
                            color={showThinking ? thinkingOnColor : thinkingOffColor}
                            accessibilityElementsHidden
                        />
                        <Text
                            className="text-[11.5px]"
                            style={{
                                fontFamily: 'PlusJakartaSansMedium',
                                color: showThinking ? thinkingOnColor : thinkingOffColor,
                            }}
                            numberOfLines={1}
                        >
                            {showThinking ? 'Thinking' : 'Thinking off'}
                        </Text>
                    </Pressable>
                ) : null}
            </View>
        </View>
    );
}
