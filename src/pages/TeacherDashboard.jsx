import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { HeaderProvider, useHeaderContext } from '../context/HeaderContext';
import OverviewTab from '../components/dashboard/teacher/OverviewTab';
import LeadsTab from '../components/dashboard/teacher/LeadsTab';
import StudentsTab from '../components/dashboard/teacher/StudentsTab';
import ReportsTab from '../components/dashboard/teacher/ReportsTab';
import ProfileTab from '../components/dashboard/teacher/ProfileTab';
import NotificationsTab from '../components/dashboard/teacher/NotificationsTab';
import SettingsTab from '../components/dashboard/teacher/SettingsTab';

export default function TeacherDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const { user, logout } = useAuth();
  const { unreadCount } = useSocket();
  const navigate = useNavigate();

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

  const handleLogout = () => {
      logout();
      navigate('/login');
  };

  return (
    <HeaderProvider>
    <div className="flex h-screen overflow-hidden">
        
        {/*  Sidebar  */}
        <aside className="w-64 bg-white border-r border-slate-200 flex flex-col hidden md:flex shrink-0 shadow-[0_0_30px_rgba(0,0,0,0.02)] z-20">
            <div className="h-[80px] flex items-center px-6 border-b border-slate-100">
                <Link to="/" className="flex items-center gap-3 group">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center text-white shadow-lg group-hover:scale-105 transition-transform">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l9-5-9-5-9 5 9 5z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                        </svg>
                    </div>
                    <div className="flex flex-col">
                        <span className="text-lg font-bold tracking-tight leading-tight">TutorPanel</span>
                        <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Teacher Dashboard</span>
                    </div>
                </Link>
            </div>

            <div className="flex-1 overflow-y-auto py-6 px-4 hide-scrollbar flex flex-col gap-1">
                <div className="mb-6 px-2">
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Profile Strength</span>
                        <span className="text-xs font-extrabold text-brand-primary">{strength || 0}%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-brand-primary to-brand-secondary rounded-full transition-all duration-1000" style={{ width: `${strength || 0}%` }}></div>
                    </div>
                </div>

                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-2">Menu</div>
                
                <button onClick={() => setActiveTab('overview')} id="nav-overview" className={`nav-btn w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${activeTab === 'overview' ? 'bg-brand-primary/10 text-brand-primary font-semibold' : 'text-slate-600 hover:bg-slate-50 hover:text-brand-dark font-medium'}`}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
                    <span>Dashboard Overview</span>
                </button>

                <button onClick={() => setActiveTab('profile')} id="nav-profile" className={`nav-btn w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${activeTab === 'profile' ? 'bg-brand-primary/10 text-brand-primary font-semibold' : 'text-slate-600 hover:bg-slate-50 hover:text-brand-dark font-medium'}`}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                    <span>Tutor Profile</span>
                </button>
                
                <button onClick={() => setActiveTab('leads')} id="nav-leads" className={`nav-btn w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${activeTab === 'leads' ? 'bg-brand-primary/10 text-brand-primary font-semibold' : 'text-slate-600 hover:bg-slate-50 hover:text-brand-dark font-medium'}`}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                    <span>Lead Management</span>
                </button>

                <button onClick={() => setActiveTab('students')} id="nav-students" className={`nav-btn w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${activeTab === 'students' ? 'bg-brand-primary/10 text-brand-primary font-semibold' : 'text-slate-600 hover:bg-slate-50 hover:text-brand-dark font-medium'}`}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                    <span>Student Management</span>
                </button>
                
                <button onClick={() => setActiveTab('reports')} id="nav-reports" className={`nav-btn w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${activeTab === 'reports' ? 'bg-brand-primary/10 text-brand-primary font-semibold' : 'text-slate-600 hover:bg-slate-50 hover:text-brand-dark font-medium'}`}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
                    <span>Reports</span>
                </button>

                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mt-6 mb-2 px-2">System</div>

                <button onClick={() => setActiveTab('notifications')} id="nav-notifications" className={`nav-btn w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left transition-colors ${activeTab === 'notifications' ? 'bg-brand-primary/10 text-brand-primary font-semibold' : 'text-slate-600 hover:bg-slate-50 hover:text-brand-dark font-medium'}`}>
                    <div className="flex items-center gap-3">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                        <span>Notifications</span>
                    </div>
                    {unreadCount > 0 && (
                        <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                            {unreadCount}
                        </span>
                    )}
                </button>

                <button onClick={() => setActiveTab('settings')} id="nav-settings" className={`nav-btn w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${activeTab === 'settings' ? 'bg-brand-primary/10 text-brand-primary font-semibold' : 'text-slate-600 hover:bg-slate-50 hover:text-brand-dark font-medium'}`}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                    <span>Settings</span>
                </button>

            </div>
            
            <div className="p-4 border-t border-slate-100">
                <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left text-red-600 hover:bg-red-50 transition-colors font-medium">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                    <span>Logout</span>
                </button>
            </div>
        </aside>

        {/*  Main Content  */}
        <main className="flex-1 flex flex-col h-full bg-[#F8FAFC] overflow-hidden relative">
            
            {/*  Top Header  */}
            <header className="h-[80px] bg-white border-b border-slate-200 flex items-center justify-between px-6 lg:px-10 shrink-0 z-10">
                
                <div className="flex items-center gap-4">
                    <button className="md:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-lg">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
                    </button>
                    <div id="header-left-portal"></div>
                </div>

                <div className="flex-1 flex justify-center px-4">
                     <HeaderCenterContent />
                </div>

                <div className="flex items-center gap-5">
                    <div id="header-right-portal" className="flex items-center gap-2"></div>
                    
                    {/*  Notification Bell  */}
                    <button onClick={() => setActiveTab('notifications')} className="relative p-2 text-slate-400 hover:text-brand-primary transition-colors rounded-full hover:bg-brand-primary/5">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                        {unreadCount > 0 && (
                            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white ring-2 ring-white">
                                {unreadCount > 9 ? '9+' : unreadCount}
                            </span>
                        )}
                    </button>

                    {/*  Profile Dropdown  */}
                    <div className="flex items-center gap-3 cursor-pointer pl-4 border-l border-slate-200">
                        <div className="w-9 h-9 rounded-full bg-emerald-100 flex items-center justify-center text-brand-primary font-bold text-sm shrink-0 overflow-hidden border border-emerald-200">
                             <img 
                                src={user?.profile?.photo ? `http://localhost:5500${user.profile.photo}` : `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'Teacher')}&background=276738&color=fff&bold=true`} 
                                alt="Avatar" 
                                className="w-full h-full object-cover" 
                            />
                        </div>
                        <div className="hidden lg:block">
                            <div className="text-sm font-bold text-brand-dark leading-tight">{user?.name || 'Dr. Aditi Sharma'}</div>
                            <div className="text-[11px] font-medium text-slate-500">{user?.identityVerificationStatus === 'approved' ? 'Verified Tutor' : 'Premium Tutor'}</div>
                        </div>
                    </div>
                </div>
            </header>

            {/*  Scrollable Content Area  */}
            <div className="flex-1 overflow-y-auto p-6 lg:p-10 hide-scrollbar">
                <div className="max-w-6xl mx-auto pb-10">
                    {activeTab === 'overview' && <OverviewTab setActiveTab={setActiveTab} />}
                    {activeTab === 'profile' && <ProfileTab setActiveTab={setActiveTab} />}
                    {activeTab === 'leads' && <LeadsTab setActiveTab={setActiveTab} />}
                    {activeTab === 'students' && <StudentsTab setActiveTab={setActiveTab} />}
                    {activeTab === 'reports' && <ReportsTab setActiveTab={setActiveTab} />}
                    {activeTab === 'notifications' && <NotificationsTab setActiveTab={setActiveTab} />}
                    {activeTab === 'settings' && <SettingsTab setActiveTab={setActiveTab} />}
                </div>
            </div>
        </main>
    </div>
    </HeaderProvider>
  );
}

function HeaderCenterContent() {
    const { hasPageSearch } = useHeaderContext();
    return (
        <div className="w-full max-w-2xl flex justify-center">
            <div id="header-center-portal" className={`w-full flex justify-center ${!hasPageSearch ? 'hidden' : ''}`}></div>
            {!hasPageSearch && (
                <div className="relative w-full">
                    <svg xmlns="http://www.w3.org/2000/svg" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                    <input 
                        type="text"
                        placeholder="Search dashboard..."
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-100 border-none rounded-xl text-sm font-medium focus:ring-2 focus:ring-brand-primary outline-none transition-all"
                    />
                </div>
            )}
        </div>
    );
}
