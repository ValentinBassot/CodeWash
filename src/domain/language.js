export const LANGUAGES = [
    { code: 'en', name: 'English' },
    { code: 'fr', name: 'Français' },
];

export const DEFAULT_LANGUAGE = 'en';

export const isSupportedLanguage = (code) => LANGUAGES.some((language) => language.code === code);
