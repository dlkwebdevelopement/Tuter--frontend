import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { publicApi } from '../../services/publicApi';

const DirectorySection = () => {
    const [activeTab, setActiveTab] = useState(0);
    const [categoriesData, setCategoriesData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadCategories = async () => {
            const res = await publicApi.getCategories();
            if (res.success && res.data && res.data.length > 0) {
                let allCategories = [...res.data];
                
                // Sort tabs conceptually
                const order = ['School Tuition', 'Academic Subjects', 'Exam Coaching', 'Languages', 'IT Courses', 'Hobbies', 'Sports Academy'];
                allCategories.sort((a, b) => {
                    let aIndex = order.indexOf(a.title);
                    let bIndex = order.indexOf(b.title);
                    if (aIndex === -1) aIndex = 999;
                    if (bIndex === -1) bIndex = 999;
                    return aIndex - bIndex;
                });
                
                // Filter out anything empty or inactive
                setCategoriesData(allCategories.filter(c => c.subItems && c.subItems.length > 0 && c.status !== 'Inactive'));
            }
            setLoading(false);
        };
        loadCategories();
    }, []);

    // Utility to chunk array into columns
    const chunkArray = (arr, size) => {
        return Array.from({ length: Math.ceil(arr.length / size) }, (v, i) =>
            arr.slice(i * size, i * size + size)
        );
    };

    if (loading) {
        return (
            <section id="directory" className="relative pt-10 pb-12">
                <div className="absolute top-0 left-0 w-full h-[60%] bg-[#eef5fc] z-0"></div>
                
                <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
                    <h2 className="text-[22px] sm:text-[28px] lg:text-[36px] font-bold text-brand-dark leading-[1.1] tracking-tight mb-8">
                        Find a Tutor for <span className="text-brand-primary drop-shadow-[0_2px_12px_rgba(39,103,56,0.4)]">Anything!</span>
                    </h2>
                    
                    <div className="bg-white rounded-[16px] shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] border border-slate-100 overflow-hidden mb-10">
                        {/* Tabs Skeleton */}
                        <div className="flex overflow-x-auto border-b border-slate-100 bg-slate-50 gap-2 p-2 px-4 hide-scrollbar">
                            {[1, 2, 3, 4, 5, 6].map((i) => (
                                <div key={i} className="h-10 w-32 bg-slate-200/60 animate-pulse rounded-lg shrink-0"></div>
                            ))}
                        </div>
                        {/* Content Skeleton */}
                        <div className="p-6 md:p-8 lg:p-10">
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-x-6 gap-y-8">
                                {[1, 2, 3, 4, 5, 6].map((colIndex) => (
                                    <div key={colIndex} className={`flex flex-col ${colIndex > 0 ? 'lg:border-l lg:border-slate-100 lg:pl-6' : ''}`}>
                                        <div className="h-5 w-24 bg-slate-200/70 animate-pulse rounded mb-5"></div>
                                        <ul className="space-y-4">
                                            {[1, 2, 3, 4, 5].map((item) => (
                                                <li key={item} className="h-4 w-full bg-slate-100/80 animate-pulse rounded"></li>
                                            ))}
                                        </ul>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        );
    }

    if (categoriesData.length === 0) return null;

    const activeCategory = categoriesData[activeTab];
    const columns = activeCategory && activeCategory.subItems ? chunkArray(activeCategory.subItems, 5) : [];

    return (
        <section id="directory" className="relative pt-10 pb-12">
            {/*  Top Background Layer (Light Blue matching the screenshot)  */}
            <div className="absolute top-0 left-0 w-full h-[60%] bg-[#eef5fc] z-0"></div>
            
            <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
                <h2 className="text-[22px] sm:text-[28px] lg:text-[36px] font-bold text-brand-dark leading-[1.1] tracking-tight mb-8">
                    Find a Tutor for <span className="text-brand-primary drop-shadow-[0_2px_12px_rgba(39,103,56,0.4)]">Anything!</span>
                </h2>
                
                {/*  White Box Container  */}
                <div className="bg-white rounded-[16px] shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] border border-slate-100 overflow-hidden mb-10">
                    {/* Tabs */}
                    <div className="flex overflow-x-auto border-b border-slate-100 bg-slate-50 hide-scrollbar" id="directory-tabs">
                        {categoriesData.map((category, index) => (
                            <button
                                key={category.title}
                                onClick={() => setActiveTab(index)}
                                className={`directory-tab px-6 py-4 font-bold text-[14px] sm:text-[15px] whitespace-nowrap shrink-0 transition-colors border-t-2 ${
                                    activeTab === index 
                                    ? 'text-brand-dark bg-white border-brand-primary' 
                                    : 'text-slate-500 hover:text-brand-dark hover:bg-slate-100 border-transparent'
                                }`}
                            >
                                {category.title}
                            </button>
                        ))}
                    </div>

                    {/* Tab Content */}
                    <div className="p-6 md:p-8 lg:p-10">
                        <div className="directory-pane">
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-x-6 gap-y-8">
                                {columns.map((col, colIndex) => (
                                    <div key={colIndex} className={`flex flex-col ${colIndex > 0 ? 'lg:border-l lg:border-slate-100 lg:pl-6' : ''}`}>
                                        <h4 className={`font-bold text-brand-dark mb-4 text-[14px] sm:text-[15px] capitalize ${colIndex > 0 ? 'invisible select-none' : ''}`}>
                                            {activeCategory.title}
                                        </h4>
                                        <ul className="space-y-3">
                                            {col.map((item) => (
                                                <li key={item._id}>
                                                    <Link 
                                                        to={`/request-tuition?category=${encodeURIComponent(item.name)}`} 
                                                        className="text-[14px] font-medium text-brand-gray hover:text-brand-primary transition-colors line-clamp-1"
                                                    >
                                                        {item.name}
                                                    </Link>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                ))}
                                {columns.length === 0 && (
                                    <div className="col-span-full flex items-center justify-center h-[200px] text-slate-400 font-medium text-[15px]">
                                        {activeCategory.title} categories coming soon...
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/*  Logos  */}
                <div className="flex flex-wrap justify-center items-center gap-8 sm:gap-14 pt-4 opacity-50 grayscale hover:grayscale-0 transition-all duration-300">
                    <span className="font-bold text-slate-800 text-[18px] sm:text-[22px] tracking-tighter">BangaloreMirror</span>
                    <span className="font-serif text-slate-800 text-[18px] sm:text-[22px] uppercase">The Economic Times</span>
                    <span className="font-sans font-bold text-slate-800 text-[18px] sm:text-[22px] tracking-tight">NextBigWhat</span>
                    <span className="font-bold text-slate-800 text-[16px] sm:text-[20px] uppercase tracking-widest border-l-4 border-brand-primary pl-2 leading-tight">YOUR<br />STORY</span>
                    <span className="font-bold text-slate-800 text-[20px] sm:text-[24px] tracking-tight">live<span className="text-[#10b981]">mint</span></span>
                </div>
                
            </div>
        </section>
    );
};

export default DirectorySection;
