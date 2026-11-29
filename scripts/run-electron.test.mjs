import { describe, it, expect, vi } from 'vitest';
import { EventEmitter } from 'node:events';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { electronEnv, nodeSystem, runLocal } from './run-electron.mjs';

describe('electronEnv', () => {
    it('removes ELECTRON_RUN_AS_NODE so Electron starts as an app', () => {
        expect(electronEnv({ ELECTRON_RUN_AS_NODE: '1', PATH: '/bin' })).toEqual({ PATH: '/bin' });
    });

    it('does not mutate the caller environment', () => {
        const env = { ELECTRON_RUN_AS_NODE: '1' };
        electronEnv(env);
        expect(env).toEqual({ ELECTRON_RUN_AS_NODE: '1' });
    });
});

const setup = (overrides = {}) => {
    const child = new EventEmitter();
    const system = {
        electronBinary: '/project/node_modules/electron/dist/electron',
        env: { ELECTRON_RUN_AS_NODE: '1', PATH: '/bin' },
        argv: ['--flag'],
        spawnProcess: vi.fn(() => child),
        setExitCode: vi.fn(),
        ...overrides,
    };
    return { system, child };
};

describe('runLocal', () => {
    it('starts Electron on the project with the given arguments and a clean environment', () => {
        const { system } = setup();
        runLocal(system);
        expect(system.spawnProcess).toHaveBeenCalledTimes(1);
        const [binary, args, options] = system.spawnProcess.mock.calls[0];
        expect(binary).toBe('/project/node_modules/electron/dist/electron');
        expect(args).toEqual(['.', '--flag']);
        expect(options).toEqual({ stdio: 'inherit', env: { PATH: '/bin' } });
    });

    it('does not set an exit code while Electron is running', () => {
        const { system } = setup();
        runLocal(system);
        expect(system.setExitCode).not.toHaveBeenCalled();
    });

    it.each([
        ['the exit code of Electron', [4, null], 4],
        ['1 when Electron is killed by a signal', [null, 'SIGTERM'], 1],
        ['0 when Electron ends without a code', [null, null], 0],
    ])('sets %s', (_name, [code, signal], expected) => {
        const { system, child } = setup();
        runLocal(system);
        child.emit('exit', code, signal);
        expect(system.setExitCode).toHaveBeenCalledWith(expected);
    });
});

describe('nodeSystem', () => {
    it('plugs the installed Electron, the real process and its arguments', () => {
        const system = nodeSystem();
        expect(system.electronBinary).toBe(createRequire(import.meta.url)('electron'));
        expect(system.spawnProcess).toBe(spawn);
        expect(system.env).toBe(process.env);
        expect(system.argv).toEqual(process.argv.slice(2));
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
