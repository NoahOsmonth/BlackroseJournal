/**
 * Write-action menu for the dock's pencil.
 *
 * History: this was a literal radial *fan* (four pills placed on a 100px arc
 * around a 0-height container). On a phone the pills were 48–59px wide, so
 * every label wrapped to two or three lines, the items overlapped each other,
 * the dock and the journal cards behind them, and the dimmed scrim was clipped
 * to the pencil's own 44px box (2026-09-19 UX fix).
 *
 * The fix keeps the interaction (long-press the pencil → alternative write
 * actions rise out of the anchor) but replaces the geometry with a real layout:
 * a right-aligned stack of equal-width rows that grows upward out of the
 * pencil, measured against the dock so it can never cover the tabs.
 *
 * Rendered through a `Modal` so the scrim covers the whole screen and the stack
 * is positioned against the screen bottom rather than the pencil's tiny slot.
 */

import {
    EASE_STANDARD,
    MOTION_COLORS,
    SPRING_DETENT,
    SPRING_SETTLE,
} from '@/constants/motion';
import { useColorScheme } from '@/hooks/theme/use-color-scheme';
import { useThemeSettings } from '@/hooks/theme/useThemeSettings';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useReducedMotion,
    useSharedValue,
    withDelay,
    withSpring,
    withTiming,
} from 'react-native-reanimated';

type RadialIcon = keyof typeof MaterialIcons.glyphMap;

interface RadialOption {
    label: string;
    hint: string;
    icon: RadialIcon;
    route: string;
    params?: Record<string, string>;
}

interface RadialMenuProps {
    isVisible: boolean;
    onClose: () => void;
    onNavigate: (route: string, params?: Record<string, string>) => void;
    /**
     * Distance from the bottom of the screen to the bottom edge of the stack —
     * i.e. the dock height plus a breath of air. Measured by `BottomNav`; the
     * fallback keeps the stack clear of the dock if a layout pass is pending.
     */
    anchorOffset?: number;
}

interface RadialMenuItemProps {
    delay: number;
    iconColor: string;
    isVisible: boolean;
    onNavigate: RadialMenuProps['onNavigate'];
    option: RadialOption;
    originX: number;
    originY: number;
    reducedMotion: boolean;
}

/** Ordered by likelihood; the first row sits closest to the reading eye-line. */
const RADIAL_OPTIONS: RadialOption[] = [
    {
        label: 'New entry',
        hint: 'Open a blank journal entry',
        icon: 'edit',
        route: '/chat',
        params: { mode: 'new' },
    },
    {
        label: 'New check-in',
        hint: 'Start a morning or evening check-in',
        icon: 'menu-book',
        route: '/intentions/select',
    },
    {
        label: 'Ask',
        hint: 'Ask a question about your journal',
        icon: 'lightbulb',
        route: '/ask-rosebud',
    },
    {
        label: 'Memory',
        hint: 'See how your memories connect',
        icon: 'show-chart',
        route: '/memory-graph',
    },
];

const SCRIM_COLOR = '#0A0C0A';
const SCRIM_MAX_OPACITY = 0.76;
const SCRIM_ENTER_MS = 180;
const DISMISS_MS = 150;
const REDUCED_FADE_MS = 120;
const STAGGER_MS = 24;
/** How long the exit animation runs before the modal unmounts. */
const EXIT_MS = 160;
/** Equal-width rows so the stack reads as one menu, not four ragged pills. */
const ROW_WIDTH = 196;
const ROW_HEIGHT = 48;
/** Used until `BottomNav` has measured the dock on the first layout pass. */
const FALLBACK_ANCHOR_OFFSET = 76;

function RadialMenuItem({
    delay,
    iconColor,
    isVisible,
    onNavigate,
    option,
    originX,
    originY,
    reducedMotion,
}: RadialMenuItemProps) {
    const progress = useSharedValue(0);
    const focusScale = useSharedValue(1);
    const highlightOpacity = useSharedValue(0);

    useEffect(() => {
        if (isVisible) {
            if (reducedMotion) {
                progress.value = withTiming(1, {
                    duration: REDUCED_FADE_MS,
                    easing: EASE_STANDARD,
                });
            } else {
                progress.value = withDelay(delay, withSpring(1, SPRING_SETTLE));
            }
            return;
        }

        focusScale.value = 1;
        highlightOpacity.value = 0;
        progress.value = withTiming(0, {
            duration: reducedMotion ? REDUCED_FADE_MS : DISMISS_MS,
            easing: EASE_STANDARD,
        });
    }, [delay, focusScale, highlightOpacity, isVisible, progress, reducedMotion]);

    const setHighlighted = useCallback(
        (active: boolean) => {
            highlightOpacity.value = withTiming(active ? 1 : 0, {
                duration: 120,
                easing: EASE_STANDARD,
            });
            if (!reducedMotion) {
                focusScale.value = withSpring(active ? 1.06 : 1, SPRING_DETENT);
            }
        },
        [focusScale, highlightOpacity, reducedMotion]
    );

    const animatedStyle = useAnimatedStyle(() => {
        if (reducedMotion) {
            return {
                opacity: progress.value,
                transform: [{ translateX: 0 }, { translateY: 0 }, { scale: 1 }] as const,
            };
        }
        return {
            opacity: progress.value,
            transform: [
                { translateX: (1 - progress.value) * originX },
                { translateY: (1 - progress.value) * originY },
                { scale: (0.85 + progress.value * 0.15) * focusScale.value },
            ] as const,
        };
    });

    const highlightRingStyle = useAnimatedStyle(() => ({
        opacity: highlightOpacity.value,
    }));

    return (
        <Animated.View style={[styles.rowPressable, animatedStyle]}>
            <Pressable
                onPress={() => onNavigate(option.route, option.params)}
                onPressIn={() => setHighlighted(true)}
                onPressOut={() => setHighlighted(false)}
                onHoverIn={() => setHighlighted(true)}
                onHoverOut={() => setHighlighted(false)}
                onFocus={() => setHighlighted(true)}
                onBlur={() => setHighlighted(false)}
                style={styles.rowFill}
                accessibilityRole="button"
                accessibilityLabel={option.label}
                accessibilityHint={option.hint}
                hitSlop={4}
            >
                <View
                    className="flex-1 flex-row items-center gap-3 rounded-control border border-hairline-light bg-surface-light px-4 dark:border-hairline-dark dark:bg-surface-dark"
                    style={styles.rowSurface}
                >
                    <MaterialIcons name={option.icon} size={19} color={iconColor} />
                    <Text
                        className="text-[15px] leading-[20px] text-text-light dark:text-text-dark"
                        numberOfLines={1}
                        // Menu labels never wrap or truncate: the row is sized for
                        // the longest label.
                        allowFontScaling={false}
                    >
                        {option.label}
                    </Text>
                    <Animated.View
                        pointerEvents="none"
                        style={[StyleSheet.absoluteFill, highlightRingStyle]}
                    >
                        <View
                            className="flex-1 rounded-control"
                            style={styles.highlightRing}
                        />
                    </Animated.View>
                </View>
            </Pressable>
        </Animated.View>
    );
}

export function RadialMenu({ isVisible, onClose, onNavigate, anchorOffset }: RadialMenuProps) {
    // Kept mounted for one exit animation after the parent says "hidden", so the
    // rows collapse instead of vanishing.
    const [mounted, setMounted] = useState(isVisible);
    const backdropOpacity = useSharedValue(0);
    const reducedMotion = useReducedMotion();
    const onCloseRef = useRef(onClose);
    onCloseRef.current = onClose;
    // Touch detail: lifting the finger that opened the menu is retargeted by the
    // browser into a `click` on the scrim, which used to shut the menu the
    // instant the finger moved off the pencil. Dismissal therefore requires a
    // press that *started on the scrim*; a press that began on the pencil (or a
    // synthetic click with no pointerdown) leaves the menu alone. A flag, not a
    // timestamp — same-millisecond presses must not read as "before opening".
    const scrimPressStarted = useRef(false);

    const isDark = useColorScheme() === 'dark';
    const { colorTheme } = useThemeSettings();
    const iconColor = isDark ? colorTheme.colors.accentDark : colorTheme.colors.accentLight;

    useEffect(() => {
        if (isVisible) {
            scrimPressStarted.current = false;
            setMounted(true);
            backdropOpacity.value = withTiming(SCRIM_MAX_OPACITY, {
                duration: reducedMotion ? REDUCED_FADE_MS : SCRIM_ENTER_MS,
                easing: EASE_STANDARD,
            });
            return;
        }

        backdropOpacity.value = withTiming(0, {
            duration: reducedMotion ? REDUCED_FADE_MS : DISMISS_MS,
            easing: EASE_STANDARD,
        });
        if (!mounted) return;

        const timeout = setTimeout(() => {
            setMounted(false);
            // Re-arms the parent's tap handling once the collapse has played.
            onCloseRef.current();
        }, reducedMotion ? REDUCED_FADE_MS + 10 : EXIT_MS);
        return () => clearTimeout(timeout);
    }, [backdropOpacity, isVisible, mounted, reducedMotion]);

    const backdropStyle = useAnimatedStyle(() => ({
        opacity: backdropOpacity.value,
    }));

    const bottom = anchorOffset ?? FALLBACK_ANCHOR_OFFSET;

    return (
        <Modal
            visible={mounted}
            transparent
            animationType="none"
            onRequestClose={onClose}
            statusBarTranslucent
        >
            <View
                style={StyleSheet.absoluteFill}
                pointerEvents={isVisible ? 'auto' : 'none'}
                // Scrim included on purpose: everything outside the menu is what
                // assistive tech should ignore while it is open.
                accessibilityViewIsModal
            >
                {/* Scrim: dims the whole app (not just the dock) and dismisses. */}
                <Animated.View
                    style={[
                        StyleSheet.absoluteFill,
                        { backgroundColor: SCRIM_COLOR },
                        backdropStyle,
                    ]}
                />
                <Pressable
                    onPointerDown={() => {
                        scrimPressStarted.current = true;
                    }}
                    onPress={() => {
                        if (!scrimPressStarted.current) return;
                        scrimPressStarted.current = false;
                        onClose();
                    }}
                    style={StyleSheet.absoluteFill}
                    accessibilityLabel="Close write actions"
                    accessibilityRole="button"
                />
                <View
                    style={[styles.anchor, { bottom }]}
                    pointerEvents="box-none"
                    testID="write-actions-anchor"
                >
                    {RADIAL_OPTIONS.map((option, index) => {
                        const distanceFromFab = RADIAL_OPTIONS.length - 1 - index;
                        return (
                            <RadialMenuItem
                                key={option.label}
                                delay={distanceFromFab * STAGGER_MS}
                                iconColor={iconColor}
                                isVisible={isVisible}
                                onNavigate={onNavigate}
                                option={option}
                                originX={-20}
                                originY={24 + distanceFromFab * 18}
                                reducedMotion={reducedMotion}
                            />
                        );
                    })}
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    anchor: {
        position: 'absolute',
        right: 16,
        alignItems: 'flex-end',
        gap: 8,
    },
    rowPressable: {
        width: ROW_WIDTH,
        height: ROW_HEIGHT,
    },
    rowFill: {
        flex: 1,
    },
    rowSurface: {
        boxShadow: '0 6px 18px rgba(0, 0, 0, 0.28)',
    },
    highlightRing: {
        borderWidth: 1,
        borderColor: MOTION_COLORS.primary,
    },
});
