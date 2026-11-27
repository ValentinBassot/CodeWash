const browserFetch = (url, options) => fetch(url, options);

let provider = browserFetch;

export const setTriviaFetchProvider = (next) => {
    provider = next;
};

export const resetTriviaFetchProvider = () => {
    provider = browserFetch;
};

export const DEFAULT_TRIVIA_API_URL = 'https://opentdb.com/api.php';
export const TRIVIA_TIMEOUT_MS = 10000;

export class TriviaApiError extends Error {
    constructor(kind, message) {
        super(message);
        this.kind = kind;
    }
}

const RATE_LIMIT_HTTP_STATUS = 429;
const RATE_LIMIT_RESPONSE_CODE = 5;

const request = async (url, signal) => {
    const response = await provider(url, { signal });
    if (!response.ok) {
        const kind = response.status === RATE_LIMIT_HTTP_STATUS ? 'rate-limit' : 'http';
        throw new TriviaApiError(kind, `Trivia API responded with ${response.status}`);
    }

    const data = await response.json();
    if (data.response_code !== 0) {
        const kind = data.response_code === RATE_LIMIT_RESPONSE_CODE ? 'rate-limit' : 'api';
        throw new TriviaApiError(kind, `Trivia API response_code ${data.response_code}`);
    }
    return data.results;
};

const withTimeout = (url, timeoutMs) =>
    new Promise((resolve, reject) => {
        const controller = new AbortController();
        const timer = setTimeout(() => {
            controller.abort();
            reject(new TriviaApiError('timeout', `Trivia API did not answer within ${timeoutMs} ms`));
        }, timeoutMs);
        request(url, controller.signal)
            .then(resolve, reject)
            .finally(() => clearTimeout(timer));
    });

export const fetchTriviaQuestions = async ({ amount = 10, difficulty, apiUrl, timeoutMs = TRIVIA_TIMEOUT_MS } = {}) => {
    const base = apiUrl || DEFAULT_TRIVIA_API_URL;
    const params = new URLSearchParams({ amount: String(amount), type: 'multiple', encode: 'url3986' });
    if (difficulty) params.set('difficulty', difficulty);

    return withTimeout(`${base}?${params.toString()}`, timeoutMs);
};
