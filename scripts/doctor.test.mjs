import { describe, it, expect, vi } from 'vitest';
import { diagnose, main, nodeSystem, parseNpmVersion } from './doctor.mjs';

const healthy = { nodeVersion: 'v22.11.0', npmVersion: '10.9.0', env: {} };
const ids = (problems) => problems.map((p) => p.id);

describe('diagnose', () => {
    it('reports nothing on a supported environment', () => {
        expect(diagnose(healthy)).toEqual([]);
    });

    it('flags Node older than 20', () => {
        expect(ids(diagnose({ ...healthy, nodeVersion: 'v18.19.0' }))).toEqual(['node-too-old']);
    });

    it('flags npm older than 10 (cannot read the rolldown-vite alias in the lockfile)', () => {
        expect(ids(diagnose({ ...healthy, npmVersion: '9.2.0' }))).toEqual(['npm-too-old']);
    });

    it('flags ELECTRON_RUN_AS_NODE, which turns Electron into plain Node', () => {
        expect(ids(diagnose({ ...healthy, env: { ELECTRON_RUN_AS_NODE: '1' } }))).toEqual(['electron-run-as-node']);
    });

    it('does not flag npm when its version is unknown', () => {
        expect(diagnose({ ...healthy, npmVersion: undefined })).toEqual([]);
    });

    it('gives every problem a fix the reader can apply', () => {
        const all = diagnose({
            nodeVersion: 'v18.0.0',
            npmVersion: '9.2.0',
            env: { ELECTRON_RUN_AS_NODE: '1' },
        });
        expect(all).toHaveLength(3);
        for (const p of all) expect(p.fix).toMatch(/\S/);
    });
});

describe('parseNpmVersion', () => {
    it('reads the npm version from npm_config_user_agent', () => {
        expect(parseNpmVersion('npm/10.9.2 node/v22.22.1 linux x64 workspaces/false')).toBe('10.9.2');
    });

    it('returns undefined when not launched through npm', () => {
        expect(parseNpmVersion(undefined)).toBeUndefined();
        expect(parseNpmVersion('yarn/1.22.0 npm/? node/v22.0.0')).toBeUndefined();
    });
});

const mainSystem = (overrides = {}) => ({
    nodeVersion: 'v22.11.0',
    userAgent: 'npm/10.9.0 node/v22.11.0 linux x64',
    env: {},
    log: vi.fn(),
    error: vi.fn(),
    setExitCode: vi.fn(),
    ...overrides,
});

describe('main', () => {
    it('says the environment is fine and keeps a zero exit code', () => {
        const system = mainSystem();
        main(system);
        expect(system.log).toHaveBeenCalledWith('doctor: environment OK');
        expect(system.error).not.toHaveBeenCalled();
        expect(system.setExitCode).not.toHaveBeenCalled();
    });

    it('prints the message and the fix of a blocking problem and fails', () => {
        const system = mainSystem({ nodeVersion: 'v18.19.0' });
        main(system);
        expect(system.log).not.toHaveBeenCalled();
        expect(system.error).toHaveBeenCalledTimes(1);
        expect(system.error.mock.calls[0][0]).toMatch(
            /^doctor: Node v18\.19\.0 is too old[\s\S]*\n {2}fix: Install Node 22/,
        );
        expect(system.setExitCode).toHaveBeenCalledWith(1);
    });

    it('reads the npm version from the user agent and fails on npm 9', () => {
        const system = mainSystem({ userAgent: 'npm/9.2.0 node/v22.11.0 linux x64' });
        main(system);
        expect(system.error.mock.calls[0][0]).toContain('npm 9.2.0');
        expect(system.setExitCode).toHaveBeenCalledWith(1);
    });

    it('only warns about ELECTRON_RUN_AS_NODE: npm start clears it, so it is not a failure', () => {
        const system = mainSystem({ env: { ELECTRON_RUN_AS_NODE: '1' } });
        main(system);
        expect(system.error).toHaveBeenCalledTimes(1);
        expect(system.error.mock.calls[0][0]).toContain('ELECTRON_RUN_AS_NODE is set');
        expect(system.setExitCode).not.toHaveBeenCalled();
    });

    it('fails when a blocking problem comes with the warning, and prints every problem', () => {
        const system = mainSystem({ nodeVersion: 'v18.0.0', env: { ELECTRON_RUN_AS_NODE: '1' } });
        main(system);
        expect(system.error).toHaveBeenCalledTimes(2);
        expect(system.setExitCode).toHaveBeenCalledWith(1);
    });
});

describe('nodeSystem', () => {
    it('plugs the real process and the console', () => {
        const system = nodeSystem();
        expect(system.nodeVersion).toBe(process.version);
        expect(system.userAgent).toBe(process.env.npm_config_user_agent);
        expect(system.env).toBe(process.env);
        expect(system.log).toBe(console.log);
        expect(system.error).toBe(console.error);
    });

    it('sets the exit code of the process', () => {
        const before = process.exitCode;
        try {
            nodeSystem().setExitCode(0);
            expect(process.exitCode).toBe(0);
        } finally {
            process.exitCode = before;
        }
    });
});
