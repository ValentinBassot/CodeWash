import React, { useState } from 'react';
import { Globe } from 'lucide-react';
import { LANGUAGES } from '../../domain/language';

const LanguagePicker = ({ language, setLanguage, label, onToggle }) => {
    const [isOpen, setIsOpen] = useState(false);

    const toggle = () => {
        setIsOpen((open) => !open);
        onToggle?.();
    };

    const choose = (code) => {
        setLanguage(code);
        setIsOpen(false);
    };

    return (
        <div className="absolute z-40 top-3 right-[133px] md:top-6 md:right-[218px]">
            <button
                aria-label={label}
                onClick={toggle}
                className="bg-stone-800/90 text-white p-1.5 md:p-3 rounded-lg border-2 border-stone-600 hover:bg-stone-700 transition-all shadow-lg"
            >
                <Globe size={48} className="text-sky-300 w-8 h-8 md:w-12 md:h-12" />
            </button>
            {isOpen && (
                <div
                    role="menu"
                    aria-label={label}
                    className="absolute right-0 mt-2 bg-stone-800/95 border-2 border-stone-600 rounded-lg shadow-lg overflow-hidden min-w-[140px]"
                >
                    {LANGUAGES.map(({ code, name }) => (
                        <button
                            key={code}
                            role="menuitemradio"
                            aria-checked={language === code}
                            onClick={() => choose(code)}
                            className={`block w-full text-left px-4 py-2 text-white hover:bg-stone-700 transition-colors ${
                                language === code ? 'bg-stone-700 font-bold' : ''
                            }`}
                        >
                            {name}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default LanguagePicker;
