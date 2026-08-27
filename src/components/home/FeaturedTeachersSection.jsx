import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { publicApi } from '../../services/publicApi';

const FeaturedTeachersSection = () => {
    const navigate = useNavigate();
    const [teachers, setTeachers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTeachers = async () => {
            try {
                const res = await publicApi.getTeachers();
                if (res.success && Array.isArray(res.data)) {
                    setTeachers(res.data); // Show all teachers
                }
            } catch (error) {
                console.error("Failed to fetch teachers", error);
            } finally {
                setLoading(false);
            }
        };
        fetchTeachers();
    }, []);

    const getImageUrl = (imagePath) => {
        if (!imagePath) return 'https://images.unsplash.com/photo-1544717302-de2939b7ef71?auto=format&fit=crop&q=80&w=300';
        if (imagePath.startsWith('http')) return imagePath;
        return `http://localhost:5500${imagePath}`;
    };

    if (loading) {
        return (
            <section id="featured-tutors" className="relative pt-12 lg:pt-16 pb-4 lg:pb-8 bg-brand-light">
                <div className="max-w-7xl mx-auto px-4 sm:px-6">
                    <div className="flex flex-col md:flex-row items-start md:items-center w-full mb-8 relative z-10 gap-4 md:gap-8">
                        <h2 className="flex items-center gap-2 text-[22px] sm:text-[28px] lg:text-[36px] font-bold text-brand-dark leading-[1.1] tracking-tight shrink-0">
                            <span>Learn from the <span className="text-brand-primary drop-shadow-[0_2px_12px_rgba(39,103,56,0.4)]">Top 1%</span></span>
                        </h2>
                        <div className="hidden md:block flex-1 h-[1px] bg-gradient-to-r from-slate-200 via-slate-200 to-transparent"></div>
                        <div className="h-10 w-40 bg-slate-200/70 animate-pulse rounded-full shrink-0"></div>
                    </div>
                    
                    <div className="flex overflow-x-hidden gap-4 lg:gap-6 pb-4 lg:pb-6 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
                        {[1, 2, 3, 4].map(i => (
                            <div key={i} className="shrink-0 w-[85vw] sm:w-[380px] bg-white rounded-[20px] p-2.5 sm:p-3 border border-slate-100 flex items-center gap-3 sm:gap-4">
                                <div className="relative w-[90px] h-[100px] sm:w-[120px] sm:h-[130px] shrink-0 rounded-2xl bg-slate-200/60 animate-pulse"></div>
                                <div className="flex-1 py-1 pr-1 sm:pr-2">
                                    <div className="h-4 w-3/4 bg-slate-200/70 animate-pulse rounded mb-3"></div>
                                    <div className="h-3 w-full bg-slate-100/80 animate-pulse rounded mb-2"></div>
                                    <div className="h-3 w-5/6 bg-slate-100/80 animate-pulse rounded mb-4"></div>
                                    <div className="flex justify-between items-center">
                                        <div className="h-4 w-1/3 bg-slate-200/60 animate-pulse rounded"></div>
                                        <div className="h-8 w-16 bg-slate-200/60 animate-pulse rounded-lg"></div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section id="featured-tutors" className="relative pt-12 lg:pt-16 pb-4 lg:pb-8 bg-brand-light">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
                
                {/*  Section Header  */}
                <div className="flex flex-col md:flex-row items-start md:items-center w-full mb-8 relative z-10 gap-4 md:gap-8">
                    <h2 className="flex items-center gap-2 text-[22px] sm:text-[28px] lg:text-[36px] font-bold text-brand-dark leading-[1.1] tracking-tight shrink-0">
                        <span>Learn from the <span className="text-brand-primary drop-shadow-[0_2px_12px_rgba(39,103,56,0.4)]">Top 1%</span></span>
                    </h2>
                    <div className="hidden md:block flex-1 h-[1px] bg-gradient-to-r from-slate-200 via-slate-200 to-transparent"></div>
                    <button onClick={() => navigate('/teachers')} className="shrink-0 h-[44px] sm:h-[52px] px-6 sm:px-8 rounded-full border-2 border-slate-200 text-brand-dark font-semibold text-[14px] sm:text-[15px] hover:border-brand-primary hover:text-brand-primary transition-colors duration-300">View All Tutors</button>
                </div>

                {teachers.length === 0 ? (
                    <div className="text-center py-8 text-brand-gray">
                        No tutors available right now.
                    </div>
                ) : (
                    <div className="flex overflow-x-auto pb-4 lg:pb-6 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 gap-4 lg:gap-6 snap-x snap-mandatory hide-scrollbar">
                        {teachers.map((teacher, index) => {
                            const subjects = teacher.profile?.primarySubjects 
                                ? teacher.profile.primarySubjects.split(',').slice(0, 2) 
                                : [];
                            
                            return (
                                <div key={teacher._id} className="shrink-0 w-[85vw] sm:w-[380px] snap-center group bg-white rounded-[20px] p-2.5 sm:p-3 border border-slate-100 shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] hover:shadow-[0_15px_40px_-10px_rgba(0,0,0,0.1)] transition-all duration-300 hover:-translate-y-1 flex items-center gap-3 sm:gap-4">
                                    {/*  Image Left  */}
                                    <div className="relative w-[90px] h-[100px] sm:w-[120px] sm:h-[130px] shrink-0 rounded-2xl overflow-hidden">
                                        <img src={getImageUrl(teacher.profile?.photo)} alt={teacher.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                        {teacher.identityVerificationStatus === 'approved' && (
                                            <div className="absolute top-2 right-2 bg-brand-primary text-white p-1 rounded-full shadow-sm" title="Verified Tutor">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                </svg>
                                            </div>
                                        )}
                                    </div>
                                    {/*  Details Right  */}
                                    <div className="flex-1 py-1 pr-1 sm:pr-2">
                                        <div className="flex flex-wrap items-center justify-between gap-1 mb-1 sm:mb-2">
                                            <h3 className="flex items-center gap-1 text-[14px] sm:text-[16px] font-bold text-brand-dark tracking-tight leading-tight truncate">
                                                <span className="truncate">{teacher.name}</span>
                                                {teacher.identityVerificationStatus === 'approved' && (
                                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 sm:w-5 sm:h-5 text-green-500 shrink-0">
                                                        <path fillRule="evenodd" d="M8.603 3.799A4.49 4.49 0 0 1 12 2.25c1.357 0 2.573.6 3.397 1.549a4.49 4.49 0 0 1 3.498 1.307 4.491 4.491 0 0 1 1.307 3.497A4.49 4.49 0 0 1 21.75 12a4.49 4.49 0 0 1-1.549 3.397 4.491 4.491 0 0 1-1.307 3.497 4.491 4.491 0 0 1-3.497 1.307A4.49 4.49 0 0 1 12 21.75a4.49 4.49 0 0 1-3.397-1.549 4.49 4.49 0 0 1-3.498-1.306 4.491 4.491 0 0 1-1.307-3.498A4.49 4.49 0 0 1 2.25 12c0-1.357.6-2.573 1.549-3.397a4.49 4.49 0 0 1 1.307-3.497 4.49 4.49 0 0 1 3.497-1.307Zm7.007 6.387a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25Z" clipRule="evenodd" />
                                                    </svg>
                                                )}
                                            </h3>
                                            <div className="flex items-center gap-0.5 bg-amber-50 px-1.5 py-0.5 rounded text-[11px] font-bold text-amber-500">
                                                <span>★</span><span>{teacher.profile?.rating || '4.9'}</span>
                                            </div>
                                        </div>
                                        <p className="text-[12px] sm:text-[13px] text-brand-gray mb-2 sm:mb-3 line-clamp-1">{teacher.profile?.tagline || teacher.profile?.bio || 'Professional Tutor'}</p>
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <div className="flex flex-wrap gap-1.5">
                                                {subjects.map((sub, i) => (
                                                    <span key={i} className="bg-emerald-50 text-brand-primary text-[10px] font-semibold px-2 py-0.5 rounded-md">{sub.trim()}</span>
                                                ))}
                                            </div>
                                            <button onClick={() => navigate(`/teacher/${teacher._id}`)} className="shrink-0 h-[28px] sm:h-[32px] px-3 sm:px-4 rounded-lg bg-brand-light text-brand-dark font-semibold text-[11px] sm:text-[12px] group-hover:bg-brand-primary group-hover:text-white transition-colors duration-300">View</button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </section>
    );
};

export default FeaturedTeachersSection;
