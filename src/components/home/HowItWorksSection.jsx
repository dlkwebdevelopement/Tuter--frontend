import React from 'react';

const HowItWorksSection = () => {
  return (
    <section id="how-it-works" className="relative py-10 lg:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
            
            <div className="text-center mb-10 sm:mb-12">
                <h2 className="text-[22px] sm:text-[28px] lg:text-[36px] font-bold text-slate-700 leading-[1.1] tracking-tight">
                    How it Works?
                </h2>
            </div>

            <div className="relative w-full max-w-5xl mx-auto mb-8 sm:mb-10">
                {/*  Connecting Line (Desktop Only)  */}
                <div className="hidden md:block absolute top-[24px] left-[15%] right-[15%] h-[2px] bg-slate-200 z-0"></div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 relative z-10">
                    
                    {/*  Step 1  */}
                    <div className="flex flex-col items-center text-center group">
                        <div className="w-12 h-12 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-[18px] mb-4 ring-[8px] ring-white relative z-10">
                            1
                        </div>
                        <div className="w-[88px] h-[88px] rounded-full bg-[#56dcb0] text-white flex items-center justify-center mb-4 shadow-[0_8px_25px_rgba(86,220,176,0.4)] group-hover:-translate-y-2 transition-transform duration-300">
                            <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="11" cy="11" r="8" />
                                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                            </svg>
                        </div>
                        <h3 className="text-[18px] sm:text-[20px] font-bold text-slate-800 mb-3">Explore Options</h3>
                        <p className="text-[14px] sm:text-[15px] text-slate-500 leading-relaxed px-4">
                            Explore courses, sports academies, hobbies, or languages that spark your interest.
                        </p>
                    </div>

                    {/*  Step 2  */}
                    <div className="flex flex-col items-center text-center group">
                        <div className="w-12 h-12 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-[18px] mb-4 ring-[8px] ring-white relative z-10">
                            2
                        </div>
                        <div className="w-[88px] h-[88px] rounded-full bg-[#56dcb0] text-white flex items-center justify-center mb-4 shadow-[0_8px_25px_rgba(86,220,176,0.4)] group-hover:-translate-y-2 transition-transform duration-300">
                            <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                <circle cx="8.5" cy="7" r="4" />
                                <polyline points="17 11 19 13 23 9"></polyline>
                            </svg>
                        </div>
                        <h3 className="text-[18px] sm:text-[20px] font-bold text-slate-800 mb-3">Find Your Match</h3>
                        <p className="text-[14px] sm:text-[15px] text-slate-500 leading-relaxed px-4">
                            Find the perfect tutor or academy that aligns with your specific learning needs.
                        </p>
                    </div>

                    {/*  Step 3  */}
                    <div className="flex flex-col items-center text-center group">
                        <div className="w-12 h-12 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-[18px] mb-4 ring-[8px] ring-white relative z-10">
                            3
                        </div>
                        <div className="w-[88px] h-[88px] rounded-full bg-[#56dcb0] text-white flex items-center justify-center mb-4 shadow-[0_8px_25px_rgba(86,220,176,0.4)] group-hover:-translate-y-2 transition-transform duration-300">
                            <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <polygon points="5 3 19 12 5 21 5 3"></polygon>
                            </svg>
                        </div>
                        <h3 className="text-[18px] sm:text-[20px] font-bold text-slate-800 mb-3">Start Learning</h3>
                        <p className="text-[14px] sm:text-[15px] text-slate-500 leading-relaxed px-4">
                            Connect easily and start your journey with the top 1% experts.
                        </p>
                    </div>

                </div>
            </div>
            
            <div className="flex justify-center">
                <button className="h-[44px] sm:h-[48px] px-8 sm:px-12 rounded shadow-sm shadow-[#276738]/20 bg-[#276738] text-white font-medium text-[15px] sm:text-[16px] hover:bg-[#1e522a] transition-colors duration-300">
                    Get Started
                </button>
            </div>
        </div>
    </section>
  );
};

export default HowItWorksSection;
