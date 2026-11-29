import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import BugReportDrawer from './BugReportDrawer';
import { ALL_TEXTS } from '../../constants/texts';
import { resetClock, setClock } from '../../domain/clock';
import { clearErrorLog, recordError } from '../../io/errorLog';
import { addTicket } from '../../persistence/profileStorage';

const FR = ALL_TEXTS.fr.bugReport;
const SETTINGS = { bugReportEmail: 'support@example.com', bugReportRepo: 'owner/game' };

const memoryStorage = () => {
    const data = {};
    return {
        getItem: (key) => (key in data ? data[key] : null),
        setItem: (key, value) => {
            data[key] = String(value);
        },
        removeItem: (key) => {
            delete data[key];
        },
    };
};

const show = (props = {}) =>
    render(
        <BugReportDrawer
            isOpen
            onClose={() => {}}
            onOpen={() => {}}
            storage={memoryStorage()}
            settings={SETTINGS}
            texts={FR}
            {...props}
        />,
    );

beforeEach(() => {
    setClock(() => Date.parse('2026-11-26T12:00:00Z'));
    clearErrorLog();
});

afterEach(() => {
    resetClock();
    clearErrorLog();
});

describe('BugReportDrawer in French', () => {
    it('shows the title, the form and the sections in French', () => {
        show();
        expect(screen.getByRole('dialog', { name: 'Signaler un bug' })).toBeTruthy();
        expect(screen.getByRole('heading', { name: /Signaler un bug/ })).toBeTruthy();
        expect(screen.getByLabelText('Titre')).toBeTruthy();
        expect(screen.getByLabelText('Catégorie')).toBeTruthy();
        expect(screen.getByRole('option', { name: 'Le jeu a planté ou s’est figé' })).toBeTruthy();
        expect(screen.getByPlaceholderText('Ce qui s’est passé, en quelques mots')).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Fermer' })).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Créer le ticket GitHub' })).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Envoyer par e-mail' })).toBeTruthy();
        expect(screen.getByRole('link', { name: 'Écrire à support@example.com' })).toBeTruthy();
    });

    it('shows the tickets heading, the empty message and the token section in French', () => {
        show();
        expect(screen.getByRole('heading', { name: 'Tickets' })).toBeTruthy();
        expect(screen.getByText('Aucun ticket pour le moment.')).toBeTruthy();
        expect(screen.getByRole('heading', { name: 'Avancé : créer les tickets depuis le jeu' })).toBeTruthy();
        expect(screen.getByLabelText('Jeton GitHub')).toBeTruthy();
        expect(screen.getByText('Aucun jeton enregistré.')).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Enregistrer le jeton' })).toBeTruthy();
    });

    it('gives the validation messages in French', () => {
        show();
        fireEvent.click(screen.getByRole('button', { name: 'Créer le ticket GitHub' }));
        expect(screen.getByText('Donner un titre au signalement.')).toBeTruthy();
        expect(screen.getByText('Décrire ce qui s’est passé.')).toBeTruthy();
        expect(screen.getByText('Certains champs demandent de l’attention.')).toBeTruthy();
    });

    it('gives the length limits in French', () => {
        show();
        fireEvent.change(screen.getByLabelText('Titre'), { target: { value: 'a'.repeat(121) } });
        fireEvent.change(screen.getByLabelText('E-mail (facultatif)'), { target: { value: 'nope' } });
        fireEvent.click(screen.getByRole('button', { name: 'Créer le ticket GitHub' }));
        expect(screen.getByText('Le titre est trop long (120 caractères au maximum).')).toBeTruthy();
        expect(screen.getByText('Ce n’est pas une adresse e-mail.')).toBeTruthy();
    });

    it('counts the recorded errors in French', () => {
        const { unmount } = show();
        expect(screen.getByText('Aucune erreur enregistrée : le journal d’erreurs est vide.')).toBeTruthy();
        unmount();
        recordError('window', 'boom');
        show();
        expect(screen.getByText('1 erreur enregistrée sera incluse.')).toBeTruthy();
    });

    it('shows the state of a ticket and the link form in French', () => {
        const storage = memoryStorage();
        addTicket(storage, {
            state: 'opened',
            ticket: { title: 'Le boss ne meurt pas', createdAt: '2026-11-26T12:00:00.000Z' },
        });
        show({ storage });
        expect(screen.getByText('Le boss ne meurt pas')).toBeTruthy();
        expect(screen.getByText('Créé le 2026-11-26')).toBeTruthy();
        expect(screen.getByText('Page GitHub ouverte')).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Renvoyer' })).toBeTruthy();
        expect(screen.getByLabelText('Coller le lien du ticket')).toBeTruthy();
        fireEvent.change(screen.getByLabelText('Coller le lien du ticket'), { target: { value: 'nope' } });
        fireEvent.click(screen.getByRole('button', { name: 'Enregistrer le lien' }));
        expect(screen.getByText('Ce n’est pas un lien vers un ticket de ce dépôt.')).toBeTruthy();
    });
});
