import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { publicApi } from '../../services/publicApi';

const ExploreSportsAcademySection = () => {
    const navigate = useNavigate();
    const [sportsItems, setSportsItems] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCategories = async () => {
            const res = await publicApi.getCategories();
            if (res.success && res.data) {
                const category = res.data.find(cat => cat.title && cat.title === 'Sports Academy');
                if (category && category.subItems) {
                    setSportsItems(category.subItems);
                }
            }
            setLoading(false);
        };
        fetchCategories();
    }, []);

    if (loading) {
        return (
            <section className="relative pt-6 lg:pt-8 pb-12 lg:pb-16 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6">
                    <div className="flex flex-col md:flex-row items-start md:items-center w-full mb-8 relative z-10 gap-4 md:gap-8">
                        <h2 className="text-[22px] sm:text-[28px] lg:text-[36px] font-bold text-brand-dark leading-[1.1] tracking-tight shrink-0 mb-3 sm:mb-4">
                            Explore <span className="text-brand-primary relative inline-block">Sports Academy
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
                                <div className="w-full aspect-[4/3] rounded-2xl bg-slate-200/60 animate-pulse mb-3"></div>
                                <div className="h-4 w-3/4 mx-auto bg-slate-200/70 animate-pulse rounded mt-2"></div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        );
    }

    if (sportsItems.length === 0) return null;

  return (
    <section id="explore-sports" className="relative pt-6 lg:pt-8 pb-12 lg:pb-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
            
            {/*  Section Header  */}
            <div className="flex flex-col md:flex-row items-start md:items-center w-full mb-8 relative z-10 gap-4 md:gap-8">
                <h2 className="text-[22px] sm:text-[28px] lg:text-[36px] font-bold text-brand-dark leading-[1.1] tracking-tight shrink-0 mb-3 sm:mb-4">
                    Explore <span className="text-brand-primary relative inline-block">Sports Academy
                        <svg className="absolute w-full h-[6px] sm:h-[8px] lg:h-[12px] -bottom-1 sm:-bottom-2 left-0 text-amber-400 opacity-60" viewBox="0 0 100 20" preserveAspectRatio="none">
                            <path d="M0 10 Q 50 20 100 10" fill="currentColor" />
                        </svg>
                    </span>
                </h2>
                <div className="hidden md:block flex-1 h-[1px] bg-gradient-to-r from-slate-200 via-slate-200 to-transparent"></div>
                <button onClick={() => navigate('/sports-listing')} className="shrink-0 h-[44px] sm:h-[52px] px-6 sm:px-8 rounded-full border-2 border-slate-200 text-brand-dark font-semibold text-[14px] sm:text-[15px] hover:border-brand-primary hover:text-brand-primary transition-colors duration-300">View All Sports</button>
            </div>

            {/*  Category Grid  */}
            <div className="flex overflow-x-auto gap-4 sm:gap-6 pb-6 pt-2 -mx-4 px-4 sm:mx-0 sm:px-0 snap-x snap-mandatory hide-scrollbar">
                {sportsItems.map((sport, index) => (
                    <Link key={sport._id || index} to={`/sports-academy?category=${encodeURIComponent(sport.name)}`} className="group shrink-0 w-[160px] sm:w-[200px] flex flex-col bg-white rounded-[20px] border border-slate-100 p-2 sm:p-2.5 shadow-[0_4px_20px_-10px_rgba(0,0,0,0.03)] hover:shadow-[0_15px_40px_-10px_rgba(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-300 snap-start">
                        <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden mb-3 relative">
                            {sport.image ? (
                                <img src={`http://localhost:5500${sport.image}`} alt={sport.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                            ) : (
                                <div className="w-full h-full bg-slate-200 flex items-center justify-center text-slate-400 group-hover:scale-105 transition-transform duration-500">No Image</div>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        </div>
                        <h4 className="text-center text-[12px] sm:text-[13px] font-extrabold text-black group-hover:text-brand-primary transition-colors pb-1">{sport.name}</h4>
                    </Link>
                ))}

            </div>
        </div>
    </section>
  );
};

export default ExploreSportsAcademySection;
