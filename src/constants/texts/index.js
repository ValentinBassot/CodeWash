import { TEXTS as en } from './en';
import { TEXTS as fr } from './fr';

export const ALL_TEXTS = { en, fr };

const fillFrom = (fallback, value) => {
    if (typeof fallback !== 'object' || fallback === null) return value ?? fallback;
    return Object.fromEntries(Object.entries(fallback).map(([key, entry]) => [key, fillFrom(entry, value?.[key])]));
};

export const withEnglishFallback = (dictionary) => fillFrom(ALL_TEXTS.en, dictionary);
