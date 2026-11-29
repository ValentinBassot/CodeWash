import { describe, expect, it } from 'vitest';
import { ALL_TEXTS } from './index';
import { BUG_REPORT_TEXTS } from '../bugReportTexts';
import { MONITORING_TEXTS } from '../monitoringTexts';

const leaves = (value, prefix = '') => {
    if (typeof value === 'function' || typeof value !== 'object' || value === null) return [[prefix, value]];
    return Object.entries(value).flatMap(([key, v]) => leaves(v, prefix ? `${prefix}.${key}` : key));
};

describe('the bug report and the health drawers', () => {
    it('keep their English texts defined once, in the constants', () => {
        expect(ALL_TEXTS.en.bugReport).toBe(BUG_REPORT_TEXTS);
        expect(ALL_TEXTS.en.health).toBe(MONITORING_TEXTS.health);
    });

    it('have the same keys and the same kind of value in French and in English', () => {
        for (const section of ['bugReport', 'health']) {
            const english = leaves(ALL_TEXTS.en[section]);
            const french = leaves(ALL_TEXTS.fr[section]);
            expect(french.map(([path]) => path)).toEqual(english.map(([path]) => path));
            french.forEach(([path, value], index) => {
                expect(typeof value, `${section}.${path}`).toBe(typeof english[index][1]);
                if (typeof value === 'string') expect(value.trim(), `${section}.${path}`).not.toBe('');
            });
        }
    });

    it('keep the placeholders of the health texts in French', () => {
        const placeholders = (text) => (text.match(/\{\w+\}/g) ?? []).sort();
        for (const [path, value] of leaves(ALL_TEXTS.en.health)) {
            const french = path.split('.').reduce((node, key) => node[key], ALL_TEXTS.fr.health);
            expect(placeholders(french), path).toEqual(placeholders(value));
        }
    });

    it('build French sentences with the number or the name they are given', () => {
        const fr = ALL_TEXTS.fr.bugReport;
        expect(fr.contact.mailLink('a@b.c')).toContain('a@b.c');
        expect(fr.validation.titleTooLong(120)).toContain('120');
        expect(fr.validation.descriptionTooLong(4000)).toContain('4000');
        expect(fr.validation.contactTooLong(200)).toContain('200');
        expect(fr.attachments.screenshotAttached('shot.png')).toContain('shot.png');
        expect(fr.attachments.errorLog(0)).toContain('Aucune erreur');
        expect(fr.attachments.errorLog(1)).toBe('1 erreur enregistrée sera incluse.');
        expect(fr.attachments.errorLog(3)).toBe('3 erreurs enregistrées seront incluses.');
        expect(fr.feedback.created(7)).toContain('7');
        expect(fr.tickets.created('2026-11-26')).toContain('2026-11-26');
        expect(fr.tickets.issueLink(7)).toContain('7');
    });
});
