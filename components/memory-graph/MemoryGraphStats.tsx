import React from 'react';
import { Text } from 'react-native';

interface StatsProps {
    memories: number;
    links: number;
    themes: number;
}

/** One caption describes exactly what is on the map, including filtered counts. */
export function MemoryGraphStats({ memories, links, themes }: StatsProps) {
    return (
        <Text
            accessibilityLiveRegion="polite"
            className="px-3 pb-1 text-center text-[13px] leading-5 text-text-secondary-light dark:text-text-secondary-dark"
        >
            {memories} {memories === 1 ? 'memory' : 'memories'}
            {'  ·  '}{links} {links === 1 ? 'link' : 'links'}
            {'  ·  '}{themes} {themes === 1 ? 'theme' : 'themes'}
        </Text>
    );
}
