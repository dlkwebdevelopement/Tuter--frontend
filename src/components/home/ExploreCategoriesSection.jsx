import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { publicApi } from '../../services/publicApi';

const ExploreCategoriesSection = () => {
    const [subItems, setSubItems] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await publicApi.getCategories();
                if (res.success && Array.isArray(res.data)) {
                    const tuitionCategories = res.data.filter(cat => 
                        cat.title?.toLowerCase().includes('academic') || 
                        cat.title?.toLowerCase().includes('tuition')
                    );
                    
                    if (tuitionCategories.length > 0) {
                        const allSubItems = tuitionCategories.reduce((acc, cat) => {
                            if (cat.subItems) {
                                return [...acc, ...cat.subItems];
                            }
                            return acc;
                        }, []);
                        setSubItems(allSubItems);
                    }
                }
            } catch (error) {
                console.error("Failed to fetch categories", error);
            } finally {
                setLoading(false);
            }
        };
        fetchCategories();
    }, []);

    const gradients = [
        'from-blue-500 to-indigo-500',
        'from-emerald-400 to-teal-500',
        'from-orange-400 to-rose-400',
        'from-purple-500 to-pink-500',
        'from-cyan-400 to-blue-500',
        'from-amber-400 to-orange-500',
        'from-rose-400 to-red-500',
        'from-fuchsia-500 to-purple-600',
    ];

    const getShortName = (name) => {
        if (!name) return 'NA';
        if (name.includes('Nursery')) return 'NK';
        if (name.includes('Preschool')) return 'PS';
        const match = name.match(/Grade (\d+)/i);
        if (match) return `G${match[1]}`;
        return name.substring(0, 2).toUpperCase();
    };

    const getImageUrl = (imagePath, title) => {
        if (!imagePath) {
            const keyword = encodeURIComponent(title || 'education');
            return `https://image.pollinations.ai/prompt/${keyword}%20education%20course?width=400&height=400&nologo=true`;
        }
        if (imagePath.startsWith('http')) return imagePath;
        return `http://localhost:5500${imagePath}`;
    };

    if (loading) {
        return (
            <section id="explore-categories" className="relative pt-12 lg:pt-16 pb-6 lg:pb-8 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6">
                    <div className="flex flex-col md:flex-row items-start md:items-center w-full mb-8 relative z-10 gap-4 md:gap-8">
                        <h2 className="text-[22px] sm:text-[28px] lg:text-[36px] font-bold text-brand-dark leading-[1.1] tracking-tight shrink-0 mb-3 sm:mb-4">
                            Explore <span className="text-brand-primary relative inline-block">Tuition
                                <svg className="absolute w-full h-[6px] sm:h-[8px] lg:h-[12px] -bottom-1 sm:-bottom-2 left-0 text-amber-400 opacity-60" viewBox="0 0 100 20" preserveAspectRatio="none">
                                    <path d="M0 10 Q 50 20 100 10" fill="currentColor" />
                                </svg>
                            </span>
                        </h2>
                    </div>
                    <div className="flex justify-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-4 border-brand-primary border-t-transparent"></div>
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section className="relative pt-12 lg:pt-16 pb-6 lg:pb-8 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
                {subItems.length === 0 ? (
                    <div className="text-center py-8 text-brand-gray">
                        No tuition categories available right now.
                    </div>
                ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-4 sm:gap-5">
                        {subItems.map((item, index) => {
                            const gradient = gradients[index % gradients.length];
                            const shortName = getShortName(item.name);
                            const imageUrl = getImageUrl(item.image, item.name);

                            return (
                                <Link 
                                    key={item._id}
                                    to={`/request-tuition?category=${encodeURIComponent(item.name)}`} 
                                    className="group flex flex-col bg-white rounded-[20px] border border-slate-100 p-2 sm:p-2.5 shadow-[0_4px_20px_-10px_rgba(0,0,0,0.03)] hover:shadow-[0_15px_40px_-10px_rgba(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-300"
                                >
                                    {imageUrl ? (
                                        <div className="w-full aspect-square sm:aspect-[4/3] rounded-2xl overflow-hidden mb-3 relative bg-slate-100 flex items-center justify-center">
                                            <img src={imageUrl} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                            <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                        </div>
                                    ) : (
                                        <div className={`w-full aspect-square sm:aspect-[4/3] rounded-2xl overflow-hidden mb-3 relative bg-gradient-to-br ${gradient} flex items-center justify-center`}>
                                            <span className="text-white/20 font-black text-5xl sm:text-6xl tracking-tighter transform group-hover:scale-110 transition-transform duration-500 select-none">
                                                {shortName}
                                            </span>
                                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300"></div>
                                        </div>
                                    )}
                                    <h4 className="text-center text-[12px] sm:text-[13px] font-extrabold text-slate-800 group-hover:text-brand-primary transition-colors pb-1 px-1">
                                        {item.name.replace(' Tuition', '')}
                                    </h4>
                                </Link>
                            );
                        })}
                    </div>
                )}
            </div>
        </section>
    );
};

export default ExploreCategoriesSection;
