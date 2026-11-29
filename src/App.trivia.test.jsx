import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import App from './App';
import { resetTriviaFetchProvider, setTriviaFetchProvider } from './io/triviaApi';
import { pressCard, save, skill, useGameClock } from './test/game';

const trivia = () => skill('trivia');

const rawQuestion = (n) => ({
    question: `Question ${n}`,
    correct_answer: `Right ${n}`,
    incorrect_answers: [`Wrong ${n}a`, `Wrong ${n}b`, `Wrong ${n}c`],
});

const okWith = (count) => ({
    ok: true,
    json: () =>
        Promise.resolve({
            response_code: 0,
            results: Array.from({ length: count }, (_, i) => rawQuestion(i)),
        }),
});

const flush = async () => {
    await act(async () => {
        await Promise.resolve();
        await Promise.resolve();
        await Promise.resolve();
    });
};

const startTriviaBattle = async () => {
    pressCard('Quiz!');
    await flush();
};

beforeEach(useGameClock);

afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    resetTriviaFetchProvider();
});

describe('trivia: a skill like the other six', () => {
    it('appears as a 7th skill, with its own fantasy name', () => {
        render(<App />);
        pressCard('Quiz!');
        expect(screen.getByText('Trivia Challenge')).toBeTruthy();
    });

    it('fetches a batch of questions and shows the first one when the battle opens', async () => {
        const fetchSpy = vi.fn().mockResolvedValue(okWith(10));
        setTriviaFetchProvider(fetchSpy);
        render(<App />);

        await startTriviaBattle();

        expect(fetchSpy).toHaveBeenCalledTimes(1);
        expect(screen.getByText('Question 0')).toBeTruthy();
        expect(screen.getByText('Right 0')).toBeTruthy();
        expect(screen.getByText('Wrong 0a')).toBeTruthy();
    });

    it('a correct answer deals damage, exactly like a math battle', async () => {
        setTriviaFetchProvider(vi.fn().mockResolvedValue(okWith(10)));
        render(<App />);
        await startTriviaBattle();

        fireEvent.click(screen.getByText('Right 0'));

        expect(trivia()).toMatchObject({ level: 1, xp: 20, mobHealth: 48, mobMaxHealth: 60 });
    });

    it('moves to the next question in the queue after answering', async () => {
        setTriviaFetchProvider(vi.fn().mockResolvedValue(okWith(10)));
        render(<App />);
        await startTriviaBattle();

        fireEvent.click(screen.getByText('Right 0'));

        expect(screen.getByText('Question 1')).toBeTruthy();
    });

    it('a wrong answer does not hurt the mob', async () => {
        setTriviaFetchProvider(vi.fn().mockResolvedValue(okWith(10)));
        render(<App />);
        await startTriviaBattle();

        fireEvent.click(screen.getByText('Wrong 0a'));

        expect(trivia()).toMatchObject({ level: 1, xp: 0, mobHealth: 60 });
    });

    it('five right answers defeat the mob and count towards the stats, like any other skill', async () => {
        setTriviaFetchProvider(vi.fn().mockResolvedValue(okWith(10)));
        render(<App />);
        await startTriviaBattle();
        const firstMob = trivia().currentMob;

        for (let hit = 0; hit < 5; hit++) {
            const answer = screen.getByText(new RegExp(`^Right \\d+$`));
            fireEvent.click(answer);
        }

        expect(trivia()).toMatchObject({ level: 2, xp: 0, mobHealth: 60, mobMaxHealth: 60 });
        expect(save().stats).toMatchObject({ totalMobsDefeated: 1, uniqueMobsDefeated: [firstMob] });
    });

    it('participates in Jack of All Trades like the 6 original skills', async () => {
        setTriviaFetchProvider(vi.fn().mockResolvedValue(okWith(10)));
        render(<App />);
        await startTriviaBattle();
        expect(trivia().level).toBe(1);
    });
});

describe('trivia: when the API fails', () => {
    it('shows a retry button instead of crashing', async () => {
        setTriviaFetchProvider(vi.fn().mockRejectedValue(new Error('network down')));
        render(<App />);

        await startTriviaBattle();

        expect(screen.getByText(/Couldn't load trivia questions/)).toBeTruthy();
        expect(screen.getByText('Retry')).toBeTruthy();
    });

    it('recovers once retry succeeds', async () => {
        const fetchSpy = vi.fn().mockRejectedValueOnce(new Error('down')).mockResolvedValue(okWith(10));
        setTriviaFetchProvider(fetchSpy);
        render(<App />);
        await startTriviaBattle();

        fireEvent.click(screen.getByText('Retry'));
        await flush();

        expect(screen.getByText('Question 0')).toBeTruthy();
    });

    it('tells the player to wait when the service answers with too many requests', async () => {
        setTriviaFetchProvider(vi.fn().mockResolvedValue({ ok: false, status: 429 }));
        render(<App />);

        await startTriviaBattle();

        expect(screen.getByText(/Too many requests/)).toBeTruthy();
        expect(screen.getByText('Retry')).toBeTruthy();
    });

    it('shows a loading label on the card button while the questions are being fetched', async () => {
        setTriviaFetchProvider(vi.fn().mockReturnValue(new Promise(() => {})));
        render(<App />);

        await startTriviaBattle();

        expect(screen.getByText('Loading...')).toBeTruthy();
    });

    it('shows the loading label in French when the language is French', async () => {
        setTriviaFetchProvider(vi.fn().mockReturnValue(new Promise(() => {})));
        render(<App />);
        fireEvent.click(screen.getByLabelText('Change language'));
        fireEvent.click(screen.getByText('Français'));

        pressCard('Quiz !');
        await flush();

        expect(screen.getByText('Chargement...')).toBeTruthy();
    });

    it('shows the error message in French when the questions cannot be loaded', async () => {
        setTriviaFetchProvider(vi.fn().mockRejectedValue(new Error('down')));
        render(<App />);
        fireEvent.click(screen.getByLabelText('Change language'));
        fireEvent.click(screen.getByText('Français'));

        pressCard('Quiz !');
        await flush();

        expect(screen.getByText('Réessayer')).toBeTruthy();
    });
});
