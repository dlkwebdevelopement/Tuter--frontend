import React, { useState, useEffect } from 'react';
import { Search } from 'lucide-react';

const placeholderTexts = [
    "What do you want to learn today?",
    "Find a math tutor...",
    "Discover local sports academies...",
    "Master a new language...",
    "Improve your coding skills..."
];

const SearchInput = ({ value, onChange, onKeyDown, onFocus, onBlur, inputRef }) => {
    const [phIndex, setPhIndex] = useState(0);

    // Search Placeholder Animation Effect
    useEffect(() => {
        const interval = setInterval(() => {
            setPhIndex((prev) => (prev + 1) % placeholderTexts.length);
        }, 5500); 
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="bg-white/95 backdrop-blur-3xl rounded-[2rem] p-2.5 sm:p-3 shadow-[0_20px_60px_-15px_rgba(39,103,56,0.15)] flex items-center w-full border border-emerald-100 transform transition-all hover:shadow-[0_25px_65px_-15px_rgba(39,103,56,0.25)] group relative z-50 focus-within:ring-2 focus-within:ring-brand-primary/50">
            
            {/* CSS 3D Glass Globe */}
            <div className="relative w-10 h-10 sm:w-12 sm:h-12 shrink-0 flex items-center justify-center ml-1 sm:ml-2 group-hover:scale-110 transition-transform duration-300">
                <div className="absolute inset-0 bg-emerald-400 rounded-full blur-[16px] opacity-40 group-hover:opacity-80 transition-all duration-300"></div>
                <div className="relative w-full h-full rounded-full bg-[radial-gradient(circle_at_30%_30%,_var(--tw-gradient-stops))] from-emerald-200 via-emerald-600 to-[#022c22] shadow-[inset_-4px_-6px_12px_rgba(0,0,0,0.6),inset_2px_4px_10px_rgba(255,255,255,0.9),0_4px_10px_rgba(0,0,0,0.2)] overflow-hidden flex items-center justify-center border border-white/20">
                    <div className="absolute inset-0 w-full h-full" style={{ animation: 'spin 20s linear infinite' }}>
                        <svg className="absolute inset-0 w-[140%] h-[140%] -left-[20%] -top-[20%]" viewBox="0 0 100 100">
                            {/* SVG globe details... */}
                            <circle cx="50" cy="50" r="48" fill="none" stroke="#fff" strokeWidth="0.3" opacity="0.2" />
                            <circle cx="50" cy="50" r="45" fill="none" stroke="#fff" strokeWidth="0.8" opacity="0.4" />
                        </svg>
                    </div>
                    <div className="absolute top-[2%] left-[10%] right-[10%] h-[40%] bg-gradient-to-b from-white/90 to-transparent rounded-full z-10 pointer-events-none transform scale-y-[0.8] opacity-80"></div>
                </div>
            </div>

            <div className="relative flex-1 h-full flex items-center ml-2 sm:ml-4">
                {/* Animated Faux Placeholder */}
                {!value && (
                    <div className="absolute inset-y-0 left-0 right-0 flex items-center pointer-events-none overflow-hidden pr-4 sm:pr-6">
                        <div key={phIndex} className="text-[16px] sm:text-[20px] font-medium text-slate-400 tracking-tight whitespace-nowrap flex">
                            {(() => {
                                const chars = placeholderTexts[phIndex].split('');
                                const N = chars.length;
                                return chars.map((char, i) => {
                                    const delayIn = i * 0.03;
                                    const delayOut = 3.0 + ((N - 1 - i) * 0.03);
                                    return (
                                        <span 
                                            key={i} 
                                            className="inline-block opacity-0"
                                            style={{ animation: `slideInUp 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) forwards ${delayIn}s, slideOutUp 0.6s cubic-bezier(0.8, 0, 0.8, 0.2) forwards ${delayOut}s` }}
                                        >
                                            {char === ' ' ? '\u00A0' : char}
                                        </span>
                                    );
                                });
                            })()}
                        </div>
                    </div>
                )}
                {/* Search Input */}
                <input 
                    ref={inputRef}
                    type="text" 
                    value={value}
                    onChange={onChange}
                    onKeyDown={onKeyDown}
                    onFocus={onFocus}
                    onBlur={onBlur}
                    className="flex-1 bg-transparent border-none focus:outline-none text-slate-800 text-[16px] sm:text-[20px] font-medium w-full h-full tracking-tight relative z-10 placeholder-transparent" 
                    autoComplete="off"
                    spellCheck="false"
                />
            </div>

            {/* Search Button */}
            <button
                className="h-10 w-10 sm:h-12 sm:w-auto sm:px-8 bg-gradient-to-r from-brand-primary to-[#1a5128] text-white rounded-[1.5rem] font-bold text-[16px] flex items-center justify-center gap-2 hover:shadow-[0_10px_25px_-5px_rgba(39,103,56,0.4)] transition-all duration-300 focus:outline-none shrink-0"
                onClick={(e) => { e.preventDefault(); /* Could trigger search logic or keep focus */ }}
            >
                <span className="hidden sm:inline">Search</span>
                <Search className="h-5 w-5 sm:hidden" />
            </button>
        </div>
    );
};

export default SearchInput;
