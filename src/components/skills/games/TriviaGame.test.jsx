import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import TriviaGame from './TriviaGame';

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
});
