const browserFetch = (url) => fetch(url);

let provider = browserFetch;

export const setTriviaFetchProvider = (next) => {
    provider = next;
};

export const resetTriviaFetchProvider = () => {
    provider = browserFetch;
};

export const DEFAULT_TRIVIA_API_URL = 'https://opentdb.com/api.php';

export const fetchTriviaQuestions = async ({ amount = 10, difficulty, apiUrl } = {}) => {
    const base = apiUrl || DEFAULT_TRIVIA_API_URL;
    const params = new URLSearchParams({ amount: String(amount), type: 'multiple', encode: 'url3986' });
    if (difficulty) params.set('difficulty', difficulty);

    const response = await provider(`${base}?${params.toString()}`);
    if (!response.ok) throw new Error(`Trivia API responded with ${response.status}`);

    const data = await response.json();
    if (data.response_code !== 0) throw new Error(`Trivia API response_code ${data.response_code}`);
    return data.results;
};
