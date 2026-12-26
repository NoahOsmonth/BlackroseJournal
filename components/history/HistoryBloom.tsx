import React from 'react';
import { View } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';

/** A single pressed rose in the margin of the newest entry, never behind its text. */
export function HistoryBloom({ color, width }: { color: string; width: number }) {
    return (
        <View
            pointerEvents="none"
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            aria-hidden
            style={{ position: 'absolute', bottom: -4, right: 0 }}
        >
            <Svg width={width} height={width * 1.22} viewBox="0 0 148 180" fill="none">
                <G stroke={color} strokeLinecap="round" strokeLinejoin="round">
                    <G strokeWidth={1.45} opacity={0.78}>
                        <Path d="M38 185C33 159 55 144 61 126S61 88 82 71M59 130Q80 116 109 112M59 126Q51 111 36 103" />
                        <Path d="M84 79Q76 88 59 81Q62 76 60 70M69 79Q68 86 63 90M79 80Q82 84 92 82" />
                        <Path
                            fill={color} fillOpacity={0.08}
                            d="M67 75C50 70 36 55 43 38Q45 35 49 35Q48 19 67 22Q74 12 84 18C95 12 111 19 111 30Q132 35 121 49C129 67 105 75 97 74Q89 86 67 75Z"
                        />
                        <Path d="M43 39C52 49 66 43 74 49C86 56 84 69 98 74M51 36C70 33 85 48 79 56M55 35Q66 35 66 23M67 23Q78 28 86 23Q100 19 101 32" />
                        <Path d="M112 30C107 38 97 42 88 45Q79 49 81 58M121 48C115 47 109 49 102 55Q93 63 86 62M115 49Q109 62 94 63M49 60C67 62 67 72 86 75" />
                        <Path d="M61 35Q67 29 76 30C80 21 94 26 99 39M74 41C83 42 93 39 93 35Q94 31 87 29Q79 28 76 30Q70 39 86 36Q90 32 81 33" />
                        <Path
                            fill={color} fillOpacity={0.11}
                            d="M73 121C87 94 106 105 128 89C125 111 102 133 73 121ZM53 116C49 95 40 83 13 80C21 101 33 116 53 116ZM40 160C56 142 70 149 89 140C79 160 53 168 40 160Z"
                        />
                        <Path d="M77 119Q106 111 122 96M49 113Q34 97 19 86M45 159Q62 157 84 144" />
                    </G>
                    <Path strokeWidth={0.95} opacity={0.6} d="M99 111L114 112M92 114L104 118M90 114L99 106M106 107L111 101M40 103L37 94M37 100L29 100M31 94L30 90M57 156L64 151M63 154L73 154M60 50Q73 50 77 59M52 54Q64 55 72 62M102 66Q110 66 116 59M102 34L97 39M78 67Q73 63 68 62" />
                </G>
            </Svg>
        </View>
    );
}
