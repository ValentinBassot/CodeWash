import { describe, expect, it } from 'vitest';
import { ALL_TEXTS } from './index';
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
});
