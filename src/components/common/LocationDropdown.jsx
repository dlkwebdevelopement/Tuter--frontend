import React, { useState, useRef, useEffect } from 'react';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { publicApi } from '../../services/publicApi';

export default function LocationDropdown({ value, onChange, placeholder = "Select your area in Bahrain..." }) {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');
    const dropdownRef = useRef(null);
    const [animationParent] = useAutoAnimate();
    const [locationsData, setLocationsData] = useState([]);

    useEffect(() => {
        const loadLocations = async () => {
            const res = await publicApi.getLocations();
            if (res.success) {
                setLocationsData(res.data);
            }
        };
        loadLocations();
    }, []);

    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [dropdownRef]);

    const filteredLocations = locationsData.map(gov => ({
        ...gov,
        areas: gov.areas.filter(area => area.toLowerCase().includes(search.toLowerCase()))
    })).filter(gov => gov.areas.length > 0);

    const handleSelect = (area, governorate) => {
        onChange(area);
        setIsOpen(false);
        setSearch('');
    };

    const handleOther = () => {
        onChange('Other (Not Listed)');
        setIsOpen(false);
        setSearch('');
    };

    return (
        <div className="relative w-full" ref={dropdownRef}>
            <div 
                onClick={() => setIsOpen(!isOpen)}
                className={`w-full px-4 py-2.5 sm:py-3 rounded-[14px] sm:rounded-xl border bg-white cursor-pointer transition-all duration-300 flex justify-between items-center ${isOpen ? 'border-[#276738] ring-1 ring-[#276738]' : 'border-emerald-200'}`}
            >
                <span className={value ? 'text-slate-800 text-[14px] sm:text-[15px]' : 'text-slate-400 text-[14px] sm:text-[15px]'}>
                    {value || placeholder}
                </span>
                <svg className={`w-5 h-5 text-slate-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </div>

            {isOpen && (
                <div className="absolute z-50 w-full mt-2 bg-white rounded-xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.1)] border border-slate-100 overflow-hidden">
                    <div className="p-2 border-b border-slate-100 bg-slate-50/50">
                        <div className="flex items-center bg-white border border-slate-200 rounded-lg px-3 py-2">
                            <svg className="w-4 h-4 text-slate-400 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                            <input 
                                type="text" 
                                placeholder="Search areas..." 
                                className="w-full text-[13px] bg-transparent outline-none text-slate-700"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                autoFocus
                            />
                        </div>
                    </div>
                    <div className="max-h-64 overflow-y-auto" ref={animationParent}>
                        {filteredLocations.length > 0 ? (
                            filteredLocations.map(gov => (
                                <div key={gov.governorate}>
                                    <div className="px-4 py-2 bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest border-y border-slate-100/50 sticky top-0">
                                        {gov.governorate}
                                    </div>
                                    {gov.areas.map(area => (
                                        <div 
                                            key={area} 
                                            onClick={() => handleSelect(area, gov.governorate)}
                                            className={`px-4 py-3 text-[14px] cursor-pointer hover:bg-emerald-50 transition-colors ${value?.includes(area) ? 'bg-emerald-50/50 text-[#276738] font-bold' : 'text-slate-700'}`}
                                        >
                                            {area}
                                        </div>
                                    ))}
                                </div>
                            ))
                        ) : (
                            <div className="px-4 py-4 text-[13px] text-center text-slate-400">
                                No areas found matching "{search}"
                            </div>
                        )}
                        <div 
                            onClick={handleOther}
                            className={`px-4 py-3 text-[14px] cursor-pointer border-t border-slate-100 hover:bg-emerald-50 transition-colors ${value === 'Other (Not Listed)' ? 'bg-emerald-50/50 text-[#276738] font-bold' : 'text-slate-700'}`}
                        >
                            Other (Not Listed)
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
