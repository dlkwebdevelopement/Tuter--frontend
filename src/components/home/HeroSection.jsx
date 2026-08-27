import React, { useState, useEffect } from 'react';
import searchGlobe from '../../assets/search-globe.png';
import SmartSearch from '../search/SmartSearch';

const typewriterTexts = [
    { text: "Find the Perfect Tutor For Every Learning Journey", highlight: "Perfect Tutor" },
    { text: "Learn From Verified Experts Anytime, Anywhere", highlight: "Verified Experts" },
    { text: "Discover 1000+ Courses Near You & Online", highlight: "1000+ Courses" }
];

const HeroSection = () => {

  const [textIndex, setTextIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);


  // Hero Heading Typewriter Effect
    useEffect(() => {
    const currentText = typewriterTexts[textIndex].text;
    let typingSpeed = isDeleting ? 30 : 70;

    let timeout;
    if (!isDeleting && charIndex === currentText.length) {
        timeout = setTimeout(() => setIsDeleting(true), 2500);
    } else if (isDeleting && charIndex === 0) {
        setIsDeleting(false);
        setTextIndex((prev) => (prev + 1) % typewriterTexts.length);
        // We set a small delay before typing starts again, but it will be handled by the next cycle.
        timeout = setTimeout(() => setCharIndex(1), 500); 
    } else {
        timeout = setTimeout(() => {
            setCharIndex((prev) => prev + (isDeleting ? -1 : 1));
        }, typingSpeed);
    }

    return () => clearTimeout(timeout);
  }, [charIndex, isDeleting, textIndex]);

  const renderTypewriterText = () => {
    const currentObj = typewriterTexts[textIndex];
    const fullText = currentObj.text;
    const highlight = currentObj.highlight;
    const highlightStart = fullText.indexOf(highlight);
    const highlightEnd = highlightStart + highlight.length;

    const currentString = fullText.substring(0, charIndex);

    if (charIndex <= highlightStart) {
        return <span>{currentString}</span>;
    } else if (charIndex > highlightStart && charIndex <= highlightEnd) {
        const beforeHighlight = fullText.substring(0, highlightStart);
        const highlightedPart = fullText.substring(highlightStart, charIndex);
        return (
            <>
                <span>{beforeHighlight}</span>
                <span className="text-brand-primary drop-shadow-[0_2px_12px_rgba(39,103,56,0.4)]">{highlightedPart}</span>
            </>
        );
    } else {
        const beforeHighlight = fullText.substring(0, highlightStart);
        const highlightedPart = highlight;
        const afterHighlight = fullText.substring(highlightEnd, charIndex);
        return (
            <>
                <span>{beforeHighlight}</span>
                <span className="text-brand-primary drop-shadow-[0_2px_12px_rgba(39,103,56,0.4)]">{highlightedPart}</span>
                <span>{afterHighlight}</span>
            </>
        );
    }
  };

  return (
    <main
        className="relative w-full min-h-[90vh] lg:min-h-screen bg-white overflow-hidden flex flex-col justify-center animate-fade-in pb-16 lg:pb-12 pt-[100px] lg:pt-[120px]">

        {/*  Subtle Animated Background Elements  */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            {/*  Sweeping Wave to Top Right  */}
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                <defs>
                    <linearGradient id="waveGradient" x1="0%" y1="100%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#ecfdf5" />
                        <stop offset="100%" stopColor="#d1fae5" />
                    </linearGradient>
                </defs>
                <path d="M0,100 L0,97 C30,99 50,95 70,80 C90,60 95,30 100,0 L100,100 Z" fill="url(#waveGradient)" />
            </svg>
            {/*  Top Right Blob  */}
            <div
                className="absolute -top-[10%] -right-[5%] w-[600px] h-[600px] rounded-full bg-brand-primary/10 blur-[100px] orb-pulse">
            </div>
            {/*  Bottom Left Blob  */}
            <div className="absolute -bottom-[20%] -left-[10%] w-[800px] h-[800px] rounded-full bg-brand-secondary/10 blur-[120px] orb-pulse"
                style={{animationDelay: '2s'}}></div>
        </div>

        <div
            className="relative z-10 w-full max-w-[95%] xl:max-w-[1600px] mx-auto px-4 sm:px-8 h-full flex flex-col-reverse lg:flex-row items-center justify-between gap-12 lg:gap-16 mt-8 lg:mt-0">

            {/*  LEFT COLUMN: Search Bar Only  */}
            <div className="w-full lg:w-[52%] flex flex-col justify-center z-30">
                {/*  Simple & Catchy Search Bar  */}
                <SmartSearch />
                

                {/*  Statistics Row  */}
                <div className="mt-10 flex items-center justify-between w-full py-4 border-y border-slate-200/60">
                    {/*  Stat 1  */}
                    <div className="flex-1 text-center lg:text-left px-2 lg:px-4 border-r border-slate-200/80">
                        <div className="text-[22px] lg:text-[28px] font-bold text-brand-dark tracking-tight">15K+</div>
                        <div className="text-[12px] lg:text-[13px] font-medium text-brand-gray mt-0.5 lg:mt-1">Verified Tutors</div>
                    </div>
                    {/*  Stat 2  */}
                    <div className="flex-1 text-center lg:text-left px-2 lg:px-4 border-r border-slate-200/80">
                        <div className="text-[22px] lg:text-[28px] font-bold text-brand-dark tracking-tight">50K+</div>
                        <div className="text-[12px] lg:text-[13px] font-medium text-brand-gray mt-0.5 lg:mt-1">Students</div>
                    </div>
                    {/*  Stat 3  */}
                    <div className="flex-1 text-center lg:text-left px-2 lg:px-4 border-r border-slate-200/80">
                        <div className="text-[22px] lg:text-[28px] font-bold text-brand-dark tracking-tight">500+</div>
                        <div className="text-[12px] lg:text-[13px] font-medium text-brand-gray mt-0.5 lg:mt-1">Courses</div>
                    </div>
                    {/*  Stat 4  */}
                    <div className="flex-1 text-center lg:text-left px-2 lg:px-4">
                        <div className="text-[22px] lg:text-[28px] font-bold text-brand-dark tracking-tight flex items-center justify-center lg:justify-start gap-1">
                            4.9<span className="text-[#FBBF24] text-[18px] lg:text-[20px]">★</span></div>
                        <div className="text-[12px] lg:text-[13px] font-medium text-brand-gray mt-0.5 lg:mt-1">Student Rating</div>
                    </div>
                </div>
            </div>

            {/*  RIGHT COLUMN: Content  */}
            <div className="w-full lg:w-[45%] flex flex-col justify-center pb-12 lg:pb-0 z-20 xl:pl-10">

                {/*  Animated Text Slider Heading (Typewriter)  */}
                <div className="h-[150px] sm:h-[180px] md:h-[220px] lg:h-[260px] xl:h-[300px] mb-6 relative">
                    <h1
                        className="text-[32px] sm:text-[40px] lg:text-[48px] xl:text-[56px] font-bold text-brand-dark leading-[1.1] tracking-tight pr-2">
                        <span id="typewriter-text">{renderTypewriterText()}</span><span
                            className="typewriter-cursor">&nbsp;</span>
                    </h1>
                </div>
            </div>

        </div>


    </main>
  );
};

export default HeroSection;
