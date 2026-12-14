import fs from 'fs';
import path from 'path';
import React from 'react';
import { Platform, StyleSheet } from 'react-native';
import { render } from '@testing-library/react-native';
import type { ReactTestInstance } from 'react-test-renderer';

import { TodayRitualCards } from '@/components/today/TodayRitualCards';
import { MyIntentionsSection } from '@/components/today/MyIntentionsSection';
import { WeeklySeriesCard } from '@/components/today/WeeklySeriesCard';
import { BottomNav } from '@/components/journal/BottomNav';
import { IntentionChatHeader } from '@/components/intentions/IntentionChatHeader';
import TodayScreen from '@/app/(tabs)/today';
import type { Intention } from '@/services/intentions/intentionsStorage.types';

const mockInsets = { top: 0, bottom: 0, left: 0, right: 0 };

jest.mock('react-native-safe-area-context', () => {
    const ReactActual = require('react');
    const { View } = require('react-native');
    return {
        useSafeAreaInsets: () => mockInsets,
        SafeAreaView: ({ children, ...props }: { children?: React.ReactNode }) =>
            ReactActual.createElement(View, props, children),
    };
});

jest.mock('@expo/vector-icons/Ionicons', () => () => null);
jest.mock('@expo/vector-icons/MaterialIcons', () => () => null);
jest.mock('@expo/vector-icons', () => ({
    Ionicons: () => null,
    MaterialIcons: () => null,
}));

jest.mock('expo-router', () => ({
    useRouter: () => ({ push: jest.fn(), replace: jest.fn(), back: jest.fn() }),
}));

jest.mock('@react-navigation/native', () => ({
    useFocusEffect: jest.fn(),
}));

jest.mock('expo-haptics', () => ({
    impactAsync: jest.fn(),
    notificationAsync: jest.fn(),
    selectionAsync: jest.fn(),
    ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy' },
    NotificationFeedbackType: { Success: 'success', Warning: 'warning', Error: 'error' },
}));

jest.mock('react-native-gesture-handler', () => {
    const ReactActual = require('react');
    const { View } = require('react-native');
    const makeGesture = () => {
        const chain: Record<string, unknown> = {};
        for (const method of ['minDuration', 'runOnJS', 'onBegin', 'onStart', 'onFinalize', 'onEnd']) {
            chain[method] = () => chain;
        }
        return chain;
    };
    return {
        GestureDetector: ({ children }: { children?: React.ReactNode }) =>
            ReactActual.createElement(View, null, children),
        Gesture: {
            LongPress: makeGesture,
            Tap: makeGesture,
        },
    };
});

jest.mock('@/components/journal/radial-menu', () => ({
    RadialMenu: () => null,
}));

jest.mock('@/hooks/theme/use-color-scheme', () => ({
    useColorScheme: () => 'dark',
}));

jest.mock('@/hooks/use-color-scheme', () => ({
    useColorScheme: () => 'dark',
}));

jest.mock('@/hooks/settings/useActiveModelContext', () => ({
    useActiveModelContext: () => ({
        context: {
            model: 'tencent/hy3:free',
            contextWindow: 262_000,
            source: 'api',
            providerSource: 'custom',
        },
        error: null,
        isLoading: false,
        refresh: jest.fn(),
    }),
}));

jest.mock('@/hooks/intentions/useIntentionCheckIns', () => ({
    useIntentionCheckIns: () => ({
        completed: [],
        drafts: [],
        refresh: jest.fn(),
        isLoading: false,
    }),
}));

jest.mock('@/hooks/intentions/useIntentions', () => ({
    useIntentions: () => ({
        activeIntentions: [],
        refresh: jest.fn(),
        isLoading: false,
    }),
}));

jest.mock('@/hooks/journal/useJournalEntries', () => ({
    useJournalEntries: () => ({
        completed: [],
        drafts: [],
        refresh: jest.fn(),
        isLoading: false,
    }),
}));

jest.mock('@/hooks/navigation/useHeaderActions', () => ({
    useHeaderActions: () => ({
        openStreakView: jest.fn(),
        openSettings: jest.fn(),
    }),
}));

jest.mock('@/hooks/navigation/useTabNavigation', () => ({
    useTabNavigation: () => ({
        goToTab: jest.fn(),
    }),
}));

jest.mock('@/hooks/saved-insights/useSavedInsights', () => ({
    useSavedInsights: () => ({
        add: jest.fn(),
        isLoading: false,
    }),
}));

jest.mock('@/hooks/today/useSelectedDay', () => ({
    useSelectedDay: () => ({
        selectedDay: { dayIndex: 0, date: new Date('2026-12-13T10:00:00Z') },
        weekDays: [
            { dayIndex: 0, label: 'Su', dayNumber: 13, date: new Date('2026-12-13T10:00:00Z'), isToday: true },
        ],
        selectDay: jest.fn(),
    }),
}));

jest.mock('@/components/navigation', () => ({
    AppHeader: () => null,
}));

jest.mock('@/components/system/CrashReportBanner', () => ({
    CrashReportBanner: () => null,
}));

jest.mock('@/components/today/WeekCalendarStrip', () => ({
    WeekCalendarStrip: () => null,
}));

jest.mock('@/components/ui/SpatialView', () => {
    const ReactActual = require('react');
    const { View } = require('react-native');
    return {
        SpatialView: ({ children }: { children?: React.ReactNode }) =>
            ReactActual.createElement(View, null, children),
    };
});

jest.mock('@/components/ui/RevealItem', () => {
    const ReactActual = require('react');
    const { View } = require('react-native');
    return {
        RevealItem: ({ children }: { children?: React.ReactNode }) =>
            ReactActual.createElement(View, null, children),
    };
});

jest.mock('@/components/ui/useScrollReveal', () => ({
    useScrollReveal: () => ({
        scrollY: { value: 0 },
        onScroll: jest.fn(),
    }),
}));

const readRepoFile = (...segments: string[]): string =>
    fs.readFileSync(path.join(process.cwd(), ...segments), 'utf-8');

function flatStyle(node: ReactTestInstance | null | undefined): Record<string, unknown> {
    if (!node) return {};
    return (StyleSheet.flatten(node.props.style) as Record<string, unknown>) ?? {};
}

function findAncestor(
    node: ReactTestInstance,
    predicate: (candidate: ReactTestInstance) => boolean,
): ReactTestInstance | null {
    let curr = node.parent;
    while (curr) {
        if (predicate(curr)) return curr;
        curr = curr.parent;
    }
    return null;
}

describe('Today Rosebud Parity Regression Suite', () => {
    describe('1. TodayRitualCards invariants', () => {
        it('renders outer row container with full width and horizontal padding >= 12', () => {
            const { getByTestId } = render(
                <TodayRitualCards onMorningPress={jest.fn()} onEveningPress={jest.fn()} />,
            );

            const outer = getByTestId('today-ritual-cards');
            const style = flatStyle(outer);
            expect(style.width).toBe('100%');
            expect(style.flexDirection).toBe('row');
            expect(Number(style.paddingHorizontal)).toBeGreaterThanOrEqual(12);
        });

        it('keeps flex: 1 on a plain View wrapper, minHeight >= 220, borderRadius >= 14, and Pressable paddingVertical >= 16', () => {
            const { getByTestId } = render(
                <TodayRitualCards onMorningPress={jest.fn()} onEveningPress={jest.fn()} />,
            );

            for (const testId of ['today-ritual-morning', 'today-ritual-evening']) {
                const pressable = getByTestId(testId);
                const pressableStyle = flatStyle(pressable);
                expect(Number(pressableStyle.paddingVertical)).toBeGreaterThanOrEqual(16);

                const animatedCard = findAncestor(pressable, (n) => {
                    const s = flatStyle(n);
                    return typeof s.minHeight === 'number' && typeof s.borderRadius === 'number';
                });
                expect(animatedCard).not.toBeNull();
                const cardStyle = flatStyle(animatedCard);
                expect(Number(cardStyle.minHeight)).toBeGreaterThanOrEqual(220);
                expect(cardStyle.height).toBeUndefined();
                expect(Number(cardStyle.borderRadius)).toBeGreaterThanOrEqual(14);
                expect(cardStyle.flex).toBeUndefined();

                const plainFlexWrapper = findAncestor(animatedCard!, (n) => {
                    const s = flatStyle(n);
                    return s.flex === 1 && n.type === 'View';
                });
                expect(plainFlexWrapper).not.toBeNull();
            }
        });

        it('renders Morning Intention and Evening Reflection titles and subtitles cleanly', () => {
            const { getByText } = render(
                <TodayRitualCards onMorningPress={jest.fn()} onEveningPress={jest.fn()} />,
            );

            expect(getByText('Morning\nIntention')).toBeTruthy();
            expect(getByText('Start your day')).toBeTruthy();
            expect(getByText('Evening\nReflection')).toBeTruthy();
            expect(getByText('Reflect and unwind')).toBeTruthy();
        });
    });

    describe('2. MyIntentionsSection invariants', () => {
        const sampleIntentions: Intention[] = [
            {
                id: 'int-1',
                title: 'Build my own product',
                description: 'Launch an independent product',
                area: 'career',
                createdAt: 1764547200000,
                updatedAt: 1764547200000,
                isArchived: false,
            },
        ];

        it('enforces paddingHorizontal >= 12 on a plain View inside my-intentions-section', () => {
            const { getByTestId } = render(
                <MyIntentionsSection
                    intentions={sampleIntentions}
                    onAdd={jest.fn()}
                    onSelect={jest.fn()}
                />,
            );

            const section = getByTestId('my-intentions-section');
            const paddedPlainView = section.findAll((node) => {
                if (node.type !== 'View') return false;
                const s = flatStyle(node);
                return typeof s.paddingHorizontal === 'number' && s.paddingHorizontal >= 12;
            });
            expect(paddedPlainView.length).toBeGreaterThan(0);
        });

        it('wraps each intention card in a plain View with flex: 1 and enforces borderRadius >= 14', () => {
            const { getByTestId } = render(
                <MyIntentionsSection
                    intentions={sampleIntentions}
                    onAdd={jest.fn()}
                    onSelect={jest.fn()}
                />,
            );

            const cardPressable = getByTestId('intention-card-int-1');
            const animatedCard = findAncestor(cardPressable, (n) => {
                const s = flatStyle(n);
                return typeof s.borderRadius === 'number';
            });
            expect(animatedCard).not.toBeNull();
            const cardStyle = flatStyle(animatedCard);
            expect(Number(cardStyle.borderRadius)).toBeGreaterThanOrEqual(14);
            expect(cardStyle.flex).toBeUndefined();

            const plainFlexWrapper = findAncestor(animatedCard!, (n) => {
                const s = flatStyle(n);
                return s.flex === 1 && n.type === 'View';
            });
            expect(plainFlexWrapper).not.toBeNull();
        });
    });

    describe('3. WeeklySeriesCard & TodayScreen ScrollView invariants', () => {
        it('enforces weekly-series-section paddingHorizontal >= 12 and weekly-series-card borderRadius >= 14', () => {
            const { getByTestId } = render(
                <WeeklySeriesCard onPress={jest.fn()} onBookmark={jest.fn()} />,
            );

            const section = getByTestId('weekly-series-section');
            expect(Number(flatStyle(section).paddingHorizontal)).toBeGreaterThanOrEqual(12);

            const card = getByTestId('weekly-series-card');
            expect(Number(flatStyle(card).borderRadius)).toBeGreaterThanOrEqual(14);
        });

        it('renders weekly-series-bookmark with Add bookmark, lineHeight, and flexDirection row on a plain View inside Pressable', () => {
            const { getByTestId, getByText } = render(
                <WeeklySeriesCard onPress={jest.fn()} onBookmark={jest.fn()} />,
            );

            const bookmarkPressable = getByTestId('weekly-series-bookmark');
            const label = getByText('Add bookmark');
            expect(label).toBeTruthy();
            expect(Number(flatStyle(label).lineHeight)).toBeGreaterThan(0);

            const rowView = bookmarkPressable.findAll((node) => {
                if (node.type !== 'View') return false;
                return flatStyle(node).flexDirection === 'row';
            });
            expect(rowView.length).toBeGreaterThan(0);
        });

        it('reserves >= 120 paddingBottom on Android ScrollView in app/(tabs)/today.tsx', () => {
            const originalOs = Platform.OS;
            Object.defineProperty(Platform, 'OS', { value: 'android', configurable: true });
            mockInsets.bottom = 0;

            try {
                const { UNSAFE_root } = render(<TodayScreen />);
                const scrollViews = UNSAFE_root.findAll((node) => {
                    const s = node.props?.contentContainerStyle;
                    return s && typeof s === 'object' && 'paddingBottom' in s;
                });
                expect(scrollViews.length).toBeGreaterThan(0);
                const paddingBottom = Number(scrollViews[0].props.contentContainerStyle.paddingBottom);
                expect(paddingBottom).toBeGreaterThanOrEqual(120);
            } finally {
                Object.defineProperty(Platform, 'OS', { value: originalOs, configurable: true });
            }

            const source = readRepoFile('app', '(tabs)', 'today.tsx');
            expect(source).toContain("Platform.OS === 'android'");
            expect(source).toMatch(/Math\.max\(insets\.bottom,\s*(?:48|5[0-9]|[6-9]\d)\)/);
        });
    });

    describe('4. BottomNav Android paddingBottom invariants', () => {
        it('enforces >= 48 paddingBottom on Android even when insets.bottom === 0', () => {
            const originalOs = Platform.OS;
            Object.defineProperty(Platform, 'OS', { value: 'android', configurable: true });

            try {
                mockInsets.bottom = 0;
                const { getByTestId, rerender } = render(
                    <BottomNav activeTab="today" onTabPress={jest.fn()} />,
                );
                const dockZero = getByTestId('bottom-nav-dock');
                expect(Number(flatStyle(dockZero).paddingBottom)).toBeGreaterThanOrEqual(48);

                mockInsets.bottom = 64;
                rerender(<BottomNav activeTab="today" onTabPress={jest.fn()} />);
                const dockTall = getByTestId('bottom-nav-dock');
                expect(Number(flatStyle(dockTall).paddingBottom)).toBe(64);
            } finally {
                mockInsets.bottom = 0;
                Object.defineProperty(Platform, 'OS', { value: originalOs, configurable: true });
            }

            const source = readRepoFile('components', 'journal', 'BottomNav.tsx');
            expect(source).toContain("Platform.OS === 'android'");
            expect(source).toMatch(/Math\.max\(insets\.bottom,\s*(?:48|49|5[0-9]|[6-9]\d)\)/);
        });
    });

    describe('5. IntentionChatHeader double-border guard', () => {
        it('does not wrap ModelHeaderControl in a double-bordered container with borderRadius 8 / #1E1E20', () => {
            const source = readRepoFile('components', 'intentions', 'IntentionChatHeader.tsx');
            const modelIdx = source.indexOf('<ModelHeaderControl');
            expect(modelIdx).toBeGreaterThan(-1);

            const beforeModel = source.slice(Math.max(0, modelIdx - 220), modelIdx);
            expect(beforeModel).not.toContain('borderRadius: 8');
            expect(beforeModel).not.toContain("backgroundColor: '#1E1E20'");
            expect(beforeModel).not.toContain('borderWidth: 1');

            const { getByLabelText } = render(
                <IntentionChatHeader
                    personaName="Blackrose"
                    onOpenPersona={jest.fn()}
                    onOpenDrafts={jest.fn()}
                    onClose={jest.fn()}
                    onOpenModelPicker={jest.fn()}
                />,
            );
            const modelButton = getByLabelText(/AI:/i);
            const parentStyle = flatStyle(modelButton.parent);
            expect(parentStyle.borderRadius).not.toBe(8);
            expect(parentStyle.backgroundColor).not.toBe('#1E1E20');
        });
    });

    describe('6. NativeWind Animated.View Android style-drop guard', () => {
        it('ensures no Animated.View in Today cards mixes static style arrays or flex: 1 alongside an animated style', () => {
            const filesToCheck = [
                ['components', 'today', 'TodayRitualCards.tsx'],
                ['components', 'today', 'MyIntentionsSection.tsx'],
                ['components', 'today', 'WeeklySeriesCard.tsx'],
            ];

            for (const segments of filesToCheck) {
                const source = readRepoFile(...segments);
                const animatedViewBlocks = source.match(/<Animated\.View[\s\S]*?>/g) ?? [];
                expect(animatedViewBlocks.length).toBeGreaterThan(0);

                for (const block of animatedViewBlocks) {
                    expect(block).not.toMatch(/\bflex\s*:\s*1\b/);
                    expect(block).not.toMatch(/style=\{\s*\[/);
                }
            }
        });
    });
});
