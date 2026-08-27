import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const ROUTE_NAME_MAP = {
  'teachers': 'Find Tutors',
  'teacher': 'Find Tutors',
  'request-tuition': 'Request Tuition',
  'languages': 'Explore Languages',
  'sports': 'Sports & Academies',
  'join-tutor': 'Become a Tutor',
  'login': 'Login',
  'forgot-password': 'Forgot Password',
  'sports-form': 'Sports Tuition Request',
  'sports-register': 'Academy Registration',
  'dashboard': 'Dashboard',
  'teacher-dashboard': 'Teacher Dashboard',
  'academy-dashboard': 'Academy Dashboard',
  'sports-dashboard': 'Sports Dashboard'
};

export default function Breadcrumbs({ items, customTitle }) {
  const location = useLocation();

  // If custom items not provided, construct dynamically from URL pathname
  const breadcrumbItems = React.useMemo(() => {
    if (items && items.length > 0) return items;

    const pathSegments = location.pathname.split('/').filter(Boolean);
    const generated = [{ label: 'Home', path: '/' }];

    let currentPath = '';
    pathSegments.forEach((segment, index) => {
      currentPath += `/${segment}`;
      const isLast = index === pathSegments.length - 1;
      
      let label = ROUTE_NAME_MAP[segment.toLowerCase()] || 
                  segment.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

      // If custom title is passed (e.g. Teacher's Name on profile page)
      if (isLast && customTitle) {
        label = customTitle;
      }

      generated.push({
        label: label,
        path: isLast ? null : currentPath
      });
    });

    return generated;
  }, [location.pathname, items, customTitle]);

  // Don't show breadcrumbs on Homepage
  if (location.pathname === '/' || breadcrumbItems.length <= 1) {
    return null;
  }

  return (
    <nav className="w-full bg-white/80 backdrop-blur-md border-b border-slate-200/50 shadow-sm sticky top-0 z-40">
      <div className="max-w-7xl mx-auto py-3 px-4 sm:px-6 flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-500 overflow-x-auto whitespace-nowrap scrollbar-none">
        {breadcrumbItems.map((item, index) => {
          const isLast = index === breadcrumbItems.length - 1;
          const isHome = index === 0;

          return (
            <React.Fragment key={index}>
              {index > 0 && (
                <svg className="w-3.5 h-3.5 text-slate-300 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              )}
              {isLast || !item.path ? (
                <span className="font-bold text-[#1e522a] truncate max-w-[200px] sm:max-w-[300px] bg-[#1e522a]/5 px-2.5 py-1 rounded-full border border-[#1e522a]/10">
                  {item.label}
                </span>
              ) : (
                <Link 
                  to={item.path}
                  className="group flex items-center gap-1.5 shrink-0 px-2.5 py-1 rounded-full hover:bg-slate-100 transition-all duration-300 hover:text-[#276738]"
                >
                  {isHome && (
                    <svg className="w-4 h-4 text-slate-400 group-hover:text-[#276738] transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                  )}
                  <span className="relative">
                    {item.label}
                    <span className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#276738] scale-x-0 group-hover:scale-x-100 transition-transform origin-left rounded-full"></span>
                  </span>
                </Link>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </nav>
  );
}
