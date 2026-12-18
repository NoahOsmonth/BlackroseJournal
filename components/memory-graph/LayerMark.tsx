import React from 'react';
import Svg, { Path } from 'react-native-svg';

import type { MemoryLayer } from '@/services/memory/memoryGraph.types';

// Match the canvas silhouettes, so the key still works without color.
const MARKS: Record<MemoryLayer, string> = {
    episodic: 'M8 0 Q9.4 6.6 16 8 Q9.4 9.4 8 16 Q6.6 9.4 0 8 Q6.6 6.6 8 0Z',
    semantic: 'M8 0 C10 0 11 2 11 4 C16 3 18 8 13 10 C16 14 11 18 8 13 C5 18 0 14 3 10 C-2 8 0 3 5 4 C5 2 6 0 8 0Z M8 6 A2 2 0 1 0 8 10 A2 2 0 1 0 8 6',
    profile: 'M8 15 C-7 5 4 -2 8 4 C12 -2 23 5 8 15Z',
    note: 'M8 0 L14 8 L8 16 L2 8Z',
    procedural: 'M14 8 A6 6 0 1 1 8 2 L8 5 A3 3 0 1 0 11 8Z',
    working: 'M8 2 A6 6 0 1 0 8 14 A6 6 0 1 0 8 2Z',
};

export function LayerMark({ layer, color, size = 15 }: { layer: MemoryLayer; color: string; size?: number }) {
    return (
        <Svg width={size} height={size} viewBox="0 0 16 16" accessible={false}>
            <Path d={MARKS[layer]} fill={color} fillRule="evenodd" />
        </Svg>
    );
}
