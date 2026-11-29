import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from './App';
import { BUG_REPORT_TEXTS } from './constants/bugReportTexts';
import { MONITORING_TEXTS } from './constants/monitoringTexts';
import { resetMicrophoneProvider, setMicrophoneProvider } from './io/microphone';
import { monitor, recordCrash } from './monitoring';

const HEALTH = MONITORING_TEXTS.health;
const healthButton = () => screen.getByRole('button', { name: 'Open app health' });
const healthDrawer = () => document.querySelector(`[role="dialog"][aria-label="${HEALTH.title}"]`);
const bugDrawer = () => document.querySelector(`[role="dialog"][aria-label="${BUG_REPORT_TEXTS.drawerLabel}"]`);
const isOpen = (drawer) => !drawer.hasAttribute('inert');
const flowNames = () =>
    monitor
        .getEvents()
        .filter((event) => event.type === 'flow')
        .map((event) => event.name);

beforeEach(() => {
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
    monitor.clear();
});

afterEach(() => {
    resetMicrophoneProvider();
    localStorage.removeItem('heroSkills_v23_p1');
    localStorage.removeItem('heroSkills_v23_p1_corrupted');
    monitor.clear();
    vi.restoreAllMocks();
});

describe('the app health drawer in the game', () => {
    it('opens from its button, records the opening and closes with Escape', () => {
        render(<App />);
        expect(isOpen(healthDrawer())).toBe(false);

        fireEvent.click(healthButton());
        expect(isOpen(healthDrawer())).toBe(true);
        expect(flowNames()).toContain('drawer-open');

        fireEvent.keyDown(document, { key: 'Escape' });
        expect(isOpen(healthDrawer())).toBe(false);
    });

    it('closes when the overlay is clicked', () => {
        render(<App />);
        fireEvent.click(healthButton());
        const overlay = [...document.querySelectorAll('div.fixed.inset-0')].find((d) =>
            d.className.includes('bg-black/50'),
        );
        fireEvent.click(overlay);
        expect(isOpen(healthDrawer())).toBe(false);
    });

    it('gives way to the other drawers', () => {
        render(<App />);
        for (const label of ['Open settings', 'Open cosmetics', 'Open achievements', 'Report a bug']) {
            fireEvent.click(healthButton());
            expect(isOpen(healthDrawer())).toBe(true);
            fireEvent.click(screen.getByRole('button', { name: label }));
            expect(isOpen(healthDrawer())).toBe(false);
            fireEvent.keyDown(document, { key: 'Escape' });
        }
    });

    it('leads to the bug report when something looks wrong', () => {
        recordCrash(new Error('boom'), '');
        render(<App />);
        fireEvent.click(healthButton());
        fireEvent.click(screen.getByRole('button', { name: HEALTH.reportProblem }));
        expect(isOpen(healthDrawer())).toBe(false);
        expect(isOpen(bugDrawer())).toBe(true);
    });
});

describe('the key moments recorded by the game', () => {
    it('records the profile that is loaded', () => {
        render(<App />);
        expect(flowNames()).toContain('profile-loaded');
    });

    it('records a corrupted save', () => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        localStorage.setItem('heroSkills_v23_p1', '{oops');
        render(<App />);
        expect(flowNames()).toContain('save-corrupted');
    });

    it('records nothing about the save when it is fine', () => {
        render(<App />);
        expect(flowNames()).not.toContain('save-corrupted');
    });

    it('records a microphone that is refused', async () => {
        const refused = Object.assign(new Error('NotAllowedError'), { name: 'NotAllowedError' });
        setMicrophoneProvider(() => vi.fn().mockRejectedValue(refused));
        render(<App />);
        await waitFor(() => expect(flowNames()).toContain('mic-denied'));
    });
});
