import React from 'react';
import { Link } from 'react-router-dom';
import { useCMS } from '../../context/CMSContext';

const Footer = () => {
  const { cmsData } = useCMS();
  
  const siteName = cmsData?.global?.siteName || "Tutor";
  const aboutText = cmsData?.footer?.aboutText || "Empowering students to achieve their dreams with top-tier tutors and premium sports academies, all in one place.";
  
  const facebookUrl = cmsData?.global?.facebookUrl || "#";
  const twitterUrl = cmsData?.global?.twitterUrl || "#";
  const instagramUrl = cmsData?.global?.instagramUrl || "#";
  
  const privacyPolicyUrl = cmsData?.global?.privacyPolicyUrl || "#";
  const termsOfServiceUrl = cmsData?.global?.termsOfServiceUrl || "#";
  return (
    <footer className="relative bg-[#052e16] text-slate-300 pt-12 pb-6 mt-10 lg:mt-16">
        {/*  SVG Wave Top Separator  */}
        <div className="absolute top-0 left-0 w-full overflow-hidden leading-none rotate-180 -translate-y-full">
            <svg className="relative block w-[calc(100%+1.3px)] h-[60px] sm:h-[90px] lg:h-[120px]" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
                <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z" className="fill-[#052e16]" />
            </svg>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 mb-8">
                {/*  Column 1: Brand  */}
                <div>
                    <Link to="#" className="inline-flex items-center gap-2 mb-4 group">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center text-white font-bold text-xl shadow-lg group-hover:shadow-brand-primary/30 transition-shadow">{siteName.charAt(0)}</div>
                        <span className="text-2xl font-bold text-white tracking-tight">{siteName}<span className="text-brand-primary">.</span></span>
                    </Link>
                    <p className="text-[15px] text-slate-400 leading-relaxed mb-4">
                        {aboutText}
                    </p>
                    {/*  Socials  */}
                    <div className="flex items-center gap-4">
                        <a href={facebookUrl} className="w-10 h-10 rounded-full bg-[#0a4220] flex items-center justify-center hover:bg-brand-primary hover:text-white transition-colors duration-300">
                            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                        </a>
                        <a href={twitterUrl} className="w-10 h-10 rounded-full bg-[#0a4220] flex items-center justify-center hover:bg-brand-primary hover:text-white transition-colors duration-300">
                            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                        </a>
                        <a href={instagramUrl} className="w-10 h-10 rounded-full bg-[#0a4220] flex items-center justify-center hover:bg-brand-primary hover:text-white transition-colors duration-300">
                            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
                        </a>
                    </div>
                </div>

                {/*  Column 2: Quick Links  */}
                <div>
                    <h4 className="text-white font-bold text-[17px] mb-4">Quick Links</h4>
                    <ul className="space-y-2">
                        <li><Link to="#" className="text-[15px] text-slate-400 hover:text-white transition-colors inline-block hover:translate-x-1 duration-300">Find a Tutor</Link></li>
                        <li><Link to="#" className="text-[15px] text-slate-400 hover:text-white transition-colors inline-block hover:translate-x-1 duration-300">Sports Academies</Link></li>
                        <li><Link to="#" className="text-[15px] text-slate-400 hover:text-white transition-colors inline-block hover:translate-x-1 duration-300">How it Works</Link></li>
                        <li><Link to="#" className="text-[15px] text-slate-400 hover:text-white transition-colors inline-block hover:translate-x-1 duration-300">Pricing & Plans</Link></li>
                    </ul>
                </div>

                {/*  Column 3: Support  */}
                <div>
                    <h4 className="text-white font-bold text-[17px] mb-4">Support</h4>
                    <ul className="space-y-2">
                        <li><Link to="#" className="text-[15px] text-slate-400 hover:text-white transition-colors inline-block hover:translate-x-1 duration-300">Help Center</Link></li>
                        <li><Link to={termsOfServiceUrl} className="text-[15px] text-slate-400 hover:text-white transition-colors inline-block hover:translate-x-1 duration-300">Terms of Service</Link></li>
                        <li><Link to={privacyPolicyUrl} className="text-[15px] text-slate-400 hover:text-white transition-colors inline-block hover:translate-x-1 duration-300">Privacy Policy</Link></li>
                        <li><Link to="#" className="text-[15px] text-slate-400 hover:text-white transition-colors inline-block hover:translate-x-1 duration-300">Contact Us</Link></li>
                    </ul>
                </div>
            </div>

            {/*  Bottom Bar  */}
            <div className="border-t border-slate-800 pt-4 flex flex-col md:flex-row items-center justify-between gap-2">
                <p className="text-[14px] text-slate-500">© {new Date().getFullYear()} {siteName}. All rights reserved.</p>
                <div className="flex items-center gap-2 text-[14px] text-slate-500">
                    Made in DLK Technology
                </div>
            </div>
        </div>
    </footer>
  );
};

export default Footer;
