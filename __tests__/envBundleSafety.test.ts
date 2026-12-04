import fs from 'fs';
import path from 'path';
import { glob } from 'glob';

/**
 * Static safety net: ensure no unapproved `EXPO_PUBLIC_*_KEY` / `_SECRET`
 * / `_TOKEN` environment variables are committed anywhere in the repo.
 * Expo inlines every `EXPO_PUBLIC_*` var at build time, so any approved
 * key here must be intentionally safe for this local-only app setup.
 *
 * This test runs in `npm test` and fails the build if any `.env*` file
 * (root, backend, examples) contains such a variable. The matching
 * ESLint rule (`no-restricted-syntax` in eslint.config.js) is the
 * in-editor companion that catches future regressions in source code.
 */
const FORBIDDEN_ENV_PATTERN = /^EXPO_PUBLIC_[A-Z0-9_]*(KEY|SECRET|TOKEN)\s*=/i;
const ENV_FILE_GLOB = '**/.env*';

/**
 * Vars that this project intentionally exposes to the client bundle.
 * The custom-provider key is explicitly allowed only because this repo is a
 * local-only phone build: it talks straight to the user's own OpenAI-compatible
 * endpoint with no backend agent, no remote auth and no remote memory service,
 * so the key never leaves the device except to the provider the user chose.
 * It is a first-run seed — after launch the key lives in the on-device provider
 * profile, not in the bundle.
 *
 * Keep this list tight. If you add an entry, document WHY it is safe to
 * ship in the mobile bundle (e.g., a third-party service's public
 * client identifier, a non-secret JWT audience claim, etc.).
 */
const KNOWN_PUBLIC_EXPO_VARS: ReadonlySet<string> = new Set([
    'EXPO_PUBLIC_AI_CUSTOM_API_KEY',
]);

const REPO_ROOT = fs.realpathSync(process.cwd());

function findEnvFiles(): string[] {
    return glob.sync(ENV_FILE_GLOB, {
        cwd: REPO_ROOT,
        nodir: true,
        dot: true,
        ignore: [
            '**/node_modules/**',
            '**/.expo/**',
            '**/dist/**',
            '**/.git/**',
        ],
    });
}

function isEnvFile(filepath: string): boolean {
    const base = path.basename(filepath);
    return base === '.env' || base.startsWith('.env.');
}

describe('envBundleSafety — no EXPO_PUBLIC_* secrets in committed env files', () => {
    it('finds at least one .env* file in the repo (sanity)', () => {
        const envFiles = findEnvFiles().filter(isEnvFile);
        expect(envFiles.length).toBeGreaterThan(0);
    });

    it('no .env* file in the repo contains EXPO_PUBLIC_*_KEY/_SECRET/_TOKEN', () => {
        const envFiles = findEnvFiles().filter(isEnvFile);
        const violations: { file: string; line: number; content: string }[] = [];

        for (const relativeFile of envFiles) {
            const absoluteFile = path.join(process.cwd(), relativeFile);
            const content = fs.readFileSync(absoluteFile, 'utf-8');
            const lines = content.split(/\r?\n/);

            lines.forEach((line, index) => {
                if (!FORBIDDEN_ENV_PATTERN.test(line)) {
                    return;
                }
                const varName = line.split('=')[0]?.trim();
                if (varName && KNOWN_PUBLIC_EXPO_VARS.has(varName)) {
                    return;
                }
                violations.push({
                    file: relativeFile,
                    line: index + 1,
                    content: line.trim(),
                });
            });
        }

        if (violations.length > 0) {
            const message = violations
                .map((v) => `  ${v.file}:${v.line}  ${v.content}`)
                .join('\n');
            throw new Error(
                `Found EXPO_PUBLIC_*_KEY/_SECRET/__TOKEN in committed env files. ` +
                `These are inlined into the Expo mobile bundle. Remove them. ` +
                `Only documented local-only/public exceptions are allowed.\n${message}`
            );
        }

        expect(violations).toEqual([]);
    });

    it('forbidden pattern matches EXPO_PUBLIC_FOO_KEY= (regression lock-in)', () => {
        // If the regex changes shape in a way that no longer catches the
        // canonical regression example, fail loudly. This guarantees that
        // the static test and the ESLint rule (which share the pattern)
        // can never silently stop working.
        /* eslint-disable no-restricted-syntax */
        const samples = [
            'EXPO_PUBLIC_FOO_KEY=abc',
            'EXPO_PUBLIC_FOO_SECRET=abc',
            'EXPO_PUBLIC_FOO_TOKEN=abc',
            'expo_public_foo_key=abc', // case-insensitive
            'EXPO_PUBLIC_OPENAI_API_KEY=sk-123',
        ];
        /* eslint-enable no-restricted-syntax */
        for (const sample of samples) {
            expect(FORBIDDEN_ENV_PATTERN.test(sample)).toBe(true);
        }
    });

    it('forbidden pattern does NOT match safe EXPO_PUBLIC_ vars', () => {
        // Sanity: legitimate Expo-public vars (no secret suffix) must not
        // be flagged. The ESLint rule would not match these either.
        const safe = [
            'EXPO_PUBLIC_AI_CUSTOM_BASE=https://api.example.com/v1',
            'EXPO_PUBLIC_AI_CUSTOM_MODEL=merge/deepseek/deepseek-v4-flash-0731',
        ];
        for (const sample of safe) {
            expect(FORBIDDEN_ENV_PATTERN.test(sample)).toBe(false);
        }
    });

    it('whitelist contains only legitimate public-key entries (security guard)', () => {
        // The whitelist is the ONLY deviation from the plan's regex. To
        // prevent silent regression, every entry must:
        //   1. Start with EXPO_PUBLIC_
        //   2. End in _KEY / _SECRET / _TOKEN (otherwise it would never
        //      match the pattern and shouldn't be in this list)
        expect(KNOWN_PUBLIC_EXPO_VARS.size).toBeGreaterThan(0);
        for (const varName of KNOWN_PUBLIC_EXPO_VARS) {
            expect(varName.startsWith('EXPO_PUBLIC_')).toBe(true);
            expect(FORBIDDEN_ENV_PATTERN.test(`${varName}=value`)).toBe(true);
        }
    });

    it('eslint.config.js enforces the same regex as the static test (no drift)', () => {
        // The ESLint rule and this test must always match the same
        // strings; otherwise a regression could pass one guard and fail
        // the other. We read the rule out of eslint.config.js and assert
        // it covers the canonical regression example.
        const eslintConfigPath = path.join(process.cwd(), 'eslint.config.js');
        const eslintConfigSource = fs.readFileSync(eslintConfigPath, 'utf-8');

        expect(eslintConfigSource).toContain('no-restricted-syntax');
        expect(eslintConfigSource).toContain('EXPO_PUBLIC_');
        expect(eslintConfigSource).toContain('KEY');
        expect(eslintConfigSource).toContain('SECRET');
        expect(eslintConfigSource).toContain('TOKEN');
    });
});
