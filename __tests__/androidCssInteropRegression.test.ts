import fs from 'fs';
import path from 'path';

function collectTsxFiles(dir: string): string[] {
    const results: string[] = [];
    if (!fs.existsSync(dir)) return results;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            results.push(...collectTsxFiles(full));
        } else if (entry.isFile() && entry.name.endsWith('.tsx')) {
            results.push(full);
        }
    }
    return results;
}

describe('Android NativeWind cssInterop Regression Gate', () => {
    const repoRoot = process.cwd();

    it('forbids Pressable function style={({ pressed }) => ...} across all app/ and components/', () => {
        const files = [
            ...collectTsxFiles(path.join(repoRoot, 'app')),
            ...collectTsxFiles(path.join(repoRoot, 'components')),
        ];
        const violations: string[] = [];

        for (const file of files) {
            const src = fs.readFileSync(file, 'utf-8');
            if (/style=\{\(\s*\{\s*pressed/.test(src)) {
                violations.push(path.relative(repoRoot, file));
            }
        }

        expect(violations).toEqual([]);
    });

    it('forbids mixed static+animated style arrays on Animated.View in critical interactive UI screens', () => {
        const guardedFiles = [
            'components/FooterActions.tsx',
            'components/ChatMessage.tsx',
            'components/intentions/IntentionChatBody.tsx',
            'components/today/TodayRitualCards.tsx',
            'components/today/MyIntentionsSection.tsx',
            'components/today/WeeklySeriesCard.tsx',
            'components/journal/BottomNav.tsx',
            'components/ui/AnimatedSwitch.tsx',
            'components/ui/TypingIndicator.tsx',
            'components/ai/AgentToolActivity.tsx',
            'app/entry-reflection.tsx',
            'app/streak-haiku.tsx',
        ];
        const violations: string[] = [];

        for (const rel of guardedFiles) {
            const src = fs.readFileSync(path.join(repoRoot, rel), 'utf-8');
            const blocks = src.match(/<Animated\.View[\s\S]*?>/g) ?? [];
            for (const block of blocks) {
                if (/style=\{\s*\[/.test(block)) {
                    violations.push(`${rel}: ${block.replace(/\s+/g, ' ').slice(0, 100)}`);
                }
            }
        }

        expect(violations).toEqual([]);
    });
});
