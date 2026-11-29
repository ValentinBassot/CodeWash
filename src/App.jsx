import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Activity, Menu, Sparkles, Gift, Maximize, Minimize, Settings, Bug } from 'lucide-react';
import { todayKey } from './domain/clock';
import { PLAYER_MAX_HEALTH, getAuraForSkill, withDifficulty } from './domain/battle';
import { useBattleSession } from './hooks/useBattleSession';
import { VISIBLE_EACH_SIDE, useCarousel } from './hooks/useCarousel';
import { useFitToViewport } from './hooks/useFitToViewport';
import { useMicrophoneAccess } from './hooks/useMicrophoneAccess';
import { summarizeSavedProfile } from './persistence/profiles';
import { useProfiles } from './hooks/useProfiles';
import { useAchievementToast } from './hooks/useAchievementToast';
import { useLanguage } from './hooks/useLanguage';
import { grantParentPrivileges } from './domain/parent';
import { installErrorLog } from './io/errorLog';

// Modules
import GlobalStyles from './components/ui/GlobalStyles';
import SafeImage from './components/ui/SafeImage';
import PixelHeart from './components/ui/PixelHeart';
import { browserStorage } from './persistence/profileStorage';
import { summarizeSkills } from './persistence/profileSave';
import ResetModal from './components/modals/ResetModal';
import BugReportDrawer from './components/drawers/BugReportDrawer';
import HealthDrawer from './components/drawers/HealthDrawer';
import { recordFlow } from './monitoring';
import SettingsDrawer from './components/drawers/SettingsDrawer';
import CosmeticsDrawer from './components/drawers/CosmeticsDrawer';
import MenuDrawer from './components/drawers/MenuDrawer';
import SkillCard from './components/skills/SkillCard';
import PhantomEvent from './components/PhantomEvent';
import AchievementToast from './components/ui/AchievementToast';
import SaveProblemNotice from './components/ui/SaveProblemNotice';
import MicrophoneNotice from './components/ui/MicrophoneNotice';
import NotificationStack from './components/ui/NotificationStack';
import LevelToast from './components/ui/LevelToast';
import LanguagePicker from './components/ui/LanguagePicker';

// Utils & Constants
import { getMobForSkill, getExpectedDifficulty } from './utils/gameUtils';
import {
    BASE_ASSETS,
    THEME_CONFIG,
    SKILL_DATA,
    DIFFICULTY_CONTENT,
    HOSTILE_MOBS,
    BOSS_MOBS,
    MINIBOSS_MOBS,
} from './constants/gameData';
import { getBGMManager, setSfxVolume, playClick } from './utils/soundManager';
import { isAchievementUnlocked } from './utils/achievementUtils';

// Parent verification privilege constants

// Voice recognition constants

// Boss healing animation duration (ms)
const BOSS_HEALING_ANIMATION_DURATION = 600;
const ACHIEVEMENT_CHECK_DELAY_MS = 100;

const App = () => {
    const profiles = useProfiles();
    const {
        currentProfile,
        profileNames,
        parentStatus,
        skills,
        setSkills,
        stats,
        setStats,
        activeTheme,
        setActiveTheme,
        selectedBorder,
        setSelectedBorder,
        borderColor,
        setBorderColor,
        saveProblem,
        dismissSaveProblem,
    } = profiles;

    const getProfileStats = (id, liveSkills = null) => {
        // Use live skills if provided (for current profile with pending state changes)
        if (liveSkills) {
            return { ...summarizeSkills(liveSkills), skills: liveSkills, theme: activeTheme };
        }

        return summarizeSavedProfile(browserStorage, id);
    };

    const { toast: achievementToast, announce: checkAchievements } = useAchievementToast();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isCosmeticsOpen, setIsCosmeticsOpen] = useState(false);
    const [isResetOpen, setIsResetOpen] = useState(false);
    const [isBugReportOpen, setIsBugReportOpen] = useState(false);
    const [isHealthOpen, setIsHealthOpen] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const loginTrackedRef = useRef(false); // Track if we've already recorded today's login
    const [bgmVol, setBgmVol] = useState(0.3);
    const [sfxVol, setSfxVolState] = useState(0.5);
    const bgmManager = useRef(getBGMManager());

    // Calculate unlocked borders based on earned badges (memoized)
    const unlockedBorders = React.useMemo(() => {
        const unlockedBadges = new Set();
        // Tier to badge name mapping
        const tierToBadge = ['Wood', 'Stone', 'Gold', 'Iron', 'Emerald', 'Diamond', 'Titanium', 'Obsidian'];

        Object.values(skills).forEach((skill) => {
            if (skill.earnedBadges && Array.isArray(skill.earnedBadges)) {
                skill.earnedBadges.forEach((tier) => {
                    // Convert tier number to badge name (tier 1 = Wood = index 0)
                    if (tier >= 1 && tier <= 8) {
                        unlockedBadges.add(tierToBadge[tier - 1]);
                    }
                });
            }
            // Check for Star badge (level 180+) - this is awarded separately
            if (skill.level >= 180) {
                unlockedBadges.add('Star');
            }
        });
        return Array.from(unlockedBadges);
    }, [skills]);

    // Calculate unlocked achievements (memoized)
    const unlockedAchievements = React.useMemo(() => {
        const unlocked = [];
        const achievementIds = ['speed_demon', 'world_ender', 'monster_manual', 'perfectionist', 'full_set'];

        achievementIds.forEach((id) => {
            if (isAchievementUnlocked(id, stats, skills)) {
                unlocked.push(id);
            }
        });

        return unlocked;
    }, [stats, skills]);

    // Update BGM volume
    useEffect(() => {
        bgmManager.current.setVolume(bgmVol);
    }, [bgmVol]);

    // Update SFX volume in sound manager
    useEffect(() => {
        setSfxVolume(sfxVol);
    }, [sfxVol]);

    // Listen for fullscreen changes
    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullscreen(!!document.fullscreenElement);
        };

        document.addEventListener('fullscreenchange', handleFullscreenChange);

        return () => {
            document.removeEventListener('fullscreenchange', handleFullscreenChange);
        };
    }, []);

    // Start BGM on first user interaction
    const startBGM = useCallback(() => {
        if (!bgmManager.current.isPlaying) {
            bgmManager.current.play();
        }
    }, []);

    const { language, setLanguage, texts } = useLanguage();
    const {
        playerHealth,
        battlingSkillId,
        challengeData,
        lootBox,
        damageNumbers,
        showDeathOverlay,
        showLevelRestored,
        bossHealing,
        voice,
        speechFallback,
        answerByTyping,
        recordStats,
        handleSuccessHit,
        handlePhantomLevelAward,
        startBattle,
        endBattle,
        isTriviaLoading,
        triviaError,
        triviaErrorKind,
        retryTrivia,
    } = useBattleSession({
        skills,
        setSkills,
        stats,
        setStats,
        checkAchievements,
        startBGM,
        skillTexts: texts.skills,
    });
    const { isListening, spokenText, isFinalSpeech } = voice;

    // Toggle fullscreen mode
    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch((err) => {
                console.warn('Failed to enter fullscreen:', err);
            });
        } else {
            document.exitFullscreen().catch((err) => {
                console.warn('Failed to exit fullscreen:', err);
            });
        }
        playClick();
    };

    // Regenerate challenge when difficulty or level changes during active battle
    // This fixes the issue where challenges use stale difficulty after leveling up
    // Removed problematic useEffect that was causing infinite loop
    // The startBattle function already sets battleDifficulty correctly

    const setSkillDifficulty = (skillId, newDiff) => {
        setSkills((prev) => ({ ...prev, [skillId]: withDifficulty(prev[skillId], newDiff) }));
    };

    const handleThemeChange = (newTheme) => {
        if (newTheme === activeTheme) return;
        setActiveTheme(newTheme);
        recordStats((current) => ({ ...current, themeChanges: (current.themeChanges || 0) + 1 }));
    };

    const handleBorderChange = (newBorder) => {
        if (newBorder === selectedBorder) return;
        setSelectedBorder(newBorder);
        recordStats((current) => ({ ...current, borderChanges: (current.borderChanges || 0) + 1 }));
    };

    useEffect(() => {
        const closeDrawersOnEscape = (event) => {
            if (event.key !== 'Escape') return;
            setIsSettingsOpen(false);
            setIsCosmeticsOpen(false);
            setIsMenuOpen(false);
            setIsBugReportOpen(false);
            setIsHealthOpen(false);
        };
        document.addEventListener('keydown', closeDrawersOnEscape);
        return () => document.removeEventListener('keydown', closeDrawersOnEscape);
    }, []);

    useEffect(() => installErrorLog(), []);

    const closeBugReport = useCallback(() => setIsBugReportOpen(false), []);
    const closeHealth = useCallback(() => setIsHealthOpen(false), []);
    const otherDrawerOpen = useRef(false);
    useEffect(() => {
        otherDrawerOpen.current = isMenuOpen || isSettingsOpen || isCosmeticsOpen || isHealthOpen;
    });
    const openBugReport = useCallback(() => {
        if (!otherDrawerOpen.current) setIsBugReportOpen(true);
    }, []);

    const handleSwitchProfile = (newId) => {
        if (newId === currentProfile) return;
        playClick();
        profiles.switchProfile(newId);
    };
    const handleParentVerified = (profileId, verified) => {
        profiles.setParentVerified(profileId, verified);
        if (!verified || profileId !== currentProfile) return;
        setSkills(grantParentPrivileges);
        setTimeout(() => {
            setSkills((current) => ({ ...current }));
        }, 0);
    };
    const handleReset = () => {
        profiles.resetCurrentProfile();
        window.location.reload();
    };

    // Track login date (once per day)
    useEffect(() => {
        if (loginTrackedRef.current) return; // Skip if already tracked
        loginTrackedRef.current = true;

        const today = todayKey();
        const currentDates = stats.loginDates || [];
        // Only set if today's date is not already recorded
        if (!currentDates.includes(today)) {
            setStats((prev) => ({
                ...prev,
                loginDates: [...(prev.loginDates || []), today],
            }));
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // Run once on mount, guarded by loginTrackedRef

    const currentThemeData = THEME_CONFIG[activeTheme] || THEME_CONFIG.minecraft;
    const containerStyle = { ...currentThemeData.style, fontFamily: '"VT323", monospace' };

    const microphoneAccess = useMicrophoneAccess();

    useEffect(() => {
        recordFlow('profile-loaded', { profileId: currentProfile });
    }, [currentProfile]);

    useEffect(() => {
        if (saveProblem === 'corrupted') recordFlow('save-corrupted');
    }, [saveProblem]);

    useEffect(() => {
        if (microphoneAccess === 'denied') recordFlow('mic-denied', { reason: 'permission' });
    }, [microphoneAccess]);

    const [isMicrophoneNoticeDismissed, setIsMicrophoneNoticeDismissed] = useState(false);

    const fit = useFitToViewport();
    const carousel = useCarousel({ items: SKILL_DATA, locked: Boolean(battlingSkillId) });

    return (
        <div
            className="min-h-screen overflow-x-hidden overflow-y-auto md:overflow-y-hidden relative flex flex-col bg-cover bg-center bg-no-repeat font-sans text-stone-100"
            style={containerStyle}
        >
            <GlobalStyles />
            <div className="absolute inset-0 bg-black/30 pointer-events-none z-0"></div>

            {/* Top Left Buttons */}
            {/* Button dimensions: p-3 (12px) + icon(48px) + p-3 (12px) + border-2*2 (4px) = 76px + 8px gap = 84px spacing */}
            <button
                aria-label={texts.topBar.openSettings}
                onClick={() => {
                    setIsMenuOpen(false);
                    setIsCosmeticsOpen(false);
                    setIsBugReportOpen(false);
                    setIsHealthOpen(false);
                    setIsSettingsOpen(true);
                    playClick();
                }}
                className="absolute z-40 bg-stone-800/90 text-white p-1.5 md:p-3 rounded-lg border-2 border-stone-600 hover:bg-stone-700 transition-all shadow-lg top-3 left-3 md:top-6 md:left-6"
            >
                <Settings size={48} className="text-slate-400 w-8 h-8 md:w-12 md:h-12" />
            </button>
            <button
                aria-label={texts.topBar.openCosmetics}
                onClick={() => {
                    setIsMenuOpen(false);
                    setIsSettingsOpen(false);
                    setIsBugReportOpen(false);
                    setIsHealthOpen(false);
                    setIsCosmeticsOpen(true);
                    playClick();
                }}
                className="absolute z-40 bg-stone-800/90 text-white p-1.5 md:p-3 rounded-lg border-2 border-stone-600 hover:bg-stone-700 transition-all shadow-lg top-3 left-[68px] md:top-6 md:left-[112px]"
            >
                <Sparkles size={48} className="text-purple-400 w-8 h-8 md:w-12 md:h-12" />
            </button>

            {/* Player Health Display - Centered */}
            <div className="absolute z-40 flex gap-0.5 md:gap-1.5 bottom-3 md:bottom-5 left-1/2 -translate-x-1/2 [&_svg]:w-6 [&_svg]:h-6 sm:[&_svg]:w-9 sm:[&_svg]:h-9 md:[&_svg]:w-12 md:[&_svg]:h-12">
                {Array(10)
                    .fill(0)
                    .map((_, i) => (
                        <PixelHeart key={i} size={48} filled={i < playerHealth} />
                    ))}
            </div>

            {/* Cosmetics drawer overlay - click to close */}
            {isCosmeticsOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40"
                    onClick={() => {
                        setIsCosmeticsOpen(false);
                        playClick();
                    }}
                />
            )}
            <CosmeticsDrawer
                texts={texts.cosmetics}
                isOpen={isCosmeticsOpen}
                activeTheme={activeTheme}
                setActiveTheme={handleThemeChange}
                selectedBorder={selectedBorder}
                setSelectedBorder={handleBorderChange}
                borderColor={borderColor}
                setBorderColor={setBorderColor}
                unlockedBorders={unlockedBorders}
                unlockedAchievements={unlockedAchievements}
                achievementTexts={texts.achievements}
            />

            {/* Settings drawer overlay - click to close */}
            {isSettingsOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40"
                    onClick={() => {
                        setIsSettingsOpen(false);
                        playClick();
                    }}
                />
            )}
            <SettingsDrawer
                texts={texts.settings}
                isOpen={isSettingsOpen}
                onReset={() => setIsResetOpen(true)}
                bgmVol={bgmVol}
                setBgmVol={setBgmVol}
                sfxVol={sfxVol}
                setSfxVol={setSfxVolState}
                currentProfile={currentProfile}
                onSwitchProfile={handleSwitchProfile}
                profileNames={profileNames}
                onRenameProfile={profiles.renameProfile}
                getProfileStats={getProfileStats}
                parentStatus={parentStatus}
                onParentVerified={handleParentVerified}
                currentSkills={skills}
            />
            <ResetModal isOpen={isResetOpen} onClose={() => setIsResetOpen(false)} onConfirm={handleReset} />

            {/* Top Right Buttons */}
            {/* Button dimensions: p-3 (12px) + icon(48px) + p-3 (12px) + border-2*2 (4px) = 76px + 8px gap = 84px spacing */}
            <button
                onClick={toggleFullscreen}
                className="absolute z-40 bg-stone-800/90 text-white p-1.5 md:p-3 rounded-lg border-2 border-stone-600 hover:bg-stone-700 transition-all shadow-lg top-3 right-[68px] md:top-6 md:right-[112px]"
                aria-label={isFullscreen ? texts.topBar.exitFullscreen : texts.topBar.enterFullscreen}
                title={isFullscreen ? texts.topBar.exitFullscreen : texts.topBar.enterFullscreen}
            >
                {isFullscreen ? (
                    <Minimize size={48} className="w-8 h-8 md:w-12 md:h-12" />
                ) : (
                    <Maximize size={48} className="w-8 h-8 md:w-12 md:h-12" />
                )}
            </button>
            <LanguagePicker
                language={language}
                setLanguage={setLanguage}
                label={texts.topBar.openLanguage}
                onToggle={playClick}
            />
            <button
                aria-label={texts.topBar.openAchievements}
                onClick={() => {
                    setIsSettingsOpen(false);
                    setIsCosmeticsOpen(false);
                    setIsBugReportOpen(false);
                    setIsHealthOpen(false);
                    setIsMenuOpen(true);
                    playClick();
                }}
                className="absolute z-40 bg-stone-800/90 text-white p-1.5 md:p-3 rounded-lg border-2 border-stone-600 hover:bg-stone-700 transition-all shadow-lg top-3 right-3 md:top-6 md:right-6"
            >
                <Menu size={48} className="w-8 h-8 md:w-12 md:h-12" />
            </button>

            {/* Achievement drawer overlay - click to close */}
            {isMenuOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40"
                    onClick={() => {
                        setIsMenuOpen(false);
                        playClick();
                    }}
                />
            )}
            <MenuDrawer
                isOpen={isMenuOpen}
                skills={skills}
                stats={stats}
                achievementTexts={texts.achievements}
                texts={texts.menu}
            />

            {isBugReportOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40"
                    onClick={() => {
                        setIsBugReportOpen(false);
                        playClick();
                    }}
                />
            )}
            <BugReportDrawer
                isOpen={isBugReportOpen}
                onClose={closeBugReport}
                onOpen={openBugReport}
                texts={texts.bugReport}
            />

            {isHealthOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40"
                    onClick={() => {
                        setIsHealthOpen(false);
                        playClick();
                    }}
                />
            )}
            <HealthDrawer
                isOpen={isHealthOpen}
                onClose={closeHealth}
                texts={texts.health}
                onReportProblem={() => {
                    setIsHealthOpen(false);
                    setIsBugReportOpen(true);
                }}
            />

            <button
                aria-label={texts.health.open}
                onClick={() => {
                    setIsMenuOpen(false);
                    setIsCosmeticsOpen(false);
                    setIsSettingsOpen(false);
                    setIsBugReportOpen(false);
                    setIsHealthOpen(true);
                    recordFlow('drawer-open', { drawer: 'health' });
                    playClick();
                }}
                className="absolute z-40 bg-stone-800/90 text-white p-1.5 md:p-3 rounded-lg border-2 border-stone-600 hover:bg-stone-700 transition-all shadow-lg bottom-12 left-3 md:bottom-6 md:left-6"
            >
                <Activity size={48} className="text-green-400 w-8 h-8 md:w-12 md:h-12" />
            </button>

            {/* Bottom Right Bug Report Button */}
            <button
                aria-label={texts.topBar.reportBug}
                onClick={() => {
                    setIsMenuOpen(false);
                    setIsCosmeticsOpen(false);
                    setIsSettingsOpen(false);
                    setIsHealthOpen(false);
                    setIsBugReportOpen(true);
                    playClick();
                }}
                className="absolute z-40 bg-stone-800/90 text-white p-1.5 md:p-3 rounded-lg border-2 border-stone-600 hover:bg-stone-700 transition-all shadow-lg bottom-12 right-3 md:bottom-6 md:right-6"
            >
                <Bug size={48} className="text-red-400 w-8 h-8 md:w-12 md:h-12" />
            </button>

            {/* Backdrop overlay when battling - click to exit */}
            {battlingSkillId && (
                <div
                    className="fixed inset-0 bg-black/50 z-40"
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        minWidth: '100vw',
                        minHeight: '100vh',
                    }}
                    onClick={endBattle}
                />
            )}
            <main className="flex-1 relative flex flex-col items-center justify-start pt-16 md:pt-0 md:justify-center w-full">
                <div ref={fit.ref} style={{ zoom: fit.zoom }} className="w-full flex flex-col items-center">
                    <div className="z-10 relative mb-[-30px] md:mb-[-50px] pointer-events-none opacity-90">
                        <SafeImage
                            src={currentThemeData.assets.logo}
                            fallbackSrc="https://placehold.co/800x300/333/FFD700?text=LOGO+PLACEHOLDER&font=monsterrat"
                            alt="Game Logo"
                            className="w-[240px] sm:w-[480px] md:w-[720px] lg:w-[960px] object-contain drop-shadow-2xl"
                        />
                    </div>
                    <h1
                        className="text-5xl sm:text-9xl text-yellow-400 tracking-widest uppercase mt-[-20px] mb-[80px] sm:mb-[95px] z-20 relative drop-shadow-[4px_4px_0_#000]"
                        style={{ textShadow: '6px 6px 0 #000' }}
                    >
                        Level Up!
                    </h1>

                    {/* Left Chevron - Parenthesis style with gradient fade */}
                    <button
                        aria-label={texts.topBar.previousSkill}
                        onClick={() => carousel.move(-1)}
                        className="flex absolute left-0 z-30 items-center justify-center h-full"
                        style={{
                            background: 'linear-gradient(to right, rgba(100, 100, 100, 0.6), transparent)',
                            width: '80px',
                            padding: '0',
                        }}
                    >
                        <svg
                            width="60"
                            height="450"
                            viewBox="0 0 60 450"
                            className="animate-chevron-left"
                            style={{ opacity: 0.8 }}
                        >
                            <path
                                d="M 50 25 Q 15 225 50 425"
                                stroke="rgba(150, 150, 150, 0.9)"
                                strokeWidth="8"
                                fill="none"
                                strokeLinecap="round"
                            />
                        </svg>
                    </button>

                    {/* Right Chevron - Parenthesis style with gradient fade */}
                    <button
                        aria-label={texts.topBar.nextSkill}
                        onClick={() => carousel.move(1)}
                        className="flex absolute right-0 z-30 items-center justify-center h-full"
                        style={{
                            background: 'linear-gradient(to left, rgba(100, 100, 100, 0.6), transparent)',
                            width: '80px',
                            padding: '0',
                        }}
                    >
                        <svg
                            width="60"
                            height="450"
                            viewBox="0 0 60 450"
                            className="animate-chevron-right"
                            style={{ opacity: 0.8 }}
                        >
                            <path
                                d="M 10 25 Q 45 225 10 425"
                                stroke="rgba(150, 150, 150, 0.9)"
                                strokeWidth="8"
                                fill="none"
                                strokeLinecap="round"
                            />
                        </svg>
                    </button>
                    <div
                        className={`relative w-full flex items-center justify-center perspective-1000 h-[650px] mb-12 ${battlingSkillId ? 'z-50' : ''}`}
                        style={{ cursor: battlingSkillId ? 'default' : carousel.isDragging ? 'grabbing' : 'grab' }}
                        onMouseDown={(e) => carousel.startDrag(e.clientX)}
                        onMouseMove={(e) => carousel.drag(e.clientX)}
                        onMouseUp={carousel.endDrag}
                        onMouseLeave={carousel.endDrag}
                        onTouchStart={(e) => carousel.startDrag(e.touches[0].clientX)}
                        onTouchMove={(e) => {
                            e.preventDefault();
                            carousel.drag(e.touches[0].clientX);
                        }}
                        onTouchEnd={carousel.endDrag}
                    >
                        {carousel.visibleItems.map((item) => {
                            const isItemBattling = item.offset === 0 && battlingSkillId === item.id;
                            // Calculate curved positioning based on offset
                            const distance = Math.abs(item.offset);
                            const translateY = [-55, -30, 20][distance] ?? 75;
                            const rotateX = [0, -4, -8][distance] ?? -12;
                            const opacity = [1, 0.6, 0.3][distance] ?? 0;
                            const isHidden = distance > VISIBLE_EACH_SIDE;

                            return (
                                <div
                                    key={item.key}
                                    aria-hidden={isHidden}
                                    inert={isHidden}
                                    className="absolute transition-all duration-500 ease-out"
                                    style={{
                                        transform: `translateX(${item.offset * 320}px) translateY(${translateY}px) rotateX(${rotateX}deg) scale(${item.offset === 0 ? 1.1 : 0.85})`,
                                        opacity,
                                        pointerEvents: isHidden ? 'none' : 'auto',
                                        zIndex: isItemBattling
                                            ? 50
                                            : item.offset === 0
                                              ? 20
                                              : 10 - Math.abs(item.offset),
                                        filter: item.offset === 0 ? 'none' : 'brightness(0.5) blur(1px)',
                                        cursor: item.offset !== 0 && !battlingSkillId ? 'pointer' : 'default',
                                        // Smooth entry/exit transitions along the parabola
                                        transitionTimingFunction: 'cubic-bezier(0.4, 0.0, 0.2, 1)',
                                    }}
                                    onClick={() => carousel.selectCard(item.offset)}
                                >
                                    <SkillCard
                                        config={item}
                                        data={skills[item.id]}
                                        themeData={currentThemeData}
                                        isCenter={item.offset === 0}
                                        isBattling={item.offset === 0 && battlingSkillId === item.id}
                                        mobName={getMobForSkill(item, skills[item.id])}
                                        mobAura={getAuraForSkill(item.id, skills[item.id])}
                                        challenge={challengeData}
                                        isListening={isListening}
                                        spokenText={spokenText}
                                        isSpeechFinal={isFinalSpeech}
                                        damageNumbers={damageNumbers.filter((d) => d.skillId === item.id)}
                                        onStartBattle={() => startBattle(item.id)}
                                        onEndBattle={endBattle}
                                        onMathSubmit={(val) => handleSuccessHit(item.id, val)}
                                        onPerfectMemoryGame={() =>
                                            recordStats((current) => ({
                                                ...current,
                                                perfectMemoryGames: (current.perfectMemoryGames || 0) + 1,
                                            }))
                                        }
                                        onMicClick={() => voice.toggle(item.id)}
                                        speechFallback={speechFallback}
                                        onTypeWord={answerByTyping}
                                        difficulty={skills[item.id].difficulty || 1}
                                        setDifficulty={(newDiff) => setSkillDifficulty(item.id, newDiff)}
                                        unlockedDifficulty={Math.max(
                                            getExpectedDifficulty(skills[item.id].level),
                                            skills[item.id].difficulty || 1,
                                        )}
                                        selectedBorder={selectedBorder}
                                        borderColor={borderColor}
                                        bossHealing={bossHealing === item.id}
                                        isTriviaLoading={isTriviaLoading}
                                        triviaError={triviaError}
                                        triviaErrorKind={triviaErrorKind}
                                        triviaTexts={texts.trivia}
                                        onTriviaRetry={retryTrivia}
                                        skillTexts={texts.skills[item.id]}
                                    />
                                </div>
                            );
                        })}
                    </div>
                </div>
            </main>
            <NotificationStack>
                <SaveProblemNotice problem={saveProblem} onDismiss={dismissSaveProblem} />
                <MicrophoneNotice
                    access={isMicrophoneNoticeDismissed ? 'granted' : microphoneAccess}
                    onDismiss={() => setIsMicrophoneNoticeDismissed(true)}
                />
                {lootBox && <LevelToast {...lootBox} />}
                {achievementToast && (
                    <AchievementToast
                        achievementId={achievementToast.achievementId}
                        tierIndex={achievementToast.tierIndex}
                        achievementTexts={texts.achievements}
                    />
                )}
            </NotificationStack>

            {/* Death Overlay - Minecraft-style YOU DIED screen */}
            {showDeathOverlay && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-red-900/60 animate-pulse pointer-events-none">
                    <div className="text-center">
                        <h1
                            className="text-8xl font-bold text-red-500 drop-shadow-[0_0_20px_rgba(255,0,0,0.8)]"
                            style={{ textShadow: '4px 4px 0 #000, -2px -2px 0 #000' }}
                        >
                            YOU DIED
                        </h1>
                        <p className="text-2xl text-red-300 mt-4">Level -1</p>
                        <p className="text-lg text-stone-400 mt-2">Take a moment to rest...</p>
                    </div>
                </div>
            )}

            {/* Level Restored celebration */}
            {showLevelRestored && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none">
                    <div className="text-center animate-bounce">
                        <h1
                            className="text-6xl font-bold text-green-400 drop-shadow-[0_0_20px_rgba(0,255,0,0.8)]"
                            style={{ textShadow: '4px 4px 0 #000' }}
                        >
                            LEVEL RESTORED!
                        </h1>
                        <p className="text-2xl text-yellow-400 mt-4">Welcome back, hero!</p>
                    </div>
                </div>
            )}

            {/* Phantom Fly-By Bonus Event */}
            <PhantomEvent
                battlingSkillId={battlingSkillId}
                onAwardLevel={handlePhantomLevelAward}
                onPhantomCaught={() =>
                    recordStats((current) => ({ ...current, phantomsCaught: (current.phantomsCaught || 0) + 1 }))
                }
            />
        </div>
    );
};

export default App;
