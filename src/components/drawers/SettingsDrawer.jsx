import React from 'react';
import { Users, Music, Trash2, AlertTriangle } from 'lucide-react';
import ProfileCard from '../profile/ProfileCard';
import { useDeferredMount } from '../../hooks/useDeferredMount';
import { ALL_TEXTS } from '../../constants/texts';

const SettingsDrawer = ({
    isOpen,
    onReset,
    bgmVol,
    setBgmVol,
    sfxVol,
    setSfxVol,
    currentProfile,
    onSwitchProfile,
    profileNames,
    onRenameProfile,
    getProfileStats,
    parentStatus,
    onParentVerified,
    currentSkills,
    texts = ALL_TEXTS.en.settings,
}) => {
    const mounted = useDeferredMount(isOpen);

    return (
        <div
            role="dialog"
            aria-label={texts.label}
            aria-hidden={!isOpen}
            inert={!isOpen}
            className={`fixed h-full w-[85%] md:w-[60%] bg-[#0f172a]/95 z-50 border-r-4 border-slate-700 shadow-2xl transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
            style={{ top: 0, left: 0 }}
        >
            {mounted && (
                <div className="p-6 h-full flex flex-col text-slate-200 font-sans">
                    {/* Header - Fixed at top */}
                    <div className="flex justify-between items-center border-b-2 border-slate-700 pb-4 shrink-0">
                        <h2
                            className="text-4xl text-yellow-400 font-bold uppercase tracking-widest drop-shadow-md"
                            style={{ fontFamily: '"VT323", monospace' }}
                        >
                            {texts.title}
                        </h2>
                    </div>

                    {/* Scrollable content area */}
                    <div className="flex-1 overflow-y-auto scrollbar-hide py-6">
                        <div className="flex flex-col gap-6">
                            <div>
                                <h3 className="text-xl text-blue-300 mb-5 font-bold flex items-center gap-3 uppercase tracking-wider">
                                    <Users size={20} /> {texts.selectFile}
                                </h3>
                                <div className="flex flex-col gap-4">
                                    {[1, 2, 3].map((id) => (
                                        <ProfileCard
                                            key={id}
                                            id={id}
                                            name={profileNames[id]}
                                            stats={
                                                id === currentProfile
                                                    ? getProfileStats(id, currentSkills)
                                                    : getProfileStats(id)
                                            }
                                            isCurrent={currentProfile === id}
                                            onSwitch={onSwitchProfile}
                                            onRename={onRenameProfile}
                                            isParent={parentStatus && parentStatus[id]}
                                            onParentVerified={onParentVerified}
                                            texts={texts.profile}
                                        />
                                    ))}
                                </div>
                            </div>

                            <div>
                                <h3 className="text-xl text-blue-300 mb-5 font-bold flex items-center gap-3 uppercase tracking-wider">
                                    <Music size={20} /> {texts.audioConfiguration}
                                </h3>
                                <div className="space-y-4 bg-slate-900/50 p-5 rounded-xl border-2 border-slate-600">
                                    <div className="px-3">
                                        <div className="flex justify-between mb-1 text-slate-400 font-bold text-sm uppercase">
                                            <span className="pl-2">{texts.musicVolume}</span>
                                            <span className="text-yellow-400">{Math.round(bgmVol * 100)}%</span>
                                        </div>
                                        <input
                                            type="range"
                                            min="0"
                                            max="1"
                                            step="0.05"
                                            aria-label={texts.musicVolumeLabel}
                                            value={bgmVol}
                                            onChange={(e) => setBgmVol(parseFloat(e.target.value))}
                                            className="h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-yellow-400"
                                        />
                                    </div>
                                    <div className="px-3">
                                        <div className="flex justify-between mb-1 text-slate-400 font-bold text-sm uppercase">
                                            <span className="pl-2">{texts.sfxVolume}</span>
                                            <span className="text-yellow-400">{Math.round(sfxVol * 100)}%</span>
                                        </div>
                                        <input
                                            type="range"
                                            min="0"
                                            max="1"
                                            step="0.05"
                                            aria-label={texts.sfxVolumeLabel}
                                            value={sfxVol}
                                            onChange={(e) => setSfxVol(parseFloat(e.target.value))}
                                            className="h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-yellow-400"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Danger Zone - Fixed at bottom */}
                    <div className="shrink-0 pt-4 border-t-2 border-red-900/50">
                        <h3 className="text-xl text-red-400 mb-4 font-bold flex items-center gap-3 uppercase tracking-wider">
                            <AlertTriangle size={20} className="text-red-500" /> {texts.dangerZone}
                        </h3>
                        <button
                            onClick={onReset}
                            className="w-full bg-red-950/50 hover:bg-red-900/80 text-red-400 p-3 rounded-lg border border-red-900/50 hover:border-red-500 font-bold text-lg flex items-center justify-center gap-3 transition-all"
                        >
                            <Trash2 size={20} /> {texts.deleteProgress}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SettingsDrawer;
