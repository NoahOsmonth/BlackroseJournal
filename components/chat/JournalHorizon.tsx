import React, { memo, useId, useState } from 'react';
import { Text, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { journalPage } from './journalPage';

const stars = [
    [160, 5, 0.82], [180, 39, 0.8], [181, 17, 1.25], [190, 34, 0.6],
    [200, 10, 0.75], [211, 31, 0.84], [233, 15, 0.65], [275, 6, 0.7],
    [282, 30, 0.9], [292, 12, 0.66], [309, 21, 0.75], [327, 8, 1],
    [300, 4, 0.65], [339, 12, 0.5],
];
const fir = 'M310 76V29l-5 16 2-1-5 10 4-1-7 12 7-2-7 9h10v4h2v-4h11l-7-11 6 2-8-12 5 2-6-10 3 1Z';

export const JournalRose = memo(function JournalRose({ color }: { color: string }) {
    return (
        <Svg width={26} height={26} viewBox="0 0 32 32" fill="none" accessible={false}>
            <G stroke={color} strokeWidth={1.35} strokeLinecap="round" strokeLinejoin="round">
                <Path d="M8 6Q14-1 21 5q8-1 8 9 4 8-5 11-3 8-13 3Q1 28 3 19-1 10 8 6Z" />
                <Path d="M8 6c-3 8 9 7 10 16M21 5c7 6-5 9-6 15M29 14c-5-3-13 2-13 7M24 25c2-4-2-8-8-9M11 28c7-1 5-10 3-13M3 19c7 8 12-2 12-2M10 12c0-5 7-7 11-3m-8 1c2-2 6 0 4 3" />
            </G>
        </Svg>
    );
});

// The page stays narrow on large screens. Reveal more scenery on the sides
// instead of stretching the sun or scaling the landscape to tablet height.
function River({ night, width }: { night: boolean; width: number }) {
    const scale = Math.max(1, Math.min(width, 448)) / 390;
    const span = Math.max(390, width / scale);
    const left = (345 - span) / 2;
    const sky = 'river' + useId().replace(/[^a-zA-Z0-9]/g, '');
    const c = journalPage(night);
    return (
        <Svg width="100%" height={Math.round(101 * scale)} viewBox={`${left} 0 ${span} 101`}
            preserveAspectRatio="none" fill="none" accessible={false}>
            <Defs>
                <LinearGradient id={sky + 'Mist'} x1="0%" y1="0%" x2="0%" y2="100%">
                    <Stop offset="0" stopColor={c.paper} stopOpacity={0} />
                    <Stop offset="0.19" stopColor={c.paper} stopOpacity={0.1} />
                    <Stop offset="0.47" stopColor={c.paper} stopOpacity={0.64} />
                    <Stop offset="0.68" stopColor={c.paper} stopOpacity={0.94} />
                    <Stop offset="0.79" stopColor={c.paper} />
                </LinearGradient>
            </Defs>
            {night ? (
                <>
                    <Defs>
                        <LinearGradient id={sky} x1="0%" y1="0%" x2="0%" y2="100%">
                            <Stop offset="0.19" stopColor={c.paper} />
                            <Stop offset="0.53" stopColor="#1B2B40" />
                            <Stop offset="0.82" stopColor="#34465B" />
                        </LinearGradient>
                    </Defs>
                    <Rect x={left} width={span} height={89} fill={`url(#${sky})`} />
                    <G fill="#EFDCB1">
                        {stars.map(([x, y, r]) => <Circle key={x} cx={x} cy={y} r={r} />)}
                        <Path d="M195 17q.35 4.1 3.8 4.4-3.45.4-3.8 4.5-.4-4.1-3.8-4.5 3.4-.3 3.8-4.4ZM294 14q.2 3 3 3.5-2.8.3-3 3.4-.2-3.1-3-3.4 2.8-.5 3-3.5ZM226 5q.4 2.1 2.2 2.6-1.8.3-2.2 2.6-.3-2.3-2.2-2.6 1.9-.5 2.2-2.6Z" />
                    </G>
                    <Circle cx={259} cy={21} r={21} fill="#EFC688" opacity={0.038} />
                    <Circle cx={259} cy={21} r={17} fill="#EFC688" opacity={0.07} />
                    <Path d="M263 7a14 14 0 1 0 10 20A14 14 0 0 1 263 7Z" fill="#FFE4A8" />
                </>
            ) : (
                <>
                    <Circle cx={260} cy={27} r={17} fill="#D98260" />
                    <Path d="M194 28q5-2 9 3 1-6 7-7M220 19q3-1 6 2 0-3 4-4M178 36q3-1 6 2 0-3 4-4"
                        stroke={c.near} strokeWidth={1.2} strokeLinecap="round" />
                </>
            )}
            <Path d="M-2200 39 -645 34 -460 46 -310 18 -257 31 -230 16 -186 33 -150 24 -111 41 -78 45 -56 55 -27 63 0 76 12 73 29 70 44 68 57 69 73 65 86 65 103 62 129 64 135 61 157 56 162 53 182 54 196 46 211 43 228 34 237 37 249 31 256 34 273 38 291 33 295 34 307 29 323 28 345 18 372 13 388 22 413 20 449 38 466 30 489 40 526 45 556 37 621 42 718 12 900 41 2500 29V89H-2200Z" fill={c.ridge} />
            <Path d="M-2200 54 -660 68 -380 48 -284 33 -248 51 -201 37 -156 56 -97 44 -69 59 -42 57 -12 68 66 77 114 67 161 66 177 63 207 59 219 54 248 53 259 47 279 50 302 41 313 40 329 33 345 32 375 27 425 47 454 44 495 52 567 50 681 23 755 61 904 51 2500 52V89H-2200Z" fill={c.hill} />
            <Path d="M-2200 101V68L-680 47 -564 79 -287 55 -149 72 -107 69 -81 62 -52 69 -31 66 0 72 32 68 42 64 64 62 83 58 103 59 112 57 122 57 135 63 158 66 193 74 222 75 248 75 260 72 287 67 305 63 314 54 332 54 345 48 370 44 404 58 429 59 475 67 493 63 521 64 609 43 685 67 832 58 2500 70V101Z" fill={c.bank} />
            <Path d="M-2200 76 -510 81 -221 64 -136 74 -93 71 -62 78 -35 76 -16 82 0 86Q32 76 49 74L96 71 118 69 138 72 193 79 231 78 286 71 311 76 345 67 366 65 400 71 444 72 482 81 517 79 585 66 698 71 913 75 2500 68V101H-2200Z" fill={c.near} />
            <Path d="M58 101Q73 88 171 84T206 76Q196 74 215 73L245 73Q229 74 233 75Q264 79 233 81Q114 89 165 101Z" fill={c.river} />
            <G fill={c.near}>
                <Path d={fir} />
                <Path d={fir} transform="translate(117 20) scale(.67)" />
                <Path d={fir} transform="translate(183 36) scale(.49)" />
                <Path d={fir} transform="translate(-67 46) scale(.44)" />
                <Path d={fir} transform="translate(-16 54) scale(.33)" />
                <Path d={fir} transform="translate(-272 18) scale(.86)" />
                <Path d={fir} transform="translate(-152 47) scale(.49)" />
                <Path d={fir} transform="translate(-331 21) scale(.74)" />
                <Path d={fir} transform="translate(174 30) scale(.55)" />
                <Path d={fir} transform="translate(297 44) scale(.44)" />
            </G>
            {/* Overdraw the fade so fractional SVG edges cannot leave a one-pixel rule. */}
            <Rect x={left - 2} y={82} width={span + 4} height={22} fill={`url(#${sky}Mist)`} />
        </Svg>
    );
}

/** Scroll with the page, not above the keyboard. Give large text its own line. */
export const JournalHorizon = memo(function JournalHorizon({ timestamp }: { timestamp?: number }) {
    const night = useColorScheme() === 'dark';
    const c = journalPage(night);
    const { width, fontScale } = useWindowDimensions();
    const compact = width <= 360;
    const [openedAt] = useState(Date.now);
    const date = new Date(timestamp ?? openedAt);
    const fullDate = date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
    const separate = fontScale > 1.1 || width < 310;
    // Reserve the right half for the sun/moon and its surrounding details.
    const short = !separate && ((width - 42) < 340 * fontScale || fullDate.length > 14);
    const label = short ? date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : fullDate;
    return (
        <View pointerEvents="none" testID="journal-horizon" style={{ width: '100%' }}>
            <View style={separate ? undefined : { position: 'absolute', left: 0, right: 0, top: compact ? 6 : 10, zIndex: 1 }}>
                <Text className="max-w-md mx-auto w-full" accessibilityRole="header" accessibilityLabel={fullDate} style={{
                    paddingHorizontal: compact ? 18 : 24, fontFamily: 'PlayfairDisplayRegular',
                    fontSize: compact ? 21 : 24, lineHeight: 32, color: c.ink, letterSpacing: -0.35,
                }}>{label}</Text>
            </View>
            <River night={night} width={width} />
        </View>
    );
});
