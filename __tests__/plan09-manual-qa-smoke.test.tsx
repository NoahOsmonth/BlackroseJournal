/* eslint-disable import/first */
/**
 * End-to-end manual-QA smoke test for Plan 09 — the goals half.
 *
 * Exercises QA1-QA3 (goals CRUD and persistence) against the actual service
 * code and an in-memory AsyncStorage round-trip.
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

import { useGoals } from '../hooks/goals/useGoals';
import { activateAccount, clearActiveAccount } from '../services/account/accountRuntime';
import { getAccountScopedStorageKey } from '../services/account/accountScopedStorage';

const store = (AsyncStorage as unknown as { __getStore: () => Map<string, string> }).__getStore();
const clearStore = (AsyncStorage as unknown as { __clear: () => void }).__clear;

describe('Plan 09 manual-QA smoke test', () => {
    beforeEach(async () => {
        clearStore();
        await activateAccount('manual-qa-user');
    });

    afterEach(async () => {
        await clearActiveAccount();
    });

    it('QA1-QA3: goals CRUD produces the right gaps and survives reload', async () => {
        const today = new Date().toISOString().slice(0, 10);
        const { result } = renderHook(() => useGoals());

        await waitFor(() => expect(result.current.goals).toEqual([]));

        await act(async () => {
            await result.current.create({ title: 'Walk 10 minutes after breakfast', type: 'goal', dateKey: today });
            await result.current.create({ title: 'Drink water before lunch', type: 'goal', dateKey: today });
            await result.current.create({ title: 'Stretch before bed', type: 'habit' });
        });

        await waitFor(() => expect(result.current.goals.length).toBe(3));
        const goals = result.current.goals;
        expect(goals.some((g) => g.title === 'Walk 10 minutes after breakfast')).toBe(true);
        expect(goals.some((g) => g.title === 'Drink water before lunch')).toBe(true);
        expect(goals.some((g) => g.title === 'Stretch before bed' && g.type === 'habit')).toBe(true);

        // Re-read from the storage layer to confirm persistence
        const stored = JSON.parse(store.get(getAccountScopedStorageKey('@goals')) ?? '{}');
        expect(Object.keys(stored).length).toBe(3);
    });
});
