import { afterEach, describe, expect, it } from 'vitest';
import { resetRandomSource, setRandomSource } from './random';
import { buildTriviaChallenge, decodeTriviaText, judgeTriviaAnswer, shuffle, triviaDifficultyFor } from './trivia';

afterEach(() => resetRandomSource());

describe('decodeTriviaText', () => {
    it('decodes percent-encoded text (the url3986 encoding opentdb uses)', () => {
        expect(decodeTriviaText('What%20is%20H%26M%3F')).toBe('What is H&M?');
    });
});

describe('shuffle', () => {
    it('does not mutate the input array', () => {
        const input = ['a', 'b', 'c'];
        shuffle(input);
        expect(input).toEqual(['a', 'b', 'c']);
    });

    it('keeps every item, reordered deterministically by the injectable random source', () => {
        setRandomSource(() => 0);
        expect(shuffle(['a', 'b', 'c']).sort()).toEqual(['a', 'b', 'c']);
        expect(shuffle(['a', 'b', 'c'])).toEqual(shuffle(['a', 'b', 'c']));
        setRandomSource(() => 0.999);
        expect(shuffle(['a', 'b', 'c']).sort()).toEqual(['a', 'b', 'c']);
    });
});

describe('triviaDifficultyFor', () => {
    it('maps the game difficulty (1-7) to the three opentdb levels', () => {
        expect(triviaDifficultyFor(1)).toBe('easy');
        expect(triviaDifficultyFor(2)).toBe('easy');
        expect(triviaDifficultyFor(3)).toBe('medium');
        expect(triviaDifficultyFor(5)).toBe('medium');
        expect(triviaDifficultyFor(6)).toBe('hard');
        expect(triviaDifficultyFor(7)).toBe('hard');
    });
});

describe('buildTriviaChallenge', () => {
    it('decodes every field and shuffles the options with the correct answer among them', () => {
        setRandomSource(() => 0);
        const challenge = buildTriviaChallenge({
            category: 'General%20Knowledge',
            question: 'What%20is%202%2B2%3F',
            correct_answer: '4',
            incorrect_answers: ['3', '5', '22'],
        });
        expect(challenge.type).toBe('trivia');
        expect(challenge.question).toBe('What is 2+2?');
        expect(challenge.answer).toBe('4');
        expect(challenge.category).toBe('General Knowledge');
        expect(challenge.options.sort()).toEqual(['22', '3', '4', '5']);
    });

    it('has no category when the API does not send one', () => {
        const challenge = buildTriviaChallenge({
            question: 'Q',
            correct_answer: 'A',
            incorrect_answers: ['B'],
        });
        expect(challenge.category).toBeNull();
    });
});

describe('judgeTriviaAnswer', () => {
    const challenge = { answer: 'Paris' };

    it('is correct only for the exact recorded answer', () => {
        expect(judgeTriviaAnswer('Paris', challenge)).toBe('correct');
        expect(judgeTriviaAnswer('London', challenge)).toBe('wrong');
    });

    it('is wrong when there is no challenge', () => {
        expect(judgeTriviaAnswer('Paris', null)).toBe('wrong');
    });
});
