/**
 * Rosebud 5-slot bottom navigation bar:
 * `[Today | Explore | Center '+' FAB | Insights | History]`
 *
 * Opaque `#1E1E20` bar surface (`height: 60` + safe-area bottom, no top
 * hairline) with a protruding `56×56` `#DCDCDC` center `+` FAB (`#000000` ink)
 * that navigates to `/chat` on tap and opens `RadialMenu` on long-press.
 *
 * Layout note: equal-width slots use inline `flex: 1` (not NativeWind className).
 * AnimatedPressable often drops className flex, which piles every tab on the left.
 */

import { useColorScheme } from '@/hooks/theme/use-color-scheme';
import {
    EASE_LINEAR,
    EASE_STANDARD,
    MOTION_COLORS,
    SPRING_DETENT,
    triggerHaptic,
} from '@/constants/motion';
import { BLACKROSE_PALETTE } from '@/constants/theme';
import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import Animated, {
    useAnimatedProps,
    useAnimatedStyle,
    useReducedMotion,
    useSharedValue,
    withSpring,
    withTiming,
} from 'react-native-reanimated';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Svg, { Circle } from 'react-native-svg';
import { RadialMenu } from './radial-menu';

export type TabName = 'today' | 'explore' | 'entries' | 'insights' | 'settings';

export interface BottomNavProps {
    activeTab: TabName;
    onTabPress: (tab: TabName) => void;
    onFabPress?: () => void;
    /** Optional badge count displayed on the Insights tab (e.g. unread insights). */
    insightsBadgeCount?: number;
}

type TabIcon = keyof typeof Ionicons.glyphMap;

interface TabConfig {
    name: TabName;
    icon: TabIcon;
    activeIcon: TabIcon;
    /** Stable id for tests / analytics. */
    iconId: string;
    label: string;
}

/** Canonical tab list (settings lives in header; bar shows 4 tabs + center FAB). */
export const tabConfig: TabConfig[] = [
    { name: 'today', icon: 'sunny-outline', activeIcon: 'sunny', iconId: 'sun', label: 'Today' },
    { name: 'explore', icon: 'compass-outline', activeIcon: 'compass', iconId: 'compass', label: 'Explore' },
    { name: 'insights', icon: 'bulb-outline', activeIcon: 'bulb', iconId: 'lightbulb', label: 'Insights' },
    { name: 'entries', icon: 'book-outline', activeIcon: 'book', iconId: 'book-open', label: 'History' },
    { name: 'settings', icon: 'settings-outline', activeIcon: 'settings', iconId: 'gear', label: 'Settings' },
];

const LEFT_TABS: TabConfig[] = [tabConfig[0], tabConfig[1]];
const RIGHT_TABS: TabConfig[] = [tabConfig[2], tabConfig[3]];

const INACTIVE_DARK = '#6C6D6C';
const BAR_HEIGHT = 60;
const FAB_SIZE = 56;
const FAB_PROTRUSION = 14;
const RING_SVG_SIZE = 64;
const RING_STROKE_WIDTH = 2;
const RING_RADIUS = (RING_SVG_SIZE - RING_STROKE_WIDTH) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const LONG_PRESS_MS = 400;

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/**
 * Rosebud nav tab: 22px Ionicons glyph with a 4px gap above an 11px Medium
 * label. Supports an optional `#DCDCDC` circular badge (e.g. Insights unread count).
 */
function DockTab({
    tab,
    isActive,
    activeColor,
    inactiveColor,
    badgeCount,
    badgeBg,
    badgeTextColor,
    onPress,
}: {
    tab: TabConfig;
    isActive: boolean;
    activeColor: string;
    inactiveColor: string;
    badgeCount?: number;
    badgeBg: string;
    badgeTextColor: string;
    onPress: () => void;
}) {
    const scale = useSharedValue(1);
    const reducedMotion = useReducedMotion();
    const tint = isActive ? activeColor : inactiveColor;
    const showBadge = (badgeCount ?? 0) > 0;

    const animStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
    }));

    return (
        // Outer slot owns flex width. Animated child only scales — never owns flex.
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', height: BAR_HEIGHT }}>
            <Animated.View style={[animStyle, { alignItems: 'center', justifyContent: 'center' }]}>
                <Pressable
                    onPress={() => {
                        triggerHaptic('light');
                        onPress();
                    }}
                    onPressIn={() => {
                        if (!reducedMotion) {
                            scale.value = withSpring(0.94, SPRING_DETENT);
                        }
                    }}
                    onPressOut={() => {
                        if (!reducedMotion) {
                            scale.value = withSpring(1, SPRING_DETENT);
                        }
                    }}
                    accessibilityLabel={tab.label}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: isActive }}
                    style={{ alignItems: 'center', justifyContent: 'center' }}
                    hitSlop={6}
                >
                <View
                    style={{
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 4,
                    }}
                >
                    <View style={{ position: 'relative' }}>
                        <Ionicons
                            name={isActive ? tab.activeIcon : tab.icon}
                            size={22}
                            color={tint}
                        />
                        {showBadge && (
                            <View
                                testID={`bottom-nav-badge-${tab.name}`}
                                style={{
                                    position: 'absolute',
                                    top: -4,
                                    right: -8,
                                    minWidth: 16,
                                    height: 16,
                                    borderRadius: 8,
                                    paddingHorizontal: 4,
                                    backgroundColor: badgeBg,
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                <Text
                                    style={{
                                        color: badgeTextColor,
                                        fontSize: 10,
                                        fontFamily: 'PlusJakartaSansBold',
                                        lineHeight: 12,
                                    }}
                                >
                                    {(badgeCount ?? 0) > 99 ? '99+' : badgeCount}
                                </Text>
                            </View>
                        )}
                    </View>
                    <Text
                        style={{
                            color: tint,
                            fontSize: 11,
                            fontFamily: 'PlusJakartaSansMedium',
                            lineHeight: 13,
                        }}
                        numberOfLines={1}
                    >
                        {tab.label}
                    </Text>
                </View>
                </Pressable>
            </Animated.View>
        </View>
    );
}

/**
 * Rosebud center `+` FAB: 56×56 `#DCDCDC` circle protruding 14px above the
 * opaque `#1E1E20` bar edge with a bold `#000000` `+` icon (26px).
 * Tap navigates to `/chat` (or `onPress`); long-press opens `RadialMenu`.
 */
function CenterFab({
    anchorOffset,
    onPress,
}: {
    anchorOffset?: number;
    onPress?: () => void;
}) {
    const scale = useSharedValue(1);
    const ringOffset = useSharedValue(RING_CIRCUMFERENCE);
    const iconRotation = useSharedValue(0);
    const reducedMotion = useReducedMotion();
    const [radialVisible, setRadialVisible] = useState(false);
    const router = useRouter();
    const isDark = useColorScheme() === 'dark';
    const longPressFired = useRef(false);

    useEffect(() => {
        if (reducedMotion) {
            iconRotation.value = 0;
            return;
        }
        iconRotation.value = withSpring(radialVisible ? 45 : 0, SPRING_DETENT);
    }, [radialVisible, reducedMotion, iconRotation]);

    const fabScaleStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
    }));

    const iconAnimStyle = useAnimatedStyle(() => ({
        transform: [{ rotate: `${iconRotation.value}deg` }],
    }));

    const ringWrapperStyle = useAnimatedStyle(() => ({
        opacity: ringOffset.value >= RING_CIRCUMFERENCE - 0.5 ? 0 : 1,
    }));

    const animatedRingProps = useAnimatedProps(() => ({
        strokeDashoffset: ringOffset.value,
    }));

    const longPressGesture = useMemo(
        () =>
            Gesture.LongPress()
                .minDuration(LONG_PRESS_MS)
                .runOnJS(true)
                .onBegin(() => {
                    if (!reducedMotion) {
                        scale.value = withTiming(0.9, {
                            duration: 80,
                            easing: EASE_STANDARD,
                        });
                    }
                    ringOffset.value = withTiming(0, {
                        duration: LONG_PRESS_MS,
                        easing: EASE_LINEAR,
                    });
                })
                .onStart(() => {
                    longPressFired.current = true;
                    triggerHaptic('medium');
                    setRadialVisible(true);
                    if (!reducedMotion) {
                        scale.value = withSpring(1, SPRING_DETENT);
                    }
                })
                .onFinalize((_event, success) => {
                    if (!success) {
                        ringOffset.value = withTiming(RING_CIRCUMFERENCE, {
                            duration: 120,
                            easing: EASE_STANDARD,
                        });
                        if (!reducedMotion) {
                            scale.value = withSpring(1, SPRING_DETENT);
                        }
                    }
                }),
        [reducedMotion, ringOffset, scale]
    );

    const handleFabPress = useCallback(() => {
        if (longPressFired.current) {
            longPressFired.current = false;
            return;
        }
        triggerHaptic('medium');
        if (onPress) {
            onPress();
        } else {
            router.push('/chat');
        }
    }, [onPress, router]);

    const handleNavigate = (route: string, params?: Record<string, string>) => {
        triggerHaptic('medium');
        longPressFired.current = false;
        ringOffset.value = withTiming(RING_CIRCUMFERENCE, {
            duration: 120,
            easing: EASE_STANDARD,
        });
        if (!reducedMotion) {
            scale.value = withSpring(1, SPRING_DETENT);
        }
        setRadialVisible(false);
        if (params) {
            router.push({ pathname: route, params });
        } else {
            router.push(route);
        }
    };

    const handleCloseRadial = () => {
        longPressFired.current = false;
        ringOffset.value = withTiming(RING_CIRCUMFERENCE, {
            duration: 120,
            easing: EASE_STANDARD,
        });
        if (!reducedMotion) {
            scale.value = withSpring(1, SPRING_DETENT);
        }
        setRadialVisible(false);
    };

    const fillColor = isDark ? BLACKROSE_PALETTE.dark.accent : BLACKROSE_PALETTE.light.accent;
    const iconColor = isDark ? BLACKROSE_PALETTE.dark.onAccent : BLACKROSE_PALETTE.light.onAccent;
    const ringInset = -(RING_SVG_SIZE - FAB_SIZE) / 2;

    return (
        <View
            style={{
                flex: 1,
                height: BAR_HEIGHT,
                alignItems: 'center',
                justifyContent: 'flex-start',
                overflow: 'visible',
            }}
        >
            <GestureDetector gesture={longPressGesture}>
                <View
                    style={{
                        position: 'absolute',
                        top: -FAB_PROTRUSION,
                        width: FAB_SIZE,
                        height: FAB_SIZE,
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    <Animated.View
                        pointerEvents="none"
                        style={[
                            {
                                position: 'absolute',
                                top: ringInset,
                                left: ringInset,
                                width: RING_SVG_SIZE,
                                height: RING_SVG_SIZE,
                            },
                            ringWrapperStyle,
                        ]}
                    >
                        <View style={{ transform: [{ rotate: '-90deg' }] }}>
                            <Svg
                                width={RING_SVG_SIZE}
                                height={RING_SVG_SIZE}
                                viewBox={`0 0 ${RING_SVG_SIZE} ${RING_SVG_SIZE}`}
                            >
                                <AnimatedCircle
                                    cx={RING_SVG_SIZE / 2}
                                    cy={RING_SVG_SIZE / 2}
                                    r={RING_RADIUS}
                                    stroke={MOTION_COLORS.ink}
                                    strokeWidth={RING_STROKE_WIDTH}
                                    fill="none"
                                    strokeDasharray={RING_CIRCUMFERENCE}
                                    strokeLinecap="round"
                                    animatedProps={animatedRingProps}
                                />
                            </Svg>
                        </View>
                    </Animated.View>
                    <Animated.View style={fabScaleStyle}>
                        <Pressable
                            onPress={handleFabPress}
                            accessibilityLabel="Write new entry"
                            accessibilityRole="button"
                            testID="bottom-nav-fab"
                        >
                            <View
                                style={{
                                    width: FAB_SIZE,
                                    height: FAB_SIZE,
                                    borderRadius: FAB_SIZE / 2,
                                    backgroundColor: fillColor,
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    shadowColor: '#000000',
                                    shadowOffset: { width: 0, height: 4 },
                                    shadowOpacity: 0.35,
                                    shadowRadius: 8,
                                    elevation: 6,
                                }}
                            >
                                <Animated.View style={iconAnimStyle}>
                                    <Ionicons name="add" size={26} color={iconColor} />
                                </Animated.View>
                            </View>
                        </Pressable>
                    </Animated.View>
                    <RadialMenu
                        isVisible={radialVisible}
                        anchorOffset={anchorOffset}
                        onClose={handleCloseRadial}
                        onNavigate={handleNavigate}
                    />
                </View>
            </GestureDetector>
        </View>
    );
}

export function BottomNav({
    activeTab,
    onTabPress,
    onFabPress,
    insightsBadgeCount,
}: BottomNavProps) {
    const insets = useSafeAreaInsets();
    const isDark = useColorScheme() === 'dark';
    const [dockHeight, setDockHeight] = useState(0);

    const barBg = isDark ? BLACKROSE_PALETTE.dark.surface : BLACKROSE_PALETTE.light.surface;
    const activeColor = isDark ? BLACKROSE_PALETTE.dark.text : BLACKROSE_PALETTE.light.text;
    const inactiveColor = isDark ? INACTIVE_DARK : BLACKROSE_PALETTE.light.text2;
    const badgeBg = isDark ? BLACKROSE_PALETTE.dark.accent : BLACKROSE_PALETTE.light.accent;
    const badgeTextColor = isDark ? BLACKROSE_PALETTE.dark.onAccent : BLACKROSE_PALETTE.light.onAccent;

    const handleDockLayout = useCallback((height: number) => {
        const next = Math.round(height);
        setDockHeight((prev) => (prev === next ? prev : next));
    }, []);

    const handleTab = useCallback(
        (name: TabName) => {
            onTabPress(name);
        },
        [onTabPress]
    );

    return (
        <View
            pointerEvents="box-none"
            style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                zIndex: 30,
                backgroundColor: barBg,
                paddingBottom:
                    Platform.OS === 'android'
                        ? Math.max(insets.bottom, 52)
                        : Math.max(insets.bottom, 8),
                overflow: 'visible',
            }}
            onLayout={(event) => handleDockLayout(event.nativeEvent.layout.height)}
            testID="bottom-nav-dock"
        >
            <View
                style={{
                    height: BAR_HEIGHT,
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingHorizontal: 8,
                    overflow: 'visible',
                }}
            >
                {LEFT_TABS.map((tab) => (
                    <DockTab
                        key={tab.name}
                        tab={tab}
                        isActive={activeTab === tab.name}
                        activeColor={activeColor}
                        inactiveColor={inactiveColor}
                        badgeBg={badgeBg}
                        badgeTextColor={badgeTextColor}
                        onPress={() => handleTab(tab.name)}
                    />
                ))}

                <CenterFab
                    anchorOffset={dockHeight > 0 ? dockHeight + 16 : undefined}
                    onPress={onFabPress}
                />

                {RIGHT_TABS.map((tab) => (
                    <DockTab
                        key={tab.name}
                        tab={tab}
                        isActive={activeTab === tab.name}
                        activeColor={activeColor}
                        inactiveColor={inactiveColor}
                        badgeCount={tab.name === 'insights' ? insightsBadgeCount : undefined}
                        badgeBg={badgeBg}
                        badgeTextColor={badgeTextColor}
                        onPress={() => handleTab(tab.name)}
                    />
                ))}
            </View>
        </View>
    );
}
