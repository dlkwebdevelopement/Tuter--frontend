import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { publicApi } from '../../services/publicApi';

const ExploreMoreCategoriesSection = () => {
    const [activeTab, setActiveTab] = useState(0);
    const [animationParent] = useAutoAnimate();
    const [categoriesData, setCategoriesData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadCategories = async () => {
            const res = await publicApi.getCategories();
            if (res.success && res.data.length > 0) {
                let allCategories = [...res.data];
                
                // Find Academic Tuitions
                const academicCategoryIndex = allCategories.findIndex(c => c.title.toLowerCase() === 'academic tuitions');
                if (academicCategoryIndex !== -1) {
                    const academicCategory = allCategories[academicCategoryIndex];
                    if (academicCategory.subItems) {
                        const examKeywords = ['sat preparation', 'ielts', 'toefl', 'gre', 'gmat', 'neet', 'jee', 'gcse', 'igcse', 'ib curriculum', 'cbse', 'icse'];
                        const hobbiesKeywords = ['music & dance', 'drawing', 'painting', 'sketching', 'craft work', 'graphic design', 'photography', 'video editing', 'animation', 'vocal music', 'piano', 'keyboard', 'guitar', 'violin', 'drums', 'flute', 'bharatanatyam', 'western dance', 'classical dance', 'hip hop dance', 'acting', 'drama', 'theatre arts', 'yoga', 'meditation', 'chess', 'handwriting improvement', 'calligraphy', 'personality grooming', 'soft skills', 'life skills', 'abacus', 'vedic mathematics', 'mental arithmetic'];
                        const itKeywords = ['computer & it', 'programming', 'computer science', 'coding', 'machine learning', 'data science', 'robotics', 'web development', 'mobile app development', 'cyber security'];
                        const languageKeywords = ['english language', 'arabic language', 'french language', 'spanish language', 'german language', 'hindi language', 'malayalam language', 'tamil language', 'urdu language', 'mandarin', 'japanese language', 'italian language', 'spoken english'];
                        
                        const coachingItems = academicCategory.subItems.filter(sub => examKeywords.includes(sub.name.toLowerCase()));
                        const hobbiesItems = academicCategory.subItems.filter(sub => hobbiesKeywords.includes(sub.name.toLowerCase()));
                        const itItems = academicCategory.subItems.filter(sub => itKeywords.includes(sub.name.toLowerCase()));
                        const languageItems = academicCategory.subItems.filter(sub => languageKeywords.includes(sub.name.toLowerCase()));
                        
                        // Keep only true academic subjects
                        academicCategory.subItems = academicCategory.subItems.filter(sub => 
                            !examKeywords.includes(sub.name.toLowerCase()) &&
                            !hobbiesKeywords.includes(sub.name.toLowerCase()) &&
                            !itKeywords.includes(sub.name.toLowerCase()) &&
                            !languageKeywords.includes(sub.name.toLowerCase())
                        );
                        
                        // Push new tabs
                        if (coachingItems.length > 0) allCategories.push({ title: 'Exam Coaching', subItems: coachingItems });
                        if (hobbiesItems.length > 0) allCategories.push({ title: 'Hobbies', subItems: hobbiesItems });
                        if (itItems.length > 0) allCategories.push({ title: 'IT Courses', subItems: itItems });
                        if (languageItems.length > 0) allCategories.push({ title: 'Languages', subItems: languageItems });
                        
                        academicCategory.title = 'Academic Subjects';
                    }
                }
                
                // Sort tabs conceptually
                const order = ['School Tuition', 'Academic Subjects', 'Exam Coaching', 'Languages', 'IT Courses', 'Hobbies', 'Sports'];
                allCategories.sort((a, b) => {
                    let aIndex = order.indexOf(a.title);
                    let bIndex = order.indexOf(b.title);
                    if (aIndex === -1) aIndex = 999;
                    if (bIndex === -1) bIndex = 999;
                    return aIndex - bIndex;
                });
                
                setCategoriesData(allCategories);
            }
            setLoading(false);
        };
        loadCategories();
    }, []);

    // Premium gradients for the cards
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
            // Fetch related image from online based on the course title
            const keyword = encodeURIComponent(title || 'education');
            return `https://image.pollinations.ai/prompt/${keyword}%20education%20course?width=400&height=400&nologo=true`;
        }
        if (imagePath.startsWith('http')) return imagePath;
        return `http://localhost:5500${imagePath}`;
    };


    if (loading || categoriesData.length === 0) return null;

    const activeCategory = categoriesData[activeTab];

    return (
        <section className="relative pt-6 lg:pt-8 pb-12 lg:pb-16 bg-slate-50/50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
                
                {/*  Section Header  */}
                <div className="flex flex-col md:flex-row items-start md:items-center w-full mb-8 relative z-10 gap-4 md:gap-8">
                    <h2 className="text-[22px] sm:text-[28px] lg:text-[36px] font-bold text-brand-dark leading-[1.1] tracking-tight shrink-0 mb-3 sm:mb-4">
                        Explore <span className="text-brand-primary relative inline-block">More
                            <svg className="absolute w-full h-[6px] sm:h-[8px] lg:h-[12px] -bottom-1 sm:-bottom-2 left-0 text-amber-400 opacity-60" viewBox="0 0 100 20" preserveAspectRatio="none">
                                <path d="M0 10 Q 50 20 100 10" fill="currentColor" />
                            </svg>
                        </span>
                    </h2>
                    <div className="hidden md:block flex-1 h-[1px] bg-gradient-to-r from-slate-200 via-slate-200 to-transparent"></div>
                </div>

                {/* Tabs */}
                <div className="flex overflow-x-auto hide-scrollbar gap-2 sm:gap-4 mb-8 pb-2">
                    {categoriesData.map((category, index) => (
                        <button
                            key={category.title}
                            onClick={() => setActiveTab(index)}
                            className={`shrink-0 px-5 sm:px-8 py-2.5 sm:py-3.5 rounded-full font-bold text-[13px] sm:text-[15px] transition-all duration-300 ${
                                activeTab === index 
                                ? 'bg-[#276738] text-white shadow-[0_4px_15px_-3px_rgba(39,103,56,0.4)]' 
                                : 'bg-white text-slate-600 border border-slate-200 hover:border-[#276738] hover:text-[#276738]'
                            }`}
                        >
                            {category.title}
                        </button>
                    ))}
                </div>

                {/* Content Grid */}
                <div ref={animationParent}>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
                        {activeCategory.subItems && activeCategory.subItems.map((item, index) => {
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
                                    <h4 className="text-center text-[12px] sm:text-[13px] font-extrabold text-slate-800 group-hover:text-brand-primary transition-colors pb-1 line-clamp-1 px-1">
                                        {item.name}
                                    </h4>
                                </Link>
                            );
                        })}
                    </div>
                </div>

            </div>
        </section>
    );
};

export default ExploreMoreCategoriesSection;
