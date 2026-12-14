/**
 * The companion's *work* for one turn — its reasoning and the tools it ran.
 *
 * Inline presentation (matches the reference transcript): one quiet summary
 * line in the flow, expandable into a hairline rail. Nothing here is a card:
 * the transcript stays prose, and the work reads as a margin note beside it.
 *
 * Visibility is the caller's decision. When the reader turns "Show thinking"
 * off, ChatMessage renders none of this — no summary line, no tool rows, no
 * reasoning — so the switch hides the whole layer, not just its detail.
 *
 * Shared by journal freeform chat and intention chat (one surface, rule 5).
 */

import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import Animated, {
    cancelAnimation,
    useAnimatedStyle,
    useReducedMotion,
    useSharedValue,
    withRepeat,
    withTiming,
} from 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { ToolStatusColors } from '@/constants/theme';
import { EASE_CYCLE, EASE_STANDARD, MOTION_COLORS } from '@/constants/motion';
import type { AgentToolCallSnapshot } from '@/services/ai/agentEvents';
import type { AgentStatusLine } from '@/features/chat/types';
import { TypingIndicator } from '@/components/ui/TypingIndicator';

interface AgentToolActivityProps {
    toolActivity: AgentToolCallSnapshot[];
    /**
     * The model's working status lines between tool batches ("Let me go dig
     * rather than guess. One sec."). Live-only: dropped once the reply commits.
     */
    statusLines?: AgentStatusLine[];
    /** The companion's reasoning for this turn, when the provider sent any. */
    reasoning?: string;
    /** Live turn: the rail opens itself so the work is watchable as it happens. */
    isStreaming?: boolean;
}

/** Newest status line only — a turn's earlier line is superseded, not stacked. */
function latestStatusLine(statusLines?: AgentStatusLine[]): AgentStatusLine | null {
    if (!statusLines?.length) return null;
    return statusLines.reduce((latest, line) => (line.round >= latest.round ? line : latest));
}

function statusIconColor(
    status: AgentToolCallSnapshot['status'],
    isDark: boolean
): string {
    switch (status) {
        case 'ok':
            return isDark ? ToolStatusColors.okDark : ToolStatusColors.okLight;
        case 'error':
            return isDark ? ToolStatusColors.errorDark : ToolStatusColors.errorLight;
        case 'refused':
            return isDark ? ToolStatusColors.warnDark : ToolStatusColors.warnLight;
        default:
            return isDark ? ToolStatusColors.idleDark : ToolStatusColors.idleLight;
    }
}

function statusIconName(
    status: AgentToolCallSnapshot['status']
): keyof typeof MaterialIcons.glyphMap {
    switch (status) {
        case 'ok':
            return 'check-circle';
        case 'error':
            return 'error-outline';
        case 'refused':
            return 'block';
        default:
            return 'radio-button-unchecked';
    }
}

function formatDuration(ms: number): string {
    if (ms < 1000) return `${Math.round(ms)}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
}

/** "Thought it through · Looked up 2 things · 1.4s" — only facts we actually have. */
function summarizeWork(tools: AgentToolCallSnapshot[], hasReasoning: boolean): string {
    const parts: string[] = [];
    if (hasReasoning) parts.push('Thought it through');
    if (tools.length > 0) {
        parts.push(`Looked up ${tools.length} ${tools.length === 1 ? 'thing' : 'things'}`);
    }
    const totalMs = tools.reduce((sum, call) => sum + (call.durationMs ?? 0), 0);
    if (totalMs > 0) parts.push(formatDuration(totalMs));
    return parts.join(' · ');
}

const STATUS_WORDS: Record<string, string> = {
    ok: 'done',
    error: 'failed',
    refused: 'skipped',
    running: 'working',
};

function statusWord(status: string): string {
    return STATUS_WORDS[status] ?? status;
}

function WorkingRailMark() {
    const reducedMotion = useReducedMotion();
    const opacity = useSharedValue(reducedMotion ? 0.55 : 0.25);

    useEffect(() => {
        if (reducedMotion) {
            cancelAnimation(opacity);
            opacity.value = 0.55;
            return;
        }
        opacity.value = 0.25;
        opacity.value = withRepeat(
            withTiming(0.85, { duration: 800, easing: EASE_CYCLE }),
            -1,
            true
        );
        return () => cancelAnimation(opacity);
    }, [opacity, reducedMotion]);

    const markStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
    }));

    return (
        <Animated.View style={markStyle}>
            <View
                style={{
                    width: 1.5,
                    height: 12,
                    borderRadius: 1,
                    backgroundColor: MOTION_COLORS.ai,
                }}
            />
        </Animated.View>
    );
}

function ToolRow({ call }: { call: AgentToolCallSnapshot }) {
    const [expanded, setExpanded] = useState(false);
    const isDark = useColorScheme() === 'dark';
    const reducedMotion = useReducedMotion();
    const iconColor = statusIconColor(call.status, isDark);
    const isRunning = call.status === 'running';
    const showExpand = call.status !== 'running' && Boolean(call.argsPreview || call.resultPreview);

    const railScaleY = useSharedValue(isRunning ? (reducedMotion ? 1 : 0) : 1);
    const railOpacity = useSharedValue(isRunning ? (reducedMotion ? 0.55 : 1) : 0.22);

    useEffect(() => {
        if (isRunning) {
            if (reducedMotion) {
                railScaleY.value = 1;
                railOpacity.value = withTiming(0.55, { duration: 120, easing: EASE_STANDARD });
                return;
            }
            railScaleY.value = withTiming(1, { duration: 180, easing: EASE_STANDARD });
            railOpacity.value = withTiming(1, { duration: 180, easing: EASE_STANDARD });
            return;
        }
        railScaleY.value = 1;
        railOpacity.value = withTiming(0.22, {
            duration: reducedMotion ? 120 : 180,
            easing: EASE_STANDARD,
        });
    }, [isRunning, railOpacity, railScaleY, reducedMotion]);

    const railStyle = useAnimatedStyle(() => ({
        opacity: railOpacity.value,
        transform: [{ scaleY: railScaleY.value }],
    }));

    return (
        <View
            accessibilityLabel={`${call.label}: ${statusWord(call.status)}`}
            style={{ position: 'relative', paddingLeft: 10 }}
        >
            <View
                pointerEvents="none"
                style={{
                    position: 'absolute',
                    left: 0,
                    top: 2,
                    bottom: 2,
                    width: 1.5,
                }}
            >
                <Animated.View style={railStyle}>
                    <View
                        style={{
                            width: 1.5,
                            height: '100%',
                            borderRadius: 1,
                            backgroundColor: MOTION_COLORS.ai,
                        }}
                    />
                </Animated.View>
            </View>
            <Pressable
                disabled={!showExpand}
                onPress={() => setExpanded((prev) => !prev)}
                accessibilityRole={showExpand ? 'button' : undefined}
                accessibilityLabel={showExpand ? `Expand ${call.label}` : call.label}
                className="flex-row items-center gap-2"
            >
                {!isRunning && (
                    <MaterialIcons
                        name={statusIconName(call.status)}
                        size={13}
                        color={iconColor}
                        accessibilityElementsHidden
                    />
                )}
                <Text
                    className="min-w-0 flex-1 text-[12px] text-text-secondary-light dark:text-text-secondary-dark"
                    numberOfLines={1}
                >
                    {call.label}
                </Text>
                {typeof call.durationMs === 'number' && call.status !== 'running' && (
                    <Text className="text-[11px] text-text-secondary-light dark:text-text-secondary-dark">
                        {formatDuration(call.durationMs)}
                    </Text>
                )}
                {showExpand && (
                    <MaterialIcons
                        name={expanded ? 'expand-less' : 'expand-more'}
                        size={14}
                        color={isDark ? ToolStatusColors.idleDark : ToolStatusColors.idleLight}
                        accessibilityElementsHidden
                    />
                )}
            </Pressable>
            {/* The query the tool ran stays on its own quiet line so the label
                never truncates to an ellipsis in the narrow companion column. */}
            {!!call.argsPreview && call.argsPreview !== '—' && (
                <Text
                    className="pl-[21px] text-[11px] text-text-secondary-light dark:text-text-secondary-dark"
                    numberOfLines={1}
                >
                    {call.argsPreview}
                </Text>
            )}
            {expanded && (
                <View className="mt-1 gap-1 pl-[21px]">
                    {!!call.argsPreview && call.argsPreview !== '—' && (
                        <Text className="text-[12px] text-text-secondary-light dark:text-text-secondary-dark">
                            Details: {call.argsPreview}
                        </Text>
                    )}
                    {!!call.resultPreview && (
                        <Text className="text-[12px] text-text-light dark:text-text-dark" numberOfLines={4}>
                            {call.resultPreview}
                        </Text>
                    )}
                </View>
            )}
        </View>
    );
}

export function AgentToolActivity({
    toolActivity,
    statusLines,
    reasoning,
    isStreaming = false,
}: AgentToolActivityProps) {
    // null = follow the turn's state; a boolean = the reader chose.
    const [expandedOverride, setExpandedOverride] = useState<boolean | null>(null);
    const isDark = useColorScheme() === 'dark';
    const secondaryColor = isDark ? ToolStatusColors.idleDark : ToolStatusColors.idleLight;

    const live = latestStatusLine(statusLines);
    const tools = toolActivity ?? [];
    const hasReasoning = Boolean(reasoning && reasoning.trim().length > 0);
    const anyRunning = tools.some((call) => call.status === 'running');
    const isWorking = isStreaming && (anyRunning || Boolean(live));
    const expanded = expandedOverride ?? (anyRunning || isStreaming);

    if (!isWorking && tools.length === 0 && !hasReasoning) return null;

    const summary = isWorking ? 'Working…' : summarizeWork(tools, hasReasoning);

    return (
        <View accessibilityLabel="What Blackrose checked" className="gap-1">
            <Pressable
                onPress={() => setExpandedOverride(!expanded)}
                accessibilityRole="button"
                accessibilityLabel={expanded ? 'Hide thinking' : 'Show thinking'}
                accessibilityState={{ expanded }}
                hitSlop={6}
                className="flex-row items-center gap-1.5 self-start py-0.5"
            >
                {isWorking ? (
                    <WorkingRailMark />
                ) : (
                    <MaterialIcons name="psychology" size={13} color={secondaryColor} accessibilityElementsHidden />
                )}
                <Text className="text-[12px] text-text-secondary-light dark:text-text-secondary-dark">
                    {summary}
                </Text>
                <MaterialIcons
                    name={expanded ? 'expand-less' : 'expand-more'}
                    size={14}
                    color={secondaryColor}
                    accessibilityElementsHidden
                />
            </Pressable>

            {expanded && (
                <View className="gap-2 pl-3">
                    {live && (
                        <Text
                            accessibilityLabel={`Working: ${live.text}`}
                            className="text-[12px] italic leading-5 text-text-secondary-light dark:text-text-secondary-dark"
                        >
                            {live.text}
                        </Text>
                    )}
                    {hasReasoning && (
                        <Text
                            accessibilityLabel="What Blackrose was thinking"
                            className="text-[13px] italic leading-5 text-bone-light dark:text-bone-dark"
                        >
                            {reasoning}
                        </Text>
                    )}
                    {tools.map((call) => (
                        <ToolRow key={call.toolCallId} call={call} />
                    ))}
                    {anyRunning && <TypingIndicator label="Thinking" sizeClassName="text-xs" />}
                </View>
            )}
        </View>
    );
}
