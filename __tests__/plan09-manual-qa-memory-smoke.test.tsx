/* eslint-disable import/first */
/**
 * End-to-end manual-QA smoke test for Plan 09 — the memory half.
 *
 * Exercises the memory storage flows against the actual service code and an
 * in-memory AsyncStorage round-trip:
 *   - QA11: Explore note propagation through the useLocalMemories hook
 *   - QA13: Crash-safe memory load (corrupt payload -> clean sharded store)
 */

jest.mock('@react-native-async-storage/async-storage', () => {
    const store = new Map<string, string>();
    return {
        __esModule: true,
        default: {
            getItem: async (key: string) => store.get(key) ?? null,
            setItem: async (key: string, value: string) => { store.set(key, value); },
            removeItem: async (key: string) => { store.delete(key); },
            __getStore: () => store,
            __clear: () => store.clear(),
        },
    };
});

import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, renderHook, waitFor } from '@testing-library/react-native';

import { useLocalMemories } from '../hooks/memory/useLocalMemories';
import { LOCAL_MEMORY_SCHEMA_VERSION } from '../services/memory/localMemory';
import { activateAccount, clearActiveAccount } from '../services/account/accountRuntime';
import { getAccountScopedStorageKey } from '../services/account/accountScopedStorage';

const store = (AsyncStorage as unknown as { __getStore: () => Map<string, string> }).__getStore();
const clearStore = (AsyncStorage as unknown as { __clear: () => void }).__clear;

describe('Plan 09 manual-QA memory smoke test', () => {
    beforeEach(async () => {
        clearStore();
        await activateAccount('manual-qa-user');
    });

    afterEach(async () => {
        await clearActiveAccount();
    });

    it('QA11: an Explore note propagates to useLocalMemories without manual refresh', async () => {
        const memories = renderHook(() => useLocalMemories());

        await waitFor(() => expect(memories.result.current.isLoading).toBe(false));

        await act(async () => {
            await memories.result.current.addExploreNote('Calm mornings mean a gentler afternoon.');
        });

        await waitFor(() => {
            const titles = memories.result.current.atoms.map((a) => a.title);
            expect(titles).toContain('Calm mornings mean a gentler afternoon.');
        });
    });

    it('QA13: corrupt memory payload recovers without crash and writes the sharded store', async () => {
        const memoryKey = getAccountScopedStorageKey('@rosebud_local_memory');
        const corruptMemoryKey = getAccountScopedStorageKey('@rosebud_local_memory_corrupt');
        // Simulate the user opening the app after an interrupted write
        store.set(memoryKey, '{not json');

        // The next read should not throw
        const memories1 = renderHook(() => useLocalMemories());
        await waitFor(() => expect(memories1.result.current.isLoading).toBe(false));
        expect(memories1.result.current.atoms).toEqual([]);

        // Corrupt payload should be backed up, main key cleared
        expect(store.get(corruptMemoryKey)).toBe('{not json');
        expect(store.has(memoryKey)).toBe(false);

        // First write creates the sharded store: a header index plus atom shards
        await act(async () => {
            await memories1.result.current.addExploreNote('Hello, post-crash world.');
        });

        const index = JSON.parse(store.get(memoryKey) ?? '{}');
        expect(index.schemaVersion).toBe(LOCAL_MEMORY_SCHEMA_VERSION);
        expect(index.atomCount).toBe(1);
        expect(index.atoms).toBeUndefined();

        // Account scoping strips the leading '@', so match on the key body.
        const shards = [...store.keys()].filter((key) => key.includes('rosebud_local_memory_shard:'));
        expect(shards).toHaveLength(1);
        expect(Object.keys(JSON.parse(store.get(shards[0]) ?? '{}').atoms)).toHaveLength(1);
    });
});
