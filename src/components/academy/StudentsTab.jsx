import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import axios from 'axios';
import { HeaderLeft, HeaderCenter, HeaderRight } from '../../context/HeaderContext';

export default function StudentsTab({ setActiveTab }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [locationFilter, setLocationFilter] = useState('All');
  const [selectedStudent, setSelectedStudent] = useState(null);

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const token = localStorage.getItem('token');
        const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5500';
        const API_URL = API_BASE.endsWith('/api') ? API_BASE : `${API_BASE}/api`;
        const res = await axios.get(`${API_URL}/connections/teacher`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.data.success) {
          // Filter for only enrolled/converted students
          const enrolled = res.data.data.filter(s => s.status === 'Active' || s.status === 'Completed');
          setStudents(enrolled);
        }
      } catch (error) {
        console.error('Error fetching students:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, []);

  // Helper to get initials
  const getInitials = (name) => {
    if (!name) return 'ST';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const filteredStudents = students.filter(student => {
    const matchesSearch = student.student?.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          student.subject?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'All' || student.status === statusFilter;
    const matchesLocation = locationFilter === 'All' || (student.student?.profile?.city || student.student?.profile?.address || 'Not Specified') === locationFilter;
    
    let matchesDate = true;
    if (startDate || endDate) {
        const lDate = new Date(student.createdAt);
        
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

    return matchesSearch && matchesStatus && matchesLocation && matchesDate;
  });

  const uniqueLocations = ['All', ...new Set(students.map(s => s.student?.profile?.city || s.student?.profile?.address || 'Not Specified'))].sort();

  const handleExport = () => {
    if (filteredStudents.length === 0) return;
    
    // Define CSV Headers
    const headers = ['Student Name', 'Mobile', 'Email', 'Program', 'Status', 'Enrolled Date'];
    
    // Map data to rows
    const rows = filteredStudents.map(student => [
      `"${student.student?.name || ''}"`,
      `"${student.student?.mobile || ''}"`,
      `"${student.student?.email || ''}"`,
      `"${student.subject || ''} ${student.studentClass ? `(${student.studentClass})` : ''}"`,
      `"${student.status || ''}"`,
      `"${new Date(student.createdAt).toLocaleDateString()}"`
    ]);
    
    // Combine headers and rows
    const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    
    // Create Blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Students_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDeleteStudent = async (studentId) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
        setStudents(students.filter(s => s._id !== studentId));
        try {
            const token = localStorage.getItem('token');
            const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5500';
            const API_URL = API_BASE.endsWith('/api') ? API_BASE : `${API_BASE}/api`;
            await axios.delete(`${API_URL}/connections/${studentId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
        } catch (error) {
            console.error('Error deleting student:', error);
        }
    }
  };

  return (
    <div className="tab-content active">
        <div className="w-full space-y-6 animate-fade-in p-1">
            <HeaderLeft>
                <h1 className="text-xl sm:text-2xl font-bold text-brand-dark hidden lg:block">Enrolled Students ({filteredStudents.length})</h1>
            </HeaderLeft>
            
            <HeaderCenter>
                <div className="flex flex-wrap items-center gap-2 lg:gap-4 w-full">
                    <div className="relative w-full max-w-sm shrink-0">
                        <input 
                            type="text"
                            placeholder="Search student or program..."
                            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 focus:border-brand-primary outline-none text-xs font-bold text-slate-700 bg-slate-50 focus:bg-white transition-all"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        <svg className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                    </div>
                </div>
            </HeaderCenter>

            <HeaderRight>
                <button 
                    onClick={handleExport}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors shadow-[0_4px_15px_rgba(39,103,56,0.2)] whitespace-nowrap shrink-0"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3M3 17V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                    </svg>
                    Export Excel
                </button>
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
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col">
            
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50 text-xs uppercase text-slate-500 font-semibold border-b border-slate-100">
                            <th className="py-4 px-6">Student</th>
                            <th className="py-4 px-6">Contact No</th>
                            <th className="py-4 px-6">Program</th>
                            <th className="py-4 px-6">Status</th>
                            <th className="py-4 px-6">Enrolled Date</th>
                            <th className="py-4 px-6 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="text-sm">
                        {loading ? (
                            <tr>
                                <td colSpan="5" className="py-12 text-center">
                                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-brand-primary border-t-transparent"></div>
                                </td>
                            </tr>
                        ) : filteredStudents.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="py-12 text-center text-slate-500">
                                    No students found matching your criteria.
                                </td>
                            </tr>
                        ) : (
                            filteredStudents.map(student => (
                                <tr key={student._id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors group">
                                    <td className="py-4 px-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-600 font-bold text-sm flex items-center justify-center shrink-0">
                                                {getInitials(student.student?.name)}
                                            </div>
                                            <div>
                                                <div className="font-bold text-brand-dark">{student.student?.name || 'Student'}</div>
                                                <div className="text-xs text-slate-500">{student.student?.email || 'No email info'}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-4 px-6 font-medium text-slate-700">{student.student?.mobile || 'No contact info'}</td>
                                    <td className="py-4 px-6">
                                        <div className="font-medium text-slate-700">{student.subject}</div>
                                        {student.studentClass && <div className="text-xs text-slate-500">{student.studentClass}</div>}
                                    </td>
                                    <td className="py-4 px-6">
                                        <span className={`text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wide ${student.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'}`}>
                                            {student.status}
                                        </span>
                                    </td>
                                    <td className="py-4 px-6 text-slate-500 font-medium">
                                        {new Date(student.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                    </td>
                                    <td className="py-4 px-6 text-right flex items-center justify-end gap-2">
                                        <button onClick={() => setSelectedStudent(student)} className="text-brand-primary hover:text-emerald-800 hover:bg-emerald-50 p-2 rounded-lg transition-colors inline-flex items-center justify-center" title="View Student Profile">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                            </svg>
                                        </button>
                                        <button onClick={() => handleDeleteStudent(student._id)} className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition-colors inline-flex items-center justify-center" title="Delete Student">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                            </svg>
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>

        {/* Student Details Modal */}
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
                            <span className="text-slate-400">Mobile:</span>
                            <span className="font-bold text-slate-800">{selectedStudent.student?.mobile || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between py-1 border-b border-slate-50">
                            <span className="text-slate-400">Status:</span>
                            <span className="font-bold text-[#276738]">{selectedStudent.status || 'Active'}</span>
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
    </div>
  );
}
