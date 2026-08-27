import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { publicApi } from '../../services/publicApi';

const ExploreHobbiesSection = () => {
    const navigate = useNavigate();
    const [subItems, setSubItems] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await publicApi.getCategories();
                if (res.success && Array.isArray(res.data)) {
                    const category = res.data.find(cat => cat.title && cat.title === 'Hobbies');
                    if (category && category.subItems) {
                        setSubItems(category.subItems);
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

    const getImageUrl = (imagePath) => {
        if (!imagePath) return 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=400'; // fallback
        if (imagePath.startsWith('http')) return imagePath;
        return `http://localhost:5500${imagePath}`;
    };

    if (loading) {
        return (
            <section className="relative pt-12 lg:pt-16 pb-6 lg:pb-8 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6">
                    <div className="flex flex-col md:flex-row items-start md:items-center w-full mb-8 relative z-10 gap-4 md:gap-8">
                        <h2 className="text-[22px] sm:text-[28px] lg:text-[36px] font-bold text-brand-dark leading-[1.1] tracking-tight shrink-0 mb-3 sm:mb-4">
                            Explore <span className="text-brand-primary relative inline-block">Hobbies
                                <svg className="absolute w-full h-[6px] sm:h-[8px] lg:h-[12px] -bottom-1 sm:-bottom-2 left-0 text-amber-400 opacity-60" viewBox="0 0 100 20" preserveAspectRatio="none">
                                    <path d="M0 10 Q 50 20 100 10" fill="currentColor" />
                                </svg>
                            </span>
                        </h2>
                        <div className="hidden md:block flex-1 h-[1px] bg-gradient-to-r from-slate-200 via-slate-200 to-transparent"></div>
                        <div className="h-10 w-40 bg-slate-200/70 animate-pulse rounded-full shrink-0"></div>
                    </div>
                    <div className="flex overflow-x-hidden gap-4 sm:gap-6 pb-6 pt-2 -mx-4 px-4 sm:mx-0 sm:px-0">
                        {[1, 2, 3, 4, 5, 6].map(i => (
                            <div key={i} className="shrink-0 w-[160px] sm:w-[200px] flex flex-col bg-white rounded-[20px] border border-slate-100 p-2 sm:p-2.5">
                                <div className="w-full aspect-square sm:aspect-[4/3] rounded-2xl bg-slate-200/60 animate-pulse mb-3"></div>
                                <div className="h-4 w-3/4 mx-auto bg-slate-200/70 animate-pulse rounded mt-2"></div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section className="py-6 sm:py-8 lg:py-12 relative overflow-hidden bg-brand-light">
            {/* Background decorations */}
            <div className="absolute top-0 right-0 w-[300px] sm:w-[500px] h-[300px] sm:h-[500px] bg-brand-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 w-[250px] sm:w-[400px] h-[250px] sm:h-[400px] bg-amber-500/5 rounded-full blur-3xl translate-y-1/3 -translate-x-1/3 pointer-events-none"></div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
                <div className="flex flex-col md:flex-row items-start md:items-center w-full mb-6 sm:mb-8 lg:mb-12 relative gap-4 md:gap-8">
                    <div className="flex-1">
                        <h2 className="text-[22px] sm:text-[28px] lg:text-[36px] font-bold text-brand-dark leading-[1.1] tracking-tight shrink-0 mb-3 sm:mb-4">
                            Explore <span className="text-brand-primary relative inline-block">Hobbies
                                <svg className="absolute w-full h-[6px] sm:h-[8px] lg:h-[12px] -bottom-1 sm:-bottom-2 left-0 text-amber-400 opacity-60" viewBox="0 0 100 20" preserveAspectRatio="none">
                                    <path d="M0 10 Q 50 20 100 10" fill="currentColor" />
                                </svg>
                            </span>
                        </h2>
                        <p className="text-[14px] sm:text-[16px] lg:text-[18px] text-brand-gray max-w-2xl font-medium">
                            Discover your passion from our wide range of co-curricular activities and hobbies.
                        </p>
                    </div>
                    <button onClick={() => navigate('/hobbies')} className="shrink-0 h-[44px] sm:h-[52px] px-6 sm:px-8 rounded-full border-2 border-slate-200 text-brand-dark font-semibold text-[14px] sm:text-[15px] hover:border-brand-primary hover:text-brand-primary transition-colors duration-300">View All Hobbies</button>
                </div>

                {subItems.length === 0 ? (
                    <div className="text-center py-8 text-brand-gray">
                        More categories coming soon...
                    </div>
                ) : (
                    <div className="flex overflow-x-auto gap-4 sm:gap-6 pb-6 pt-2 -mx-4 px-4 sm:mx-0 sm:px-0 snap-x snap-mandatory hide-scrollbar">
                        {subItems.map((item) => (
                            <Link 
                                key={item._id}
                                to={`/request-tuition?category=${encodeURIComponent(item.name)}`} 
                                className="group shrink-0 w-[160px] sm:w-[200px] flex flex-col bg-white rounded-[20px] border border-slate-100 p-2 sm:p-2.5 shadow-[0_4px_20px_-10px_rgba(0,0,0,0.03)] hover:shadow-[0_15px_40px_-10px_rgba(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-300 snap-start"
                            >
                                <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden mb-3 relative bg-slate-100">
                                    <img src={getImageUrl(item.image)} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                </div>
                                <h4 className="text-center text-[12px] sm:text-[13px] font-extrabold text-black group-hover:text-brand-primary transition-colors pb-1 truncate px-1 w-full" title={item.name}>{item.name}</h4>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
};

export default ExploreHobbiesSection;
