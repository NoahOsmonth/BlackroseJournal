import { useCallback, useEffect, useRef, useState } from 'react';

import { useActiveAccountId } from '@/hooks/account/useActiveAccountId';
import { getActiveAccountId, registerAccountTeardown } from '@/services/account/accountRuntime';
import { generateEntryReflection } from '@/services/ai/insights';
import type { EntryReflectionResult } from '@/services/ai/insightsTypes';
import { getEntry } from '@/services/journal/journalStorage';
import type { JournalEntry } from '@/services/journal/journalStorage.types';
import { withTimeout } from '@/utils/async';

export const REFLECTION_TIMEOUT_MS = 30_000;

interface UseEntryReflectionState {
    entry: JournalEntry | null;
    data: EntryReflectionResult | null;
    isLoading: boolean;
    error: string | null;
    refresh: () => Promise<void>;
}

interface ReflectionRequest {
    entryText: string;
    result: Promise<EntryReflectionResult>;
    pending: boolean;
}

// Share the result, not the first screen's setters. Reflection and Suggestions
// can mount concurrently, or a screen can unmount before the result arrives.
// Keep only recent inputs in memory and never carry them across accounts.
const reflections = new Map<string, ReflectionRequest>();
const MAX_RECENT_REFLECTIONS = 4;
registerAccountTeardown(() => reflections.clear());

function reflectionFor(
    entryId: string,
    entry: JournalEntry,
    force: boolean,
): Promise<EntryReflectionResult> {
    // Analysis writes update the timestamp, but not the prompt. An edit to the
    // same entry's writing, on the other hand, must invalidate the old response.
    const entryText = entry.messages
        .filter(m => m.role === 'user')
        .map(m => m.content.trim())
        .filter(Boolean)
        .join('\n\n');
    const current = reflections.get(entryId);
    if (current?.entryText === entryText && (current.pending || !force)) {
        return current.result;
    }

    const result = withTimeout(generateEntryReflection({ entryText }), REFLECTION_TIMEOUT_MS, 'Reflection');
    const request = { entryText, result, pending: true };
    reflections.delete(entryId);
    reflections.set(entryId, request);
    result.then(
        () => {
            request.pending = false;
            for (const [key, value] of reflections) {
                if (reflections.size <= MAX_RECENT_REFLECTIONS) break;
                if (!value.pending) reflections.delete(key);
            }
        },
        () => {
            // A timeout must allow retry, without evicting a newer revision.
            if (reflections.get(entryId) === request) reflections.delete(entryId);
        },
    );
    return result;
}

export function useEntryReflection(entryId?: string): UseEntryReflectionState {
    const resolvedEntryId = Array.isArray(entryId) ? entryId[0] : entryId;
    const accountId = useActiveAccountId();
    const loadId = useRef<symbol | null>(null);
    const [entry, setEntry] = useState<JournalEntry | null>(null);
    const [data, setData] = useState<EntryReflectionResult | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async (force = false) => {
        const id = Symbol();
        loadId.current = id;
        const active = () => id === loadId.current && accountId === getActiveAccountId();
        setIsLoading(true);
        setError(null);
        setData(null);
        setEntry(null);
        try {
            if (!resolvedEntryId) throw new Error('Missing entryId');
            const storedEntry = await getEntry(resolvedEntryId);
            if (!active()) return;
            if (!storedEntry) {
                reflections.delete(resolvedEntryId);
                throw new Error('Entry not found');
            }
            setEntry(storedEntry);
            const response = await reflectionFor(resolvedEntryId, storedEntry, force);
            if (active()) setData(response);
        } catch (error) {
            if (!active()) return;
            const message = error instanceof Error ? error.message : 'Failed to load reflection';
            setError(/timed out/i.test(message) ? 'The reflection took too long to arrive. Try again.' : message);
        } finally {
            if (active()) setIsLoading(false);
        }
    }, [resolvedEntryId, accountId]);

    const refresh = useCallback(() => load(true), [load]);

    useEffect(() => {
        void load();
        return () => { loadId.current = null; };
    }, [load]);

    return { entry, data, isLoading, error, refresh };
}
