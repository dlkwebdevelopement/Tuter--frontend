import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SearchSection, CourseSearchResult, TeacherSearchResult, AcademySearchResult, LocationSearchResult, CategorySearchResult } from './SearchSection';
import { Search } from 'lucide-react';

const SearchDropdown = ({ 
    isOpen, 
    isLoading, 
    isError, 
    results, 
    selectedIndex, 
    onSelect, 
    popularSearches, 
    onPopularSearchSelect 
}) => {
    
    // Flatten results to map selectedIndex to the actual item
    const getFlattenedResults = () => {
        if (!results) return [];
        return [
            ...(results.courses || []).map(item => ({ ...item, type: 'course' })),
            ...(results.teachers || []).map(item => ({ ...item, type: 'teacher' })),
            ...(results.academies || []).map(item => ({ ...item, type: 'academy' })),
            ...(results.categories || []).map(item => ({ ...item, type: 'category' })),
            ...(results.locations || []).map(item => ({ ...item, type: 'location' }))
        ];
    };

    const flattenedResults = getFlattenedResults();
    
    let currentIndex = 0; // To keep track of the global index for highlighting

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.98 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    className="absolute top-full left-0 right-0 mt-4 bg-white/90 backdrop-blur-2xl rounded-3xl shadow-[0_30px_80px_-15px_rgba(0,0,0,0.15)] border border-white/50 overflow-hidden z-40 max-h-[70vh] sm:max-h-[60vh] flex flex-col"
                >
                    <div className="overflow-y-auto p-4 sm:p-6 custom-scrollbar flex-1">
                        
                        {isLoading && (
                            <div className="space-y-4 animate-pulse">
                                {[1, 2, 3].map(i => (
                                    <div key={i} className="flex items-center space-x-4 p-2">
                                        <div className="w-10 h-10 bg-slate-200 rounded-full"></div>
                                        <div className="flex-1 space-y-2">
                                            <div className="h-4 bg-slate-200 rounded w-1/3"></div>
                                            <div className="h-3 bg-slate-200 rounded w-1/4"></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {isError && (
                            <div className="text-center py-8 text-slate-500">
                                Something went wrong. Please try again.
                            </div>
                        )}

                        {!isLoading && !isError && flattenedResults.length === 0 && (
                            <div className="py-4">
                                <div className="text-center mb-8">
                                    <div className="text-slate-400 mb-2">No results found</div>
                                    <div className="text-sm text-slate-500">Try searching for a course, tutor, academy, subject, sport, language or location.</div>
                                </div>
                                
                                <SearchSection title="Popular Searches">
                                    <div className="flex flex-wrap gap-2 mt-3">
                                        {popularSearches.map(term => (
                                            <button
                                                key={term}
                                                onMouseDown={(e) => { e.preventDefault(); onPopularSearchSelect(term); }}
                                                className="px-4 py-2 bg-slate-100 hover:bg-emerald-100 hover:text-emerald-700 text-slate-600 rounded-full text-sm font-medium transition-colors flex items-center gap-1.5"
                                            >
                                                <Search size={14} className="opacity-50" />
                                                {term}
                                            </button>
                                        ))}
                                    </div>
                                </SearchSection>
                            </div>
                        )}

                        {!isLoading && !isError && flattenedResults.length > 0 && (
                            <>
                                <SearchSection title="Courses">
                                    {results.courses?.map(item => {
                                        const isSelected = selectedIndex === currentIndex;
                                        const result = <CourseSearchResult key={item._id} item={item} isActive={isSelected} onSelect={() => onSelect(item, 'course')} />;
                                        currentIndex++;
                                        return result;
                                    })}
                                </SearchSection>

                                <SearchSection title="Teachers">
                                    {results.teachers?.map(item => {
                                        const isSelected = selectedIndex === currentIndex;
                                        const result = <TeacherSearchResult key={item._id} item={item} isActive={isSelected} onSelect={() => onSelect(item, 'teacher')} />;
                                        currentIndex++;
                                        return result;
                                    })}
                                </SearchSection>

                                <SearchSection title="Academies">
                                    {results.academies?.map(item => {
                                        const isSelected = selectedIndex === currentIndex;
                                        const result = <AcademySearchResult key={item._id} item={item} isActive={isSelected} onSelect={() => onSelect(item, 'academy')} />;
                                        currentIndex++;
                                        return result;
                                    })}
                                </SearchSection>
                                
                                <SearchSection title="Categories">
                                    {results.categories?.map(item => {
                                        const isSelected = selectedIndex === currentIndex;
                                        const result = <CategorySearchResult key={item._id} item={item} isActive={isSelected} onSelect={() => onSelect(item, 'category')} />;
                                        currentIndex++;
                                        return result;
                                    })}
                                </SearchSection>

                                <SearchSection title="Locations">
                                    {results.locations?.map((item, idx) => {
                                        const isSelected = selectedIndex === currentIndex;
                                        const result = <LocationSearchResult key={idx} item={item} isActive={isSelected} onSelect={() => onSelect(item, 'location')} />;
                                        currentIndex++;
                                        return result;
                                    })}
                                </SearchSection>
                            </>
                        )}
                    </div>
                    
                    {/* View all results footer */}
                    {!isLoading && !isError && flattenedResults.length > 0 && (
                        <div className="bg-slate-50/80 backdrop-blur-md p-4 border-t border-slate-100 text-center">
                            <button 
                                className="text-brand-primary font-semibold text-sm hover:text-emerald-700 transition-colors"
                                onMouseDown={(e) => e.preventDefault()}
                            >
                                View all results →
                            </button>
                        </div>
                    )}
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default SearchDropdown;
