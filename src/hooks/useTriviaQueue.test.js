import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { TriviaApiError, resetTriviaFetchProvider, setTriviaFetchProvider } from '../io/triviaApi';
import { TRIVIA_BATCH_SIZE, useTriviaQueue } from './useTriviaQueue';

afterEach(() => resetTriviaFetchProvider());

const rawQuestion = (n) => ({
    question: `Q${n}`,
    correct_answer: `A${n}`,
    incorrect_answers: [`B${n}`, `C${n}`, `D${n}`],
});

const okWith = (count) => ({
    ok: true,
    json: () =>
        Promise.resolve({
            response_code: 0,
            results: Array.from({ length: count }, (_, i) => rawQuestion(i)),
        }),
});

describe('useTriviaQueue', () => {
    it('starts empty, not loading, without error', () => {
        const { result } = renderHook(() => useTriviaQueue());
        expect(result.current.queue).toEqual([]);
        expect(result.current.isLoading).toBe(false);
        expect(result.current.hasError).toBe(false);
    });

    it('ensureReady fetches a batch when the queue is empty', async () => {
        const fetchSpy = vi.fn().mockResolvedValue(okWith(TRIVIA_BATCH_SIZE));
        setTriviaFetchProvider(fetchSpy);
        const { result } = renderHook(() => useTriviaQueue());

        await act(() => result.current.ensureReady(1));

        expect(fetchSpy).toHaveBeenCalledTimes(1);
        expect(result.current.queue).toHaveLength(TRIVIA_BATCH_SIZE);
        expect(result.current.hasError).toBe(false);
    });

    it('ensureReady does nothing when the queue already has questions', async () => {
        const fetchSpy = vi.fn().mockResolvedValue(okWith(TRIVIA_BATCH_SIZE));
        setTriviaFetchProvider(fetchSpy);
        const { result } = renderHook(() => useTriviaQueue());
        await act(() => result.current.ensureReady(1));

        await act(() => result.current.ensureReady(1));

        expect(fetchSpy).toHaveBeenCalledTimes(1);
    });

    it('consumeNext returns the first question and removes it from the queue', async () => {
        setTriviaFetchProvider(vi.fn().mockResolvedValue(okWith(TRIVIA_BATCH_SIZE)));
        const { result } = renderHook(() => useTriviaQueue());
        await act(() => result.current.ensureReady(1));
        const before = result.current.queue;

        let next;
        act(() => {
            next = result.current.consumeNext(1);
        });

        expect(next).toEqual(before[0]);
        expect(result.current.queue).toEqual(before.slice(1));
    });

    it('consumeNext returns null when the queue is empty', () => {
        const { result } = renderHook(() => useTriviaQueue());
        let next;
        act(() => {
            next = result.current.consumeNext(1);
        });
        expect(next).toBeNull();
    });

    it('does not silently retry a fetch when consuming from an already-empty queue', async () => {
        const fetchSpy = vi.fn().mockRejectedValue(new Error('down'));
        setTriviaFetchProvider(fetchSpy);
        const { result } = renderHook(() => useTriviaQueue());
        await act(() => result.current.ensureReady(1));
        expect(fetchSpy).toHaveBeenCalledTimes(1);

        act(() => {
            result.current.consumeNext(1);
        });

        expect(fetchSpy).toHaveBeenCalledTimes(1);
    });

    it('tops the queue back up once it drops to the refill threshold', async () => {
        const fetchSpy = vi.fn().mockResolvedValue(okWith(TRIVIA_BATCH_SIZE));
        setTriviaFetchProvider(fetchSpy);
        const { result } = renderHook(() => useTriviaQueue());
        await act(() => result.current.ensureReady(1));

        act(() => {
            for (let i = 0; i < TRIVIA_BATCH_SIZE - 2; i++) result.current.consumeNext(1);
        });

        await waitFor(() => expect(fetchSpy).toHaveBeenCalledTimes(2));
    });

    it('reports an error instead of throwing when the API fails, and keeps the queue usable', async () => {
        setTriviaFetchProvider(vi.fn().mockRejectedValue(new Error('network down')));
        const { result } = renderHook(() => useTriviaQueue());

        await act(() => result.current.ensureReady(1));

        expect(result.current.hasError).toBe(true);
        expect(result.current.queue).toEqual([]);
    });

    it('retry clears a previous error once it succeeds', async () => {
        const fetchSpy = vi.fn().mockRejectedValueOnce(new Error('down')).mockResolvedValue(okWith(TRIVIA_BATCH_SIZE));
        setTriviaFetchProvider(fetchSpy);
        const { result } = renderHook(() => useTriviaQueue());
        await act(() => result.current.ensureReady(1));
        expect(result.current.hasError).toBe(true);

        await act(() => result.current.retry(1));

        expect(result.current.hasError).toBe(false);
        expect(result.current.queue).toHaveLength(TRIVIA_BATCH_SIZE);
    });

    it('keeps the good questions when one of them is malformed', async () => {
        const broken = { question: '100%', correct_answer: 'A', incorrect_answers: ['B'] };
        const missing = { question: 'Q', correct_answer: 'A' };
        const good = [rawQuestion(1), rawQuestion(2)];
        setTriviaFetchProvider(
            vi.fn().mockResolvedValue({
                ok: true,
                json: () => Promise.resolve({ response_code: 0, results: [good[0], broken, null, missing, good[1]] }),
            }),
        );
        const { result } = renderHook(() => useTriviaQueue());

        await act(() => result.current.ensureReady(1));

        expect(result.current.queue.map((q) => q.question)).toEqual(['Q1', 'Q2']);
        expect(result.current.hasError).toBe(false);
    });

    it('reports an error when every question of the batch is malformed', async () => {
        const broken = { question: '100%', correct_answer: 'A', incorrect_answers: ['B'] };
        setTriviaFetchProvider(
            vi.fn().mockResolvedValue({
                ok: true,
                json: () => Promise.resolve({ response_code: 0, results: [broken] }),
            }),
        );
        const { result } = renderHook(() => useTriviaQueue());

        await act(() => result.current.ensureReady(1));

        expect(result.current.hasError).toBe(true);
        expect(result.current.errorKind).toBe('failed');
        expect(result.current.queue).toEqual([]);
    });

    it('reports an error when the API answers fine but sends no question', async () => {
        setTriviaFetchProvider(
            vi.fn().mockResolvedValue({
                ok: true,
                json: () => Promise.resolve({ response_code: 0, results: [] }),
            }),
        );
        const { result } = renderHook(() => useTriviaQueue());

        await act(() => result.current.ensureReady(1));

        expect(result.current.hasError).toBe(true);
        expect(result.current.errorKind).toBe('failed');
    });

    it('tells a rate limit apart from the other errors', async () => {
        setTriviaFetchProvider(vi.fn().mockResolvedValue({ ok: false, status: 429 }));
        const { result } = renderHook(() => useTriviaQueue());

        await act(() => result.current.ensureReady(1));

        expect(result.current.hasError).toBe(true);
        expect(result.current.errorKind).toBe('rate-limit');
    });

    it('treats response_code 5 as a rate limit too', async () => {
        setTriviaFetchProvider(
            vi.fn().mockResolvedValue({
                ok: true,
                json: () => Promise.resolve({ response_code: 5, results: [] }),
            }),
        );
        const { result } = renderHook(() => useTriviaQueue());

        await act(() => result.current.ensureReady(1));

        expect(result.current.errorKind).toBe('rate-limit');
    });

    it('turns a timed-out request into an error so that Retry shows up, then recovers', async () => {
        const fetchSpy = vi
            .fn()
            .mockRejectedValueOnce(new TriviaApiError('timeout', 'too slow'))
            .mockResolvedValue(okWith(TRIVIA_BATCH_SIZE));
        setTriviaFetchProvider(fetchSpy);
        const { result } = renderHook(() => useTriviaQueue());

        await act(() => result.current.ensureReady(1));
        expect(result.current.hasError).toBe(true);
        expect(result.current.errorKind).toBe('failed');
        expect(result.current.isLoading).toBe(false);

        await act(() => result.current.retry(1));

        expect(result.current.hasError).toBe(false);
        expect(result.current.errorKind).toBeNull();
    });
});
