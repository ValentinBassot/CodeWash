import { describe, expect, it } from 'vitest';
import { ALL_TEXTS, withEnglishFallback } from './index';
import { LANGUAGES } from '../../domain/language';
import { SKILL_DATA } from '../gameData';
import { ACHIEVEMENTS } from '../achievements';

const paths = (value, prefix = '') => {
    if (typeof value !== 'object' || value === null) return [prefix];
    return Object.entries(value).flatMap(([key, v]) => paths(v, prefix ? `${prefix}.${key}` : key));
};

describe('ALL_TEXTS', () => {
    it('has one dictionary per supported language', () => {
        expect(Object.keys(ALL_TEXTS).sort()).toEqual(LANGUAGES.map((l) => l.code).sort());
    });

    it('every language has exactly the same keys as English (no missing translation)', () => {
        const enPaths = paths(ALL_TEXTS.en).sort();
        for (const [code, dictionary] of Object.entries(ALL_TEXTS)) {
            expect(paths(dictionary).sort(), `language "${code}" is missing or has extra keys`).toEqual(enPaths);
        }
    });

    it('no translated value is an empty string', () => {
        for (const dictionary of Object.values(ALL_TEXTS)) {
            const values = JSON.stringify(dictionary);
            expect(values).not.toContain('""');
        }
    });

    it('has a skills entry for every entry in SKILL_DATA', () => {
        for (const skill of SKILL_DATA) {
            expect(ALL_TEXTS.en.skills[skill.id], `missing skills.${skill.id}`).toBeDefined();
            expect(ALL_TEXTS.en.skills[skill.id].fantasyName).toBe(skill.fantasyName);
            expect(ALL_TEXTS.en.skills[skill.id].actionName).toBe(skill.actionName);
            expect(ALL_TEXTS.en.skills[skill.id].taskDescription).toBe(skill.taskDescription);
        }
    });

    it('has an achievements entry for every entry in ACHIEVEMENTS', () => {
        for (const [id, achievement] of Object.entries(ACHIEVEMENTS)) {
            expect(ALL_TEXTS.en.achievements[id], `missing achievements.${id}`).toBeDefined();
            expect(ALL_TEXTS.en.achievements[id].name).toBe(achievement.name);
            expect(ALL_TEXTS.en.achievements[id].description).toBe(achievement.description);
        }
    });

    it('has a trivia section with every message the quiz can show', () => {
        for (const dictionary of Object.values(ALL_TEXTS)) {
            expect(Object.keys(dictionary.trivia).sort()).toEqual([
                'loadError',
                'loadingAction',
                'loadingQuestions',
                'rateLimited',
                'retry',
            ]);
        }
    });

    it('tells French players that the trivia questions are in English', () => {
        expect(ALL_TEXTS.fr.skills.trivia.taskDescription).toContain('en anglais');
    });
});

describe('withEnglishFallback', () => {
    it('keeps a translated value and falls back to English for a missing top bar key', () => {
        const partial = { topBar: { openSettings: 'Réglages' }, skills: ALL_TEXTS.fr.skills };

        const texts = withEnglishFallback(partial);

        expect(texts.topBar.openSettings).toBe('Réglages');
        expect(texts.topBar.openLanguage).toBe(ALL_TEXTS.en.topBar.openLanguage);
    });

    it('falls back to English for a missing skill and a missing section', () => {
        const texts = withEnglishFallback({ skills: { math: { fantasyName: 'Calcul' } } });

        expect(texts.skills.math.fantasyName).toBe('Calcul');
        expect(texts.skills.math.actionName).toBe(ALL_TEXTS.en.skills.math.actionName);
        expect(texts.skills.reading).toEqual(ALL_TEXTS.en.skills.reading);
        expect(texts.trivia).toEqual(ALL_TEXTS.en.trivia);
    });

    it('returns the English texts when there is no dictionary at all', () => {
        expect(withEnglishFallback(undefined)).toEqual(ALL_TEXTS.en);
    });

    it('leaves a complete dictionary unchanged', () => {
        expect(withEnglishFallback(ALL_TEXTS.fr)).toEqual(ALL_TEXTS.fr);
    });
});
