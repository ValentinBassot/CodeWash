import { afterEach, describe, expect, it, vi } from 'vitest';
import { EventEmitter } from 'node:events';
import { execFileSync, spawn } from 'node:child_process';
import { get } from 'node:http';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import {
    DEFAULT_PORT,
    PORT,
    readEnvFile,
    resolvePort,
    browserArguments,
    browserCandidates,
    canOpenInBrowser,
    findBrowser,
    listen,
    nodeSystem,
    openInBrowser,
    profileDirectory,
    runBrowser,
    staticHandler,
} from './run-browser.mjs';

const WSL_KERNEL = '6.6.114.1-microsoft-standard-WSL2';

describe('browserCandidates', () => {
    it('looks for the Windows browsers through /mnt/c from WSL', () => {
        const list = browserCandidates({ platform: 'linux', wsl: true, env: {} });
        expect(list[0]).toBe('/mnt/c/Program Files/Google/Chrome/Application/chrome.exe');
        expect(list).toContain('/mnt/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe');
    });

    it('uses the program folders of Windows', () => {
        const env = { ProgramFiles: 'C:\\Program Files', LOCALAPPDATA: 'C:\\Users\\a\\AppData\\Local' };
        const list = browserCandidates({ platform: 'win32', wsl: false, env });
        expect(list[0]).toBe('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe');
        expect(list).toContain('C:\\Users\\a\\AppData\\Local\\Microsoft\\Edge\\Application\\msedge.exe');
        expect(list.some((entry) => entry.includes('undefined'))).toBe(false);
    });

    it('looks in the Applications folder on macOS', () => {
        const list = browserCandidates({ platform: 'darwin', wsl: false, env: {} });
        expect(list[0]).toBe('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
    });

    it('looks in the PATH on Linux', () => {
        const list = browserCandidates({ platform: 'linux', wsl: false, env: { PATH: '/usr/bin:/opt/bin' } });
        expect(list).toContain('/usr/bin/google-chrome');
        expect(list).toContain('/opt/bin/chromium');
    });

    it('finds nothing on Linux without a PATH', () => {
        expect(browserCandidates({ platform: 'linux', wsl: false, env: {} })).toEqual([]);
    });
});

describe('findBrowser', () => {
    it('returns the first browser that exists', () => {
        const wanted = '/mnt/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
        const found = findBrowser({ platform: 'linux', wsl: true, env: {}, exists: (file) => file === wanted });
        expect(found).toBe(wanted);
    });

    it('returns null when none exists', () => {
        expect(findBrowser({ platform: 'darwin', wsl: false, env: {}, exists: () => false })).toBeNull();
    });
});

describe('browserArguments', () => {
    it('opens the game as an application window with its own profile', () => {
        expect(browserArguments({ url: 'http://localhost:4173/', profileDir: '/p' })).toEqual([
            '--user-data-dir=/p',
            '--no-first-run',
            '--no-default-browser-check',
            '--app=http://localhost:4173/',
        ]);
    });
});

describe('profileDirectory', () => {
    it('lives in the Windows local data from WSL', () => {
        const dir = profileDirectory({
            wsl: true,
            platform: 'linux',
            env: {},
            home: '/home/a',
            windowsLocalAppData: () => 'C:\\Users\\a\\AppData\\Local',
        });
        expect(dir).toBe('C:\\Users\\a\\AppData\\Local\\CodeWash\\browser');
    });

    it('lives in the local data on Windows', () => {
        const dir = profileDirectory({
            wsl: false,
            platform: 'win32',
            env: { LOCALAPPDATA: 'C:\\Users\\b\\AppData\\Local' },
            home: 'C:\\Users\\b',
        });
        expect(dir).toBe('C:\\Users\\b\\AppData\\Local\\CodeWash\\browser');
    });

    it('lives in the home folder elsewhere', () => {
        const dir = profileDirectory({ wsl: false, platform: 'darwin', env: {}, home: '/Users/c' });
        expect(dir).toBe(path.join('/Users/c', '.codewash', 'browser'));
    });
});

describe('staticHandler', () => {
    const respond = (url, read) => {
        const response = { writeHead: vi.fn(() => response), end: vi.fn() };
        staticHandler(path.resolve('/site'), read)({ url }, response);
        return response;
    };

    it('serves index.html at the root', () => {
        const read = vi.fn((file, done) => done(null, 'page'));
        const response = respond('/', read);
        expect(read.mock.calls[0][0]).toBe(path.resolve('/site', 'index.html'));
        expect(response.writeHead).toHaveBeenCalledWith(200, { 'Content-Type': 'text/html; charset=utf-8' });
        expect(response.end).toHaveBeenCalledWith('page');
    });

    it('serves a file with its type', () => {
        const response = respond('/assets/a.js', (file, done) => done(null, 'code'));
        expect(response.writeHead).toHaveBeenCalledWith(200, { 'Content-Type': 'text/javascript; charset=utf-8' });
    });

    it('serves an unknown extension as bytes', () => {
        const response = respond('/a.bin', (file, done) => done(null, 'x'));
        expect(response.writeHead).toHaveBeenCalledWith(200, { 'Content-Type': 'application/octet-stream' });
    });

    it('answers 404 when the file is missing', () => {
        const response = respond('/nope.js', (file, done) => done(new Error('missing')));
        expect(response.writeHead).toHaveBeenCalledWith(404);
    });

    it('refuses to leave the folder', () => {
        const read = vi.fn();
        const response = respond('/..%2Fsecret.txt', read);
        expect(response.writeHead).toHaveBeenCalledWith(403);
        expect(read).not.toHaveBeenCalled();
    });
});

describe('runBrowser', () => {
    const setup = (overrides = {}) => {
        const child = new EventEmitter();
        const server = { close: vi.fn() };
        const deps = {
            platform: 'linux',
            env: { WSL_DISTRO_NAME: 'Ubuntu' },
            kernel: WSL_KERNEL,
            home: '/home/a',
            dist: '/site',
            exists: () => true,
            windowsLocalAppData: () => 'C:\\Users\\a\\AppData\\Local',
            startServer: vi.fn(() => Promise.resolve(server)),
            launch: vi.fn(() => child),
            log: vi.fn(),
            ...overrides,
        };
        return { deps, child, server };
    };

    it('serves the build, opens the browser and stops the server when it closes', async () => {
        const { deps, child, server } = setup();
        const done = runBrowser(deps);
        await vi.waitFor(() => expect(deps.launch).toHaveBeenCalled());
        expect(deps.startServer).toHaveBeenCalledWith('/site', PORT);
        const [command, args] = deps.launch.mock.calls[0];
        expect(command).toBe('/mnt/c/Program Files/Google/Chrome/Application/chrome.exe');
        expect(args).toContain(`--app=http://localhost:${PORT}/`);
        expect(args).toContain('--user-data-dir=C:\\Users\\a\\AppData\\Local\\CodeWash\\browser');
        child.emit('exit', 0);
        expect(await done).toBe(0);
        expect(server.close).toHaveBeenCalled();
    });

    it('passes the exit code of the browser', async () => {
        const { deps, child } = setup({ platform: 'darwin', env: {}, kernel: '23.4.0' });
        const done = runBrowser(deps);
        await vi.waitFor(() => expect(deps.launch).toHaveBeenCalled());
        child.emit('exit', null);
        expect(await done).toBe(0);
    });

    it('explains when no browser is installed', async () => {
        const { deps } = setup({ exists: () => false });
        expect(await runBrowser(deps)).toBe(1);
        expect(deps.log).toHaveBeenCalledWith(expect.stringContaining('No Chrome or Edge found'));
        expect(deps.startServer).not.toHaveBeenCalled();
    });

    it('serves and opens the port chosen in CODEWASH_PORT', async () => {
        const { deps, child } = setup({ env: { WSL_DISTRO_NAME: 'Ubuntu', CODEWASH_PORT: '5050' } });
        const done = runBrowser(deps);
        await vi.waitFor(() => expect(deps.launch).toHaveBeenCalled());
        expect(deps.startServer).toHaveBeenCalledWith('/site', 5050);
        expect(deps.launch.mock.calls[0][1]).toContain('--app=http://localhost:5050/');
        child.emit('exit', 0);
        await done;
    });

    it.each(['abc', '0', '65536', '40.5', '-1'])('refuses CODEWASH_PORT=%s and names the variable', async (value) => {
        const { deps } = setup({ env: { WSL_DISTRO_NAME: 'Ubuntu', CODEWASH_PORT: value } });
        expect(await runBrowser(deps)).toBe(1);
        expect(deps.log).toHaveBeenCalledWith(expect.stringContaining('CODEWASH_PORT'));
        expect(deps.startServer).not.toHaveBeenCalled();
        expect(deps.launch).not.toHaveBeenCalled();
    });

    it('explains when the port is taken', async () => {
        const { deps } = setup({ startServer: vi.fn(() => Promise.reject(new Error('EADDRINUSE'))) });
        expect(await runBrowser(deps)).toBe(1);
        expect(deps.log).toHaveBeenCalledWith(expect.stringContaining('EADDRINUSE'));
        expect(deps.launch).not.toHaveBeenCalled();
    });
});

describe('canOpenInBrowser', () => {
    const context = (exists) => ({ platform: 'darwin', env: {}, kernel: '23.4.0', exists });

    it('is true when a browser exists', () => {
        expect(canOpenInBrowser(context(() => true))).toBe(true);
    });

    it('is false when none exists', () => {
        expect(canOpenInBrowser(context(() => false))).toBe(false);
    });

    it('looks through /mnt/c from WSL', () => {
        const seen = [];
        canOpenInBrowser({
            platform: 'linux',
            env: {},
            kernel: WSL_KERNEL,
            exists: (file) => {
                seen.push(file);
                return false;
            },
        });
        expect(seen[0]).toMatch(/^\/mnt\/c\//);
    });
});

describe('listen', () => {
    const folders = [];
    const servers = [];

    afterEach(() => {
        servers.splice(0).forEach((server) => server.close());
        folders.splice(0).forEach((folder) => rmSync(folder, { recursive: true, force: true }));
    });

    const serve = async (port = 0) => {
        const folder = mkdtempSync(path.join(tmpdir(), 'codewash-site-'));
        folders.push(folder);
        writeFileSync(path.join(folder, 'index.html'), '<p>hello</p>');
        const server = await listen(folder, port);
        servers.push(server);
        return server;
    };

    const fetchPage = (port) =>
        new Promise((resolve, reject) => {
            get(`http://127.0.0.1:${port}/`, (response) => {
                let body = '';
                response.on('data', (chunk) => {
                    body += chunk;
                });
                response.on('end', () => resolve({ status: response.statusCode, body }));
            }).on('error', reject);
        });

    it('serves the folder on the local address', async () => {
        const server = await serve();
        expect(await fetchPage(server.address().port)).toEqual({ status: 200, body: '<p>hello</p>' });
    });

    it('rejects when the port is already taken', async () => {
        const first = await serve();
        await expect(serve(first.address().port)).rejects.toThrow(/EADDRINUSE/);
    });
});

describe('nodeSystem', () => {
    it('plugs the real Node functions', () => {
        const system = nodeSystem();
        expect(system.execFile).toBe(execFileSync);
        expect(system.spawnProcess).toBe(spawn);
        expect(system.listen).toBe(listen);
        expect(system.log).toBe(console.error);
        expect(system.context.platform).toBe(process.platform);
        expect(system.dist).toBe(path.join(process.cwd(), 'dist'));
    });

    it('reads the variables of the .env file of the repository, and nothing when there is none', () => {
        const variables = nodeSystem().readEnvFile();
        expect(variables).toEqual(expect.any(Object));
        expect(Array.isArray(variables)).toBe(false);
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

describe('openInBrowser', () => {
    const setup = (context = {}) => {
        const child = new EventEmitter();
        const server = { close: vi.fn() };
        const system = {
            context: {
                platform: 'linux',
                env: { WSL_DISTRO_NAME: 'Ubuntu' },
                kernel: WSL_KERNEL,
                home: '/home/a',
                exists: () => true,
                ...context,
            },
            dist: '/site',
            execFile: vi.fn(() => 'C:\\Users\\a\\AppData\\Local\r\n'),
            spawnProcess: vi.fn(() => child),
            listen: vi.fn(() => Promise.resolve(server)),
            log: vi.fn(),
            readEnvFile: vi.fn(() => ({})),
            setExitCode: vi.fn(),
        };
        return { system, child };
    };

    it('serves the build, opens Chrome with the Windows profile and reports the exit code', async () => {
        const { system, child } = setup();
        const done = openInBrowser(system);
        await vi.waitFor(() => expect(system.spawnProcess).toHaveBeenCalled());
        expect(system.listen).toHaveBeenCalledWith('/site', PORT);
        expect(system.execFile).toHaveBeenCalledWith('cmd.exe', ['/c', 'echo %LOCALAPPDATA%'], {
            encoding: 'utf8',
            cwd: '/mnt/c',
        });
        const [command, args, options] = system.spawnProcess.mock.calls[0];
        expect(command).toBe('/mnt/c/Program Files/Google/Chrome/Application/chrome.exe');
        expect(args).toContain('--user-data-dir=C:\\Users\\a\\AppData\\Local\\CodeWash\\browser');
        expect(options).toEqual({ stdio: 'inherit' });
        child.emit('exit', 3);
        await done;
        expect(system.setExitCode).toHaveBeenCalledWith(3);
    });

    it('takes the port from the .env file and lets the environment win', async () => {
        const first = setup();
        first.system.readEnvFile.mockReturnValue({ CODEWASH_PORT: '5050' });
        const done = openInBrowser(first.system);
        await vi.waitFor(() => expect(first.system.spawnProcess).toHaveBeenCalled());
        expect(first.system.listen).toHaveBeenCalledWith('/site', 5050);
        first.child.emit('exit', 0);
        await done;

        const second = setup({ env: { WSL_DISTRO_NAME: 'Ubuntu', CODEWASH_PORT: '6060' } });
        second.system.readEnvFile.mockReturnValue({ CODEWASH_PORT: '5050' });
        const again = openInBrowser(second.system);
        await vi.waitFor(() => expect(second.system.spawnProcess).toHaveBeenCalled());
        expect(second.system.listen).toHaveBeenCalledWith('/site', 6060);
        second.child.emit('exit', 0);
        await again;
    });

    it('reports a failure when no browser is installed', async () => {
        const { system } = setup({ exists: () => false });
        await openInBrowser(system);
        expect(system.log).toHaveBeenCalledWith(expect.stringContaining('No Chrome or Edge found'));
        expect(system.setExitCode).toHaveBeenCalledWith(1);
        expect(system.spawnProcess).not.toHaveBeenCalled();
    });
});

describe('resolvePort', () => {
    it('is 4173 when the variable is missing or empty', () => {
        expect(DEFAULT_PORT).toBe(4173);
        expect(resolvePort({})).toBe(4173);
        expect(resolvePort({ CODEWASH_PORT: '' })).toBe(4173);
        expect(resolvePort({ CODEWASH_PORT: '   ' })).toBe(4173);
    });

    it('reads a port number and ignores the spaces around it', () => {
        expect(resolvePort({ CODEWASH_PORT: ' 8080 ' })).toBe(8080);
        expect(resolvePort({ CODEWASH_PORT: '1' })).toBe(1);
        expect(resolvePort({ CODEWASH_PORT: '65535' })).toBe(65535);
    });

    it('gives null for anything that is not a port number', () => {
        for (const value of ['abc', '0', '65536', '40.5', '-1', '80a', '0x50']) {
            expect(resolvePort({ CODEWASH_PORT: value })).toBeNull();
        }
    });
});

describe('readEnvFile', () => {
    it('gives the variables of the file', () => {
        const read = vi.fn(() => 'CODEWASH_PORT=5050\n');
        const parse = vi.fn(() => ({ CODEWASH_PORT: '5050' }));
        expect(readEnvFile('/repo/.env', { read, parse })).toEqual({ CODEWASH_PORT: '5050' });
        expect(read).toHaveBeenCalledWith('/repo/.env', 'utf8');
        expect(parse).toHaveBeenCalledWith('CODEWASH_PORT=5050\n');
    });

    it('gives nothing when the file is missing', () => {
        const read = vi.fn(() => {
            throw new Error('ENOENT');
        });
        expect(readEnvFile('/repo/.env', { read, parse: vi.fn() })).toEqual({});
    });

    it('gives nothing when this Node cannot parse an env file', () => {
        expect(readEnvFile('/repo/.env', { read: vi.fn(() => 'A=1'), parse: null })).toEqual({});
    });
});
