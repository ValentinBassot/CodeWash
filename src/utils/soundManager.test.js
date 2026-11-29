import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BOSS_MOBS, FRIENDLY_MOBS, HOSTILE_MOBS, MINIBOSS_MOBS } from '../constants/gameData';

class FakeAudio {
    static created = [];
    constructor(src) {
        this.src = src;
        this.volume = 1;
        this.plays = 0;
        this.paused = false;
        this.listeners = {};
        FakeAudio.created.push(this);
    }
    play() {
        this.plays += 1;
        this.paused = false;
        return Promise.resolve();
    }
    pause() {
        this.paused = true;
    }
    addEventListener(event, handler) {
        this.listeners[event] = handler;
    }
}

let sound;
const lastSrc = () => FakeAudio.created.at(-1)?.src;
const onDisk = (src) => existsSync(resolve('public', src));

beforeEach(async () => {
    FakeAudio.created = [];
    vi.stubGlobal('Audio', FakeAudio);
    vi.resetModules();
    sound = await import('./soundManager');
});

afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

describe('UI sounds', () => {
    it.each([
        ['playActionCardLeft', 'assets/sounds/ui/actioncard_left.wav'],
        ['playActionCardRight', 'assets/sounds/ui/actioncard_right.wav'],
        ['playClick', 'assets/sounds/ui/click.wav'],
        ['playDeath', 'assets/sounds/ui/death.wav'],
        ['playFail', 'assets/sounds/ui/fail.wav'],
        ['playLevelUp', 'assets/sounds/ui/levelup.wav'],
        ['playNotification', 'assets/sounds/ui/notification.wav'],
        ['playSuccessfulHit', 'assets/sounds/ui/successful_hit.wav'],
        ['playAchievement', 'assets/sounds/ui/notification.wav'],
    ])('%s plays %s once at the effects volume', (fn, src) => {
        sound[fn]();
        expect(FakeAudio.created).toHaveLength(1);
        expect(FakeAudio.created[0]).toMatchObject({ src, volume: 0.5, plays: 1 });
    });

    it('an unknown sound plays nothing', () => {
        sound.playUISound('nope');
        expect(FakeAudio.created).toHaveLength(0);
    });

    it('the effects volume applies to the next sounds', () => {
        sound.setSfxVolume(0.2);
        sound.playClick();
        expect(sound.getSfxVolume()).toBe(0.2);
        expect(FakeAudio.created[0].volume).toBe(0.2);
    });

    it('lists the UI sound names', () => {
        expect(sound.UI_SOUND_NAMES).toEqual([
            'actioncard_left',
            'actioncard_right',
            'click',
            'death',
            'fail',
            'levelup',
            'notification',
            'successful_hit',
        ]);
    });

    it('every UI sound file exists on disk', () => {
        sound.UI_SOUND_NAMES.forEach((name) => sound.playUISound(name));
        expect(FakeAudio.created).toHaveLength(sound.UI_SOUND_NAMES.length);
        expect(FakeAudio.created.filter((a) => !onDisk(a.src)).map((a) => a.src)).toEqual([]);
    });
});

describe('mob sounds', () => {
    it('hurt, death and say use the mob folder', () => {
        sound.playMobHurt('Magma Cube');
        expect(lastSrc()).toBe('assets/sounds/mob/magmacube/hurt.wav');
        sound.playMobDeath('Enderman');
        expect(lastSrc()).toBe('assets/sounds/mob/endermen/death.wav');
        sound.playMobSay('Cow');
        expect(lastSrc()).toBe('assets/sounds/mob/cow/say.wav');
    });

    it('a mob without a folder plays nothing', () => {
        sound.playMobHurt('Steve');
        sound.playMobDeath('Steve');
        sound.playMobSay('Steve');
        expect(FakeAudio.created).toHaveLength(0);
    });

    it('a mob plays nothing for a sound it has no file for', () => {
        sound.playMobHurt('Cat');
        sound.playMobDeath('Cow');
        sound.playMobSay('Zombie');
        expect(FakeAudio.created).toHaveLength(0);
    });

    it('every mob sound that plays is a file that exists on disk', () => {
        const mobs = [
            ...Object.keys(HOSTILE_MOBS),
            ...Object.keys(BOSS_MOBS),
            ...Object.keys(MINIBOSS_MOBS),
            ...Object.keys(FRIENDLY_MOBS),
        ];
        mobs.forEach((mob) => {
            sound.playMobHurt(mob);
            sound.playMobDeath(mob);
            sound.playMobSay(mob);
        });
        expect(FakeAudio.created.length).toBeGreaterThan(0);
        expect(FakeAudio.created.filter((a) => !onDisk(a.src)).map((a) => a.src)).toEqual([]);
    });

    it('a fighting mob that is hit and defeated has a sound for each, except these', () => {
        const fighters = [...Object.keys(HOSTILE_MOBS), ...Object.keys(BOSS_MOBS), ...Object.keys(MINIBOSS_MOBS)];
        const silent = (play) =>
            fighters.filter((mob) => {
                const before = FakeAudio.created.length;
                play(mob);
                return FakeAudio.created.length === before;
            });
        expect(silent(sound.playMobHurt).sort()).toEqual(['Creaking', 'Phantom', 'Spider', 'Warden', 'Witch']);
        expect(silent(sound.playMobDeath).sort()).toEqual([
            'Creaking',
            'Ender Dragon',
            'Magma Cube',
            'Slime',
            'Warden',
            'Witch',
        ]);
    });

    it('the mobs without a folder of their own borrow the one of a close mob', () => {
        sound.playMobHurt('Bogged');
        expect(lastSrc()).toBe('assets/sounds/mob/skeleton/hurt.wav');
        sound.playMobHurt('Parched');
        expect(lastSrc()).toBe('assets/sounds/mob/skeleton/hurt.wav');
        sound.playMobHurt('Breeze');
        expect(lastSrc()).toBe('assets/sounds/mob/blaze/hurt.wav');
        sound.playMobHurt('Herobrine');
        expect(lastSrc()).toBe('assets/sounds/mob/wither_skeleton/hurt.wav');
    });
});

describe('background music', () => {
    it('is a single shared manager', () => {
        expect(sound.getBGMManager()).toBe(sound.getBGMManager());
    });

    it('starts a random track at volume 0.3, and the files exist', () => {
        vi.spyOn(Math, 'random').mockReturnValue(0);
        const bgm = sound.getBGMManager();
        bgm.play();
        expect(FakeAudio.created).toHaveLength(1);
        expect(FakeAudio.created[0]).toMatchObject({ src: 'assets/sounds/bgm/calm1.wav', volume: 0.3, plays: 1 });
        expect(onDisk(FakeAudio.created[0].src)).toBe(true);
        expect(bgm.isPlaying).toBe(true);
    });

    it('moves to a different track when one ends', () => {
        vi.spyOn(Math, 'random').mockReturnValue(0);
        const bgm = sound.getBGMManager();
        bgm.play();
        FakeAudio.created[0].listeners.ended();
        expect(FakeAudio.created[0].src).toBe('assets/sounds/bgm/calm2.wav');
        expect(FakeAudio.created[0].plays).toBe(2);
        expect(FakeAudio.created).toHaveLength(1);
    });

    it('toggle pauses and resumes the same audio, volume changes apply at once', () => {
        const bgm = sound.getBGMManager();
        bgm.play();
        bgm.toggle();
        expect(bgm.isPlaying).toBe(false);
        expect(FakeAudio.created[0].paused).toBe(true);
        bgm.toggle();
        expect(bgm.isPlaying).toBe(true);
        expect(FakeAudio.created).toHaveLength(1);
        bgm.setVolume(0.8);
        expect(FakeAudio.created[0].volume).toBe(0.8);
    });

    it('pausing or changing volume before any music started does nothing', () => {
        const bgm = sound.getBGMManager();
        bgm.pause();
        bgm.setVolume(0.1);
        bgm.playNextTrack();
        expect(FakeAudio.created).toHaveLength(0);
        expect(bgm.volume).toBe(0.1);
    });

    it('with a single track, keeps playing it', () => {
        const bgm = sound.getBGMManager();
        bgm.tracks = ['only.wav'];
        expect(bgm.getRandomTrack()).toBe(0);
        bgm.currentTrackIndex = 0;
        expect(bgm.getRandomTrack()).toBe(0);
    });
});

describe('one place creates audio', () => {
    it('setAudioFactory replaces how audio is created, resetAudioFactory restores it', () => {
        const made = [];
        sound.setAudioFactory((src) => {
            const audio = new FakeAudio(src);
            made.push(audio);
            return audio;
        });
        sound.playClick();
        expect(made.map((a) => a.src)).toEqual(['assets/sounds/ui/click.wav']);
        sound.resetAudioFactory();
        sound.playClick();
        expect(made).toHaveLength(1);
        expect(FakeAudio.created).toHaveLength(2);
    });

    it('playSfx plays a file once at the effects volume', () => {
        sound.setSfxVolume(0.3);
        sound.playSfx('assets/x.wav');
        expect(FakeAudio.created[0]).toMatchObject({ src: 'assets/x.wav', volume: 0.3, plays: 1 });
    });

    it('playSfx calls onError when the file cannot be played', async () => {
        const onError = vi.fn();
        vi.spyOn(FakeAudio.prototype, 'play').mockImplementationOnce(() => Promise.reject(new Error('missing')));
        sound.playSfx('assets/missing.wav', onError);
        await Promise.resolve();
        await Promise.resolve();
        expect(onError).toHaveBeenCalledOnce();
    });

    it('match and mismatch play the memory sounds of BASE_ASSETS', () => {
        sound.playMatch();
        sound.playMismatch();
        expect(FakeAudio.created.map((a) => a.src)).toEqual([
            'assets/sounds/match_success.wav',
            'assets/sounds/mismatch.wav',
        ]);
    });

    it('each axolotl plays its note, an unknown one plays the click', () => {
        sound.playAxolotlNote('Pink');
        sound.playAxolotlNote('Black');
        sound.playAxolotlNote('Purple');
        expect(FakeAudio.created.map((a) => a.src)).toEqual([
            'assets/sounds/axolotl/c4.wav',
            'assets/sounds/axolotl/g5.wav',
            'assets/sounds/ui/click.wav',
        ]);
        expect(onDisk('assets/sounds/axolotl/c4.wav')).toBe(true);
    });

    it('an axolotl note that fails to play falls back to the click', async () => {
        vi.spyOn(FakeAudio.prototype, 'play').mockImplementationOnce(() => Promise.reject(new Error('missing')));
        sound.playAxolotlNote('Cyan');
        await Promise.resolve();
        await Promise.resolve();
        expect(FakeAudio.created.map((a) => a.src)).toEqual([
            'assets/sounds/axolotl/d4.wav',
            'assets/sounds/ui/click.wav',
        ]);
    });
});
