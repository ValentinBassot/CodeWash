import { afterEach, describe, expect, it, vi } from 'vitest';
import {
    DEFAULT_TRIVIA_API_URL,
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
});
