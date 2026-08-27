import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { MapPin } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { HeaderLeft, HeaderCenter, HeaderRight } from '../../../context/HeaderContext';
import toast from 'react-hot-toast';

export default function StudentsTab() {
    const { token } = useAuth();
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [performanceFilter, setPerformanceFilter] = useState('All');
    const [statusFilter, setStatusFilter] = useState('All');
    const [locationFilter, setLocationFilter] = useState('All');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [selectedStudent, setSelectedStudent] = useState(null);

    const fetchStudents = async () => {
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
                // Only show active or completed students in the My Students tab
                const activeStudents = data.data.filter(s => s.status === 'Active' || s.status === 'Completed').map(s => ({
                    ...s,
                    location: s.student?.profile?.city || s.student?.profile?.address || 'Not Specified'
                }));
                setStudents(activeStudents);
            }
        } catch (error) {
            console.error('Failed to fetch students:', error);
            toast.error('Failed to load active students');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStudents();
    }, [token]);

    const handleUpdatePerformance = async (id, newPerformance) => {
        try {
            const res = await fetch(`http://localhost:5500/api/connections/${id}/performance`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ performance: newPerformance })
            });
            const data = await res.json();
            if (data.success) {
                setStudents(prev => prev.map(s => s._id === id ? { ...s, performance: newPerformance } : s));
                toast.success('Student performance updated!');
            } else {
                toast.error(data.message || 'Failed to update performance');
            }
        } catch (error) {
            toast.error('Network error updating performance');
        }
    };

    const handleDeleteStudent = async (studentId) => {
        if (window.confirm('Are you sure you want to delete this student?')) {
            setStudents(students.filter(s => s._id !== studentId));
            try {
                await fetch(`http://localhost:5500/api/connections/${studentId}`, {
                    method: 'DELETE',
                    headers: { 'Authorization': `Bearer ${token}` }
                });
            } catch (error) {
                console.error('Error deleting student:', error);
            }
        }
    };

    const filteredStudents = students.filter(item => {
        const studentName = item.student?.name || '';
        const subject = item.subject || '';
        const matchesSearch = studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              subject.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesPerformance = performanceFilter === 'All' || item.performance === performanceFilter;
        const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
        const matchesLocation = locationFilter === 'All' || item.location === locationFilter;
        
        let matchesDate = true;
        if (startDate || endDate) {
            const lDate = new Date(item.createdAt);
            
            const startStr = startDate || endDate;
            const endStr = endDate || startDate;
            
            const [sYear, sMonth, sDay] = startStr.split('-');
            const targetStart = new Date(sYear, sMonth - 1, sDay, 0, 0, 0, 0);
            
            const [eYear, eMonth, eDay] = endStr.split('-');
            const targetEnd = new Date(eYear, eMonth - 1, eDay, 23, 59, 59, 999);
            
            if (lDate < targetStart || lDate > targetEnd) {
                matchesDate = false;
            }
        }

        return matchesSearch && matchesPerformance && matchesStatus && matchesLocation && matchesDate;
    });

    const uniqueLocations = ['All', ...new Set(students.map(s => s.location))].sort();

    const handleExport = () => {
        if (filteredStudents.length === 0) {
            toast.error('No students to export');
            return;
        }
        
        const headers = ['Student Name', 'Mobile', 'Email', 'Subject', 'Status', 'Performance', 'Enrolled Date'];
        
        const rows = filteredStudents.map(connection => [
            `"${connection.student?.name || ''}"`,
            `"${connection.student?.mobile || ''}"`,
            `"${connection.student?.email || ''}"`,
            `"${connection.subject || ''} ${connection.studentClass ? `(${connection.studentClass})` : ''}"`,
            `"${connection.status || 'Active'}"`,
            `"${connection.performance || 'Good'}"`,
            `"${new Date(connection.createdAt).toLocaleDateString()}"`
        ]);
        
        const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `Students_Export_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="w-full space-y-5 animate-fade-in p-1">
            
            <HeaderLeft>
                <h1 className="text-xl sm:text-2xl font-bold text-brand-dark hidden lg:block">Student Management</h1>
            </HeaderLeft>

            <HeaderCenter>
                <div className="flex flex-wrap items-center gap-2 lg:gap-4 w-full">
                    <div className="relative w-full max-w-sm shrink-0">
                        <input 
                            type="text"
                            placeholder="Search students..."
                            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 focus:border-[#276738] outline-none text-xs font-bold text-slate-700 bg-slate-50 focus:bg-white transition-all"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <svg className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                    </div>
                </div>
            </HeaderCenter>

            <HeaderRight>
                <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-extrabold text-[#276738] bg-emerald-50 px-3 py-2 rounded-xl border border-emerald-200/60 hidden sm:block whitespace-nowrap">
                        {students.length} Enrolled
                    </span>
                    <button 
                        onClick={handleExport}
                        className="bg-[#276738] hover:bg-[#1e522a] text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors shadow-[0_4px_15px_rgba(39,103,56,0.2)] whitespace-nowrap shrink-0"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3M3 17V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                        </svg>
                        Export Excel
                    </button>
                </div>
            </HeaderRight>

            {/* Table Filters */}
            <div className="px-1 mb-4 flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 bg-white rounded-xl px-3 py-2 border border-slate-200 shrink-0 shadow-sm">
                    <span className="text-xs font-bold text-slate-500">From</span>
                    <input 
                        type="date" 
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="bg-transparent border-none outline-none text-xs font-semibold text-slate-700 w-24"
                    />
                    <span className="text-xs font-bold text-slate-500 ml-1">To</span>
                    <input 
                        type="date" 
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="bg-transparent border-none outline-none text-xs font-semibold text-slate-700 w-24"
                    />
                </div>

                <select 
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-white outline-none focus:border-brand-primary shrink-0 shadow-sm"
                >
                    <option value="All">All Statuses</option>
                    <option value="Active">Active</option>
                    <option value="Completed">Completed</option>
                </select>

                <select 
                    value={locationFilter}
                    onChange={(e) => setLocationFilter(e.target.value)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-white outline-none focus:border-brand-primary shrink-0 shadow-sm"
                >
                    {uniqueLocations.map(loc => (
                        <option key={loc} value={loc}>{loc === 'All' ? 'All Locations' : loc}</option>
                    ))}
                </select>

                <select 
                    value={performanceFilter}
                    onChange={(e) => setPerformanceFilter(e.target.value)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-white outline-none focus:border-brand-primary shrink-0 shadow-sm"
                >
                    <option value="All">All Performance</option>
                    <option value="Excellent">Excellent</option>
                    <option value="Good">Good</option>
                    <option value="Average">Average</option>
                    <option value="Needs Improvement">Needs Improvement</option>
                </select>
            </div>

            {/* Students Table */}
            <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgba(39,103,56,0.08)] border border-slate-100 overflow-hidden">
                <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <div>
                        <h2 className="text-base font-extrabold text-slate-800 uppercase tracking-wider">My Students</h2>
                        <p className="text-xs text-slate-400 font-medium mt-0.5">Manage enrolled student performance and progress reports</p>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    {loading ? (
                        <div className="p-12 text-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#276738] mx-auto mb-2"></div>
                            <p className="text-xs font-bold text-slate-400">Loading student records...</p>
                        </div>
                    ) : filteredStudents.length === 0 ? (
                        <div className="p-12 text-center">
                            <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-3 text-[#276738]">
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                            </div>
                            <h3 className="text-sm font-bold text-slate-800">No Students Found</h3>
                            <p className="text-xs text-slate-400 mt-1">Accept student leads from Overview or Lead Pipeline to see enrolled students here.</p>
                        </div>
                    ) : (
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-white text-[10px] uppercase tracking-widest text-slate-400 font-extrabold border-b border-slate-100">
                                    <th className="py-4 px-6">Student Info</th>
                                    <th className="py-4 px-6">Subject</th>
                                    <th className="py-4 px-6">Status</th>
                                    <th className="py-4 px-6">Performance</th>
                                    <th className="py-4 px-6 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="text-sm divide-y divide-slate-100">
                                {filteredStudents.map((connection) => (
                                    <tr key={connection._id} className="hover:bg-slate-50/80 transition-colors group">
                                        <td className="py-4 px-6">
                                            <div className="flex items-center gap-3">
                                                {connection.student?.profile?.photo ? (
                                                    <img src={`http://localhost:5500${connection.student.profile.photo}`} alt={connection.student.name} className="w-10 h-10 rounded-full object-cover border border-slate-100 shadow-sm" />
                                                ) : (
                                                    <div className="w-10 h-10 bg-emerald-50 rounded-full flex items-center justify-center font-extrabold text-[#276738] text-sm shrink-0 border border-emerald-200/60 shadow-sm">
                                                        {connection.student?.name?.charAt(0) || 'S'}
                                                    </div>
                                                )}
                                                <div>
                                                    <div className="font-extrabold text-slate-800">{connection.student?.name || 'Enrolled Student'}</div>
                                                    <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mt-0.5">{connection.studentClass}</div>
                                                    <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-0.5">
                                                        <MapPin size={10} /> {connection.location}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-4 px-6 font-bold text-[#276738]">{connection.subject}</td>
                                        <td className="py-4 px-6">
                                            <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-md uppercase tracking-wider ${connection.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600'}`}>
                                                {connection.status || 'Active'}
                                            </span>
                                        </td>
                                        <td className="py-4 px-6">
                                            <select 
                                                value={connection.performance || 'Good'}
                                                onChange={(e) => handleUpdatePerformance(connection._id, e.target.value)}
                                                className={`text-[10px] font-extrabold px-3 py-1.5 rounded-lg uppercase tracking-wider appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-[#276738] transition-all ${
                                                    connection.performance === 'Excellent' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 
                                                    connection.performance === 'Good' ? 'bg-blue-50 text-blue-700 border border-blue-200' : 
                                                    connection.performance === 'Poor' ? 'bg-rose-50 text-rose-600 border border-rose-200' : 
                                                    'bg-amber-50 text-amber-700 border border-amber-200'
                                                }`}
                                            >
                                                <option value="Excellent">★ Excellent</option>
                                                <option value="Good">★ Good</option>
                                                <option value="Average">★ Average</option>
                                                <option value="Poor">★ Needs Attention</option>
                                            </select>
                                        </td>
                                        <td className="py-4 px-6 text-right flex items-center justify-end gap-2">
                                            <button 
                                                onClick={() => setSelectedStudent(connection)}
                                                className="text-[#276738] hover:text-[#1e522a] hover:bg-[#276738]/10 p-2 rounded-lg transition-colors inline-flex items-center justify-center" title="View Info"
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                </svg>
                                            </button>
                                            <button 
                                                onClick={() => handleDeleteStudent(connection._id)}
                                                className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 p-2 rounded-lg transition-colors inline-flex items-center justify-center" title="Delete Student"
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* Student Detail Modal */}
            {selectedStudent && createPortal(
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in" onClick={() => setSelectedStudent(null)}>
                    <div 
                        className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 animate-pop-in"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex justify-between items-start mb-4 pb-3 border-b border-slate-100">
                            <div>
                                <h3 className="text-lg font-extrabold text-slate-800">{selectedStudent.student?.name || 'Student Details'}</h3>
                                <p className="text-xs text-slate-400 font-medium">{selectedStudent.studentClass} • {selectedStudent.subject}</p>
                            </div>
                            <button onClick={() => setSelectedStudent(null)} className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 flex items-center justify-center">✕</button>
                        </div>

                        <div className="space-y-3 text-xs font-medium text-slate-600 mb-6">
                            <div className="flex justify-between py-1 border-b border-slate-50">
                                <span className="text-slate-400">Email:</span>
                                <span className="font-bold text-slate-800">{selectedStudent.student?.email || 'N/A'}</span>
                            </div>
                            <div className="flex justify-between py-1 border-b border-slate-50">
                                <span className="text-slate-400">Status:</span>
                                <span className="font-bold text-[#276738]">{selectedStudent.status || 'Active'}</span>
                            </div>
                            <div className="flex justify-between py-1 border-b border-slate-50">
                                <span className="text-slate-400">Current Performance:</span>
                                <span className="font-bold text-slate-800">{selectedStudent.performance || 'Good'}</span>
                            </div>
                            <div className="flex justify-between py-1 border-b border-slate-50">
                                <span className="text-slate-400">Enrolled On:</span>
                                <span className="font-bold text-slate-800">{new Date(selectedStudent.createdAt).toLocaleDateString()}</span>
                            </div>
                        </div>

                        <button 
                            onClick={() => setSelectedStudent(null)}
                            className="w-full py-2.5 bg-[#276738] text-white font-bold text-xs rounded-xl hover:bg-[#1e522a] transition-all"
                        >
                            Close
                        </button>
                    </div>
                </div>,
                document.body
            )}
        </div>
    );
}
