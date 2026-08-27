import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';

const NavItem = ({ id, label, icon, activeTab, setActiveTab }) => {
    const isActive = activeTab === id;
    return (
        <button
            onClick={() => setActiveTab(id)}
            className={`w-full flex items-center gap-3 px-4 py-2 rounded-xl text-left transition-all duration-300 relative group overflow-hidden ${isActive ? 'text-white shadow-md' : 'text-slate-500 hover:bg-emerald-50 hover:text-[#276738]'}`}
        >
            {isActive && (
                <div className="absolute inset-0 bg-gradient-to-r from-[#1e522a] to-[#276738] rounded-xl -z-10"></div>
            )}
            <div className={`shrink-0 transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`}>
                {icon}
            </div>
            <span className={`font-bold tracking-wide text-[13px] uppercase ${isActive ? 'text-white' : ''}`}>{label}</span>
        </button>
    );
};

export default function Sidebar({ activeTab, setActiveTab, isSidebarOpen, setIsSidebarOpen }) {
    const { user, logout } = useAuth();
    
    let filled = 0;
    let total = 9;
    if (user?.name) filled++;
    if (user?.mobile) filled++;
    if (user?.profile?.photo) filled++;
    if (user?.profile?.tagline) filled++;
    if (user?.profile?.bio) filled++;
    if (user?.profile?.primarySubjects) filled++;
    if (user?.profile?.city) filled++;
    if (user?.profile?.pricing?.length > 0) filled++;
    if (user?.profile?.education?.length > 0) filled++;
    
    const strength = Math.round((filled / total) * 100);

    return (
        <>
            {/* Mobile Sidebar Overlay */}
            {isSidebarOpen && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden" onClick={() => setIsSidebarOpen(false)}></div>
            )}

            {/* Sidebar */}
            <aside className={`fixed lg:static inset-y-0 left-0 w-[280px] bg-white border-r border-slate-200/60 z-50 transform transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} flex flex-col shadow-2xl lg:shadow-none`}>
                <div className="h-20 flex items-center px-6 border-b border-slate-100 shrink-0">
                    <Link to="/" className="flex items-center gap-3 group">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1e522a] to-[#276738] flex items-center justify-center text-white shadow-lg group-hover:shadow-[#276738]/30 transition-shadow">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5z" /><path strokeLinecap="round" strokeLinejoin="round" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" /></svg>
                        </div>
                        <span className="text-xl font-extrabold tracking-tight text-slate-800">TutorPanel</span>
                    </Link>
                    <button onClick={() => setIsSidebarOpen(false)} className="ml-auto lg:hidden p-2 text-slate-400 hover:bg-slate-50 rounded-lg">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto py-4 px-4 space-y-0.5 custom-scrollbar">
                    
                    <div className="mb-6 px-4 mt-2">
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Profile Strength</span>
                            <span className="text-xs font-extrabold text-[#276738]">{strength}%</span>
                        </div>
                        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-gradient-to-r from-[#1e522a] to-[#276738] rounded-full transition-all duration-1000" style={{ width: `${strength}%` }}></div>
                        </div>
                    </div>

                    <div className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-2 px-4">Menu</div>
                    <NavItem id="overview" label="Overview" activeTab={activeTab} setActiveTab={setActiveTab} icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>} />
                    <NavItem id="leads" label="Lead Pipeline" activeTab={activeTab} setActiveTab={setActiveTab} icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>} />
                    <NavItem id="students" label="My Students" activeTab={activeTab} setActiveTab={setActiveTab} icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477-4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>} />
                    <NavItem id="reports" label="Analytics" activeTab={activeTab} setActiveTab={setActiveTab} icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>} />

                    <div className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mt-8 mb-3 px-4">Account</div>
                    <NavItem id="profile" label="Profile Settings" activeTab={activeTab} setActiveTab={setActiveTab} icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>} />
                    <NavItem id="notifications" label="Alerts" activeTab={activeTab} setActiveTab={setActiveTab} icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>} />
                </div>

                <div className="p-4 border-t border-slate-100 mt-auto">
                    <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left text-rose-500 hover:bg-rose-50 transition-colors font-bold tracking-wide text-[13px] uppercase">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                        Logout
                    </button>
                </div>
            </aside>
        </>
    );
}
