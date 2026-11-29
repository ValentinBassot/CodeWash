import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import HealthDrawer from './HealthDrawer';
import { ALL_TEXTS } from '../../constants/texts';
import { createCollector } from '../../monitoring/collector';

const FR = ALL_TEXTS.fr.health;

let collector;

beforeEach(() => {
    collector = createCollector({ capacity: 3 });
});

const open = () => render(<HealthDrawer isOpen onClose={() => {}} collector={collector} texts={FR} />);

describe('HealthDrawer in French', () => {
    it('shows the heading, the empty message and the privacy note in French', () => {
        open();
        expect(screen.getByRole('dialog', { name: 'Santé de l’application' })).toBeTruthy();
        expect(screen.getByRole('heading', { name: /Santé de l’application/ })).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Fermer' })).toBeTruthy();
        expect(screen.getByText('Rien n’a encore été enregistré dans cette session.')).toBeTruthy();
        expect(screen.getByText(/rien n’est envoyé nulle part/)).toBeTruthy();
    });

    it('shows the summary of the session in French', () => {
        collector.record('flow', { name: 'app-start' });
        collector.record('error', { errorType: 'TypeError' });
        open();
        expect(screen.getByRole('status').textContent).toContain('Tout semble en ordre.');
        expect(screen.getByText('TypeError : 1')).toBeTruthy();
        expect(screen.getByText('Application démarrée : 1')).toBeTruthy();
        expect(screen.getByText('2 événement(s) enregistré(s)')).toBeTruthy();
        expect(screen.getByRole('heading', { name: 'Plantages' })).toBeTruthy();
        expect(screen.getByText('Aucune opération mesurée.')).toBeTruthy();
        expect(screen.getByText('Aucun combat mesuré.')).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Exporter en JSON' })).toBeTruthy();
    });

    it('explains in French why a problem should be reported', () => {
        collector.record('crash', { errorType: 'RangeError', message: 'boom' });
        open();
        expect(screen.getByRole('status').textContent).toContain('Quelque chose semble anormal.');
        expect(screen.getByText('L’application a planté 1 fois.')).toBeTruthy();
    });
});
