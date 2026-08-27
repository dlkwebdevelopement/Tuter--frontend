import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { HeaderLeft } from '../../../context/HeaderContext';
import toast from 'react-hot-toast';

const StatCard = ({ title, value, trend, icon, color }) => (
    <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-[0_2px_15px_rgba(0,0,0,0.02)] hover:shadow-[0_10px_30px_rgba(39,103,56,0.08)] hover:-translate-y-1 transition-all duration-300 group">
        <div className="flex items-start justify-between mb-3">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3 ${color.bg} ${color.text}`}>
                {icon}
            </div>
            <span className={`text-[11px] font-extrabold px-2.5 py-1 rounded-md uppercase tracking-wider ${trend.startsWith('+') ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-500'}`}>
                {trend}
            </span>
        </div>
        <div>
            <div className="text-3xl font-extrabold text-slate-800 tracking-tight mb-1">{value}</div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wide">{title}</div>
        </div>
    </div>
);

export default function OverviewTab({ setActiveTab }) {
    const { user, token } = useAuth();
    const [loading, setLoading] = useState(true);
    const [connections, setConnections] = useState([]);
    const [stats, setStats] = useState({
        assigned: 0,
        converted: 0,
        pending: 0,
        activeStudents: 0
    });

    const [activities, setActivities] = useState([]);

    // Fetch real backend student connections
    useEffect(() => {
        const fetchConnections = async () => {
            if (!token) {
                setLoading(false);
                return;
            }
            try {
                setLoading(true);
                const res = await fetch('http://localhost:5500/api/connections/teacher', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const data = await res.json();
                
                if (data.success && data.data) {
                    const list = data.data;
                    setConnections(list);
                    
                    const pendingCount = list.filter(c => c.status === 'Pending').length;
                    const activeCount = list.filter(c => c.status === 'Active').length;
                    const convertedCount = list.filter(c => c.status === 'Active' || c.status === 'Completed').length;

                    setStats({
                        assigned: list.length,
                        converted: convertedCount,
                        pending: pendingCount,
                        activeStudents: activeCount
                    });

                    // Build activities timeline from real backend data
                    const recentActs = list.map((conn, idx) => ({
                        id: conn._id || `act-${idx}`,
                        title: conn.status === 'Active' ? 'Student Enrolled' : 'New Lead Inquired',
                        desc: `${conn.student?.name || 'Student'} inquired for ${conn.subject} (${conn.studentClass}).`,
                        time: new Date(conn.createdAt || Date.now()).toLocaleDateString(),
                        type: conn.status === 'Active' ? 'success' : 'info'
                    }));
                    setActivities(recentActs);
                }
            } catch (err) {
                console.error('Error fetching backend connections:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchConnections();
    }, [token]);

    // Accept Lead Action in Backend
    const handleAcceptLead = async (connectionId) => {
        try {
            const res = await fetch(`http://localhost:5500/api/connections/${connectionId}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ status: 'Active' })
            });

            const data = await res.json();

            if (data.success) {
                setConnections(prev => prev.map(c => c._id === connectionId ? { ...c, status: 'Active' } : c));
                setStats(prev => ({
                    ...prev,
                    pending: Math.max(0, prev.pending - 1),
                    converted: prev.converted + 1,
                    activeStudents: prev.activeStudents + 1
                }));
                toast.success('Lead request accepted!');
            } else {
                toast.error(data.message || 'Failed to update lead');
            }
        } catch (err) {
            toast.error('Network error accepting lead');
        }
    };

    const pendingLeads = connections.filter(c => c.status === 'Pending');

    return (
        <div className="w-full space-y-6 animate-fade-in p-1">
            <HeaderLeft>
                <h1 className="text-xl sm:text-2xl font-bold text-brand-dark hidden lg:block">Dashboard Overview</h1>
            </HeaderLeft>
            
            {/* Header Welcome Card */}
            <div className="bg-gradient-to-r from-[#1e522a] to-[#276738] rounded-2xl p-6 text-white shadow-lg relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="absolute right-0 top-0 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none"></div>
                <div className="relative z-10">
                    <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-extrabold text-emerald-100 uppercase tracking-wider mb-2">
                        Welcome Back 👋
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                        Hello, {user?.name || 'Tutor'}!
                    </h2>
                    <p className="text-emerald-100 text-xs sm:text-sm font-medium mt-1 max-w-xl">
                        Here is your live overview of student leads, active connections, and backend statistics.
                    </p>
                </div>
                {setActiveTab && (
                    <div className="relative z-10">
                        <button 
                            onClick={() => setActiveTab('profile')}
                            className="px-4 py-2.5 bg-emerald-700/60 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs transition-all border border-emerald-500/40"
                        >
                            Edit Profile
                        </button>
                    </div>
                )}
            </div>

            {/* Stat Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard 
                    title="Assigned Leads" 
                    value={stats.assigned} 
                    trend="+100%" 
                    icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>} 
                    color={{ bg: 'bg-emerald-50', text: 'text-emerald-600' }} 
                />
                <StatCard 
                    title="Converted" 
                    value={stats.converted} 
                    trend={stats.converted > 0 ? `+${stats.converted}` : '0'} 
                    icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} 
                    color={{ bg: 'bg-emerald-50', text: 'text-emerald-600' }} 
                />
                <StatCard 
                    title="Pending Requests" 
                    value={stats.pending} 
                    trend={stats.pending > 0 ? `+${stats.pending}` : '0'} 
                    icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} 
                    color={{ bg: 'bg-amber-50', text: 'text-amber-500' }} 
                />

                <div className="bg-gradient-to-br from-[#1e522a] to-[#276738] rounded-2xl p-4 shadow-[0_10px_30px_rgba(39,103,56,0.3)] flex flex-col justify-between relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300">
                    <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:bg-white/20 transition-colors duration-500"></div>
                    <div className="relative z-10 flex items-start justify-between mb-2">
                        <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477-4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
                        </div>
                        <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-md bg-white/20 text-white uppercase tracking-wider">Active</span>
                    </div>
                    <div className="relative z-10">
                        <div className="text-3xl font-extrabold text-white tracking-tight mb-1">{stats.activeStudents}</div>
                        <div className="text-xs font-bold text-emerald-100 uppercase tracking-wide">Active Students</div>
                    </div>
                </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
                
                {/* Main Pipeline: New Lead Requests Table */}
                <div className="xl:col-span-2 flex flex-col gap-4">
                    <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgba(39,103,56,0.08)] border border-slate-100 overflow-hidden">
                        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                            <div>
                                <h2 className="text-base font-extrabold text-slate-800 uppercase tracking-wider">New Student Requests</h2>
                                <p className="text-xs text-slate-400 font-medium mt-0.5">Live student inquiries from backend database</p>
                            </div>
                            {setActiveTab && (
                                <button 
                                    onClick={() => setActiveTab('leads')}
                                    className="text-[11px] font-bold text-[#276738] uppercase tracking-wider hover:text-[#1e522a] transition-colors"
                                >
                                    View All Leads ➔
                                </button>
                            )}
                        </div>

                        <div className="overflow-x-auto">
                            {loading ? (
                                <div className="p-8 text-center">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#276738] mx-auto"></div>
                                </div>
                            ) : pendingLeads.length === 0 ? (
                                <div className="p-8 text-center">
                                    <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-3 text-[#276738]">
                                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                                    </div>
                                    <h3 className="text-sm font-bold text-slate-800">All Caught Up!</h3>
                                    <p className="text-xs text-slate-400 mt-1">No pending student requests found in database.</p>
                                </div>
                            ) : (
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="bg-white text-[10px] uppercase tracking-widest text-slate-400 font-extrabold border-b border-slate-100">
                                            <th className="py-4 px-6">Student Info</th>
                                            <th className="py-4 px-6">Subject</th>
                                            <th className="py-4 px-6">Date</th>
                                            <th className="py-4 px-6 text-right">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm divide-y divide-slate-100">
                                        {pendingLeads.map((conn) => (
                                            <tr key={conn._id} className="hover:bg-slate-50/80 transition-colors group">
                                                <td className="py-4 px-6">
                                                    <div className="font-extrabold text-slate-800">{conn.student?.name || 'Student'}</div>
                                                    <div className="text-[11px] font-bold text-[#276738]">{conn.student?.email || ''} {conn.student?.mobile ? `• ${conn.student.mobile}` : ''}</div>
                                                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">{conn.studentClass} • {conn.student?.profile?.city || conn.student?.profile?.address || 'Bahrain'}</div>
                                                </td>
                                                <td className="py-4 px-6 font-bold text-[#276738]">{conn.subject}</td>
                                                <td className="py-4 px-6 text-xs font-bold text-slate-400 uppercase">{new Date(conn.createdAt).toLocaleDateString()}</td>
                                                <td className="py-4 px-6 text-right">
                                                    <button 
                                                        onClick={() => handleAcceptLead(conn._id)}
                                                        className="bg-[#276738] text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-[#1e522a] hover:shadow-md transition-all active:scale-95 shadow-sm"
                                                    >
                                                        Accept Lead
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                </div>

                {/* Sidebar Timeline: Recent Activities */}
                <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgba(39,103,56,0.08)] border border-slate-100 overflow-hidden">
                    <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                        <h2 className="text-base font-extrabold text-slate-800 uppercase tracking-wider">Recent Activity</h2>
                    </div>
                    <div className="p-6">
                        {activities.length === 0 ? (
                            <p className="text-xs text-slate-400 font-medium text-center py-4">No recent activity recorded.</p>
                        ) : (
                            <div className="relative border-l-2 border-slate-100 ml-3 space-y-6">
                                {activities.slice(0, 5).map((act) => (
                                    <div key={act.id} className="relative pl-6">
                                        <div className={`absolute -left-[9px] top-1 w-4 h-4 rounded-full ring-4 ring-white ${act.type === 'success' ? 'bg-emerald-500' : 'bg-blue-500'}`}></div>
                                        <div className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-0.5">{act.time}</div>
                                        <div className="text-sm font-extrabold text-slate-800">{act.title}</div>
                                        <div className="text-xs font-bold text-slate-500 mt-0.5 leading-relaxed">{act.desc}</div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
}
