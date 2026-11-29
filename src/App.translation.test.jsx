import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';
import { pressCard, useGameClock } from './test/game';

const openLanguagePicker = () => fireEvent.click(screen.getByLabelText('Change language'));

beforeEach(useGameClock);

afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
});

describe('language switch', () => {
    it('starts in English', () => {
        render(<App />);
        expect(screen.getByLabelText('Open settings')).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Enchant!' })).toBeTruthy();
    });

    it('the language button opens a list with English and French', () => {
        render(<App />);
        openLanguagePicker();
        expect(screen.getByText('English')).toBeTruthy();
        expect(screen.getByText('Français')).toBeTruthy();
    });

    it('switching to French changes the top bar, the skill cards and saves the choice', () => {
        render(<App />);
        openLanguagePicker();

        fireEvent.click(screen.getByText('Français'));

        expect(screen.getByLabelText('Ouvrir les réglages')).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Enchanter !' })).toBeTruthy();
        expect(localStorage.getItem('heroLanguage_v1')).toBe('fr');
    });

    it('switching back to English restores the original text', () => {
        render(<App />);
        openLanguagePicker();
        fireEvent.click(screen.getByText('Français'));

        fireEvent.click(screen.getByLabelText('Changer de langue'));
        fireEvent.click(screen.getByText('English'));

        expect(screen.getByRole('button', { name: 'Enchant!' })).toBeTruthy();
        expect(localStorage.getItem('heroLanguage_v1')).toBe('en');
    });

    it('the saved language is kept across a reload', () => {
        const { unmount } = render(<App />);
        openLanguagePicker();
        fireEvent.click(screen.getByText('Français'));
        unmount();

        render(<App />);

        expect(screen.getByRole('button', { name: 'Enchanter !' })).toBeTruthy();
    });

    it('a battle still opens in French: the fantasy name is translated and the card can still be used', () => {
        render(<App />);
        openLanguagePicker();
        fireEvent.click(screen.getByText('Français'));

        expect(screen.getByText('Table d’enchantement')).toBeTruthy();
        pressCard('Enchanter !');
        expect(screen.queryByRole('button', { name: 'Enchanter !' })).toBeNull();
    });
});
