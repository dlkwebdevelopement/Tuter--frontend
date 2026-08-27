import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCMS } from '../../context/CMSContext';

const Header = () => {
  const { user, logout } = useAuth();
  const { cmsData } = useCMS();
  
  const siteName = cmsData?.global?.siteName || "Tutor";
  return (
    <>
      {/*  Header  */}
      <header id="main-header"
          className="fixed top-0 left-0 right-0 h-[80px] bg-white/75 backdrop-blur-xl border-b border-slate-200/80 shadow-soft z-50 transition-all duration-300 animate-slide-down">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between">

              {/*  LEFT: Brand Logo & Title  */}
              <Link to="/"
                  className="flex items-center gap-2 cursor-pointer group focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2 rounded-xl p-1 transition-all"
                  aria-label="Tutor Home">
                  <div
                      className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center text-white shadow-lg group-hover:scale-[1.05] group-hover:shadow-glow transition-all duration-300 ease-out">
                      {/*  Academic Cap Icon  */}
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24"
                          stroke="currentColor">
                          <path d="M12 14l9-5-9-5-9 5 9 5z" />
                          <path
                              d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                              d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" />
                      </svg>
                  </div>
                  <div className="flex flex-col">
                      <span className="text-[22px] font-bold text-brand-dark tracking-tight leading-none mb-1">{siteName}</span>
                      <span
                          className="text-[10px] font-semibold text-brand-gray tracking-[0.2em] uppercase leading-none">Learn
                          Anything</span>
                  </div>
              </Link>

              {/*  RIGHT ALIGNED CONTENT: Navigation & Actions  */}
              <div className="hidden lg:flex items-center gap-3">
                  <nav className="flex items-center gap-8" aria-label="Main Navigation">
                      <Link to="/tutor-join"
                          className="text-[14px] font-bold text-slate-600 hover:text-brand-primary transition-colors py-1 relative after:content-[''] after:absolute after:-bottom-1 after:left-0 after:w-0 after:h-[2px] after:bg-brand-primary after:rounded-full after:transition-all after:duration-300 hover:after:w-full">Become
                          a Tutor</Link>
                      <Link to="/sports-academy-registration"
                          className="text-[14px] font-bold text-slate-600 hover:text-brand-primary transition-colors py-1 relative after:content-[''] after:absolute after:-bottom-1 after:left-0 after:w-0 after:h-[2px] after:bg-brand-primary after:rounded-full after:transition-all after:duration-300 hover:after:w-full">Register Academy</Link>
                      <Link to="#"
                          className="text-[14px] font-bold text-slate-600 hover:text-brand-primary transition-colors py-1 relative after:content-[''] after:absolute after:-bottom-1 after:left-0 after:w-0 after:h-[2px] after:bg-brand-primary after:rounded-full after:transition-all after:duration-300 hover:after:w-full">About</Link>
                      <Link to="#"
                          className="text-[14px] font-bold text-slate-600 hover:text-brand-primary transition-colors py-1 relative after:content-[''] after:absolute after:-bottom-1 after:left-0 after:w-0 after:h-[2px] after:bg-brand-primary after:rounded-full after:transition-all after:duration-300 hover:after:w-full">Contact</Link>
                  </nav>
                  
                  <div className="ml-2 border-l border-slate-200 pl-6 flex items-center gap-4">
                      {user ? (
                          <>
                              <Link to={user.role === 'tutor' ? '/teacher-dashboard' : '/academy-dashboard'} className="text-[14px] font-bold text-slate-700 hover:text-brand-primary transition-colors py-1 relative after:content-[''] after:absolute after:-bottom-1 after:left-0 after:w-0 after:h-[2px] after:bg-brand-primary after:rounded-full after:transition-all after:duration-300 hover:after:w-full">
                                  Dashboard
                              </Link>
                              <button onClick={logout} className="px-5 py-2 rounded-full bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-red-600 font-bold text-[13px] transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 active:scale-95">
                                  Logout
                              </button>
                          </>
                      ) : (
                          <Link to="/login" className="px-6 py-2.5 rounded-full bg-emerald-50 hover:bg-[#276738] text-[#276738] hover:text-white font-bold text-[14px] transition-all duration-300 shadow-sm border border-emerald-100 hover:border-[#276738] hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 active:scale-95">
                              Login
                          </Link>
                      )}
                  </div>
              </div>

              {/*  Mobile Menu Toggle  */}
              <div className="lg:hidden flex items-center gap-3">
                  <button id="mobile-menu-btn"
                      className="text-brand-dark p-2 -mr-2 rounded-xl hover:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-primary"
                      aria-label="Toggle Menu" aria-expanded="false">
                      <svg id="icon-menu" xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 transition-transform"
                          fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                              d="M4 6h16M4 12h16M4 18h16" />
                      </svg>
                      <svg id="icon-close" xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 hidden transition-transform"
                          fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                              d="M6 18L18 6M6 6l12 12" />
                      </svg>
                  </button>
              </div>

          </div>
      </header>

      {/*  Mobile Menu Overlay  */}
      <div id="mobile-menu-overlay"
          className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40 opacity-0 pointer-events-none transition-opacity duration-300 lg:hidden"
          aria-hidden="true"></div>

      {/*  Mobile Navigation Drawer  */}
      <div id="mobile-menu"
          className="fixed top-[80px] left-0 right-0 bottom-0 bg-white z-40 -translate-x-full opacity-0 pointer-events-none lg:hidden overflow-y-auto pb-8 shadow-2xl flex flex-col border-t border-slate-100"
          role="dialog" aria-modal="true" aria-label="Mobile Navigation">
          <div className="px-6 py-8 flex-1 flex flex-col gap-10">

              <nav className="flex flex-col gap-8" aria-label="Mobile Main Navigation">
                  <Link to="/login" className="text-[22px] font-bold text-[#276738] tracking-tight">Login</Link>
                  <Link to="/sports-academy-registration" className="text-[22px] font-medium text-brand-dark hover:text-brand-primary transition-colors tracking-tight">Register Academy</Link>
                  <Link to="/tutor-join"
                      className="text-[22px] font-medium text-brand-dark hover:text-brand-primary transition-colors tracking-tight">Become
                      a Tutor</Link>
                  <Link to="#"
                      className="text-[22px] font-medium text-brand-dark hover:text-brand-primary transition-colors tracking-tight">About</Link>
                  <Link to="#"
                      className="text-[22px] font-medium text-brand-dark hover:text-brand-primary transition-colors tracking-tight">Contact</Link>
              </nav>

              <hr className="border-slate-100 my-4" />

          </div>


      </div>
    </>
  );
};

export default Header;
