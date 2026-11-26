import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchTriviaQuestions } from '../io/triviaApi';
import { buildTriviaChallenge, triviaDifficultyFor } from '../domain/trivia';
import { config } from '../config';

export const TRIVIA_BATCH_SIZE = 10;
export const TRIVIA_REFILL_THRESHOLD = 3;

export const useTriviaQueue = () => {
    const [queue, setQueue] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [hasError, setHasError] = useState(false);
    const queueRef = useRef([]);
    const isFetchingRef = useRef(false);

    useEffect(() => {
        queueRef.current = queue;
    }, [queue]);

    const refill = useCallback(async (gameDifficulty) => {
        if (isFetchingRef.current) return;
        isFetchingRef.current = true;
        setIsLoading(true);
        try {
            const results = await fetchTriviaQuestions({
                amount: TRIVIA_BATCH_SIZE,
                difficulty: triviaDifficultyFor(gameDifficulty),
                apiUrl: config.triviaApiUrl || undefined,
            });
            const built = results.map(buildTriviaChallenge);
            queueRef.current = [...queueRef.current, ...built];
            setQueue(queueRef.current);
            setHasError(false);
        } catch {
            setHasError(true);
        } finally {
            isFetchingRef.current = false;
            setIsLoading(false);
        }
    }, []);

    const ensureReady = useCallback(
        async (gameDifficulty) => {
            if (queueRef.current.length === 0) await refill(gameDifficulty);
        },
        [refill],
    );

    const consumeNext = useCallback(
        (gameDifficulty) => {
            const [next, ...rest] = queueRef.current;
            queueRef.current = rest;
            setQueue(rest);
            if (next && rest.length <= TRIVIA_REFILL_THRESHOLD) refill(gameDifficulty);
            return next ?? null;
        },
        [refill],
    );

    return { queue, isLoading, hasError, ensureReady, consumeNext, retry: refill };
};
