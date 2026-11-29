import { random } from './random';

export const decodeTriviaText = (value) => decodeURIComponent(value);

export const shuffle = (items) => {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
};

export const triviaDifficultyFor = (gameDifficulty) => {
    if (gameDifficulty <= 2) return 'easy';
    if (gameDifficulty <= 5) return 'medium';
    return 'hard';
};

export const buildTriviaChallenge = (rawResult) => {
    const question = decodeTriviaText(rawResult.question);
    const answer = decodeTriviaText(rawResult.correct_answer);
    const incorrectAnswers = rawResult.incorrect_answers.map(decodeTriviaText);
    return {
        type: 'trivia',
        question,
        answer,
        options: shuffle([answer, ...incorrectAnswers]),
        category: rawResult.category ? decodeTriviaText(rawResult.category) : null,
    };
};

export const judgeTriviaAnswer = (selected, challenge) => (selected === challenge?.answer ? 'correct' : 'wrong');
