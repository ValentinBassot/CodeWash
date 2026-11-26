import { useEffect, useState } from 'react';
import { ALL_TEXTS } from '../constants/texts';
import { isSupportedLanguage } from '../domain/language';
import { browserStorage, readLanguage, writeLanguage } from '../persistence/profileStorage';

export const useLanguage = (storage = browserStorage) => {
    const [language, setLanguageState] = useState(() => readLanguage(storage));

    useEffect(() => {
        writeLanguage(storage, language);
    }, [storage, language]);

    const setLanguage = (next) => {
        if (isSupportedLanguage(next)) setLanguageState(next);
    };

    return { language, setLanguage, texts: ALL_TEXTS[language] };
};
