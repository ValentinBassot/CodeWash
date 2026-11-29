import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
    SAVE_KEYS,
    addTicket,
    readBorder,
    readCurrentProfile,
    readGithubToken,
    readLanguage,
    readParentStatus,
    readPhantomLastSpawn,
    readProfileNames,
    readProfileSave,
    readSaveFiles,
    readTickets,
    resetProfile,
    writeBorder,
    writeGithubToken,
    writeLanguage,
    writePhantomLastSpawn,
    writeProfileSave,
    writeProfiles,
} from './profileStorage';
import { loadProfile, summarizeSavedProfile } from './profiles';
import { createNewSkill } from './profileSave';
import { SKILL_DATA } from '../constants/gameData';
import { TICKET_STATES } from '../domain/ticket';
import { getDefaultStats } from '../utils/achievementUtils';
import { createSeededRandom, resetRandomSource, setRandomSource } from '../domain/random';

const memoryStorage = (entries = {}) => {
    const data = { ...entries };
    return {
        data,
        getItem: (key) => (key in data ? data[key] : null),
        setItem: (key, value) => {
            data[key] = String(value);
        },
        removeItem: (key) => {
            delete data[key];
        },
    };
};

const SKILL_FIELDS = [
    'currentBoss',
    'currentBossAura',
    'currentMiniboss',
    'currentMinibossAura',
    'currentMob',
    'difficulty',
    'earnedBadges',
    'level',
    'lostLevel',
    'mathMob',
    'mathMobAura',
    'memoryMob',
    'mobHealth',
    'mobMaxHealth',
    'patternMob',
    'patternMobAura',
    'readingMob',
    'readingMobAura',
    'writingMob',
    'writingMobAura',
    'xp',
];

const STATS_FIELDS = [
    'achievementsUnlocked',
    'battlesThisSession',
    'borderChanges',
    'loginDates',
    'perfectMemoryGames',
    'phantomsCaught',
    'themeChanges',
    'totalBossesDefeated',
    'totalDeaths',
    'totalMinibossesDefeated',
    'totalMobsDefeated',
    'uniqueBossesDefeated',
    'uniqueMinibossesDefeated',
    'uniqueMobsDefeated',
];

const SKILL_IDS = ['cleaning', 'math', 'memory', 'patterns', 'reading', 'trivia', 'writing'];

const SAVE_V23 = {
    skills: {
        math: {
            level: 7,
            xp: 120,
            currentMob: 'zombie',
            difficulty: 3,
            earnedBadges: ['math-5'],
            mobHealth: 45,
            mobMaxHealth: 90,
            lostLevel: false,
            memoryMob: null,
            patternMob: null,
            currentMiniboss: 'golem',
            currentBoss: 'dragon',
            readingMob: null,
            mathMob: 'zombie',
            writingMob: null,
            readingMobAura: null,
            mathMobAura: 'fire',
            writingMobAura: null,
            patternMobAura: null,
            currentMinibossAura: 'ice',
            currentBossAura: 'shadow',
        },
    },
    theme: 'spy',
    stats: { ...getDefaultStats(), totalDeaths: 3, loginDates: ['2026-11-20'], achievementsUnlocked: ['first-win'] },
};

const OLD_BARE_SAVE = { math: { level: 5, xp: 10 }, reading: { level: 2 } };

const TICKET_RECORD = {
    id: 3,
    state: 'opened',
    issueUrl: 'https://github.com/owner/repo/issues/12',
    issueNumber: 12,
    ticket: { title: 'T', description: 'D', category: 'bug', errors: [] },
};

beforeEach(() => setRandomSource(createSeededRandom(5)));
afterEach(() => {
    resetRandomSource();
    vi.restoreAllMocks();
});

describe('contract: the keys', () => {
    it('are exactly these, a rename or an addition must update this list and docs/SAVE_FORMAT.md', () => {
        expect(Object.keys(SAVE_KEYS).sort()).toEqual(
            [
                'bugTickets',
                'borderColor',
                'borderEffect',
                'corruptedBackup',
                'currentProfile',
                'githubToken',
                'language',
                'legacySkills',
                'parentStatus',
                'phantomLastSpawn',
                'profileNames',
                'profileSave',
            ].sort(),
        );
        expect(SAVE_KEYS.currentProfile).toBe('currentProfile_v1');
        expect(SAVE_KEYS.profileNames).toBe('heroProfileNames_v1');
        expect(SAVE_KEYS.parentStatus).toBe('heroParentStatus_v1');
        expect(SAVE_KEYS.legacySkills).toBe('heroSkills_v23');
        expect([1, 2, 3].map(SAVE_KEYS.profileSave)).toEqual([
            'heroSkills_v23_p1',
            'heroSkills_v23_p2',
            'heroSkills_v23_p3',
        ]);
        expect(SAVE_KEYS.corruptedBackup(2)).toBe('heroSkills_v23_p2_corrupted');
        expect(SAVE_KEYS.borderEffect(1)).toBe('borderEffect_p1');
        expect(SAVE_KEYS.borderColor(3)).toBe('borderColor_p3');
        expect(SAVE_KEYS.phantomLastSpawn).toBe('phantomEvent_lastSpawn_v1');
        expect(SAVE_KEYS.bugTickets).toBe('bugTickets_v1');
        expect(SAVE_KEYS.githubToken).toBe('bugReportGithubToken_v1');
        expect(SAVE_KEYS.language).toBe('heroLanguage_v1');
    });

    it('written by a whole session are exactly the documented ones, nothing else reaches the storage', () => {
        const storage = memoryStorage();
        const profile = loadProfile(storage, 1);
        writeProfileSave(storage, 1, { skills: profile.skills, theme: profile.theme, stats: profile.stats });
        writeProfiles(storage, {
            currentProfile: 1,
            profileNames: { 1: 'Player 1', 2: 'Player 2', 3: 'Player 3' },
            parentStatus: { 1: false, 2: false, 3: false },
        });
        writeBorder(storage, 1, profile.border);
        writePhantomLastSpawn(storage, 1000);
        addTicket(storage, { state: 'pending', ticket: TICKET_RECORD.ticket });
        writeGithubToken(storage, 'token');
        expect(Object.keys(storage.data).sort()).toEqual([
            'borderColor_p1',
            'borderEffect_p1',
            'bugReportGithubToken_v1',
            'bugTickets_v1',
            'currentProfile_v1',
            'heroParentStatus_v1',
            'heroProfileNames_v1',
            'heroSkills_v23_p1',
            'phantomEvent_lastSpawn_v1',
        ]);
    });
});

describe('contract: the language heroLanguage_v1', () => {
    it('is the plain code of a supported language, and any other value is read as English', () => {
        const storage = memoryStorage();
        expect(readLanguage(storage)).toBe('en');
        writeLanguage(storage, 'fr');
        expect(storage.data.heroLanguage_v1).toBe('fr');
        expect(readLanguage(storage)).toBe('fr');
        for (const odd of ['de', '', '{"language":"fr"}', 'FR']) {
            storage.setItem('heroLanguage_v1', odd);
            expect(readLanguage(storage)).toBe('en');
        }
    });
});

describe('contract: the profile save heroSkills_v23_pN', () => {
    it('is written as { skills, theme, stats } with the documented fields', () => {
        const storage = memoryStorage();
        const profile = loadProfile(storage, 2);
        writeProfileSave(storage, 2, { skills: profile.skills, theme: profile.theme, stats: profile.stats });
        const written = JSON.parse(storage.data.heroSkills_v23_p2);
        expect(Object.keys(written).sort()).toEqual(['skills', 'stats', 'theme']);
        expect(Object.keys(written.skills).sort()).toEqual(SKILL_IDS);
        expect(SKILL_DATA.map((skill) => skill.id).sort()).toEqual(SKILL_IDS);
        SKILL_IDS.forEach((id) => expect(Object.keys(written.skills[id]).sort()).toEqual(SKILL_FIELDS));
        expect(Object.keys(written.stats).sort()).toEqual(STATS_FIELDS);
        expect(Object.keys(createNewSkill('math')).sort()).toEqual(SKILL_FIELDS);
        expect(Object.keys(getDefaultStats()).sort()).toEqual(STATS_FIELDS);
        expect(written.theme).toBe('minecraft');
    });

    it('is read back without loss: write then load gives the same save', () => {
        const storage = memoryStorage({ heroSkills_v23_p3: JSON.stringify(SAVE_V23) });
        const profile = loadProfile(storage, 3);
        expect(profile.problem).toBeUndefined();
        expect(profile.theme).toBe('spy');
        expect(profile.stats).toEqual(SAVE_V23.stats);
        expect(profile.skills.math).toEqual(SAVE_V23.skills.math);
        writeProfileSave(storage, 3, { skills: profile.skills, theme: profile.theme, stats: profile.stats });
        expect(JSON.parse(storage.data.heroSkills_v23_p3).skills.math).toEqual(SAVE_V23.skills.math);
        expect(JSON.parse(storage.data.heroSkills_v23_p3).stats).toEqual(SAVE_V23.stats);
    });

    it('reads the old format where the entry is the skills themselves', () => {
        const profile = loadProfile(memoryStorage({ heroSkills_v23_p2: JSON.stringify(OLD_BARE_SAVE) }), 2);
        expect(profile.problem).toBeUndefined();
        expect(profile.skills.math).toMatchObject({ level: 5, xp: 10 });
        expect(profile.skills.reading.level).toBe(2);
        expect(profile.theme).toBe('minecraft');
        expect(profile.stats).toEqual(getDefaultStats());
        expect(Object.keys(profile.skills.math).sort()).toEqual(SKILL_FIELDS);
    });

    it('completes a save from before a field existed, and keeps what it knew', () => {
        const old = { skills: { math: { level: 4, xp: 9, mobHealth: 30 } }, theme: 'spy', stats: { totalDeaths: 1 } };
        const profile = loadProfile(memoryStorage({ heroSkills_v23_p1: JSON.stringify(old) }), 1);
        expect(profile.skills.math).toMatchObject({ level: 4, xp: 9, mobHealth: 30, difficulty: 1, lostLevel: false });
        expect(Object.keys(profile.skills.math).sort()).toEqual(SKILL_FIELDS);
        expect(profile.stats).toEqual({ ...getDefaultStats(), totalDeaths: 1 });
    });

    it('keeps the skills it does not know, so a save from a newer version loses nothing', () => {
        const newer = { skills: { math: { level: 2 }, archery: { level: 8, xp: 1 } }, theme: 'spy', stats: {} };
        const profile = loadProfile(memoryStorage({ heroSkills_v23_p1: JSON.stringify(newer) }), 1);
        expect(profile.skills.archery).toMatchObject({ level: 8, xp: 1 });
        expect(profile.skills.math.level).toBe(2);
    });

    it('clamps a level or a difficulty that is not a positive number', () => {
        const odd = { skills: { math: { level: 0, difficulty: -4 }, reading: { level: 'x', difficulty: 9999 } } };
        const { skills } = loadProfile(memoryStorage({ heroSkills_v23_p1: JSON.stringify(odd) }), 1);
        expect(skills.math).toMatchObject({ level: 1, difficulty: 1 });
        expect(skills.reading.level).toBe(1);
        expect(skills.reading.difficulty).toBeLessThan(9999);
    });

    it('gives a new game when nothing is stored, or an empty text', () => {
        expect(loadProfile(memoryStorage(), 1).problem).toBeUndefined();
        expect(loadProfile(memoryStorage({ heroSkills_v23_p2: '' }), 2).problem).toBeUndefined();
        expect(summarizeSavedProfile(memoryStorage(), 1)).toEqual({ totalLevel: 7, highestLevel: 1, skills: {} });
    });

    it.each([
        ['text that is not JSON', '{oops'],
        ['a truncated save', '{"skills":{"math":{"level":4'],
        ['null', 'null'],
        ['a number', '5'],
        ['a string', '"text"'],
        ['a list', '[]'],
        ['skills that are not an object', '{"skills":5}'],
        ['a skill that is not an object', '{"skills":{"math":null}}'],
    ])('keeps %s aside, untouched, and starts a new game', (_, raw) => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        vi.spyOn(console, 'warn').mockImplementation(() => {});
        const storage = memoryStorage({ heroSkills_v23_p2: raw });
        const profile = loadProfile(storage, 2);
        expect(profile.problem).toBe('corrupted');
        expect(storage.data.heroSkills_v23_p2_corrupted).toBe(raw);
        expect(storage.data.heroSkills_v23_p2).toBe(raw);
        expect(profile.skills.math.level).toBe(1);
        expect(summarizeSavedProfile(storage, 2)).toBeNull();
    });
});

describe('contract: the legacy save heroSkills_v23', () => {
    it('is read for profile 1 only, and only when profile 1 has no save of its own', () => {
        const legacy = JSON.stringify(OLD_BARE_SAVE);
        const own = JSON.stringify(SAVE_V23);
        expect(readProfileSave(memoryStorage({ heroSkills_v23: legacy }), 1)).toBe(legacy);
        expect(readProfileSave(memoryStorage({ heroSkills_v23: legacy }), 2)).toBeNull();
        expect(readProfileSave(memoryStorage({ heroSkills_v23: legacy, heroSkills_v23_p1: own }), 1)).toBe(own);
        expect(loadProfile(memoryStorage({ heroSkills_v23: legacy }), 1).skills.math.level).toBe(5);
    });

    it('is erased with the save of profile 1, and left alone by the others', () => {
        const storage = memoryStorage({ heroSkills_v23: '{}', heroSkills_v23_p1: '{}', heroSkills_v23_p2: '{}' });
        resetProfile(storage, 2);
        expect(Object.keys(storage.data)).toEqual(expect.arrayContaining(['heroSkills_v23', 'heroSkills_v23_p1']));
        resetProfile(storage, 1);
        expect(storage.data.heroSkills_v23).toBeUndefined();
        expect(storage.data.heroSkills_v23_p1).toBeUndefined();
    });
});

describe('contract: currentProfile_v1, heroProfileNames_v1, heroParentStatus_v1', () => {
    it('are written as a bare number and two JSON objects keyed by profile number', () => {
        const storage = memoryStorage();
        writeProfiles(storage, {
            currentProfile: 3,
            profileNames: { 1: 'A', 2: 'B', 3: 'C' },
            parentStatus: { 1: false, 2: true, 3: false },
        });
        expect(storage.data.currentProfile_v1).toBe('3');
        expect(storage.data.heroProfileNames_v1).toBe('{"1":"A","2":"B","3":"C"}');
        expect(storage.data.heroParentStatus_v1).toBe('{"1":false,"2":true,"3":false}');
    });

    it('are read from the stored shapes', () => {
        const storage = memoryStorage({
            currentProfile_v1: '2',
            heroProfileNames_v1: '{"1":"Eliott","2":"Mum","3":"Dad"}',
            heroParentStatus_v1: '{"1":false,"2":true,"3":true}',
        });
        expect(readCurrentProfile(storage)).toBe(2);
        expect(readProfileNames(storage)).toEqual({ 1: 'Eliott', 2: 'Mum', 3: 'Dad' });
        expect(readParentStatus(storage)).toEqual({ 1: false, 2: true, 3: true });
        expect(readSaveFiles(storage).currentProfile).toBe(2);
    });

    it.each(['0', '4', '-1', 'abc', '', '2.9x'])('open profile 1 when the current profile is %j', (raw) => {
        const expected = raw === '2.9x' ? 2 : 1;
        expect(readCurrentProfile(memoryStorage({ currentProfile_v1: raw }))).toBe(expected);
    });

    it.each(['{oops', '[]', '5', 'null', '"text"'])('fall back to the defaults when the stored text is %j', (raw) => {
        const storage = memoryStorage({ heroProfileNames_v1: raw, heroParentStatus_v1: raw });
        expect(readProfileNames(storage)).toEqual({ 1: 'Player 1', 2: 'Player 2', 3: 'Player 3' });
        expect(readParentStatus(storage)).toEqual({ 1: false, 2: false, 3: false });
    });
});

describe('contract: borderEffect_pN and borderColor_pN', () => {
    it('are two plain strings per profile, solid gold when missing', () => {
        const storage = memoryStorage({ borderEffect_p2: 'rainbow', borderColor_p2: '#ff0000' });
        expect(readBorder(storage, 2)).toEqual({ effect: 'rainbow', color: '#ff0000' });
        expect(readBorder(storage, 3)).toEqual({ effect: 'solid', color: '#FFD700' });
        writeBorder(storage, 3, { effect: 'glow', color: '#00ff00' });
        expect(storage.data.borderEffect_p3).toBe('glow');
        expect(storage.data.borderColor_p3).toBe('#00ff00');
    });
});

describe('contract: phantomEvent_lastSpawn_v1', () => {
    it('is the time of the last spawn in milliseconds, as a decimal string', () => {
        const storage = memoryStorage();
        expect(readPhantomLastSpawn(storage)).toBe(0);
        writePhantomLastSpawn(storage, 1790000000000);
        expect(storage.data.phantomEvent_lastSpawn_v1).toBe('1790000000000');
        expect(readPhantomLastSpawn(storage)).toBe(1790000000000);
        expect(readPhantomLastSpawn(memoryStorage({ phantomEvent_lastSpawn_v1: '1700000000000' }))).toBe(1700000000000);
    });
});

describe('contract: bugTickets_v1', () => {
    it('states are exactly pending, opened and created', () => {
        expect(TICKET_STATES).toEqual(['pending', 'opened', 'created']);
    });

    it('is a JSON list of { id, state, issueUrl, issueNumber, ticket }', () => {
        const storage = memoryStorage();
        const record = addTicket(storage, { state: 'pending', ticket: TICKET_RECORD.ticket });
        expect(Object.keys(record).sort()).toEqual(['id', 'issueNumber', 'issueUrl', 'state', 'ticket']);
        expect(JSON.parse(storage.data.bugTickets_v1)).toEqual([record]);
    });

    it('reads a stored list, and drops what is not a ticket record', () => {
        const stored = JSON.stringify([
            TICKET_RECORD,
            { id: 4, state: 'unknown', ticket: {} },
            { id: '5', state: 'pending', ticket: {} },
            { id: 6, state: 'pending', ticket: 'text' },
            null,
            'text',
        ]);
        expect(readTickets(memoryStorage({ bugTickets_v1: stored }))).toEqual([TICKET_RECORD]);
    });

    it.each(['{oops', '{}', 'null', '5', '"text"'])('is an empty list when the stored text is %j', (raw) => {
        expect(readTickets(memoryStorage({ bugTickets_v1: raw }))).toEqual([]);
    });

    it('keeps the 20 most recent records and never reuses a number still stored', () => {
        const storage = memoryStorage();
        for (let index = 0; index < 22; index++) addTicket(storage, { state: 'pending', ticket: {} });
        const ids = readTickets(storage).map((record) => record.id);
        expect(ids).toHaveLength(20);
        expect(ids[0]).toBe(3);
        expect(ids[19]).toBe(22);
    });
});

describe('contract: bugReportGithubToken_v1', () => {
    it('is the raw token text, never JSON, and never inside another key', () => {
        const storage = memoryStorage();
        writeGithubToken(storage, 'github_pat_example');
        expect(storage.data.bugReportGithubToken_v1).toBe('github_pat_example');
        expect(readGithubToken(storage)).toBe('github_pat_example');
        addTicket(storage, { state: 'pending', ticket: {} });
        expect(
            Object.entries(storage.data).filter(
                ([key, value]) => key !== 'bugReportGithubToken_v1' && value.includes('github_pat_example'),
            ),
        ).toEqual([]);
    });
});
