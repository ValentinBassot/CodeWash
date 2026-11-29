import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useState } from 'react';
import { act, renderHook } from '@testing-library/react';
import { buildSkills } from '../persistence/profileSave';
import { monitor } from '../monitoring';

const triviaQueue = vi.hoisted(() => ({ ensureReady: vi.fn() }));

vi.mock('./useTriviaQueue', () => ({
    useTriviaQueue: () => ({
        queue: [],
        isLoading: false,
        hasError: false,
        errorKind: null,
        ensureReady: triviaQueue.ensureReady,
        consumeNext: () => ({ question: 'Q', answers: ['A', 'B'], correct: 'A' }),
        retry: () => {},
    }),
}));

const { useBattleSession } = await import('./useBattleSession');

const flows = () => monitor.getEvents().filter((event) => event.type === 'flow');

const session = () =>
    renderHook(() => {
        const [skills, setSkills] = useState(() => buildSkills({}));
        const [stats, setStats] = useState({});
        return useBattleSession({
            skills,
            setSkills,
            stats,
            setStats,
            checkAchievements: () => {},
            startBGM: () => {},
        });
    });

const deferred = () => {
    let resolve;
    let reject;
    const promise = new Promise((done, fail) => {
        resolve = done;
        reject = fail;
    });
    return { promise, resolve, reject };
};

beforeEach(() => {
    monitor.clear();
    triviaQueue.ensureReady.mockReset();
});

afterEach(() => {
    monitor.clear();
});

describe('useBattleSession while a trivia battle is starting', () => {
    it('ignores another skill started during the wait and keeps the trivia battle', async () => {
        const wait = deferred();
        triviaQueue.ensureReady.mockReturnValue(wait.promise);
        const { result } = session();
        let starting;
        act(() => {
            starting = result.current.startBattle('trivia');
        });
        act(() => {
            result.current.startBattle('math');
        });
        expect(result.current.battlingSkillId).toBeNull();
        await act(async () => {
            wait.resolve();
            await starting;
        });
        expect(result.current.battlingSkillId).toBe('trivia');
        expect(flows().filter((event) => event.name === 'battle-start')).toMatchObject([
            { detail: { skillId: 'trivia' } },
        ]);
    });

    it('asks for the trivia questions once when the trivia card is pressed twice', async () => {
        const wait = deferred();
        triviaQueue.ensureReady.mockReturnValue(wait.promise);
        const { result } = session();
        let starting;
        act(() => {
            starting = result.current.startBattle('trivia');
        });
        act(() => {
            result.current.startBattle('trivia');
        });
        await act(async () => {
            wait.resolve();
            await starting;
        });
        expect(triviaQueue.ensureReady).toHaveBeenCalledTimes(1);
        expect(flows().filter((event) => event.name === 'battle-start')).toHaveLength(1);
    });

    it('lets the player start a battle again after the trivia questions failed to load', async () => {
        const wait = deferred();
        triviaQueue.ensureReady.mockReturnValue(wait.promise);
        const { result } = session();
        let starting;
        act(() => {
            starting = result.current.startBattle('trivia').catch(() => {});
        });
        await act(async () => {
            wait.reject(new Error('network'));
            await starting;
        });
        expect(result.current.battlingSkillId).toBeNull();
        act(() => {
            result.current.startBattle('math');
        });
        expect(result.current.battlingSkillId).toBe('math');
    });
});
