import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import TriviaGame from './TriviaGame';
import { ALL_TEXTS } from '../../../constants/texts';

const challenge = {
    type: 'trivia',
    question: 'What is the capital of France?',
    answer: 'Paris',
    options: ['Paris', 'London', 'Berlin', 'Madrid'],
    category: 'Geography',
};

describe('TriviaGame', () => {
    it('shows a loading message while questions are being fetched', () => {
        render(<TriviaGame isLoading onAnswer={vi.fn()} />);
        expect(screen.getByText(/Loading questions/)).toBeTruthy();
    });

    it('shows a retry button when there is an error', () => {
        const onRetry = vi.fn();
        render(<TriviaGame hasError onRetry={onRetry} onAnswer={vi.fn()} />);
        fireEvent.click(screen.getByText('Retry'));
        expect(onRetry).toHaveBeenCalledTimes(1);
    });

    it('shows a retry button when there is no challenge yet, even without an explicit error', () => {
        render(<TriviaGame challenge={null} onRetry={vi.fn()} onAnswer={vi.fn()} />);
        expect(screen.getByText('Retry')).toBeTruthy();
    });

    it('shows the question and every option', () => {
        render(<TriviaGame challenge={challenge} onAnswer={vi.fn()} />);
        expect(screen.getByText('What is the capital of France?')).toBeTruthy();
        for (const option of challenge.options) expect(screen.getByText(option)).toBeTruthy();
    });

    it('answers WIN when the correct option is chosen', () => {
        const onAnswer = vi.fn();
        render(<TriviaGame challenge={challenge} onAnswer={onAnswer} />);
        fireEvent.click(screen.getByText('Paris'));
        expect(onAnswer).toHaveBeenCalledWith('WIN');
    });

    it('answers WRONG when an incorrect option is chosen', () => {
        const onAnswer = vi.fn();
        render(<TriviaGame challenge={challenge} onAnswer={onAnswer} />);
        fireEvent.click(screen.getByText('Berlin'));
        expect(onAnswer).toHaveBeenCalledWith('WRONG');
    });

    it('shows the dedicated message when the service says there are too many requests', () => {
        render(<TriviaGame hasError errorKind="rate-limit" onRetry={vi.fn()} onAnswer={vi.fn()} />);
        expect(screen.getByText(/Too many requests/)).toBeTruthy();
        expect(screen.getByText('Retry')).toBeTruthy();
    });

    it('shows the general message for any other error', () => {
        render(<TriviaGame hasError errorKind="timeout" onRetry={vi.fn()} onAnswer={vi.fn()} />);
        expect(screen.getByText(/Couldn't load trivia questions/)).toBeTruthy();
    });

    it('speaks French when given the French texts', () => {
        const fr = ALL_TEXTS.fr.trivia;
        const { rerender } = render(<TriviaGame isLoading triviaTexts={fr} onAnswer={vi.fn()} />);
        expect(screen.getByText('Chargement des questions...')).toBeTruthy();

        rerender(<TriviaGame hasError triviaTexts={fr} onRetry={vi.fn()} onAnswer={vi.fn()} />);
        expect(screen.getByText('Réessayer')).toBeTruthy();
        expect(screen.getByText(fr.loadError)).toBeTruthy();
    });
});
