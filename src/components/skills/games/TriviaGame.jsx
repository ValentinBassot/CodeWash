import React from 'react';
import { judgeTriviaAnswer } from '../../../domain/trivia';

const TriviaGame = ({ challenge, isLoading, hasError, onRetry, onAnswer }) => {
    if (isLoading) {
        return (
            <div className="flex-1 flex items-center justify-center text-gray-300 text-xl text-center p-4">
                Loading questions...
            </div>
        );
    }

    if (hasError || !challenge) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center p-4">
                <p className="text-red-400 text-lg">Couldn&apos;t load trivia questions. Check your connection.</p>
                <button
                    onClick={onRetry}
                    className="bg-purple-600 hover:bg-purple-500 text-white font-bold py-2 px-6 rounded shadow-[0_4px_0_#581c87] active:shadow-none active:translate-y-[4px] transition-all"
                >
                    Retry
                </button>
            </div>
        );
    }

    const choose = (option) => {
        onAnswer(judgeTriviaAnswer(option, challenge) === 'correct' ? 'WIN' : 'WRONG');
    };

    return (
        <div className="flex-1 flex flex-col gap-3 w-full">
            <div className="flex-1 bg-black/40 rounded border-2 border-[#555] flex items-center justify-center p-3 text-center min-h-[80px]">
                <span className="text-white font-bold" style={{ fontSize: 'clamp(0.9rem, 5vw, 1.3rem)' }}>
                    {challenge.question}
                </span>
            </div>
            <div className="grid grid-cols-1 gap-2">
                {challenge.options.map((option) => (
                    <button
                        key={option}
                        onClick={() => choose(option)}
                        className="bg-purple-700 hover:bg-purple-600 text-white font-bold py-3 px-3 rounded shadow-[0_4px_0_#581c87] active:shadow-none active:translate-y-[4px] transition-all text-sm"
                    >
                        {option}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default TriviaGame;
