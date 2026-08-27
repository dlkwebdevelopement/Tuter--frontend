import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import LocationDropdown from '../components/common/LocationDropdown';
import DynamicCategoryDropdown from '../components/common/DynamicCategoryDropdown';
import { publicApi } from '../services/publicApi';
import StudentsTab from '../components/dashboard/teacher/StudentsTab';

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

const StatCard = ({ title, value, trend, icon, color, isGradient }) => {
    if (isGradient) {
        return (
            <div className="bg-gradient-to-br from-[#1e522a] to-[#276738] rounded-2xl p-3 shadow-[0_10px_30px_rgba(39,103,56,0.3)] flex flex-col justify-between relative overflow-hidden group hover:-translate-y-1.5 transition-transform duration-300">
                <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:bg-white/20 transition-colors duration-500"></div>
                <div className="absolute -left-4 -bottom-4 w-20 h-20 bg-black/10 rounded-full blur-xl"></div>
                <div className="relative z-10 flex items-start justify-between mb-2">
                    <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
                        {icon}
                    </div>
                </div>
                <div className="relative z-10">
                    <div className="text-3xl font-extrabold tracking-tight mb-1 text-white">{value}</div>
                    <div className="text-sm font-bold text-white/80 uppercase tracking-wide">{title}</div>
                </div>
            </div>
        );
    }
    return (
        <div className="bg-white rounded-2xl p-3 border border-slate-100 shadow-[0_2px_15px_rgba(0,0,0,0.02)] hover:shadow-[0_10px_30px_rgba(39,103,56,0.08)] hover:-translate-y-1.5 transition-all duration-300 group">
            <div className="flex items-start justify-between mb-2">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 ${color?.bg} ${color?.text}`}>
                    {icon}
                </div>
                {trend && (
                    <span className={`text-[11px] font-extrabold px-2.5 py-1 rounded-md uppercase tracking-wider ${trend.startsWith('+') ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-500'}`}>
                        {trend}
                    </span>
                )}
            </div>
            <div>
                <div className="text-3xl font-extrabold text-slate-800 tracking-tight mb-1">{value}</div>
                <div className="text-sm font-bold text-slate-400 uppercase tracking-wide">{title}</div>
            </div>
        </div>
    );
};

// MOCK DATA
const sportsData = [
    { name: 'Football', image: 'https://images.unsplash.com/photo-1518605368461-1e1e38ce8ba7?auto=format&fit=crop&q=80&w=300', coaches: 4, students: 120, batches: 6, status: 'Active' },
    { name: 'Cricket', image: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&q=80&w=300', coaches: 5, students: 150, batches: 8, status: 'Active' },
    { name: 'Swimming', image: 'https://images.unsplash.com/photo-1530549387789-4c1017266635?auto=format&fit=crop&q=80&w=300', coaches: 3, students: 80, batches: 5, status: 'Active' },
    { name: 'Basketball', image: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&q=80&w=300', coaches: 2, students: 60, batches: 4, status: 'Active' },
    { name: 'Tennis', image: 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&q=80&w=300', coaches: 2, students: 40, batches: 3, status: 'Active' },
    { name: 'Badminton', image: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&q=80&w=300', coaches: 2, students: 50, batches: 4, status: 'Active' },
    { name: 'Karate', image: 'https://images.unsplash.com/photo-1555597673-b21d5c935865?auto=format&fit=crop&q=80&w=300', coaches: 1, students: 30, batches: 2, status: 'Active' },
    { name: 'Taekwondo', image: 'https://images.unsplash.com/photo-1555597673-b21d5c935865?auto=format&fit=crop&q=80&w=300', coaches: 1, students: 25, batches: 2, status: 'Active' },
    { name: 'Gymnastics', image: 'https://images.unsplash.com/photo-1566241440091-ec10de8db2e1?auto=format&fit=crop&q=80&w=300', coaches: 2, students: 45, batches: 3, status: 'Active' },
    { name: 'Athletics', image: 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&q=80&w=300', coaches: 3, students: 70, batches: 4, status: 'Active' }
];

const coachesData = [
    { name: 'Rajeev Kumar', profile: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&q=80&w=150', exp: '8 Years', sport: 'Football', certs: 'AFC A License', time: 'Morning & Evening', batches: 3 },
    { name: 'Sarah Joseph', profile: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=150', exp: '5 Years', sport: 'Swimming', certs: 'FINA Certified', time: 'Morning', batches: 2 },
    { name: 'Amit Singh', profile: 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?auto=format&fit=crop&q=80&w=150', exp: '10 Years', sport: 'Cricket', certs: 'BCCI Level 2', time: 'Evening & Weekends', batches: 4 }
];

const batchesData = [
    { name: 'U-14 Elite', sport: 'Football', coach: 'Rajeev Kumar', schedule: 'Mon, Wed, Fri (5 PM)', capacity: 20, filled: 18 },
    { name: 'Beginners Splash', sport: 'Swimming', coach: 'Sarah Joseph', schedule: 'Tue, Thu (6 AM)', capacity: 15, filled: 15 },
    { name: 'Pro Strikers', sport: 'Cricket', coach: 'Amit Singh', schedule: 'Sat, Sun (8 AM)', capacity: 25, filled: 20 }
];

const facilitiesData = [
    { name: 'Football Ground', icon: '⚽', status: 'Available' },
    { name: 'Swimming Pool', icon: '🏊‍♂️', status: 'Available' },
    { name: 'Indoor Court', icon: '🏸', status: 'Maintenance' },
    { name: 'Gym', icon: '🏋️', status: 'Available' },
    { name: 'Parking', icon: '🚗', status: 'Available' },
    { name: 'Changing Room', icon: '🚿', status: 'Available' },
    { name: 'Equipment Room', icon: '🎽', status: 'Available' }
];

export default function SportsAcademyDashboard() {
    const { user, token, logout, updateProfile } = useAuth();
    const [activeTab, setActiveTab] = useState('overview');
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [parentRef] = useAutoAnimate();
    const [leadsData, setLeadsData] = useState([]);
    const [loadingLeads, setLoadingLeads] = useState(false);
    const [leadsLocationFilter, setLeadsLocationFilter] = useState('All');
    const [leadsStatusFilter, setLeadsStatusFilter] = useState('All');
    const [leadsStartDate, setLeadsStartDate] = useState('');
    const [leadsEndDate, setLeadsEndDate] = useState('');
    const [leadsSearchTerm, setLeadsSearchTerm] = useState('');

    const [profileData, setProfileData] = useState({
        name: user?.name || '',
        mobile: user?.mobile || '',
        email: user?.email || '',
        bio: user?.profile?.bio || '',
        city: user?.profile?.city || '',
        coachingTypes: user?.profile?.coachingTypes || [],
        sportsCategories: user?.profile?.sportsCategories || []
    });
    const [isSaving, setIsSaving] = useState(false);
    const [categoriesData, setCategoriesData] = useState([]);

    useEffect(() => {
        const loadCategories = async () => {
            const res = await publicApi.getCategories();
            if (res.success) {
                const sportsOnly = res.data.filter(cat => cat.title === 'Sports Academy');
                setCategoriesData(sportsOnly);
            }
        };
        loadCategories();
    }, []);

    const academyName = user?.name || 'Sports Academy';
    const initials = user?.name ? user.name.substring(0, 2).toUpperCase() : 'SA';

    const handleProfileChange = (field, value) => {
        setProfileData(prev => ({ ...prev, [field]: value }));
    };

    const handleSaveProfile = async () => {
        setIsSaving(true);
        const res = await updateProfile({
            name: profileData.name,
            mobile: profileData.mobile,
            profile: JSON.stringify({ 
                bio: profileData.bio,
                city: profileData.city,
                coachingTypes: profileData.coachingTypes,
                sportsCategories: profileData.sportsCategories
            })
        });
        if (res.success) {
            toast.success('Profile updated successfully');
        } else {
            toast.error(res.message || 'Failed to update profile');
        }
        setIsSaving(false);
    };

    useEffect(() => {
        if (activeTab === 'leads' && token) {
            const fetchLeads = async () => {
                try {
                    setLoadingLeads(true);
                    const res = await fetch('http://localhost:5500/api/connections/teacher', {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    const data = await res.json();
                    if (data.success && data.data) {
                        const mapped = data.data.map(item => ({
                            id: item._id,
                            name: item.student?.name || 'Student Lead',
                            sport: item.subject || 'Sports',
                            phone: item.student?.mobile || '+973 39000000',
                            status: item.status === 'Pending' ? 'New' : item.status === 'Demo' ? 'Contacted' : item.status === 'Active' ? 'Converted' : item.status,
                            date: new Date(item.createdAt || Date.now()).toLocaleDateString(),
                            rawDate: item.createdAt || Date.now(),
                            location: item.student?.profile?.city || item.student?.profile?.address || 'Not Specified'
                        }));
                        setLeadsData(mapped);
                    }
                } catch (err) {
                    console.error('Error fetching leads:', err);
                    toast.error('Failed to load leads');
                } finally {
                    setLoadingLeads(false);
                }
            };
            fetchLeads();
        }
    }, [activeTab, token]);

    return (
        <div className="flex h-screen bg-[#fafafa] overflow-hidden selection:bg-[#276738] selection:text-white">

            {/* Mobile Sidebar Overlay */}
            {isSidebarOpen && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden" onClick={() => setIsSidebarOpen(false)}></div>
            )}

            {/* Sidebar */}
            <aside className={`fixed lg:static inset-y-0 left-0 w-[280px] bg-white border-r border-slate-200/60 z-50 transform transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} flex flex-col shadow-2xl lg:shadow-none`}>
                <div className="h-20 flex items-center px-6 border-b border-slate-100 shrink-0">
                    <Link to="/" className="flex items-center gap-3 group">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1e522a] to-[#276738] flex items-center justify-center text-white shadow-lg group-hover:shadow-[#276738]/30 transition-shadow text-xl font-bold">
                            {initials}
                        </div>
                        <span className="text-xl font-extrabold tracking-tight text-slate-800 line-clamp-1">{academyName}</span>
                    </Link>
                    <button onClick={() => setIsSidebarOpen(false)} className="ml-auto lg:hidden p-2 text-slate-400 hover:bg-slate-50 rounded-lg">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto py-4 px-4 space-y-0.5 custom-scrollbar">
                    <div className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-2 px-4">Menu</div>
                    <NavItem id="overview" label="Dashboard" activeTab={activeTab} setActiveTab={setActiveTab} icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>} />
                    <NavItem id="leads" label="Leads" activeTab={activeTab} setActiveTab={setActiveTab} icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>} />
                    <NavItem id="students" label="Students" activeTab={activeTab} setActiveTab={setActiveTab} icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>} />
                    <NavItem id="sports" label="Sports" activeTab={activeTab} setActiveTab={setActiveTab} icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" /></svg>} />
                    <NavItem id="coaches" label="Coaches" activeTab={activeTab} setActiveTab={setActiveTab} icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477-4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>} />
                    <NavItem id="batches" label="Training Batches" activeTab={activeTab} setActiveTab={setActiveTab} icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>} />
                    <NavItem id="schedule" label="Training Schedule" activeTab={activeTab} setActiveTab={setActiveTab} icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>} />
                    <NavItem id="facilities" label="Facilities" activeTab={activeTab} setActiveTab={setActiveTab} icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>} />
                    
                    <div className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mt-8 mb-3 px-4">Account</div>
                    <NavItem id="profile" label="Academy Profile" activeTab={activeTab} setActiveTab={setActiveTab} icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>} />
                    <NavItem id="settings" label="Settings" activeTab={activeTab} setActiveTab={setActiveTab} icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>} />
                </div>

                <div className="p-4 border-t border-slate-100 mt-auto">
                    <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left text-rose-500 hover:bg-rose-50 transition-colors font-bold tracking-wide text-[13px] uppercase">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 flex flex-col h-full overflow-hidden relative z-10">

                {/* Header */}
                <header className="h-20 bg-white/80 backdrop-blur-xl border-b border-slate-200/60 flex items-center justify-between px-2 lg:px-3 shrink-0 z-20 sticky top-0">
                    <div className="flex items-center gap-4">
                        <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-xl transition-colors">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" /></svg>
                        </button>
                        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-800 tracking-tight capitalize">{activeTab === 'overview' ? 'Dashboard' : activeTab.replace('-', ' ')}</h1>
                    </div>

                    <div className="flex items-center gap-4 sm:gap-6">
                        <button className="relative p-2.5 text-slate-400 hover:text-[#276738] transition-colors rounded-xl hover:bg-[#276738]/5">
                            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                            <span className="absolute top-2 right-2.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white animate-pulse"></span>
                        </button>
                        
                        <div className="flex items-center gap-3 cursor-pointer pl-4 sm:pl-6 border-l border-slate-200">
                            <div className="hidden lg:block text-right">
                                <div className="text-sm font-extrabold text-slate-800 leading-tight">{academyName}</div>
                                <div className="text-[10px] font-bold text-[#276738] uppercase tracking-wider">Admin</div>
                            </div>
                            <div className="w-10 h-10 rounded-full bg-emerald-100 text-[#276738] flex items-center justify-center font-bold ring-2 ring-offset-2 ring-[#276738]/20 hover:ring-[#276738] transition-all duration-300">
                                {initials}
                            </div>
                        </div>
                    </div>
                </header>

                {/* Dynamic Content */}
                <div className="flex-1 overflow-y-auto custom-scrollbar scroll-smooth p-2" ref={parentRef}>

                    {activeTab === 'overview' && (
                        <div className="w-full space-y-4 animate-fade-in">
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                                <StatCard title="Today's Leads" value="12" trend="+5%" icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>} color={{ bg: 'bg-emerald-50', text: 'text-emerald-600' }} />
                                <StatCard title="Active Batches" value="28" trend="+2%" icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>} color={{ bg: 'bg-emerald-50', text: 'text-emerald-600' }} />
                                <StatCard title="Active Coaches" value="15" trend="" icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} color={{ bg: 'bg-emerald-50', text: 'text-emerald-600' }} />
                                <StatCard title="Active Students" value="340" icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477-4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>} isGradient={true} />
                            </div>
                        </div>
                    )}

                    {activeTab === 'students' && (
                        <StudentsTab />
                    )}

                    {activeTab === 'sports' && (
                        <div className="w-full space-y-4 animate-fade-in p-4">
                            <div className="flex justify-between items-center mb-2">
                                <h2 className="text-xl font-extrabold text-slate-800">Sports Offered</h2>
                                <button className="bg-[#276738] hover:bg-[#1e522a] text-white px-4 py-2 rounded-lg font-bold text-sm shadow-[0_4px_15px_rgba(39,103,56,0.3)] transition-colors">+ Add Sport</button>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                {sportsData.map((sport, idx) => (
                                    <div key={idx} className="bg-white rounded-2xl shadow-[0_2px_15px_rgba(0,0,0,0.02)] hover:shadow-[0_10px_30px_rgba(39,103,56,0.08)] transition-all duration-300 overflow-hidden border border-slate-100 group">
                                        <div className="h-40 overflow-hidden relative">
                                            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent z-10"></div>
                                            <img src={sport.image} alt={sport.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                            <div className="absolute bottom-4 left-4 z-20">
                                                <h3 className="text-white font-extrabold text-xl">{sport.name}</h3>
                                            </div>
                                            <div className="absolute top-4 right-4 z-20">
                                                <span className="bg-emerald-500 text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider">{sport.status}</span>
                                            </div>
                                        </div>
                                        <div className="p-4">
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Coaches</div>
                                                    <div className="font-extrabold text-slate-800 text-lg">{sport.coaches}</div>
                                                </div>
                                                <div>
                                                    <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Students</div>
                                                    <div className="font-extrabold text-slate-800 text-lg">{sport.students}</div>
                                                </div>
                                                <div>
                                                    <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Batches</div>
                                                    <div className="font-extrabold text-slate-800 text-lg">{sport.batches}</div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {activeTab === 'coaches' && (
                        <div className="w-full space-y-4 animate-fade-in p-4">
                            <div className="flex justify-between items-center mb-2">
                                <h2 className="text-xl font-extrabold text-slate-800">Our Coaches</h2>
                                <button className="bg-[#276738] hover:bg-[#1e522a] text-white px-4 py-2 rounded-lg font-bold text-sm shadow-[0_4px_15px_rgba(39,103,56,0.3)] transition-colors">+ Add Coach</button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                                {coachesData.map((coach, idx) => (
                                    <div key={idx} className="bg-white rounded-2xl shadow-[0_2px_15px_rgba(0,0,0,0.02)] hover:shadow-[0_10px_30px_rgba(39,103,56,0.08)] transition-all border border-slate-100 p-6 flex flex-col items-center text-center group hover:-translate-y-1.5 duration-300">
                                        <img src={coach.profile} alt={coach.name} className="w-20 h-20 rounded-full object-cover mb-3 ring-4 ring-emerald-50 group-hover:ring-emerald-100 transition-colors" />
                                        <h3 className="font-extrabold text-slate-800 text-lg">{coach.name}</h3>
                                        <span className="bg-emerald-50 text-emerald-600 text-[11px] uppercase tracking-wider font-extrabold px-3 py-1 rounded-md mt-2">{coach.sport} Specialist</span>
                                        
                                        <div className="w-full mt-6 space-y-3">
                                            <div className="flex justify-between text-[13px] border-b border-slate-50 pb-2">
                                                <span className="text-slate-500 font-bold">Experience</span>
                                                <span className="font-extrabold text-slate-800">{coach.exp}</span>
                                            </div>
                                            <div className="flex justify-between text-[13px] border-b border-slate-50 pb-2">
                                                <span className="text-slate-500 font-bold">Certifications</span>
                                                <span className="font-extrabold text-slate-800">{coach.certs}</span>
                                            </div>
                                            <div className="flex justify-between text-[13px] border-b border-slate-50 pb-2">
                                                <span className="text-slate-500 font-bold">Available Time</span>
                                                <span className="font-extrabold text-slate-800">{coach.time}</span>
                                            </div>
                                            <div className="flex justify-between text-[13px]">
                                                <span className="text-slate-500 font-bold">Assigned Batches</span>
                                                <span className="font-extrabold text-slate-800">{coach.batches}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {activeTab === 'batches' && (
                        <div className="w-full space-y-4 animate-fade-in p-4">
                            <div className="flex justify-between items-center mb-2">
                                <h2 className="text-xl font-extrabold text-slate-800">Training Batches</h2>
                                <button className="bg-[#276738] hover:bg-[#1e522a] text-white px-4 py-2 rounded-lg font-bold text-sm shadow-[0_4px_15px_rgba(39,103,56,0.3)] transition-colors">+ New Batch</button>
                            </div>
                            <div className="bg-white rounded-2xl shadow-[0_2px_15px_rgba(0,0,0,0.02)] border border-slate-100 overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="bg-slate-50 border-b border-slate-100 text-[11px] uppercase tracking-widest text-slate-400 font-extrabold">
                                                <th className="py-4 px-6">Batch Name</th>
                                                <th className="py-4 px-6">Sport</th>
                                                <th className="py-4 px-6">Coach</th>
                                                <th className="py-4 px-6">Schedule</th>
                                                <th className="py-4 px-6">Capacity</th>
                                                <th className="py-4 px-6 text-right">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 text-sm">
                                            {batchesData.map((batch, idx) => {
                                                const fillPercentage = (batch.filled / batch.capacity) * 100;
                                                return (
                                                <tr key={idx} className="hover:bg-emerald-50/50 transition-colors">
                                                    <td className="py-4 px-6 font-extrabold text-slate-800">{batch.name}</td>
                                                    <td className="py-4 px-6 font-bold text-slate-600">{batch.sport}</td>
                                                    <td className="py-4 px-6 text-slate-600 font-medium">{batch.coach}</td>
                                                    <td className="py-4 px-6 text-slate-600 font-medium">{batch.schedule}</td>
                                                    <td className="py-4 px-6">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-full bg-slate-100 rounded-full h-1.5">
                                                                <div className={`h-1.5 rounded-full ${fillPercentage === 100 ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: `${fillPercentage}%` }}></div>
                                                            </div>
                                                            <span className="font-extrabold text-xs text-slate-500">{batch.filled}/{batch.capacity}</span>
                                                        </div>
                                                    </td>
                                                    <td className="py-4 px-6 text-right">
                                                        <button className="text-[#276738] hover:text-[#1e522a] font-extrabold text-[13px] uppercase tracking-wider">Edit</button>
                                                    </td>
                                                </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'schedule' && (
                        <div className="w-full space-y-4 animate-fade-in p-4">
                            <div className="flex justify-between items-center mb-2">
                                <h2 className="text-xl font-extrabold text-slate-800">Training Schedule</h2>
                                <button className="bg-[#276738] hover:bg-[#1e522a] text-white px-4 py-2 rounded-lg font-bold text-sm shadow-[0_4px_15px_rgba(39,103,56,0.3)] transition-colors">Export Calendar</button>
                            </div>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                <div className="bg-white rounded-2xl p-6 shadow-[0_2px_15px_rgba(0,0,0,0.02)] border border-slate-100 hover:shadow-[0_10px_30px_rgba(39,103,56,0.08)] transition-all">
                                    <h3 className="font-extrabold text-[15px] text-slate-800 mb-4 flex items-center gap-2">☀️ Morning Sessions</h3>
                                    <ul className="space-y-3 text-[13px]">
                                        <li className="flex justify-between p-3 bg-emerald-50/50 rounded-xl"><span className="font-bold text-slate-700">Swimming (Beginners)</span> <span className="text-[#276738] font-extrabold">06:00 AM</span></li>
                                        <li className="flex justify-between p-3 bg-emerald-50/50 rounded-xl"><span className="font-bold text-slate-700">Cricket (U-14)</span> <span className="text-[#276738] font-extrabold">07:30 AM</span></li>
                                    </ul>
                                </div>
                                <div className="bg-white rounded-2xl p-6 shadow-[0_2px_15px_rgba(0,0,0,0.02)] border border-slate-100 hover:shadow-[0_10px_30px_rgba(39,103,56,0.08)] transition-all">
                                    <h3 className="font-extrabold text-[15px] text-slate-800 mb-4 flex items-center gap-2">🌙 Evening Sessions</h3>
                                    <ul className="space-y-3 text-[13px]">
                                        <li className="flex justify-between p-3 bg-emerald-50/50 rounded-xl"><span className="font-bold text-slate-700">Football (Elite)</span> <span className="text-[#276738] font-extrabold">05:00 PM</span></li>
                                        <li className="flex justify-between p-3 bg-emerald-50/50 rounded-xl"><span className="font-bold text-slate-700">Tennis (Adults)</span> <span className="text-[#276738] font-extrabold">06:30 PM</span></li>
                                    </ul>
                                </div>
                                <div className="bg-white rounded-2xl p-6 shadow-[0_2px_15px_rgba(0,0,0,0.02)] border border-slate-100 hover:shadow-[0_10px_30px_rgba(39,103,56,0.08)] transition-all">
                                    <h3 className="font-extrabold text-[15px] text-slate-800 mb-4 flex items-center gap-2">🎉 Weekend Sessions</h3>
                                    <ul className="space-y-3 text-[13px]">
                                        <li className="flex justify-between p-3 bg-emerald-50/50 rounded-xl"><span className="font-bold text-slate-700">All Sports (Open Play)</span> <span className="text-[#276738] font-extrabold">Sat/Sun 09:00 AM</span></li>
                                    </ul>
                                </div>
                                <div className="bg-white rounded-2xl p-6 shadow-[0_2px_15px_rgba(0,0,0,0.02)] border border-slate-100 hover:shadow-[0_10px_30px_rgba(39,103,56,0.08)] transition-all">
                                    <h3 className="font-extrabold text-[15px] text-slate-800 mb-4 flex items-center gap-2">🏖️ Upcoming Holidays</h3>
                                    <ul className="space-y-3 text-[13px]">
                                        <li className="flex justify-between p-3 bg-rose-50 text-rose-700 rounded-xl"><span className="font-bold">National Sports Day</span> <span className="font-extrabold">Aug 29, 2024</span></li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'facilities' && (
                        <div className="w-full space-y-4 animate-fade-in p-4">
                            <div className="flex justify-between items-center mb-2">
                                <h2 className="text-xl font-extrabold text-slate-800">Facilities Map & Status</h2>
                                <button className="bg-[#276738] hover:bg-[#1e522a] text-white px-4 py-2 rounded-lg font-bold text-sm shadow-[0_4px_15px_rgba(39,103,56,0.3)] transition-colors">+ Add Facility</button>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                {facilitiesData.map((facility, idx) => (
                                    <div key={idx} className="bg-white rounded-2xl p-6 text-center shadow-[0_2px_15px_rgba(0,0,0,0.02)] border border-slate-100 hover:shadow-[0_10px_30px_rgba(39,103,56,0.08)] transition-all group cursor-pointer hover:-translate-y-1.5 duration-300">
                                        <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">{facility.icon}</div>
                                        <h3 className="font-extrabold text-slate-800 text-[13px] mb-2">{facility.name}</h3>
                                        <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-md uppercase tracking-wider ${facility.status === 'Available' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                                            {facility.status}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {activeTab === 'profile' && (
                        <div className="w-full space-y-4 animate-fade-in p-4 pb-12">
                            <div className="flex justify-between items-center mb-2">
                                <h2 className="text-xl font-extrabold text-slate-800">Academy Profile</h2>
                                <button onClick={handleSaveProfile} disabled={isSaving} className="bg-[#276738] hover:bg-[#1e522a] text-white px-4 py-2 rounded-lg font-bold text-sm shadow-[0_4px_15px_rgba(39,103,56,0.3)] transition-colors">
                                    {isSaving ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                            <div className="bg-white rounded-2xl shadow-[0_2px_15px_rgba(0,0,0,0.02)] border border-slate-100 p-6 md:p-8">
                                <div className="flex flex-col md:flex-row gap-8">
                                    <div className="w-full md:w-1/3 space-y-6">
                                        <div>
                                            <label className="block text-[11px] font-extrabold text-slate-400 uppercase tracking-widest mb-2">Academy Logo</label>
                                            <div className="w-32 h-32 bg-emerald-50 text-[#276738] rounded-2xl flex items-center justify-center text-4xl font-extrabold border-2 border-dashed border-emerald-200 cursor-pointer hover:bg-emerald-100 transition-colors">
                                                {initials}
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-[11px] font-extrabold text-slate-400 uppercase tracking-widest mb-2">Cover Image</label>
                                            <div className="w-full h-32 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 font-bold text-[13px] border-2 border-dashed border-slate-200 cursor-pointer hover:bg-slate-100 transition-colors">
                                                Upload Cover
                                            </div>
                                        </div>
                                    </div>
                                    <div className="w-full md:w-2/3 space-y-5">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                            <div>
                                                <label className="block text-[11px] font-extrabold text-slate-400 uppercase tracking-widest mb-2">Academy Name</label>
                                                <input type="text" value={profileData.name} onChange={(e) => handleProfileChange('name', e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 focus:outline-none focus:border-[#276738] focus:bg-white transition-colors" />
                                            </div>
                                            <div>
                                                <label className="block text-[11px] font-extrabold text-slate-400 uppercase tracking-widest mb-2">Contact Number</label>
                                                <input type="tel" value={profileData.mobile} onChange={(e) => handleProfileChange('mobile', e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 focus:outline-none focus:border-[#276738] focus:bg-white transition-colors" />
                                            </div>
                                            <div className="sm:col-span-2">
                                                <label className="block text-[11px] font-extrabold text-slate-400 uppercase tracking-widest mb-2">Email Address</label>
                                                <input type="email" value={profileData.email} disabled className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-500 cursor-not-allowed focus:outline-none transition-colors" />
                                            </div>
                                            <div className="sm:col-span-2">
                                                <label className="block text-[11px] font-extrabold text-slate-400 uppercase tracking-widest mb-2">City / Area</label>
                                                <LocationDropdown 
                                                    value={profileData.city}
                                                    onChange={(val) => handleProfileChange('city', val)}
                                                />
                                            </div>
                                            <div className="sm:col-span-2">
                                                <label className="block text-[11px] font-extrabold text-slate-400 uppercase tracking-widest mb-2">Sports Offered</label>
                                                <DynamicCategoryDropdown 
                                                    categoriesData={categoriesData}
                                                    selectedItems={profileData.sportsCategories}
                                                    onChange={(val) => handleProfileChange('sportsCategories', val)}
                                                    placeholder="Select sports categories"
                                                />
                                            </div>
                                            <div className="sm:col-span-2">
                                                <label className="block text-[11px] font-extrabold text-slate-400 uppercase tracking-widest mb-2">Coaching Types</label>
                                                <div className="flex flex-wrap gap-3">
                                                    {['One-on-One Coaching', 'Group Coaching', 'Academy Team Joining'].map(type => (
                                                        <label key={type} className={`cursor-pointer flex items-center gap-2 px-4 py-2.5 rounded-xl border ${profileData.coachingTypes?.includes(type) ? 'border-[#276738] bg-emerald-50 text-[#276738]' : 'border-slate-200 bg-slate-50 text-slate-600'} transition-all hover:border-[#276738]/50`}>
                                                            <input 
                                                                type="checkbox" 
                                                                className="w-4 h-4 text-[#276738] rounded focus:ring-[#276738] border-slate-300"
                                                                checked={profileData.coachingTypes?.includes(type) || false}
                                                                onChange={(e) => {
                                                                    const current = profileData.coachingTypes || [];
                                                                    if (e.target.checked) {
                                                                        handleProfileChange('coachingTypes', [...current, type]);
                                                                    } else {
                                                                        handleProfileChange('coachingTypes', current.filter(t => t !== type));
                                                                    }
                                                                }}
                                                            />
                                                            <span className="text-[13px] font-bold">{type}</span>
                                                        </label>
                                                    ))}
                                                </div>
                                            </div>
                                            <div className="sm:col-span-2">
                                                <label className="block text-[11px] font-extrabold text-slate-400 uppercase tracking-widest mb-2">Description</label>
                                                <textarea rows="4" value={profileData.bio} onChange={(e) => handleProfileChange('bio', e.target.value)} placeholder="Describe your academy..." className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-[13px] font-bold text-slate-800 focus:outline-none focus:border-[#276738] focus:bg-white transition-colors resize-none"></textarea>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'settings' && (
                        <div className="w-full space-y-4 animate-fade-in p-4 pb-12">
                            <h2 className="text-xl font-extrabold text-slate-800 mb-2">Settings</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-white rounded-2xl shadow-[0_2px_15px_rgba(0,0,0,0.02)] border border-slate-100 p-6 space-y-4 hover:shadow-[0_10px_30px_rgba(39,103,56,0.08)] transition-all">
                                    <h3 className="font-extrabold text-[15px] text-slate-800 flex items-center gap-2">🔔 Notifications</h3>
                                    <label className="flex items-center justify-between p-3 bg-slate-50 rounded-xl cursor-pointer">
                                        <span className="text-[13px] font-bold text-slate-700">Email Alerts</span>
                                        <input type="checkbox" defaultChecked className="w-5 h-5 text-[#276738] rounded focus:ring-[#276738]" />
                                    </label>
                                    <label className="flex items-center justify-between p-3 bg-slate-50 rounded-xl cursor-pointer">
                                        <span className="text-[13px] font-bold text-slate-700">SMS Notifications</span>
                                        <input type="checkbox" className="w-5 h-5 text-[#276738] rounded focus:ring-[#276738]" />
                                    </label>
                                </div>
                                <div className="bg-white rounded-2xl shadow-[0_2px_15px_rgba(0,0,0,0.02)] border border-slate-100 p-6 space-y-4 hover:shadow-[0_10px_30px_rgba(39,103,56,0.08)] transition-all">
                                    <h3 className="font-extrabold text-[15px] text-slate-800 flex items-center gap-2">⏱️ Working Hours</h3>
                                    <div className="flex gap-4">
                                        <div className="flex-1">
                                            <label className="block text-[11px] font-extrabold text-slate-400 uppercase tracking-widest mb-1">Opening Time</label>
                                            <input type="time" defaultValue="06:00" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-[13px] font-bold text-slate-800 focus:outline-none focus:border-[#276738]" />
                                        </div>
                                        <div className="flex-1">
                                            <label className="block text-[11px] font-extrabold text-slate-400 uppercase tracking-widest mb-1">Closing Time</label>
                                            <input type="time" defaultValue="22:00" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-[13px] font-bold text-slate-800 focus:outline-none focus:border-[#276738]" />
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-white rounded-2xl shadow-[0_2px_15px_rgba(0,0,0,0.02)] border border-slate-100 p-6 space-y-4 hover:shadow-[0_10px_30px_rgba(39,103,56,0.08)] transition-all">
                                    <h3 className="font-extrabold text-[15px] text-slate-800 flex items-center gap-2">🔐 Security</h3>
                                    <button className="w-full text-left p-3 bg-slate-50 rounded-xl font-bold text-[13px] text-slate-700 hover:bg-emerald-50 hover:text-[#276738] transition-colors">Change Password</button>
                                    <button className="w-full text-left p-3 bg-slate-50 rounded-xl font-bold text-[13px] text-slate-700 hover:bg-emerald-50 hover:text-[#276738] transition-colors">Two-Factor Authentication</button>
                                </div>
                                <div className="bg-white rounded-2xl shadow-[0_2px_15px_rgba(0,0,0,0.02)] border border-slate-100 p-6 space-y-4 hover:shadow-[0_10px_30px_rgba(39,103,56,0.08)] transition-all">
                                    <h3 className="font-extrabold text-[15px] text-slate-800 flex items-center gap-2">🎨 Theme Customization</h3>
                                    <div className="flex gap-3">
                                        <div className="w-10 h-10 rounded-full bg-[#276738] ring-4 ring-emerald-100 cursor-pointer"></div>
                                        <div className="w-10 h-10 rounded-full bg-emerald-600 cursor-pointer"></div>
                                        <div className="w-10 h-10 rounded-full bg-slate-800 cursor-pointer"></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                    
                    {activeTab === 'leads' && (
                        <div className="w-full space-y-4 animate-fade-in p-4">
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
                                <h2 className="text-xl font-extrabold text-slate-800">Lead Pipeline</h2>
                            </div>
                            
                            {/* Top Toolbar */}
                            <div className="bg-white rounded-2xl p-4 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-slate-100 flex flex-wrap items-center gap-4 mb-4">
                                <div className="relative w-full sm:w-72 shrink-0">
                                    <input 
                                        type="text"
                                        placeholder="Search leads..."
                                        className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#276738] outline-none text-xs font-bold text-slate-700 bg-slate-50 focus:bg-white transition-all"
                                        value={leadsSearchTerm}
                                        onChange={(e) => setLeadsSearchTerm(e.target.value)}
                                    />
                                    <svg className="w-4 h-4 text-slate-400 absolute left-3 top-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                                </div>

                                <div className="flex items-center gap-2 bg-slate-50 rounded-xl px-3 py-2 border border-slate-200 shrink-0">
                                    <span className="text-xs font-bold text-slate-500">From</span>
                                    <input 
                                        type="date" 
                                        value={leadsStartDate}
                                        onChange={(e) => setLeadsStartDate(e.target.value)}
                                        className="bg-transparent border-none outline-none text-xs font-semibold text-slate-700 w-24"
                                    />
                                    <span className="text-xs font-bold text-slate-500 ml-1">To</span>
                                    <input 
                                        type="date" 
                                        value={leadsEndDate}
                                        onChange={(e) => setLeadsEndDate(e.target.value)}
                                        className="bg-transparent border-none outline-none text-xs font-semibold text-slate-700 w-24"
                                    />
                                </div>

                                <select
                                    value={leadsStatusFilter}
                                    onChange={(e) => setLeadsStatusFilter(e.target.value)}
                                    className="px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-slate-50 outline-none focus:border-[#276738] shrink-0"
                                >
                                    <option value="All">All Stages</option>
                                    <option value="New">New</option>
                                    <option value="Contacted">Contacted</option>
                                    <option value="Converted">Converted</option>
                                    <option value="Rejected">Rejected</option>
                                </select>
                                
                                <select
                                    value={leadsLocationFilter}
                                    onChange={(e) => setLeadsLocationFilter(e.target.value)}
                                    className="px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-slate-50 outline-none focus:border-[#276738] shrink-0"
                                >
                                    {['All', ...new Set(leadsData.map(l => l.location || 'Manama'))].sort().map(loc => (
                                        <option key={loc} value={loc}>{loc === 'All' ? 'All Locations' : loc}</option>
                                    ))}
                                </select>
                                
                                <div className="flex items-center gap-3 shrink-0 sm:mt-0 mt-2">
                                    <button className="bg-[#276738] hover:bg-[#1e522a] text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors shadow-[0_4px_15px_rgba(39,103,56,0.2)] whitespace-nowrap">
                                        + Add Lead
                                    </button>
                                </div>
                            </div>
                            <div className="bg-white rounded-2xl shadow-[0_2px_15px_rgba(0,0,0,0.02)] border border-slate-100 overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="bg-slate-50 border-b border-slate-100 text-[11px] uppercase tracking-widest text-slate-400 font-extrabold">
                                                <th className="py-4 px-6">Student Name</th>
                                                <th className="py-4 px-6">Sport</th>
                                                <th className="py-4 px-6">Contact</th>
                                                <th className="py-4 px-6">Date</th>
                                                <th className="py-4 px-6">Status</th>
                                                <th className="py-4 px-6 text-right">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 text-sm">
                                            {loadingLeads ? (
                                                <tr>
                                                    <td colSpan="6" className="py-8 text-center text-slate-400 font-semibold">
                                                        <div className="w-8 h-8 border-4 border-[#276738] border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                                                        Loading leads...
                                                    </td>
                                                </tr>
                                            ) : (() => {
                                                const filtered = leadsData.filter(l => {
                                                    const matchesSearch = l.name.toLowerCase().includes(leadsSearchTerm.toLowerCase()) || l.sport.toLowerCase().includes(leadsSearchTerm.toLowerCase());
                                                    const matchesLocation = leadsLocationFilter === 'All' || (l.location || 'Manama') === leadsLocationFilter;
                                                    const matchesStatus = leadsStatusFilter === 'All' || l.status === leadsStatusFilter;
                                                    
                                                    let matchesDate = true;
                                                    if (leadsStartDate || leadsEndDate) {
                                                        const lDate = new Date(l.rawDate);
                                                        
                                                        const startStr = leadsStartDate || leadsEndDate;
                                                        const endStr = leadsEndDate || leadsStartDate;
                                                        
                                                        const [sYear, sMonth, sDay] = startStr.split('-');
                                                        const targetStart = new Date(sYear, sMonth - 1, sDay, 0, 0, 0, 0);
                                                        
                                                        const [eYear, eMonth, eDay] = endStr.split('-');
                                                        const targetEnd = new Date(eYear, eMonth - 1, eDay, 23, 59, 59, 999);
                                                        
                                                        if (lDate < targetStart || lDate > targetEnd) {
                                                            matchesDate = false;
                                                        }
                                                    }
                                                    
                                                    return matchesSearch && matchesLocation && matchesStatus && matchesDate;
                                                });
                                                if (filtered.length === 0) {
                                                    return (
                                                        <tr>
                                                            <td colSpan="6" className="py-8 text-center text-slate-400 font-semibold">
                                                                No leads found matching your criteria.
                                                            </td>
                                                        </tr>
                                                    );
                                                }
                                                return filtered.map((lead, idx) => (
                                                <tr key={idx} className="hover:bg-emerald-50/50 transition-colors">
                                                    <td className="py-4 px-6 font-extrabold text-slate-800">{lead.name}</td>
                                                    <td className="py-4 px-6 font-bold text-slate-600">{lead.sport}</td>
                                                    <td className="py-4 px-6 text-slate-600 font-medium">{lead.phone}</td>
                                                    <td className="py-4 px-6 text-slate-600 font-medium">{lead.date}</td>
                                                    <td className="py-4 px-6">
                                                        <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-md uppercase tracking-wider ${
                                                            lead.status === 'New' ? 'bg-indigo-50 text-indigo-600' :
                                                            lead.status === 'Contacted' ? 'bg-amber-50 text-amber-600' :
                                                            lead.status === 'Converted' ? 'bg-emerald-50 text-emerald-600' :
                                                            'bg-slate-100 text-slate-600'
                                                        }`}>
                                                            {lead.status}
                                                        </span>
                                                    </td>
                                                    <td className="py-4 px-6 text-right">
                                                        <button className="text-[#276738] hover:text-[#1e522a] font-extrabold text-[13px] uppercase tracking-wider">Follow Up</button>
                                                    </td>
                                                </tr>
                                                ));
                                            })()}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
