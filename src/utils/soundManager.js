import { random } from '../domain/random';
import { BASE_ASSETS } from '../constants/gameData';

const defaultAudioFactory = (src) => new Audio(src);
let createAudio = defaultAudioFactory;

export const setAudioFactory = (factory) => {
    createAudio = factory;
};

export const resetAudioFactory = () => {
    createAudio = defaultAudioFactory;
};

/**
 * Sound Manager Utility
 * Centralized sound management for the game including BGM shuffle, UI sounds, and mob sounds.
 */

// BGM tracks discovered from public/assets/sounds/bgm/
const BGM_TRACKS = [
    'assets/sounds/bgm/calm1.wav',
    'assets/sounds/bgm/calm2.wav',
    'assets/sounds/bgm/calm3.wav',
    'assets/sounds/bgm/piano1.wav',
    'assets/sounds/bgm/piano2.wav',
    'assets/sounds/bgm/piano3.wav',
];

// UI sound paths
const UI_SOUNDS = {
    actioncard_left: 'assets/sounds/ui/actioncard_left.wav',
    actioncard_right: 'assets/sounds/ui/actioncard_right.wav',
    click: 'assets/sounds/ui/click.wav',
    death: 'assets/sounds/ui/death.wav',
    fail: 'assets/sounds/ui/fail.wav',
    levelup: 'assets/sounds/ui/levelup.wav',
    notification: 'assets/sounds/ui/notification.wav',
    successful_hit: 'assets/sounds/ui/successful_hit.wav',
};

// Mob name to folder name mapping (handles differences between display names and folder names)
const MOB_FOLDER_MAP = {
    // Hostile mobs
    Zombie: 'zombie',
    Bogged: 'skeleton',
    Parched: 'skeleton',
    Breeze: 'blaze',
    Herobrine: 'wither_skeleton',
    Creeper: 'creeper',
    Skeleton: 'skeleton',
    Spider: 'spider',
    Enderman: 'endermen',
    Blaze: 'blaze',
    Ghast: 'ghast',
    Slime: 'slime',
    Phantom: 'phantom',
    Piglin: 'piglin',
    Hoglin: 'hoglin',
    Drowned: 'drowned',
    Pillager: 'pillager',
    Evoker: 'evoker',
    Guardian: 'guardian',
    'Magma Cube': 'magmacube',
    // Boss mobs
    'Ender Dragon': 'enderdragon',
    Wither: 'wither',
    // Miniboss mobs
    'Elder Guardian': 'elderguardian',
    Ravager: 'ravager',
    'Wither Skeleton': 'wither_skeleton',
    // Friendly mobs
    Cat: 'cat',
    Chicken: 'chicken',
    Cow: 'cow',
    Pig: 'pig',
    Sheep: 'sheep',
    Wolf: 'wolf',
    Dolphin: 'dolphin',
    Fox: 'fox',
    Panda: 'panda',
    Parrot: 'parrot',
    Horse: 'horse',
    Turtle: 'turtle',
    Rabbit: 'rabbit',
    Bunny: 'rabbit',
    Mooshroom: 'mooshroom',
    'Polar Bear': 'polarbear',
    Llama: 'llama',
    Bat: 'bat',
    Bee: 'bee',
    Villager: 'villager',
    'Iron Golem': 'irongolem',
    'Wandering Trader': 'wandering_trader',
    Strider: 'strider',
};

const MOB_SOUND_FILES = {
    bat: ['hurt', 'death'],
    bee: ['hurt', 'death'],
    blaze: ['hurt', 'death'],
    cat: ['say'],
    chicken: ['say'],
    cow: ['say'],
    creeper: ['hurt', 'death'],
    dolphin: ['hurt', 'death', 'say'],
    drowned: ['hurt', 'death'],
    elderguardian: ['hurt', 'death'],
    enderdragon: ['hurt'],
    endermen: ['hurt', 'death'],
    evoker: ['hurt', 'death'],
    fox: ['hurt', 'death'],
    ghast: ['hurt', 'death'],
    guardian: ['hurt', 'death'],
    hoglin: ['hurt', 'death'],
    horse: ['hurt'],
    husk: ['hurt', 'death'],
    illusionist: ['hurt', 'death'],
    irongolem: ['hurt', 'death'],
    llama: ['hurt', 'death'],
    magmacube: ['hurt'],
    mooshroom: ['say'],
    panda: ['hurt', 'death', 'say'],
    parrot: ['hurt', 'death'],
    phantom: ['death'],
    pig: ['death', 'say'],
    piglin: ['hurt', 'death'],
    pillager: ['hurt', 'death'],
    polarbear: ['hurt', 'death'],
    rabbit: ['death'],
    ravager: ['hurt', 'death'],
    sheep: ['say'],
    silverfish: ['hurt'],
    skeleton: ['hurt', 'death'],
    slime: ['hurt'],
    spider: ['death', 'say'],
    stray: ['hurt', 'death'],
    strider: ['hurt', 'death'],
    turtle: ['hurt', 'death'],
    vex: ['hurt', 'death'],
    villager: ['hurt', 'death', 'say'],
    vindicator: ['hurt', 'death'],
    wandering_trader: ['hurt', 'death'],
    wither: ['hurt', 'death'],
    wither_skeleton: ['hurt', 'death'],
    wolf: ['hurt', 'death', 'say'],
    zoglin: ['hurt', 'death'],
    zombie: ['hurt', 'death'],
    zombie_villager: ['hurt', 'death'],
    zombified_piglin: ['hurt', 'death'],
};

// Class for managing BGM playback with shuffle
class BGMManager {
    constructor() {
        this.audio = null;
        this.volume = 0.3;
        this.isPlaying = false;
        this.currentTrackIndex = -1;
        this.tracks = [...BGM_TRACKS];
    }

    setVolume(vol) {
        this.volume = vol;
        if (this.audio) {
            this.audio.volume = vol;
        }
    }

    getRandomTrack() {
        // Get a random track that's different from the current one
        const availableIndices = this.tracks.map((_, i) => i).filter((i) => i !== this.currentTrackIndex);

        // If only one track or no other tracks available, return current
        if (availableIndices.length === 0) {
            return this.currentTrackIndex >= 0 ? this.currentTrackIndex : 0;
        }

        const randomIndex = Math.floor(random() * availableIndices.length);
        return availableIndices[randomIndex];
    }

    play() {
        if (!this.audio) {
            this.currentTrackIndex = this.getRandomTrack();
            this.audio = createAudio(this.tracks[this.currentTrackIndex]);
            this.audio.volume = this.volume;

            // When a track ends, play a new random track
            this.audio.addEventListener('ended', () => {
                this.playNextTrack();
            });
        }

        this.audio.play().catch(() => {});
        this.isPlaying = true;
    }

    playNextTrack() {
        this.currentTrackIndex = this.getRandomTrack();
        if (this.audio) {
            this.audio.src = this.tracks[this.currentTrackIndex];
            this.audio.volume = this.volume; // Ensure volume is set for new track
            this.audio.play().catch(() => {});
        }
    }

    pause() {
        if (this.audio) {
            this.audio.pause();
            this.isPlaying = false;
        }
    }

    toggle() {
        if (this.isPlaying) {
            this.pause();
        } else {
            this.play();
        }
    }
}

// Singleton BGM manager instance
let bgmManagerInstance = null;

export const getBGMManager = () => {
    if (!bgmManagerInstance) {
        bgmManagerInstance = new BGMManager();
    }
    return bgmManagerInstance;
};

// SFX volume (separate from BGM)
let sfxVolume = 0.5;

export const setSfxVolume = (vol) => {
    sfxVolume = vol;
};

export const getSfxVolume = () => sfxVolume;

export const playSfx = (path, onError) => {
    const audio = createAudio(path);
    audio.volume = sfxVolume;
    audio.play().catch(() => onError?.());
};

/**
 * Play a UI sound
 * @param {string} soundName - Name of the UI sound (click, death, fail, levelup, etc.)
 */
export const playUISound = (soundName) => {
    const path = UI_SOUNDS[soundName];
    if (!path) return;

    playSfx(path);
};

/**
 * Play actioncard left sound
 */
export const playActionCardLeft = () => playUISound('actioncard_left');

/**
 * Play actioncard right sound
 */
export const playActionCardRight = () => playUISound('actioncard_right');

/**
 * Play click sound
 */
export const playClick = () => playUISound('click');

/**
 * Play death sound (player death)
 */
export const playDeath = () => playUISound('death');

/**
 * Play fail sound (player takes damage but doesn't die)
 */
export const playFail = () => playUISound('fail');

/**
 * Play level up sound
 */
export const playLevelUp = () => playUISound('levelup');

/**
 * Play notification sound
 */
export const playNotification = () => playUISound('notification');

/**
 * Play successful hit sound
 */
export const playSuccessfulHit = () => playUISound('successful_hit');

/**
 * Play achievement unlock sound
 * Uses the notification sound for achievement unlocks
 */
export const playAchievement = () => playUISound('notification');

const playMobSound = (mobName, kind) => {
    const folder = MOB_FOLDER_MAP[mobName];
    if (!MOB_SOUND_FILES[folder]?.includes(kind)) return;

    playSfx(`assets/sounds/mob/${folder}/${kind}.wav`);
};

export const playMobHurt = (mobName) => playMobSound(mobName, 'hurt');

export const playMobDeath = (mobName) => playMobSound(mobName, 'death');

export const playMobSay = (mobName) => playMobSound(mobName, 'say');

export const playMatch = () => playSfx(BASE_ASSETS.audio.match);

export const playMismatch = () => playSfx(BASE_ASSETS.audio.mismatch);

const AXOLOTL_NOTES = {
    Pink: 'c4',
    Cyan: 'd4',
    Gold: 'e4',
    Brown: 'f4',
    Blue: 'g4',
    Red: 'a4',
    Green: 'b4',
    Black: 'g5',
};

export const playAxolotlNote = (color) => {
    const note = AXOLOTL_NOTES[color];
    if (note) playSfx(`assets/sounds/axolotl/${note}.wav`, playClick);
    else playClick();
};

// Export UI sound names for reference
export const UI_SOUND_NAMES = Object.keys(UI_SOUNDS);
