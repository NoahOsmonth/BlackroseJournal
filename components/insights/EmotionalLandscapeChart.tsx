import React from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

interface EmotionData {
    emotion: string;
    score: number;
    emoji: string;
}

interface EmotionalLandscapeChartProps {
    data: EmotionData[];
    emojiStyle?: 'native' | 'minimal' | 'flat' | '3d';
}

const EMOJI_SLOTS = [
    { key: 'happy', fill: '#F6D365', keywords: ['happy', 'joy', 'excited', 'energized', 'hopeful', 'proud', 'inspired', 'playful'] },
    { key: 'calm', fill: '#B5E6B8', keywords: ['content', 'calm', 'steady', 'peaceful', 'grateful', 'relaxed', 'serene', 'grounded', 'relieved'] },
    { key: 'reflective', fill: '#B8D4F5', keywords: ['reflective', 'thoughtful', 'curious', 'focused', 'contemplative', 'uncertain', 'pensive'] },
    { key: 'tired', fill: '#A99AF5', keywords: ['tired', 'exhausted', 'drained', 'sleepy', 'fatigued', 'low', 'weary'] },
    { key: 'sad', fill: '#92BCEB', keywords: ['sad', 'down', 'lonely', 'melancholy', 'disappointed', 'hurt', 'grief'] },
    { key: 'tense', fill: '#F4A59C', keywords: ['frustrated', 'anxious', 'stressed', 'angry', 'overwhelmed', 'annoyed', 'tense', 'worried'] },
] as const;

function MoodFaceIcon({ type, fill }: { type: (typeof EMOJI_SLOTS)[number]['key']; fill: string }) {
    return (
        <Svg width={24} height={24} viewBox="0 0 24 24">
            <Circle cx={12} cy={12} r={10.5} fill={fill} stroke="#E1E3DE" strokeWidth={1.2} />
            <Circle cx={8.8} cy={10} r={1.2} fill="#141416" />
            <Circle cx={15.2} cy={10} r={1.2} fill="#141416" />
            {type === 'happy' && <Path d="M8 14.2c1.1 1.9 2.5 2.8 4 2.8s2.9-.9 4-2.8" stroke="#141416" strokeWidth={1.6} strokeLinecap="round" fill="none" />}
            {type === 'calm' && <Path d="M8.8 14.8c1 .9 2 1.3 3.2 1.3s2.2-.4 3.2-1.3" stroke="#141416" strokeWidth={1.6} strokeLinecap="round" fill="none" />}
            {type === 'reflective' && <Path d="M9 15.2h6" stroke="#141416" strokeWidth={1.6} strokeLinecap="round" />}
            {type === 'tired' && <Path d="M9.5 15.6c.8-.5 1.6-.7 2.5-.7s1.7.2 2.5.7" stroke="#141416" strokeWidth={1.6} strokeLinecap="round" fill="none" />}
            {type === 'sad' && <Path d="M8.5 16.5c1-1.4 2.2-2.1 3.5-2.1s2.5.7 3.5 2.1" stroke="#141416" strokeWidth={1.6} strokeLinecap="round" fill="none" />}
            {type === 'tense' && <Path d="M8.5 16c1.2-1 2.3-1.4 3.5-1.4s2.3.4 3.5 1.4" stroke="#141416" strokeWidth={1.6} strokeLinecap="round" fill="none" />}
        </Svg>
    );
}

const BAR_MAX = 64;
const BAR_MIN = 8;

function resolveSlotIndex(item: EmotionData, fallbackIndex: number): number {
    const lower = item.emotion.toLowerCase();
    const matched = EMOJI_SLOTS.findIndex((slot) =>
        slot.keywords.some((kw) => lower.includes(kw))
    );
    return matched >= 0 ? matched : fallbackIndex % EMOJI_SLOTS.length;
}
export function EmotionalLandscapeChart({ data }: EmotionalLandscapeChartProps) {
    const scored = (data ?? []).filter((item) => item.score > 0);
    const chipItems = scored.slice(0, 6);

    const slotScores = EMOJI_SLOTS.map(() => 0);
    scored.forEach((item, index) => {
        const slotIdx = resolveSlotIndex(item, index);
        slotScores[slotIdx] = Math.max(slotScores[slotIdx], item.score);
    });
    const maxScore = Math.max(...slotScores, 10);

    return (
        <View style={{ gap: 14 }}>
            {chipItems.length > 0 ? (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    {chipItems.map((item) => (
                        <View
                            key={item.emotion}
                            style={{
                                backgroundColor: '#0A0C0A',
                                borderRadius: 6,
                                paddingHorizontal: 10,
                                paddingVertical: 5,
                            }}
                        >
                            <Text
                                style={{
                                    fontFamily: 'PlusJakartaSansMedium',
                                    fontSize: 13,
                                    color: '#B6B8B4',
                                }}
                            >
                                {item.emotion}
                            </Text>
                        </View>
                    ))}
                </View>
            ) : (
                <Text
                    style={{
                        fontFamily: 'PlusJakartaSansRegular',
                        fontSize: 13,
                        color: '#878887',
                    }}
                >
                    Not enough data
                </Text>
            )}
            <View>
                <View
                    style={{
                        height: BAR_MAX,
                        flexDirection: 'row',
                        alignItems: 'flex-end',
                        justifyContent: 'space-between',
                    }}
                >
                    {EMOJI_SLOTS.map((slot, index) => {
                        const score = slotScores[index];
                        const height = score > 0
                            ? Math.max(Math.round((score / maxScore) * BAR_MAX), BAR_MIN)
                            : 0;
                        return (
                            <View
                                key={slot.key}
                                style={{
                                    flex: 1,
                                    alignItems: 'center',
                                    justifyContent: 'flex-end',
                                    height: BAR_MAX,
                                }}
                            >
                                {score > 0 ? (
                                    <View
                                        style={{
                                            width: 14,
                                            height,
                                            backgroundColor: '#DCDCDC',
                                            borderTopLeftRadius: 6,
                                            borderTopRightRadius: 6,
                                        }}
                                        accessibilityLabel={`${slot.key} score ${score}`}
                                    />
                                ) : null}
                            </View>
                        );
                    })}
                </View>

                <View style={{ height: 1, backgroundColor: '#323234', width: '100%' }} />

                <View
                    style={{
                        marginTop: 10,
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                    }}
                >
                    {EMOJI_SLOTS.map((slot) => (
                        <View key={slot.key} style={{ flex: 1, alignItems: 'center' }}>
                            <MoodFaceIcon type={slot.key} fill={slot.fill} />
                        </View>
                    ))}
                </View>
            </View>
        </View>
    );
}
