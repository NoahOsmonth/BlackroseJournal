import React, { useId } from 'react';
import Svg, { Circle, ClipPath, Defs, G, Path, Rect } from 'react-native-svg';

import { BLACKROSE_GRAPH_FAMILIES, BLACKROSE_PALETTE } from '@/constants/theme';
import type { ThemePreference } from '@/hooks/useThemeSettings';

/** A small woodcut of the same lakeshore in daylight and at night. */
function Shore({ night }: { night: boolean }) {
    const scheme = night ? 'dark' : 'light';
    const colors = BLACKROSE_PALETTE[scheme];
    const shades = BLACKROSE_GRAPH_FAMILIES[scheme];
    return (
        <G>
            <Rect width={160} height={90} fill={night ? colors.surface : colors.bg} />
            {night ? (
                <>
                    <Path d="M96 11a14 14 0 1 0 16 18A15 15 0 0 1 96 11" fill={colors.accentStrong} />
                    {[[16, 20], [25, 27], [59, 9], [46, 30], [75, 22], [128, 12], [147, 25], [109, 6], [33, 10]].map(([x, y]) => (
                        <Circle key={x} cx={x} cy={y} r={0.85} fill={colors.accent} />
                    ))}
                    <Path d="M48 12l1 4 4 1-4 1-1 4-1-4-4-1 4-1Z M126 23l.8 3 3 .8-3 .8-.8 3-.8-3-3-.8 3-.8Z" fill={colors.accent} />
                </>
            ) : (
                <>
                    <Circle cx={54} cy={31} r={15} fill={colors.roseMuted} opacity={0.85} />
                    <Circle cx={54} cy={31} r={19} stroke={colors.roseMuted} opacity={0.6} strokeWidth={0.7} fill="none" />
                    <Path d="M94 19q4-1 6 3 2-5 7-5 M109 27q3 0 4 2 1-3 5-3 M80 15q3 0 4 2 1-3 5-3" stroke={colors.accent} strokeWidth={1.2} fill="none" />
                </>
            )}
            <Path d="M0 34L22 38 43 33 70 42 95 34 119 39 160 25V62H0Z" fill={shades.rose.base} opacity={0.32} />
            <Path d="M0 43Q14 33 43 46T89 48Q118 36 140 41L160 37V61H0Z" fill={shades.sage.base} opacity={0.68} />
            <Rect y={57} width={160} height={33} fill={shades.bone.deep} opacity={0.28} />
            <Path d="M0 38Q13 41 27 50T65 60H0Z M160 36Q145 39 127 53L88 60H160Z" fill={shades.sage.deep} />
            <G fill={night ? colors.bg : colors.accent}>
                <Path d="M0 48L48 64 19 67 53 73Q90 85 119 72L160 54V90H0Z" opacity={0.75} />
                {[9, 19, 30, 126, 141, 154].map((x, index) => (
                    <Path key={x}
                        d="M0 0L-5-1-2-6-5-5-2-11-4-10 0-21 4-10 2-11 5-5 2-6 5-1Z"
                        transform={`translate(${x} ${[56, 60, 62, 65, 63, 60][index]}) scale(${[1.6, 1.1, 0.8, 0.75, 1.5, 1.1][index]})`}
                    />
                ))}
            </G>
            <Path d="M58 62h41M83 65h15M45 66h27M60 70h18M86 70h11M70 74h18" stroke={colors.surface} strokeWidth={1.2} opacity={0.78} />
        </G>
    );
}

export function JournalLandscape({ mode }: { mode: ThemePreference }) {
    const clip = 'shore' + useId().replace(/[^a-zA-Z0-9]/g, '');
    return (
        <Svg width="100%" height="100%" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" accessible={false}>
            <Shore night={mode === 'dark'} />
            {mode === 'system' && (
                <>
                    <Defs><ClipPath id={clip}><Rect x={80} width={80} height={90} /></ClipPath></Defs>
                    <G clipPath={`url(#${clip})`}><Shore night /></G>
                </>
            )}
        </Svg>
    );
}
