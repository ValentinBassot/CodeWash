import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import App from './App';
import { ALL_TEXTS } from './constants/texts';
import { useGameClock } from './test/game';

const fr = ALL_TEXTS.fr;

beforeEach(() => {
    useGameClock();
    localStorage.setItem('heroLanguage_v1', 'fr');
});

afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
});

const drawer = (name) => screen.getByRole('dialog', { name, hidden: true });

describe('the drawers in French', () => {
    it('the settings drawer is fully translated', () => {
        render(<App />);
        fireEvent.click(screen.getByLabelText(fr.topBar.openSettings));
        const settings = within(drawer(fr.settings.label));
        expect(settings.getByText(fr.settings.title)).toBeTruthy();
        expect(settings.getByText(fr.settings.selectFile)).toBeTruthy();
        expect(settings.getByText(fr.settings.audioConfiguration)).toBeTruthy();
        expect(settings.getByText(fr.settings.musicVolume)).toBeTruthy();
        expect(settings.getByText(fr.settings.sfxVolume)).toBeTruthy();
        expect(settings.getByLabelText(fr.settings.musicVolumeLabel)).toBeTruthy();
        expect(settings.getByText(fr.settings.dangerZone)).toBeTruthy();
        expect(settings.getByText(fr.settings.deleteProgress)).toBeTruthy();
        expect(settings.getAllByText(fr.settings.profile.skillProficiency)).toHaveLength(3);
        expect(settings.getAllByText(fr.settings.profile.level)).toHaveLength(3);
        expect(settings.queryByText('Select File')).toBeNull();
        expect(settings.queryByText('DELETE PROFILE PROGRESS')).toBeNull();
    });

    it('the cosmetics drawer is fully translated, the border effects included', () => {
        render(<App />);
        fireEvent.click(screen.getByLabelText(fr.topBar.openCosmetics));
        const cosmetics = within(drawer(fr.cosmetics.label));
        expect(cosmetics.getByText(fr.cosmetics.title)).toBeTruthy();
        expect(cosmetics.getByText(fr.cosmetics.themeSelect)).toBeTruthy();
        expect(cosmetics.getByLabelText(fr.cosmetics.themeList)).toBeTruthy();
        expect(cosmetics.getByText(fr.cosmetics.borderEffects)).toBeTruthy();
        expect(cosmetics.getAllByText(fr.cosmetics.active).length).toBeGreaterThan(0);
        for (const id of ['gradient', 'frost', 'fire', 'void', 'holo']) {
            expect(cosmetics.getAllByText(fr.cosmetics.effects[id].name).length).toBeGreaterThan(0);
        }
        expect(cosmetics.getAllByText(fr.cosmetics.effects.frost.description).length).toBeGreaterThan(0);
        expect(cosmetics.queryByText('Border Effects')).toBeNull();
        expect(cosmetics.queryByText('Frost')).toBeNull();
        expect(cosmetics.getAllByText(fr.cosmetics.locked).length).toBeGreaterThan(0);
        expect(cosmetics.getAllByText(fr.cosmetics.badgeRequired(fr.cosmetics.badges.Stone)).length).toBeGreaterThan(0);
    });

    it('the achievements drawer is fully translated', () => {
        render(<App />);
        fireEvent.click(screen.getByLabelText(fr.topBar.openAchievements));
        const menu = within(drawer(fr.menu.label));
        expect(menu.getByText(fr.menu.title)).toBeTruthy();
        expect(menu.getByText(fr.menu.totalLevel, { exact: false })).toBeTruthy();
        expect(menu.getByText(fr.menu.specialAchievements)).toBeTruthy();
        expect(menu.getByText(fr.menu.skillNames.reading)).toBeTruthy();
        expect(menu.getByText(fr.menu.skillNames.trivia)).toBeTruthy();
        expect(menu.queryByText('READING')).toBeNull();
        expect(menu.queryByText('Special Achievements')).toBeNull();
    });
});

describe('the dictionaries of the drawers', () => {
    it('French has a text for every border effect, every badge and every skill', () => {
        const en = ALL_TEXTS.en;
        expect(Object.keys(fr.cosmetics.effects).sort()).toEqual(Object.keys(en.cosmetics.effects).sort());
        expect(Object.keys(fr.cosmetics.badges).sort()).toEqual(Object.keys(en.cosmetics.badges).sort());
        expect(Object.keys(fr.menu.skillNames).sort()).toEqual(Object.keys(en.menu.skillNames).sort());
        expect(Object.keys(fr.menu.tiers).sort()).toEqual(Object.keys(en.menu.tiers).sort());
    });

    it('the texts with a number or a badge give a French sentence', () => {
        expect(fr.cosmetics.badgeRequired('Or')).toBe('Badge Or requis');
        expect(fr.cosmetics.earnBadge('Or')).toContain('badge Or');
        expect(ALL_TEXTS.en.cosmetics.badgeRequired('Gold')).toBe('Gold Badge Required');
    });
});
