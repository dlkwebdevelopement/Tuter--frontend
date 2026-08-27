import React, { useState, useRef, useEffect } from 'react';
import { useAutoAnimate } from '@formkit/auto-animate/react';

export default function DynamicCategoryDropdown({ 
    categoriesData = [], // Data from publicApi.getCategories()
    categoryFilter = null, // e.g. "Sports" or ["Sports", "Curriculums"]
    selectedItems = [], // Array of selected subcategory names, or string if singleSelect
    onChange, 
    placeholder = "Select Categories...",
    singleSelect = false
}) {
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

    const handleToggleItem = (item) => {
        if (singleSelect) {
            onChange(item);
            setIsOpen(false);
            return;
        }

        if (selectedItems.includes(item)) {
            onChange(selectedItems.filter(s => s !== item));
        } else {
            onChange([...selectedItems, item]);
        }
    };

    // Filter categories based on categoryFilter prop
    const filteredCategoriesData = React.useMemo(() => {
        let filtered = categoriesData;
        if (categoryFilter) {
            const filterArray = Array.isArray(categoryFilter) ? categoryFilter : [categoryFilter];
            // Case insensitive matching to avoid issues with slight name changes in admin
            const lowerFilters = filterArray.map(f => f.toLowerCase());
            filtered = categoriesData.filter(c => lowerFilters.includes(c.title.toLowerCase()));
        }
        return filtered;
    }, [categoriesData, categoryFilter]);

    // Flatten all items for search filtering
    const allFilteredItemsCount = React.useMemo(() => {
        let count = 0;
        filteredCategoriesData.forEach(c => {
            count += c.items?.filter(item => item.toLowerCase().includes(search.toLowerCase())).length || 0;
        });
        return count;
    }, [filteredCategoriesData, search]);

    const displayValue = singleSelect 
        ? (selectedItems || placeholder)
        : (selectedItems.length > 0 
            ? `${selectedItems.length} selected (${selectedItems.slice(0, 2).join(', ')}${selectedItems.length > 2 ? '...' : ''})`
            : placeholder);

    // Convert selectedItems to array for uniform checking if not singleSelect
    const isSelected = (item) => {
        if (singleSelect) return selectedItems === item;
        return selectedItems.includes(item);
    };

    return (
        <div className="relative w-full" ref={dropdownRef}>
            <div 
                onClick={() => setIsOpen(!isOpen)}
                className={`w-full px-4 py-2.5 sm:py-3 rounded-[14px] sm:rounded-xl border bg-white cursor-pointer transition-all duration-300 flex justify-between items-center ${isOpen ? 'border-[#276738] ring-1 ring-[#276738]' : 'border-slate-200 hover:border-slate-300'}`}
            >
                <span className={((singleSelect && selectedItems) || (!singleSelect && selectedItems.length > 0)) ? 'text-slate-800 text-[14px] sm:text-[15px] font-bold line-clamp-1' : 'text-slate-400 text-[14px] sm:text-[15px]'}>
                    {displayValue}
                </span>
                <svg className={`w-5 h-5 text-slate-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''} shrink-0 ml-2`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </div>

            {isOpen && (
                <div className="absolute z-40 w-full mt-2 bg-white rounded-xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.1)] border border-slate-100 overflow-hidden">
                    <div className="p-2 border-b border-slate-100 bg-slate-50/50">
                        <div className="flex items-center bg-white border border-slate-200 rounded-lg px-3 py-2">
                            <svg className="w-4 h-4 text-slate-400 mr-2 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                            <input 
                                type="text" 
                                placeholder="Search..." 
                                className="w-full text-[13px] bg-transparent outline-none text-slate-700"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                autoFocus
                            />
                        </div>
                    </div>
                    <div className="max-h-64 overflow-y-auto p-2" ref={animationParent}>
                        {filteredCategoriesData.map((category) => {
                            const filteredList = (category.items || []).filter(item => item.toLowerCase().includes(search.toLowerCase()));
                            if (filteredList.length === 0) return null;

                            return (
                                <div key={category.title} className="mb-4 last:mb-0">
                                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2 px-2">{category.title}</h3>
                                    {filteredList.map(item => (
                                        <div 
                                            key={item}
                                            onClick={() => handleToggleItem(item)}
                                            className={`flex items-center px-3 py-2.5 rounded-lg cursor-pointer transition-colors group ${isSelected(item) ? 'bg-[#276738]/10' : 'hover:bg-slate-50'}`}
                                        >
                                            <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 mr-3 transition-colors ${isSelected(item) ? 'bg-[#276738] border-[#276738]' : 'bg-white border-slate-300 group-hover:border-[#276738]/50'}`}>
                                                {isSelected(item) && (
                                                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                                                )}
                                            </div>
                                            <span className={`text-[13px] ${isSelected(item) ? 'text-[#276738] font-bold' : 'text-slate-700'}`}>
                                                {item}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            );
                        })}
                        {allFilteredItemsCount === 0 && (
                            <div className="px-4 py-6 text-[13px] text-center text-slate-400">
                                No items found matching "{search}"
                            </div>
                        )}
                    </div>
                </div>
            )}
            
            {/* Selected Tags */}
            {!singleSelect && selectedItems.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3 animate-fade-in" ref={animationParent}>
                    {selectedItems.map(item => (
                        <div 
                            key={`tag-${item}`} 
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-100 text-[#276738] text-[12px] font-semibold shadow-sm transition-all duration-300 hover:shadow-md"
                        >
                            {item}
                            <button 
                                type="button" 
                                onClick={(e) => { e.stopPropagation(); handleToggleItem(item); }}
                                className="w-4 h-4 rounded-full hover:bg-emerald-200 flex items-center justify-center transition-colors shrink-0 ml-0.5"
                                aria-label={`Remove ${item}`}
                            >
                                <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
