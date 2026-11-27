import { afterEach, describe, expect, it, vi } from 'vitest';
import {
    DEFAULT_TRIVIA_API_URL,
    TRIVIA_TIMEOUT_MS,
    TriviaApiError,
    fetchTriviaQuestions,
    resetTriviaFetchProvider,
    setTriviaFetchProvider,
} from './triviaApi';

afterEach(() => resetTriviaFetchProvider());

const okResponse = (body) => ({ ok: true, json: () => Promise.resolve(body) });

describe('fetchTriviaQuestions', () => {
    it('calls the default API with amount, type and the url3986 encoding', async () => {
        const fetchSpy = vi.fn().mockResolvedValue(okResponse({ response_code: 0, results: [] }));
        setTriviaFetchProvider(fetchSpy);

        await fetchTriviaQuestions({ amount: 5 });

        const [url] = fetchSpy.mock.calls[0];
        expect(url.startsWith(DEFAULT_TRIVIA_API_URL)).toBe(true);
        expect(url).toContain('amount=5');
        expect(url).toContain('type=multiple');
        expect(url).toContain('encode=url3986');
        expect(url).not.toContain('difficulty');
    });

    it('adds the difficulty when one is given', async () => {
        const fetchSpy = vi.fn().mockResolvedValue(okResponse({ response_code: 0, results: [] }));
        setTriviaFetchProvider(fetchSpy);

        await fetchTriviaQuestions({ difficulty: 'hard' });

        expect(fetchSpy.mock.calls[0][0]).toContain('difficulty=hard');
    });

    it('uses a configured API URL instead of the default one', async () => {
        const fetchSpy = vi.fn().mockResolvedValue(okResponse({ response_code: 0, results: [] }));
        setTriviaFetchProvider(fetchSpy);

        await fetchTriviaQuestions({ apiUrl: 'https://example.com/trivia' });

        expect(fetchSpy.mock.calls[0][0].startsWith('https://example.com/trivia?')).toBe(true);
    });

    it('returns the results array on a successful response', async () => {
        const results = [{ question: 'Q', correct_answer: 'A', incorrect_answers: ['B'] }];
        setTriviaFetchProvider(vi.fn().mockResolvedValue(okResponse({ response_code: 0, results })));

        expect(await fetchTriviaQuestions()).toBe(results);
    });

    it('throws when the HTTP response is not ok', async () => {
        setTriviaFetchProvider(vi.fn().mockResolvedValue({ ok: false, status: 503 }));

        await expect(fetchTriviaQuestions()).rejects.toThrow('503');
    });

    it('throws when the API reports an error in its own response_code', async () => {
        setTriviaFetchProvider(vi.fn().mockResolvedValue(okResponse({ response_code: 1, results: [] })));

        await expect(fetchTriviaQuestions()).rejects.toThrow('response_code 1');
    });

    it('marks HTTP 429 as a rate limit', async () => {
        setTriviaFetchProvider(vi.fn().mockResolvedValue({ ok: false, status: 429 }));

        await expect(fetchTriviaQuestions()).rejects.toMatchObject({ kind: 'rate-limit' });
    });

    it('marks response_code 5 as a rate limit', async () => {
        setTriviaFetchProvider(vi.fn().mockResolvedValue(okResponse({ response_code: 5, results: [] })));

        await expect(fetchTriviaQuestions()).rejects.toMatchObject({ kind: 'rate-limit' });
    });

    it('marks the other failures with their own kind', async () => {
        setTriviaFetchProvider(vi.fn().mockResolvedValue({ ok: false, status: 503 }));
        await expect(fetchTriviaQuestions()).rejects.toMatchObject({ kind: 'http' });

        setTriviaFetchProvider(vi.fn().mockResolvedValue(okResponse({ response_code: 2, results: [] })));
        await expect(fetchTriviaQuestions()).rejects.toMatchObject({ kind: 'api' });
    });

    it('accepts an empty result list when the API says everything is fine', async () => {
        setTriviaFetchProvider(vi.fn().mockResolvedValue(okResponse({ response_code: 0, results: [] })));

        expect(await fetchTriviaQuestions()).toEqual([]);
    });

    it('gives the fetch an abort signal', async () => {
        const fetchSpy = vi.fn().mockResolvedValue(okResponse({ response_code: 0, results: [] }));
        setTriviaFetchProvider(fetchSpy);

        await fetchTriviaQuestions();

        expect(fetchSpy.mock.calls[0][1].signal).toBeInstanceOf(AbortSignal);
    });

    it('waits ten seconds by default', () => {
        expect(TRIVIA_TIMEOUT_MS).toBe(10000);
    });

    it('fails with a timeout error and aborts the request when the API takes too long', async () => {
        let receivedSignal;
        setTriviaFetchProvider(
            vi.fn().mockImplementation((url, { signal }) => {
                receivedSignal = signal;
                return new Promise(() => {});
            }),
        );

        const failure = fetchTriviaQuestions({ timeoutMs: 5 });

        await expect(failure).rejects.toBeInstanceOf(TriviaApiError);
        await expect(failure).rejects.toMatchObject({ kind: 'timeout' });
        expect(receivedSignal.aborted).toBe(true);
    });

    it('does not abort a request that answers in time', async () => {
        let receivedSignal;
        setTriviaFetchProvider(
            vi.fn().mockImplementation((url, { signal }) => {
                receivedSignal = signal;
                return Promise.resolve(okResponse({ response_code: 0, results: [] }));
            }),
        );

        await fetchTriviaQuestions({ timeoutMs: 20 });
        await new Promise((resolve) => setTimeout(resolve, 40));

        expect(receivedSignal.aborted).toBe(false);
    });
});
