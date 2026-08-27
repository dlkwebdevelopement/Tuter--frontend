import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import { HeaderLeft, HeaderCenter, HeaderRight } from '../../context/HeaderContext';
import toast from 'react-hot-toast';

const STAGES = [
    { key: 'Pending', label: 'New Leads' },
    { key: 'Contacted', label: 'Contacted / Discussion' },
    { key: 'Demo', label: 'Demo Scheduled' },
    { key: 'Active', label: 'Converted / Active' }
];

export default function LeadsTab({ setActiveTab }) {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [locationFilter, setLocationFilter] = useState('All');
  
  const [selectedLead, setSelectedLead] = useState(null);
  const [notesMap, setNotesMap] = useState({});
  const [newNote, setNewNote] = useState('');
  const [showProfileAlert, setShowProfileAlert] = useState(false);
  const { user } = useAuth(); // Import useAuth to get user context

  // Profile strength calculation
  const getProfileStrength = () => {
      let filled = 0;
      let total = 8;
      if (user?.name) filled++;
      if (user?.mobile) filled++;
      if (user?.profile?.description) filled++;
      if (user?.profile?.established) filled++;
      if (user?.profile?.location) filled++;
      if (user?.profile?.sportsCategories?.length > 0) filled++;
      if (user?.profile?.coachingTypes?.length > 0) filled++;
      if (user?.profile?.sportsDetails?.length > 0) filled++;
      return Math.round((filled / total) * 100);
  };

  const handleLeadInteraction = () => {
      const strength = getProfileStrength();
      if (strength < 85) {
          setShowProfileAlert(true);
          return false;
      }
      return true;
  };

  useEffect(() => {
    const fetchLeads = async () => {
      try {
        const token = localStorage.getItem('token');
        const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5500';
        const API_URL = API_BASE.endsWith('/api') ? API_BASE : `${API_BASE}/api`;
        const res = await axios.get(`${API_URL}/connections/teacher`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.data.success) {
          const activeLeads = res.data.data.filter(l => l.status !== 'Active' && l.status !== 'Completed' && l.status !== 'Converted');
          setLeads(activeLeads);
        }
      } catch (error) {
        console.error('Error fetching leads:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchLeads();
  }, []);

  const handleStatusUpdate = async (leadId, newStatus) => {
    if (!handleLeadInteraction()) return;
    
    try {
      const token = localStorage.getItem('token');
      const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5500';
      const API_URL = API_BASE.endsWith('/api') ? API_BASE : `${API_BASE}/api`;
      const res = await axios.put(`${API_URL}/connections/${leadId}/status`, { status: newStatus }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setLeads(leads.map(l => l._id === leadId ? { ...l, status: newStatus } : l));
        toast.success(`Updated lead status to ${newStatus}!`);
        if (selectedLead && selectedLead._id === leadId) {
            setSelectedLead({ ...selectedLead, status: newStatus });
        }
      } else {
        toast.error('Failed to update status');
      }
    } catch (err) {
      console.error(err);
      toast.error('Network error updating status');
    }
  };

  const handleAddNote = (e) => {
      e.preventDefault();
      if (!newNote.trim() || !selectedLead) return;

      const noteText = newNote.trim();
      setNotesMap(prev => ({
          ...prev,
          [selectedLead._id]: [...(prev[selectedLead._id] || []), noteText]
      }));

      setNewNote('');
      toast.success('Note added to lead!');
  };

  const filteredLeads = leads.filter(lead => {
    const matchesSearch = (lead.student?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (lead.subject || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLocation = locationFilter === 'All' || (lead.student?.profile?.city || lead.student?.profile?.address || 'Not Specified') === locationFilter;
    
    let matchesStatus = true;
    if (statusFilter !== 'All Statuses') {
        if (statusFilter === 'New' && lead.status !== 'Pending') matchesStatus = false;
        else if (statusFilter === 'Follow Up' && lead.status !== 'Contacted') matchesStatus = false;
        else if (statusFilter === 'Closed' && lead.status !== 'Closed') matchesStatus = false;
        else if (statusFilter !== 'New' && statusFilter !== 'Follow Up' && statusFilter !== 'Closed' && lead.status !== statusFilter) matchesStatus = false;
    }
    
    let matchesDate = true;
    if (startDate || endDate) {
        const lDate = new Date(lead.createdAt);
        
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

  const uniqueLocations = ['All', ...new Set(leads.map(l => l.student?.profile?.city || l.student?.profile?.address || 'Not Specified'))].sort();

  const handleExport = () => {
    if (filteredLeads.length === 0) return;
    
    // Define CSV Headers
    const headers = ['Lead Name', 'Mobile', 'Email', 'Enquiry Type', 'Status', 'Date Added'];
    
    // Map data to rows
    const rows = filteredLeads.map(lead => [
      `"${lead.student?.name || ''}"`,
      `"${lead.student?.mobile || ''}"`,
      `"${lead.student?.email || ''}"`,
      `"${lead.subject || ''} ${lead.studentClass ? `(${lead.studentClass})` : ''}"`,
      `"${lead.status || ''}"`,
      `"${new Date(lead.createdAt).toLocaleDateString()}"`
    ]);
    
    // Combine headers and rows
    const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    
    // Create Blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Leads_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDeleteLead = async (leadId) => {
    if (window.confirm('Are you sure you want to delete this lead?')) {
        setLeads(leads.filter(l => l._id !== leadId));
        try {
            const token = localStorage.getItem('token');
            const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5500';
            const API_URL = API_BASE.endsWith('/api') ? API_BASE : `${API_BASE}/api`;
            await axios.delete(`${API_URL}/connections/${leadId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
        } catch (error) {
            console.error('Error deleting lead:', error);
        }
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Pending':
        return <span className="bg-blue-100 text-blue-700 text-[10px] font-bold px-2.5 py-1 rounded-md uppercase">New Request</span>;
      case 'Contacted':
        return <span className="bg-amber-100 text-amber-700 text-[10px] font-bold px-2.5 py-1 rounded-md uppercase">Follow Up</span>;
      case 'Active':
      case 'Completed':
        return <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2.5 py-1 rounded-md uppercase">Converted</span>;
      default:
        return <span className="bg-slate-100 text-slate-700 text-[10px] font-bold px-2.5 py-1 rounded-md uppercase">{status}</span>;
    }
  };

  return (
    <div className="tab-content active">
        <div className="w-full space-y-6 animate-fade-in p-1">
            <HeaderLeft>
                <h1 className="text-xl sm:text-2xl font-bold text-brand-dark hidden lg:block">Lead Pipeline</h1>
            </HeaderLeft>

            <HeaderCenter>
                <div className="flex flex-wrap items-center gap-2 lg:gap-4 w-full">
                    <div className="relative w-full max-w-sm shrink-0">
                        <input 
                            type="text"
                            placeholder="Search..."
                            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 focus:border-brand-primary outline-none text-xs font-bold text-slate-700 bg-slate-50 focus:bg-white transition-all"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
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
                <option value="All Statuses">All Statuses ({filteredLeads.length})</option>
                <option value="New">New Request</option>
                <option value="Follow Up">Follow Up</option>
                <option value="Closed">Closed</option>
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

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50 text-xs uppercase text-slate-500 font-semibold border-b border-slate-100">
                            <th className="py-4 px-6">Lead Details</th>
                            <th className="py-4 px-6">Contact No</th>
                            <th className="py-4 px-6">Enquiry Type</th>
                            <th className="py-4 px-6">Status</th>
                            <th className="py-4 px-6">Date Added</th>
                            <th className="py-4 px-6 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="text-sm">
                        {loading ? (
                           <tr>
                               <td colSpan="5" className="py-8 text-center text-slate-500">Loading leads...</td>
                           </tr>
                        ) : filteredLeads.length === 0 ? (
                           <tr>
                               <td colSpan="5" className="py-8 text-center text-slate-500">No leads found.</td>
                           </tr>
                        ) : (
                          filteredLeads.map(lead => (
                            <tr key={lead._id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                                <td className="py-4 px-6">
                                    <div className="font-bold text-brand-dark">{lead.student.name}</div>
                                    <div className="text-xs text-slate-500">{lead.student.email}</div>
                                </td>
                                <td className="py-4 px-6 font-medium text-slate-700">{lead.student.mobile}</td>
                                <td className="py-4 px-6 font-medium text-slate-700">{lead.subject} ({lead.studentClass})</td>
                                <td className="py-4 px-6">
                                    {getStatusBadge(lead.status)}
                                </td>
                                <td className="py-4 px-6 text-slate-500">
                                    {new Date(lead.createdAt).toLocaleDateString()}
                                </td>
                                <td className="py-4 px-6 text-right flex items-center justify-end gap-3">
                                    {lead.status === 'Pending' && (
                                      <button onClick={() => handleStatusUpdate(lead._id, 'Contacted')} className="text-indigo-600 hover:text-indigo-800 font-semibold text-sm">Mark Contacted</button>
                                    )}
                                    {lead.status === 'Contacted' && (
                                      <button onClick={() => handleStatusUpdate(lead._id, 'Active')} className="text-emerald-600 hover:text-emerald-800 font-semibold text-sm">Mark Converted</button>
                                    )}
                                    {(lead.status === 'Active' || lead.status === 'Completed') && (
                                      <span className="text-slate-400 cursor-not-allowed font-semibold text-sm">Converted</span>
                                    )}
                                    <button onClick={() => setSelectedLead(lead)} className="text-brand-primary hover:text-emerald-800 hover:bg-emerald-50 p-2 rounded-lg transition-colors inline-flex items-center justify-center" title="View Lead Details">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                        </svg>
                                    </button>
                                    <button onClick={() => handleDeleteLead(lead._id)} className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition-colors inline-flex items-center justify-center" title="Delete Lead">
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

            {/* Lead Details Modal / Drawer */}
            {selectedLead && createPortal(
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex justify-end animate-fade-in" onClick={() => setSelectedLead(null)}>
                    <div 
                        className="bg-white w-full max-w-md h-full shadow-2xl overflow-y-auto p-6 flex flex-col justify-between animate-slide-left"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div>
                            {/* Modal Header */}
                            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
                                <div>
                                    <h2 className="text-xl font-extrabold text-slate-800">{selectedLead.student?.name}</h2>
                                    <p className="text-xs text-slate-400 font-medium">{selectedLead.studentClass}</p>
                                </div>
                                <button 
                                    onClick={() => setSelectedLead(null)}
                                    className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 flex items-center justify-center transition-colors"
                                >
                                    ✕
                                </button>
                            </div>

                            {/* Lead Information */}
                            <div className="space-y-4 mb-6">
                                <div className="bg-slate-50 p-4 rounded-xl space-y-2 border border-slate-100">
                                    <div className="flex justify-between text-xs">
                                        <span className="text-slate-400 font-medium">Subject:</span>
                                        <span className="font-extrabold text-slate-800">{selectedLead.subject}</span>
                                    </div>
                                    <div className="flex justify-between text-xs">
                                        <span className="text-slate-400 font-medium">Student Class:</span>
                                        <span className="font-extrabold text-slate-800">{selectedLead.studentClass}</span>
                                    </div>
                                    <div className="flex justify-between text-xs">
                                        <span className="text-slate-400 font-medium">Email / Contact:</span>
                                        <span className="font-extrabold text-brand-primary">{selectedLead.student?.email} &bull; {selectedLead.student?.mobile}</span>
                                    </div>
                                    <div className="flex justify-between text-xs">
                                        <span className="text-slate-400 font-medium">Created Date:</span>
                                        <span className="font-extrabold text-slate-800">{new Date(selectedLead.createdAt).toLocaleDateString()}</span>
                                    </div>
                                </div>

                                {/* Move Stage Selector */}
                                <div>
                                    <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">Update Backend Stage</label>
                                    <div className="grid grid-cols-2 gap-2">
                                        {STAGES.map(s => (
                                            <button 
                                                key={s.key}
                                                onClick={() => handleStatusUpdate(selectedLead._id, s.key)}
                                                className={`py-2 px-3 rounded-xl font-bold text-xs border transition-all text-center ${selectedLead.status === s.key ? 'bg-brand-primary text-white border-brand-primary shadow-sm' : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-brand-primary'}`}
                                            >
                                                {s.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Notes Section */}
                                <div className="pt-4 border-t border-slate-100">
                                    <h4 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-3">Notes & Communication</h4>
                                    
                                    <div className="space-y-2 mb-4 max-h-40 overflow-y-auto">
                                        {(!notesMap[selectedLead._id] || notesMap[selectedLead._id].length === 0) ? (
                                            <p className="text-xs text-slate-400 font-medium italic">No notes added yet.</p>
                                        ) : (
                                            notesMap[selectedLead._id].map((n, i) => (
                                                <div key={i} className="bg-emerald-50/60 text-slate-700 text-xs p-3 rounded-xl border border-emerald-100 font-medium leading-relaxed">
                                                    {n}
                                                </div>
                                            ))
                                        )}
                                    </div>

                                    <form onSubmit={handleAddNote} className="flex gap-2">
                                        <input 
                                            type="text"
                                            placeholder="Add a note..."
                                            value={newNote}
                                            onChange={(e) => setNewNote(e.target.value)}
                                            className="flex-1 px-3 py-2 text-xs font-medium border border-slate-200 rounded-xl outline-none focus:border-brand-primary"
                                        />
                                        <button type="submit" className="px-3 py-2 bg-brand-primary text-white text-xs font-bold rounded-xl hover:bg-emerald-700 transition-colors">
                                            Add
                                        </button>
                                    </form>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>,
                document.body
            )}
            {showProfileAlert && createPortal(
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden text-center p-6">
                        <div className="w-16 h-16 bg-amber-100 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-4">
                            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-bold text-slate-800 mb-2">Profile Needs Attention</h3>
                        <p className="text-slate-600 mb-6">
                            Your academy profile progress must be above 85% to interact with student leads. This ensures trust and quality on our platform.
                        </p>
                        <div className="flex gap-3 justify-center">
                            <button onClick={() => setShowProfileAlert(false)} className="px-5 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200 transition-colors">
                                Cancel
                            </button>
                            <button onClick={() => { setShowProfileAlert(false); setActiveTab('profile'); }} className="px-5 py-2.5 bg-[#276738] text-white font-bold rounded-xl hover:bg-[#1e522b] transition-colors shadow-sm">
                                Complete Profile
                            </button>
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </div>
    </div>
  );
}
