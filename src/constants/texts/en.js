import { BUG_REPORT_TEXTS } from '../bugReportTexts';
import { MONITORING_TEXTS } from '../monitoringTexts';

export const TEXTS = {
    topBar: {
        openSettings: 'Open settings',
        openCosmetics: 'Open cosmetics',
        openAchievements: 'Open achievements',
        reportBug: 'Report a bug',
        enterFullscreen: 'Enter fullscreen',
        exitFullscreen: 'Exit fullscreen',
        previousSkill: 'Previous skill',
        nextSkill: 'Next skill',
        openLanguage: 'Change language',
    },
    skills: {
        reading: {
            fantasyName: 'Enchanting Table',
            actionName: 'Enchant!',
            taskDescription: 'Speak the ancient words to channel enchantments and vanquish your foes!',
        },
        math: {
            fantasyName: 'Redstone',
            actionName: 'Calculate!',
            taskDescription: 'Power up your redstone circuits to activate traps and outsmart hostile mobs!',
        },
        writing: {
            fantasyName: 'Crafting Table',
            actionName: 'Craft!',
            taskDescription: 'Spell out the recipe to forge legendary weapons and armor!',
        },
        cleaning: {
            fantasyName: 'Chest Management',
            actionName: 'Organize!',
            taskDescription: 'Sort your loot and prepare your inventory for the adventures ahead!',
        },
        memory: {
            fantasyName: "Match n' Hatch",
            actionName: 'Match!',
            taskDescription: 'Find the matching pairs to hatch rare creatures for your farm!',
        },
        patterns: {
            fantasyName: 'Logic Building',
            actionName: 'Solve!',
            taskDescription: 'Decipher the sequence to unlock ancient mechanisms and hidden treasures!',
        },
        trivia: {
            fantasyName: 'Trivia Challenge',
            actionName: 'Quiz!',
            taskDescription: 'Answer trivia questions to prove your knowledge and defeat your foes!',
        },
    },
    trivia: {
        loadingAction: 'Loading...',
        loadingQuestions: 'Loading questions...',
        loadError: "Couldn't load trivia questions. Check your connection.",
        rateLimited: 'Too many requests to the trivia service. Wait a few seconds, then retry.',
        retry: 'Retry',
    },
    achievements: {
        phantom_hunter: { name: 'Ghost Buster', description: 'Catch Phantoms' },
        combined_levels: { name: 'Power Overwhelming', description: 'Reach high combined levels' },
        skill_mastery: { name: 'Jack of All Trades', description: 'Level all skills evenly' },
        first_steps: { name: 'First Steps', description: 'Defeat your first enemy' },
        level_up: { name: 'Level Up!', description: 'Reach Level 2 in any skill' },
        fashion_forward: { name: 'Fashion Forward', description: 'Change your theme for the first time' },
        framed: { name: 'Framed!', description: 'Change your border effect for the first time' },
        ouch: { name: 'Ouch!', description: 'Die for the first time' },
        dragon_slayer: { name: 'Dragon Slayer', description: 'Defeat your first boss' },
        mini_menace: { name: 'Mini Menace', description: 'Defeat your first mini-boss' },
        mini_master: { name: 'Mini Master', description: 'Defeat all mini-bosses at least once' },
        world_ender: { name: 'World Ender', description: 'Defeat all bosses at least once' },
        monster_manual: { name: 'Monster Manual', description: 'Defeat all regular mobs at least once' },
        perfectionist: { name: 'Perfectionist', description: 'Complete a memory game without any mismatches' },
        speed_demon: { name: 'Speed Demon', description: 'Complete 10 battles in a single session' },
        dedicated: { name: 'Dedicated', description: 'Play on 3 different days' },
        high_roller: { name: 'High Roller', description: 'Reach difficulty 7 on any skill' },
        badge_collector: { name: 'Badge Collector', description: 'Earn your first badge (any tier)' },
        full_set: { name: 'Full Set', description: 'Earn all 8 badge tiers on a single skill' },
        trivia_scholar: { name: 'Trivia Scholar', description: 'Reach level 10 in Trivia' },
    },
    bugReport: BUG_REPORT_TEXTS,
    health: MONITORING_TEXTS.health,
};
