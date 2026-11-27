import { describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useLanguage } from './useLanguage';

const memoryStorage = (entries = {}) => {
    const data = { ...entries };
    return {
        data,
        getItem: (key) => (key in data ? data[key] : null),
        setItem: (key, value) => {
            data[key] = String(value);
        },
        removeItem: (key) => {
            delete data[key];
        },
    };
};

describe('useLanguage', () => {
    it('defaults to English, with the English texts', () => {
        const { result } = renderHook(() => useLanguage(memoryStorage()));
        expect(result.current.language).toBe('en');
        expect(result.current.texts.topBar.openSettings).toBe('Open settings');
    });

    it('reads a previously saved language back', () => {
        const { result } = renderHook(() => useLanguage(memoryStorage({ heroLanguage_v1: 'fr' })));
        expect(result.current.language).toBe('fr');
        expect(result.current.texts.topBar.openSettings).toBe('Ouvrir les réglages');
    });

    it('switches language and saves the choice at once', () => {
        const storage = memoryStorage();
        const { result } = renderHook(() => useLanguage(storage));

        act(() => result.current.setLanguage('fr'));

        expect(result.current.language).toBe('fr');
        expect(result.current.texts.topBar.openSettings).toBe('Ouvrir les réglages');
        expect(storage.data.heroLanguage_v1).toBe('fr');
    });

    it('ignores an unsupported language', () => {
        const { result } = renderHook(() => useLanguage(memoryStorage()));

        act(() => result.current.setLanguage('klingon'));

        expect(result.current.language).toBe('en');
    });

    it('tells the document which language the page is in', () => {
        const { result } = renderHook(() => useLanguage(memoryStorage()));
        expect(document.documentElement.lang).toBe('en');

        act(() => result.current.setLanguage('fr'));

        expect(document.documentElement.lang).toBe('fr');
    });

    it('keeps the same texts object between renders of the same language', () => {
        const { result, rerender } = renderHook(() => useLanguage(memoryStorage()));
        const first = result.current.texts;

        rerender();

        expect(result.current.texts).toBe(first);
    });
});
