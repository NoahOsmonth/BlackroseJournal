import React, { useEffect, useRef, useState } from 'react';
import { StyleProp, Text, TextStyle } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { MOTION_COLORS } from '@/constants/motion';

export interface StreamingTextProps {
    text: string;
    active?: boolean;
    charIntervalMs?: number;
    charsPerTick?: number;
    reducedMotion?: boolean;
    showCursor?: boolean;
    cursorColor?: string;
    cursorTestID?: string;
    onComplete?: () => void;
    className?: string;
    style?: StyleProp<TextStyle>;
    testID?: string;
    accessibilityLabel?: string;
}

export const STREAMING_CURSOR_GLYPH = '▍';
export const DEFAULT_CHAR_INTERVAL_MS = 40;

export function resolveStreamingStep(_textLength: number, charsPerTick?: number): number {
    if (typeof charsPerTick === 'number' && charsPerTick >= 1) {
        return Math.floor(charsPerTick);
    }
    return 1;
}

export function StreamingText({
    text,
    active = true,
    charIntervalMs = DEFAULT_CHAR_INTERVAL_MS,
    charsPerTick,
    reducedMotion,
    showCursor = true,
    cursorColor = MOTION_COLORS.ai,
    cursorTestID,
    onComplete,
    className,
    style,
    testID,
    accessibilityLabel,
}: StreamingTextProps) {
    const systemReducedMotion = Boolean(useReducedMotion());
    const shouldReduceMotion = reducedMotion ?? systemReducedMotion;
    const onCompleteRef = useRef(onComplete);
    onCompleteRef.current = onComplete;

    const completedTextRef = useRef<string | null>(null);
    const [revealState, setRevealState] = useState<{
        sourceText: string;
        visibleLength: number;
        tick: number;
    }>(() => ({
        sourceText: text,
        visibleLength: !active ? 0 : shouldReduceMotion || text.length === 0 ? text.length : 0,
        tick: 0,
    }));

    const stepSize = resolveStreamingStep(text.length, charsPerTick);
    const currentVisibleLength =
        !active
            ? 0
            : shouldReduceMotion || text.length === 0
                ? text.length
                : revealState.sourceText === text
                    ? revealState.visibleLength
                    : 0;

    useEffect(() => {
        completedTextRef.current = null;
        if (!active) {
            setRevealState({ sourceText: text, visibleLength: 0, tick: 0 });
            return;
        }
        if (shouldReduceMotion || text.length === 0) {
            setRevealState({ sourceText: text, visibleLength: text.length, tick: 0 });
            return;
        }
        setRevealState({ sourceText: text, visibleLength: 0, tick: 0 });
    }, [active, shouldReduceMotion, text]);

    useEffect(() => {
        if (!active) return;
        if (revealState.sourceText !== text) return;
        if (currentVisibleLength < text.length) return;
        if (completedTextRef.current === text) return;
        completedTextRef.current = text;
        onCompleteRef.current?.();
    }, [active, currentVisibleLength, revealState.sourceText, text]);

    const isStreaming =
        active && !shouldReduceMotion && text.length > 0 && currentVisibleLength < text.length;

    useEffect(() => {
        if (!isStreaming) return;
        const interval = setInterval(() => {
            setRevealState((prev) => {
                const base = prev.sourceText === text ? prev.visibleLength : 0;
                const nextTick = prev.sourceText === text ? prev.tick + 1 : 1;
                return {
                    sourceText: text,
                    visibleLength: Math.min(text.length, base + stepSize),
                    tick: nextTick,
                };
            });
        }, charIntervalMs);

        return () => clearInterval(interval);
    }, [charIntervalMs, isStreaming, stepSize, text]);

    const visibleText = active ? text.slice(0, currentVisibleLength) : '';
    const settledText = isStreaming && visibleText.length > 1 ? visibleText.slice(0, -1) : visibleText;
    const leadingChar = isStreaming && visibleText.length > 1 ? visibleText.slice(-1) : '';
    const cursorOpacity = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(revealState.tick * 0.28));

    return (
        <Text
            testID={testID}
            className={className}
            style={style}
            accessibilityLabel={accessibilityLabel ?? text}
        >
            {settledText}
            {leadingChar ? <Text style={{ opacity: 0.72 }}>{leadingChar}</Text> : null}
            {isStreaming && showCursor ? (
                <Text
                    testID={cursorTestID}
                    style={{ color: cursorColor, opacity: cursorOpacity }}
                >
                    {STREAMING_CURSOR_GLYPH}
                </Text>
            ) : null}
        </Text>
    );
}
