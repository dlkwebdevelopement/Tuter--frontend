import React, { useState, useRef, useEffect } from 'react';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { X, Check } from 'lucide-react';

export default function MultiSelectDropdown({ options, selectedValues, onChange, placeholder = "Select options..." }) {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');
    const dropdownRef = useRef(null);
    const [animationParent] = useAutoAnimate();

    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [dropdownRef]);

    const filteredOptions = options.filter(opt => 
        opt.toLowerCase().includes(search.toLowerCase())
    );

    const toggleOption = (option) => {
        if (selectedValues.includes(option)) {
            onChange(selectedValues.filter(val => val !== option));
        } else {
            onChange([...selectedValues, option]);
        }
    };

    const removeOption = (e, option) => {
        e.stopPropagation();
        onChange(selectedValues.filter(val => val !== option));
    };

    return (
        <div className="relative w-full" ref={dropdownRef}>
            <div 
                className="min-h-[46px] w-full px-4 py-2 rounded-[14px] border border-emerald-200 focus-within:border-[#276738] focus-within:ring-1 focus-within:ring-[#276738] bg-white transition-all duration-300 cursor-pointer flex flex-wrap gap-2 items-center"
                onClick={() => setIsOpen(true)}
                ref={animationParent}
            >
                {selectedValues.length === 0 && (
                    <span className="text-slate-400 text-[15px]">{placeholder}</span>
                )}
                
                {selectedValues.map(val => (
                    <span key={val} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-50 text-[#276738] text-[13px] font-bold border border-emerald-100">
                        {val}
                        <button 
                            type="button"
                            onClick={(e) => removeOption(e, val)}
                            className="hover:bg-emerald-200/50 p-0.5 rounded-full transition-colors"
                        >
                            <X size={14} />
                        </button>
                    </span>
                ))}

                <input
                    type="text"
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value);
                        if (!isOpen) setIsOpen(true);
                    }}
                    placeholder={selectedValues.length === 0 ? "" : "Type to search..."}
                    className="flex-1 min-w-[120px] outline-none text-slate-800 text-[15px] bg-transparent"
                />
            </div>

            {isOpen && (
                <div className="absolute z-50 w-full mt-2 bg-white border border-emerald-100 rounded-[16px] shadow-[0_10px_40px_-10px_rgba(34,197,94,0.2)] overflow-hidden max-h-[250px] overflow-y-auto animate-fade-in">
                    {filteredOptions.length > 0 ? (
                        filteredOptions.map((opt, i) => {
                            const isSelected = selectedValues.includes(opt);
                            return (
                                <div 
                                    key={i}
                                    onClick={() => toggleOption(opt)}
                                    className={`px-4 py-3 cursor-pointer flex items-center justify-between transition-colors ${isSelected ? 'bg-emerald-50/80 text-[#276738] font-bold' : 'text-slate-600 hover:bg-slate-50'}`}
                                >
                                    <span className="text-[14px]">{opt}</span>
                                    {isSelected && <Check size={16} className="text-[#276738]" />}
                                </div>
                            );
                        })
                    ) : (
                        <div className="p-4 text-center text-[13px] text-slate-500 font-medium">
                            No options found matching "{search}"
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
