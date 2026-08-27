import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { useDebounce } from '../../hooks/useDebounce';
import SearchInput from './SearchInput';
import SearchDropdown from './SearchDropdown';

const popularSearches = ['Python', 'IELTS', 'Swimming', 'German', 'Math', 'Football', 'Arabic', 'English'];

const fetchSearchResults = async (query) => {
    if (!query || query.length < 2) return null;
    const { data } = await axios.get(`http://localhost:5500/api/search?q=${encodeURIComponent(query)}`);
    return data;
};

const SmartSearch = () => {
    const [query, setQuery] = useState('');
    const [isFocused, setIsFocused] = useState(false);
    const [selectedIndex, setSelectedIndex] = useState(-1);
    
    const inputRef = useRef(null);
    const containerRef = useRef(null);
    const navigate = useNavigate();

    const debouncedQuery = useDebounce(query, 250);

    const { data: results, isLoading, isError } = useQuery({
        queryKey: ['search', debouncedQuery],
        queryFn: () => fetchSearchResults(debouncedQuery),
        enabled: debouncedQuery.length >= 2,
        staleTime: 1000 * 60 * 5 // 5 minutes
    });

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setIsFocused(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Reset selection when query changes
    useEffect(() => {
        setSelectedIndex(-1);
    }, [debouncedQuery]);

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

    const handleKeyDown = (e) => {
        if (!isFocused) return;
        
        const flatResults = getFlattenedResults();
        const totalItems = flatResults.length;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setSelectedIndex(prev => (prev < totalItems - 1 ? prev + 1 : prev));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setSelectedIndex(prev => (prev > 0 ? prev - 1 : -1));
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (selectedIndex >= 0 && selectedIndex < totalItems) {
                handleSelect(flatResults[selectedIndex], flatResults[selectedIndex].type);
            } else if (query) {
                // If no specific item selected, maybe just navigate to a generic search page
                navigate(`/teachers?search=${encodeURIComponent(query)}`);
                setIsFocused(false);
            }
        } else if (e.key === 'Escape') {
            setIsFocused(false);
            inputRef.current?.blur();
        }
    };

    const handleSelect = (item, type) => {
        setIsFocused(false);
        setQuery(''); // Or keep the name: setQuery(item.name)
        
        switch (type) {
            case 'teacher':
                navigate(`/teacher/${item._id}`);
                break;
            case 'academy':
                navigate(`/academy/${item._id}`);
                break;
            case 'course':
            case 'category':
                navigate(`/teachers?category=${encodeURIComponent(item.name)}`);
                break;
            case 'location':
                const locName = item.name.split(',')[0].trim();
                navigate(`/teachers?location=${encodeURIComponent(locName)}`);
                break;
            default:
                break;
        }
    };

    const handlePopularSearchSelect = (term) => {
        setQuery(term);
        inputRef.current?.focus();
    };

    const showDropdown = isFocused && (query.length >= 2 || query.length === 0);

    return (
        <div className="relative w-full z-50" ref={containerRef}>
            <SearchInput 
                inputRef={inputRef}
                value={query}
                onChange={(e) => {
                    setQuery(e.target.value);
                    setIsFocused(true);
                }}
                onKeyDown={handleKeyDown}
                onFocus={() => setIsFocused(true)}
                onBlur={() => {
                    // We handle blur mostly through mousedown outside to prevent clicking a result from closing it before navigation
                }}
            />

            <SearchDropdown 
                isOpen={showDropdown}
                isLoading={isLoading}
                isError={isError}
                results={results}
                selectedIndex={selectedIndex}
                onSelect={handleSelect}
                popularSearches={popularSearches}
                onPopularSearchSelect={handlePopularSearchSelect}
            />
        </div>
    );
};

export default SmartSearch;
