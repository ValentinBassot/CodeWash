#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

export function electronEnv(env) {
    const clean = { ...env };
    delete clean.ELECTRON_RUN_AS_NODE;
    return clean;
}

export const nodeSystem = () => ({
    electronBinary: createRequire(import.meta.url)('electron'),
    env: process.env,
    argv: process.argv.slice(2),
    spawnProcess: spawn,
    setExitCode: (code) => {
        process.exitCode = code;
    },
});

export function runLocal(system = nodeSystem()) {
    const child = system.spawnProcess(system.electronBinary, ['.', ...system.argv], {
        stdio: 'inherit',
        env: electronEnv(system.env),
    });
    child.on('exit', (code, signal) => system.setExitCode(code ?? (signal ? 1 : 0)));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) runLocal();
