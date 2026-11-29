import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import LanguagePicker from './LanguagePicker';

describe('LanguagePicker', () => {
    it('is closed by default', () => {
        render(<LanguagePicker language="en" setLanguage={vi.fn()} label="Change language" />);
        expect(screen.queryByText('English')).toBeNull();
        expect(screen.queryByText('Français')).toBeNull();
    });

    it('opens the language list on click', () => {
        render(<LanguagePicker language="en" setLanguage={vi.fn()} label="Change language" />);
        fireEvent.click(screen.getByLabelText('Change language'));
        expect(screen.getByText('English')).toBeTruthy();
        expect(screen.getByText('Français')).toBeTruthy();
    });

    it('marks the current language as checked', () => {
        render(<LanguagePicker language="fr" setLanguage={vi.fn()} label="Change language" />);
        fireEvent.click(screen.getByLabelText('Change language'));
        expect(screen.getByText('Français').getAttribute('aria-checked')).toBe('true');
        expect(screen.getByText('English').getAttribute('aria-checked')).toBe('false');
    });

    it('picking a language calls setLanguage and closes the list', () => {
        const setLanguage = vi.fn();
        render(<LanguagePicker language="en" setLanguage={setLanguage} label="Change language" />);
        fireEvent.click(screen.getByLabelText('Change language'));

        fireEvent.click(screen.getByText('Français'));

        expect(setLanguage).toHaveBeenCalledWith('fr');
        expect(screen.queryByText('Français')).toBeNull();
    });
});
