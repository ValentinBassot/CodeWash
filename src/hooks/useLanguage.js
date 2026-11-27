import { useEffect, useMemo, useState } from 'react';
import { ALL_TEXTS, withEnglishFallback } from '../constants/texts';
import { isSupportedLanguage } from '../domain/language';
import { browserStorage, readLanguage, writeLanguage } from '../persistence/profileStorage';

export const useLanguage = (storage = browserStorage) => {
    const [language, setLanguageState] = useState(() => readLanguage(storage));

    useEffect(() => {
        writeLanguage(storage, language);
    }, [storage, language]);

    useEffect(() => {
        document.documentElement.lang = language;
    }, [language]);

    const setLanguage = (next) => {
        if (isSupportedLanguage(next)) setLanguageState(next);
    };

    const texts = useMemo(() => withEnglishFallback(ALL_TEXTS[language]), [language]);

    return { language, setLanguage, texts };
};
