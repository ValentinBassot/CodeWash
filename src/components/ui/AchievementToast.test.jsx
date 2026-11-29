import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import AchievementToast from './AchievementToast';
import { ACHIEVEMENTS, PHANTOM_HUNTER_TIERS, TIER_NAMES } from '../../constants/achievements';

describe('AchievementToast', () => {
    it('renders nothing for an achievement that does not exist', () => {
        const { container } = render(<AchievementToast achievementId="nope" />);
        expect(container.firstChild).toBeNull();
    });

    it('shows the name of a one-time achievement without a tier', () => {
        render(<AchievementToast achievementId="first_steps" />);
        expect(screen.getByText('ACHIEVEMENT UNLOCKED!')).toBeTruthy();
        expect(screen.getByText(ACHIEVEMENTS.first_steps.name)).toBeTruthy();
        expect(screen.queryByText(/ Tier$/)).toBeNull();
    });

    it('shows the name of the tier reached and the tier of a tiered achievement', () => {
        render(<AchievementToast achievementId="phantom_hunter" tierIndex={2} />);
        expect(screen.getByText(PHANTOM_HUNTER_TIERS[2].tierName)).toBeTruthy();
        expect(screen.getByText(`${TIER_NAMES[2]} Tier`)).toBeTruthy();
    });

    it('keeps the plain name of a tiered achievement while no tier is given', () => {
        render(<AchievementToast achievementId="phantom_hunter" />);
        expect(screen.getByText(ACHIEVEMENTS.phantom_hunter.name)).toBeTruthy();
        expect(screen.queryByText(/ Tier$/)).toBeNull();
    });
});
