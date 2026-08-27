import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { HeaderLeft, HeaderRight } from '../../../context/HeaderContext';

export default function ReportsTab({ setActiveTab }) {
  const [rawData, setRawData] = useState({ totalInquiries: 0, enrolled: null });
  const [timeFilter, setTimeFilter] = useState('month');
  const [data, setData] = useState({
    totalAdmissions: 0,
    conversionRate: 0,
    trends: [] 
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem('token');
        const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5500';
        const API_URL = API_BASE.endsWith('/api') ? API_BASE : `${API_BASE}/api`;
        const res = await axios.get(`${API_URL}/connections/teacher`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (res.data.success) {
          const connections = res.data.data;
          const enrolled = connections.filter(s => s.status === 'Active' || s.status === 'Completed');
          setRawData({ totalInquiries: connections.length, enrolled });
        }
      } catch (error) {
        console.error('Error fetching reports data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  useEffect(() => {
    if (!rawData.enrolled) return;
    
    const totalAdmissions = rawData.enrolled.length;
    const conversionRate = rawData.totalInquiries > 0 ? Math.round((totalAdmissions / rawData.totalInquiries) * 100) : 0;
    
    let buckets = [];
    const now = new Date();

    if (timeFilter === 'day') {
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            buckets.push({
                label: d.toLocaleDateString('default', { month: 'short', day: 'numeric' }),
                dateStr: d.toDateString(),
                count: 0
            });
        }
        rawData.enrolled.forEach(student => {
            const sd = new Date(student.createdAt).toDateString();
            const b = buckets.find(bk => bk.dateStr === sd);
            if (b) b.count++;
        });
    } else if (timeFilter === 'week') {
        for (let i = 6; i >= 0; i--) {
            buckets.push({
                label: i === 0 ? 'This Wk' : `W-${i}`,
                weekIndex: i,
                count: 0
            });
        }
        const currentDay = now.getDay();
        const startOfThisWeek = new Date(now);
        startOfThisWeek.setDate(now.getDate() - currentDay);
        startOfThisWeek.setHours(0,0,0,0);

        rawData.enrolled.forEach(student => {
            const sd = new Date(student.createdAt);
            const diffTime = startOfThisWeek.getTime() - sd.getTime();
            if (diffTime <= 0) {
                const b = buckets.find(bk => bk.weekIndex === 0);
                if (b) b.count++;
            } else {
                const weeksAgo = Math.ceil(diffTime / (1000 * 60 * 60 * 24 * 7));
                if (weeksAgo <= 6) {
                    const b = buckets.find(bk => bk.weekIndex === weeksAgo);
                    if (b) b.count++;
                }
            }
        });
    } else if (timeFilter === 'month') {
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setMonth(d.getMonth() - i);
            buckets.push({
                label: d.toLocaleString('default', { month: 'short' }),
                month: d.getMonth(),
                year: d.getFullYear(),
                count: 0
            });
        }
        rawData.enrolled.forEach(student => {
            const sd = new Date(student.createdAt);
            const b = buckets.find(bk => bk.month === sd.getMonth() && bk.year === sd.getFullYear());
            if (b) b.count++;
        });
    } else if (timeFilter === 'year') {
        for (let i = 4; i >= 0; i--) {
            const d = new Date();
            d.setFullYear(d.getFullYear() - i);
            buckets.push({
                label: d.getFullYear().toString(),
                year: d.getFullYear(),
                count: 0
            });
        }
        rawData.enrolled.forEach(student => {
            const sd = new Date(student.createdAt);
            const b = buckets.find(bk => bk.year === sd.getFullYear());
            if (b) b.count++;
        });
    }

    const maxCount = Math.max(...buckets.map(b => b.count), 1);
    const trends = buckets.map(b => ({
        label: b.label,
        count: b.count,
        percentage: (b.count / maxCount) * 100
    }));
    
    setData({
        totalAdmissions,
        conversionRate,
        trends
    });
  }, [rawData, timeFilter]);

  return (
    <div className="tab-content active">
      <HeaderLeft>
          <h1 className="text-xl sm:text-2xl font-bold text-brand-dark hidden lg:block">Reports</h1>
      </HeaderLeft>
      <HeaderRight>
          <button className="text-sm font-semibold text-brand-primary border border-brand-primary px-4 py-2 rounded-xl hover:bg-brand-primary hover:text-white transition-colors whitespace-nowrap shadow-sm bg-white" onClick={() => window.print()}>Download PDF</button>
      </HeaderRight>
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-brand-primary border-t-transparent"></div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
              <h3 className="font-bold text-brand-dark text-lg mb-2">Total Admissions</h3>
              <div className="text-4xl font-black text-brand-primary mb-2">{data.totalAdmissions}</div>
              <p className="text-sm text-slate-500">All Time</p>
            </div>
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
              <h3 className="font-bold text-brand-dark text-lg mb-2">Conversion Rate</h3>
              <div className="text-4xl font-black text-indigo-600 mb-2">{data.conversionRate}%</div>
              <p className="text-sm text-slate-500">Of total inquiries</p>
            </div>
          </div>

          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
              <h3 className="font-bold text-brand-dark text-lg">Student Enrollment Trends</h3>
              <div className="flex gap-2">
                <select 
                  value={timeFilter} 
                  onChange={(e) => setTimeFilter(e.target.value)}
                  className="text-sm font-semibold text-slate-700 border border-slate-200 px-3 py-1.5 rounded outline-none focus:border-brand-primary"
                >
                  <option value="day">Daily (Last 7 Days)</option>
                  <option value="week">Weekly (Last 7 Weeks)</option>
                  <option value="month">Monthly (Last 7 Months)</option>
                  <option value="year">Yearly (Last 5 Years)</option>
                </select>
              </div>
            </div>
            <div className="flex items-end justify-between h-48 mt-4 border-b border-slate-200 pb-2">
              {data.trends.map((trend, index) => (
                <div key={index} className="w-[8%] bg-emerald-400 rounded-t-sm transition-all duration-500 hover:bg-brand-primary relative group" style={{ height: `${Math.max(trend.percentage, 5)}%` }}>
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                    {trend.count}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-between text-[10px] text-slate-500 mt-3 font-semibold uppercase">
              {data.trends.map((trend, index) => (
                <span key={index}>{trend.label}</span>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
