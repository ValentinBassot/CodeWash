import { describe, expect, it } from 'vitest';
import { DEFAULT_BUG_REPORT_REPO, parseConfig } from './config';

describe('parseConfig', () => {
    it('has only the project repository when nothing is configured', () => {
        expect(parseConfig({})).toEqual({
            bugReportEmail: null,
            bugReportRepo: DEFAULT_BUG_REPORT_REPO,
            bugReportGithubToken: null,
            triviaApiUrl: null,
        });
    });

    it('sends the bug reports to the repository of the project by default', () => {
        expect(DEFAULT_BUG_REPORT_REPO).toBe('EpitechBachelorPromo2028/B-ING-300-LYN-3-1-codewash-19');
    });

    it('lets VITE_BUG_REPORT_REPO replace the default repository', () => {
        expect(parseConfig({ VITE_BUG_REPORT_REPO: ' someone/fork ' }).bugReportRepo).toBe('someone/fork');
    });

    it('reads the bug report contact and the trivia API', () => {
        expect(
            parseConfig({
                VITE_BUG_REPORT_EMAIL: 'support@example.com',
                VITE_BUG_REPORT_REPO: 'ValentinBassot/CodeWash',
                VITE_TRIVIA_API_URL: 'https://example.com/api.php',
            }),
        ).toEqual({
            bugReportEmail: 'support@example.com',
            bugReportRepo: 'ValentinBassot/CodeWash',
            bugReportGithubToken: null,
            triviaApiUrl: 'https://example.com/api.php',
        });
    });

    it('trims spaces left in the .env file', () => {
        expect(parseConfig({ VITE_BUG_REPORT_EMAIL: '  support@example.com  ' }).bugReportEmail).toBe(
            'support@example.com',
        );
    });

    it('rejects a contact that is not an e-mail address', () => {
        expect(() => parseConfig({ VITE_BUG_REPORT_EMAIL: 'not-an-email' })).toThrow(/VITE_BUG_REPORT_EMAIL/);
    });

    it('rejects a repository that is not owner/name', () => {
        for (const bad of [
            'CodeWash',
            '../..',
            './x',
            'a/..',
            '../b',
            'a/b/c',
            'https://github.com/a/b',
            'a b/c',
            '/c',
        ]) {
            expect(() => parseConfig({ VITE_BUG_REPORT_REPO: bad })).toThrow(/VITE_BUG_REPORT_REPO/);
        }
    });

    it('rejects an API address that is not http or https', () => {
        expect(() => parseConfig({ VITE_TRIVIA_API_URL: 'ftp://example.com' })).toThrow(/VITE_TRIVIA_API_URL/);
        expect(() => parseConfig({ VITE_TRIVIA_API_URL: 'nope' })).toThrow(/VITE_TRIVIA_API_URL/);
    });

    it('treats an empty value as not configured', () => {
        expect(
            parseConfig({ VITE_BUG_REPORT_EMAIL: '', VITE_BUG_REPORT_REPO: ' ', VITE_TRIVIA_API_URL: '   ' }),
        ).toEqual({
            bugReportEmail: null,
            bugReportRepo: DEFAULT_BUG_REPORT_REPO,
            bugReportGithubToken: null,
            triviaApiUrl: null,
        });
    });

    it('reads the token of the bug report from the environment and trims it', () => {
        expect(parseConfig({ VITE_BUG_REPORT_GITHUB_TOKEN: '  fake-token-for-tests \n' }).bugReportGithubToken).toBe(
            'fake-token-for-tests',
        );
    });

    it('rejects a token with a space inside without writing it in the message', () => {
        let message = '';
        try {
            parseConfig({ VITE_BUG_REPORT_GITHUB_TOKEN: 'fake token for tests' });
        } catch (error) {
            message = error.message;
        }
        expect(message).toMatch(/VITE_BUG_REPORT_GITHUB_TOKEN/);
        expect(message).not.toContain('fake');
    });
});
