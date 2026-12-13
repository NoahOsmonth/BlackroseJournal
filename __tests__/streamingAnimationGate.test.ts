import fs from 'fs';
import path from 'path';

/**
 * Hard gate for Haiku and Journal Reflection streaming animations.
 *
 * Fails CI / `npm test` / `npm run check:streaming` if a future refactor
 * accidentally removes `StreamingText`, reverts to static `{data.reflection}`
 * or `{data.keyInsight}` rendering, breaks sequential chaining, or drops
 * `useReducedMotion` accessibility handling.
 */

const readRepoFile = (...segments: string[]): string =>
    fs.readFileSync(path.join(process.cwd(), ...segments), 'utf-8');

describe('Streaming animation hard gate (Haiku & Journal Reflection)', () => {
    it('keeps StreamingText primitive intact with cursor, interval cleanup, and reduced-motion support', () => {
        const source = readRepoFile('components', 'ui', 'StreamingText.tsx');

        expect(source).toContain('export function StreamingText');
        expect(source).toContain('STREAMING_CURSOR_GLYPH');
        expect(source).toContain('useReducedMotion');
        expect(source).toContain('clearInterval');
        expect(source).toContain('onComplete');
    });

    it('enforces sequential streaming animation in app/streak-haiku.tsx', () => {
        const source = readRepoFile('app', 'streak-haiku.tsx');

        expect(source).toContain("import { StreamingText } from '@/components/ui/StreamingText'");
        expect(source).toContain('<StreamingText');
        expect(source).toContain('haiku-streaming-line-');
        expect(source).toContain('haiku-streaming-cursor');
        expect(source).toContain('active={active}');
        expect(source).toContain('showCursor={showCursor}');
        expect(source).toContain('charsPerTick={1}');
        expect(source).toContain('setActiveLineIndex(0)');
        expect(source).not.toMatch(/>\s*\{text\}\s*<\/Text>/);
    });

    it('enforces reflection + key-insight streaming animation in app/entry-reflection.tsx', () => {
        const source = readRepoFile('app', 'entry-reflection.tsx');

        expect(source).toContain("import { StreamingText } from '@/components/ui/StreamingText'");
        expect(source).toContain('testID="reflection-streaming-text"');
        expect(source).toContain('cursorTestID="reflection-streaming-cursor"');
        expect(source).toContain('testID="key-insight-streaming-text"');
        expect(source).toContain('cursorTestID="key-insight-streaming-cursor"');
        expect(source).toContain('active={reflectionStreamDone}');
        expect(source).toContain('charsPerTick={1}');
        expect(source).toContain('setReflectionStreamDone(false)');
        expect(source).not.toMatch(/>\s*\{data\.reflection\}\s*<\/Text>/);
        expect(source).not.toMatch(/>\s*\{data\.keyInsight\}\s*<\/Text>/);
    });
});
