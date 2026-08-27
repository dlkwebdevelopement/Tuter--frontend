import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { HeaderLeft } from '../../context/HeaderContext';

export default function DashboardOverviewTab({ setActiveTab }) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    stats: {
      totalLeads: 0,
      newLeadsThisWeek: 0,
      convertedStudents: 0,
      activeStudents: 0
    },
    recentLeads: [],
    recentActivity: []
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem('token');
        const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5500';
        const API_URL = API_BASE.endsWith('/api') ? API_BASE : `${API_BASE}/api`;
        const res = await axios.get(`${API_URL}/connections/dashboard`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.data.success) {
          setData(res.data.data);
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Helper to format timestamps
  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);
    
    if (seconds < 60) return `${seconds} seconds ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} minutes ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hours ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days} days ago`;
    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-brand-primary border-t-transparent"></div>
      </div>
    );
  }

  const { stats, recentLeads, recentActivity } = data;
  const pendingLeads = recentLeads.filter(lead => lead.status === 'Pending' || lead.status === 'New');

  return (
    <div className="tab-content active">
        <HeaderLeft>
            <h1 className="text-xl sm:text-2xl font-bold text-brand-dark hidden lg:block">Dashboard Overview</h1>
        </HeaderLeft>
        {/*  Summary Cards  */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {/*  Card 1: Total Leads  */}
            <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow group">
                <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                    </div>
                </div>
                <div>
                    <div className="text-3xl font-bold text-brand-dark mb-1">{stats.totalLeads}</div>
                    <div className="text-sm font-medium text-slate-500">Total Leads</div>
                </div>
            </div>
            
            {/*  Card 2: New Leads  */}
            <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow group">
                <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 group-hover:scale-110 transition-transform">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" /></svg>
                    </div>
                    {stats.newLeadsThisWeek > 0 && <span className="text-xs font-bold text-emerald-500 bg-emerald-50 px-2 py-1 rounded-md">+{stats.newLeadsThisWeek}</span>}
                </div>
                <div>
                    <div className="text-3xl font-bold text-brand-dark mb-1">{stats.newLeadsThisWeek}</div>
                    <div className="text-sm font-medium text-slate-500">New Leads (This Week)</div>
                </div>
            </div>

            {/*  Card 3: Converted  */}
            <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow group">
                <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    </div>
                </div>
                <div>
                    <div className="text-3xl font-bold text-brand-dark mb-1">{stats.convertedStudents}</div>
                    <div className="text-sm font-medium text-slate-500">Converted Students</div>
                </div>
            </div>

            {/*  Card 4: Active Students  */}
            <div className="bg-gradient-to-br from-brand-primary to-brand-secondary rounded-2xl p-5 shadow-lg flex flex-col justify-between relative overflow-hidden group">
                <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 rounded-full blur-xl group-hover:bg-white/20 transition-colors"></div>
                <div className="relative z-10 flex items-center justify-between mb-4 text-white">
                    <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                    </div>
                </div>
                <div className="relative z-10 text-white">
                    <div className="text-3xl font-bold mb-1">{stats.activeStudents}</div>
                    <div className="text-sm font-medium text-white/80">Active Students</div>
                </div>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/*  Left: Tables  */}
            <div className="lg:col-span-2 flex flex-col gap-8">
                {/*  Recent Leads Table  */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                    <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
                        <h2 className="text-lg font-bold text-brand-dark">Recent Lead Requests</h2>
                        <button onClick={() => setActiveTab('leads')} className="text-sm font-semibold text-brand-primary hover:text-brand-secondary transition-colors">View All Leads</button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 text-xs uppercase text-slate-500 font-semibold border-b border-slate-100">
                                    <th className="py-3 px-6">Prospect Info</th>
                                    <th className="py-3 px-6">Interest</th>
                                    <th className="py-3 px-6">Status</th>
                                    <th className="py-3 px-6 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="text-sm">
                                {pendingLeads.length > 0 ? pendingLeads.map((lead) => (
                                    <tr key={lead._id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                                        <td className="py-3 px-6">
                                            <div className="font-bold text-brand-dark">{lead.student.name}</div>
                                            <div className="text-xs text-slate-500">{lead.student.mobile}</div>
                                        </td>
                                        <td className="py-3 px-6 font-medium text-slate-700">{lead.subject} {lead.studentClass ? `- ${lead.studentClass}` : ''}</td>
                                        <td className="py-3 px-6">
                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${lead.status === 'New' || lead.status === 'Pending' ? 'bg-blue-100 text-blue-700' : lead.status === 'Contacted' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                                                {lead.status}
                                            </span>
                                        </td>
                                        <td className="py-3 px-6 text-right">
                                            <button onClick={() => setActiveTab('leads')} className="bg-brand-primary text-white px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-emerald-700 transition-colors">Details</button>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="4" className="py-6 text-center text-slate-400">No recent leads found.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/*  Right: Activity Feed  */}
            <div className="flex flex-col gap-8">
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex-1">
                    <div className="px-6 py-5 border-b border-slate-100">
                        <h2 className="text-lg font-bold text-brand-dark">Recent Activity</h2>
                    </div>
                    <div className="p-6">
                        <div className="relative border-l-2 border-slate-100 ml-3 space-y-6">
                            {recentActivity.length > 0 ? recentActivity.map((activity) => (
                                <div key={activity._id} className="relative pl-5">
                                    <div className={`absolute -left-[9px] top-0.5 w-4 h-4 rounded-full ring-4 ring-white ${activity.type === 'success' ? 'bg-emerald-500' : activity.type === 'warning' ? 'bg-amber-500' : 'bg-brand-primary'}`}></div>
                                    <div className="text-xs text-slate-400 mb-0.5">{formatTimeAgo(activity.createdAt)}</div>
                                    <div className="text-sm font-bold text-brand-dark">{activity.title}</div>
                                    <div className="text-sm text-slate-600 mt-1">{activity.description}</div>
                                </div>
                            )) : (
                                <div className="text-center text-sm text-slate-400 py-4">No recent activity.</div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
  );
}
