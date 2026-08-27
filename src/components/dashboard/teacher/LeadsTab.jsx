import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../../../context/AuthContext';
import { HeaderLeft, HeaderCenter, HeaderRight } from '../../../context/HeaderContext';
import toast from 'react-hot-toast';

const STAGES = [
    { key: 'Pending', label: 'New Leads', color: 'border-blue-500 text-blue-700 bg-blue-50' },
    { key: 'Contacted', label: 'Contacted / Discussion', color: 'border-amber-500 text-amber-700 bg-amber-50' },
    { key: 'Demo', label: 'Demo Scheduled', color: 'border-purple-500 text-purple-700 bg-purple-50' },
    { key: 'Active', label: 'Converted / Active', color: 'border-emerald-500 text-emerald-700 bg-emerald-50' }
];

export default function LeadsTab({ setActiveTab }) {
    const { token, user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [leads, setLeads] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedStageFilter, setSelectedStageFilter] = useState('All');
    const [locationFilter, setLocationFilter] = useState('All');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [selectedLead, setSelectedLead] = useState(null);
    const [notesMap, setNotesMap] = useState({});
    const [newNote, setNewNote] = useState('');
    const [showProfileAlert, setShowProfileAlert] = useState(false);

    // Profile strength calculation
    const getProfileStrength = () => {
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

    // Fetch original backend leads/connections
    useEffect(() => {
        const fetchLeads = async () => {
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
                    // Map backend connection objects
                    const activeOnly = data.data.filter(item => item.status !== 'Active' && item.status !== 'Completed' && item.status !== 'Converted');
                    const mapped = activeOnly.map(item => ({
                        id: item._id,
                        name: item.student?.name || 'Student Lead',
                        phone: item.student?.mobile || '+973 39000000',
                        email: item.student?.email || 'N/A',
                        class: item.studentClass || 'General Class',
                        subject: item.subject || 'Tuition',
                        mode: 'Online & Offline',
                        location: item.student?.profile?.city || item.student?.profile?.address || 'Manama',
                        fee: 'Standard Rate',
                        status: item.status || 'Pending',
                        date: new Date(item.createdAt || Date.now()).toLocaleDateString()
                    }));
                    setLeads(mapped);
                }
            } catch (err) {
                console.error('Error fetching leads from backend:', err);
                toast.error('Failed to load backend leads');
            } finally {
                setLoading(false);
            }
        };

        fetchLeads();
    }, [token]);

    // Move stage in backend database
    const moveLeadStage = async (leadId, nextStatus) => {
        if (!handleLeadInteraction()) return;

        try {
            const res = await fetch(`http://localhost:5500/api/connections/${leadId}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ status: nextStatus })
            });

            const data = await res.json();

            if (data.success) {
                setLeads(prev => prev.map(l => l.id === leadId ? { ...l, status: nextStatus } : l));
                const target = leads.find(l => l.id === leadId);
                toast.success(`Updated ${target?.name || 'Lead'} status to ${nextStatus}!`);

                if (selectedLead?.id === leadId) {
                    setSelectedLead(prev => prev ? { ...prev, status: nextStatus } : null);
                }
            } else {
                toast.error(data.message || 'Failed to update lead status');
            }
        } catch (err) {
            toast.error('Network error updating status');
        }
    };

    // Delete lead
    const handleDeleteLead = async (leadId) => {
        if (window.confirm('Are you sure you want to delete this lead?')) {
            setLeads(leads.filter(l => l.id !== leadId));
            try {
                await fetch(`http://localhost:5500/api/connections/${leadId}`, {
                    method: 'DELETE',
                    headers: { 'Authorization': `Bearer ${token}` }
                });
            } catch (error) {
                console.error('Error deleting lead:', error);
            }
        }
    };

    // Add local note to lead
    const handleAddNote = (e) => {
        e.preventDefault();
        if (!newNote.trim() || !selectedLead) return;

        const noteText = newNote.trim();
        setNotesMap(prev => ({
            ...prev,
            [selectedLead.id]: [...(prev[selectedLead.id] || []), noteText]
        }));

        setNewNote('');
        toast.success('Note added to lead!');
    };

    // Filter leads
    const filteredLeads = leads.filter(lead => {
        if (lead.status === 'Active' || lead.status === 'Completed' || lead.status === 'Converted') return false;
        const matchesSearch = lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              lead.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              lead.class.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStage = selectedStageFilter === 'All' || lead.status === selectedStageFilter;
        const matchesLocation = locationFilter === 'All' || lead.location === locationFilter;
        
        let matchesDate = true;
        if (startDate || endDate) {
            const lDate = new Date(lead.date);
            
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

        return matchesSearch && matchesStage && matchesLocation && matchesDate;
    });

    // Get unique locations from leads
    const uniqueLocations = ['All', ...new Set(leads.map(l => l.location || 'Manama'))].sort();

    const handleExport = () => {
        if (filteredLeads.length === 0) {
            toast.error('No leads to export');
            return;
        }
        
        const headers = ['Lead Name', 'Mobile', 'Email', 'Enquiry Type', 'Status', 'Date Added'];
        
        const rows = filteredLeads.map(lead => [
            `"${lead.name || ''}"`,
            `"${lead.phone || ''}"`,
            `"${lead.email || ''}"`,
            `"${lead.subject || ''} ${lead.class ? `(${lead.class})` : ''}"`,
            `"${lead.status || ''}"`,
            `"${lead.date || ''}"`
        ]);
        
        const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `Leads_Export_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="w-full space-y-6 animate-fade-in p-1">
            
            <HeaderLeft>
                <h1 className="text-xl sm:text-2xl font-bold text-brand-dark hidden lg:block">Lead Management</h1>
            </HeaderLeft>

            <HeaderCenter>
                <div className="flex flex-wrap items-center gap-2 lg:gap-4 w-full">
                    <div className="relative w-full max-w-sm shrink-0">
                        <input 
                            type="text"
                            placeholder="Search..."
                            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 focus:border-[#276738] outline-none text-xs font-bold text-slate-700 bg-slate-50 focus:bg-white transition-all"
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
                    className="bg-[#276738] hover:bg-[#1e522a] text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors shadow-[0_4px_15px_rgba(39,103,56,0.2)] whitespace-nowrap shrink-0"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3M3 17V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                    </svg>
                    Export Excel
                </button>
            </HeaderRight>

            {/* Content List */}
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
                    value={selectedStageFilter}
                    onChange={(e) => setSelectedStageFilter(e.target.value)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-white outline-none focus:border-brand-primary shrink-0 shadow-sm"
                >
                    <option value="All">All Stages ({filteredLeads.length})</option>
                    {STAGES.filter(s => s.key !== 'Active').map(s => (
                        <option key={s.key} value={s.key}>{s.label}</option>
                    ))}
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

            {/* Kanban Pipeline Columns */}
            {loading ? (
                <div className="p-12 text-center">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#276738] mx-auto mb-3"></div>
                    <p className="text-xs font-bold text-slate-400">Loading live leads from database...</p>
                </div>
            ) : (
                <div className="bg-white rounded-2xl shadow-[0_2px_15px_rgba(0,0,0,0.02)] border border-slate-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-100 text-[11px] uppercase tracking-widest text-slate-400 font-extrabold">
                                    <th className="py-4 px-6">Student Name</th>
                                    <th className="py-4 px-6">Subject</th>
                                    <th className="py-4 px-6">Contact</th>
                                    <th className="py-4 px-6">Date</th>
                                    <th className="py-4 px-6">Status</th>
                                    <th className="py-4 px-6 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-sm">
                                {filteredLeads.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="py-8 text-center text-slate-400 font-semibold">
                                            No leads found.
                                        </td>
                                    </tr>
                                ) : filteredLeads.map((lead) => (
                                    <tr key={lead.id} className="hover:bg-emerald-50/50 transition-colors">
                                        <td className="py-4 px-6 font-extrabold text-slate-800">{lead.name}</td>
                                        <td className="py-4 px-6 font-bold text-slate-600">{lead.subject}</td>
                                        <td className="py-4 px-6 text-slate-600 font-medium">{lead.phone}</td>
                                        <td className="py-4 px-6 text-slate-600 font-medium">{lead.date}</td>
                                        <td className="py-4 px-6">
                                            <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-md uppercase tracking-wider ${
                                                lead.status === 'Pending' || lead.status === 'New' ? 'bg-indigo-50 text-indigo-600' :
                                                lead.status === 'Contacted' ? 'bg-amber-50 text-amber-600' :
                                                lead.status === 'Demo' ? 'bg-purple-50 text-purple-600' :
                                                lead.status === 'Active' || lead.status === 'Converted' ? 'bg-emerald-50 text-emerald-600' :
                                                'bg-slate-100 text-slate-600'
                                            }`}>
                                                {lead.status === 'Pending' ? 'New' : lead.status === 'Demo' ? 'Demo Scheduled' : lead.status}
                                            </span>
                                        </td>
                                        <td className="py-4 px-6 text-right flex items-center justify-end gap-2">
                                            <button 
                                                onClick={() => {
                                                    if (handleLeadInteraction()) {
                                                        setSelectedLead(lead);
                                                    }
                                                }}
                                                className="text-[#276738] hover:text-[#1e522a] hover:bg-[#276738]/10 p-2 rounded-lg transition-colors inline-flex items-center justify-center" title="View Lead Details"
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                </svg>
                                            </button>
                                            <button 
                                                onClick={() => handleDeleteLead(lead.id)} 
                                                className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 p-2 rounded-lg transition-colors inline-flex items-center justify-center" title="Delete Lead"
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
                    </div>
                </div>
            )}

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
                                    <h2 className="text-xl font-extrabold text-slate-800">{selectedLead.name}</h2>
                                    <p className="text-xs text-slate-400 font-medium">{selectedLead.class}</p>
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
                                        <span className="font-extrabold text-slate-800">{selectedLead.class}</span>
                                    </div>
                                    <div className="flex justify-between text-xs">
                                        <span className="text-slate-400 font-medium">Email / Contact:</span>
                                        <span className="font-extrabold text-[#276738]">{selectedLead.email} &bull; {selectedLead.phone}</span>
                                    </div>
                                    <div className="flex justify-between text-xs">
                                        <span className="text-slate-400 font-medium">Created Date:</span>
                                        <span className="font-extrabold text-slate-800">{selectedLead.date}</span>
                                    </div>
                                </div>

                                {/* Move Stage Selector */}
                                <div>
                                    <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2">Update Backend Stage</label>
                                    <div className="grid grid-cols-2 gap-2">
                                        {STAGES.map(s => (
                                            <button 
                                                key={s.key}
                                                onClick={() => moveLeadStage(selectedLead.id, s.key)}
                                                className={`py-2 px-3 rounded-xl font-bold text-xs border transition-all text-center ${selectedLead.status === s.key ? 'bg-[#276738] text-white border-[#276738] shadow-sm' : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-[#276738]'}`}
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
                                        {(!notesMap[selectedLead.id] || notesMap[selectedLead.id].length === 0) ? (
                                            <p className="text-xs text-slate-400 font-medium italic">No notes added yet.</p>
                                        ) : (
                                            notesMap[selectedLead.id].map((n, i) => (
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
                                            className="flex-1 px-3 py-2 text-xs font-medium border border-slate-200 rounded-xl outline-none focus:border-[#276738]"
                                        />
                                        <button type="submit" className="px-3 py-2 bg-[#276738] text-white text-xs font-bold rounded-xl hover:bg-[#1e522a] transition-colors">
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

            {/* Profile Incomplete Alert Modal */}
            {showProfileAlert && createPortal(
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[60] flex items-center justify-center p-4 animate-fade-in">
                    <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl p-6 relative flex flex-col items-center text-center">
                        <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center text-amber-500 mb-4">
                            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                        </div>
                        <h3 className="text-lg font-extrabold text-slate-800 mb-2">Profile Incomplete</h3>
                        <p className="text-sm font-semibold text-slate-600 mb-6">
                            You must complete at least 90% of your profile settings to interact with student leads. Current strength: {getProfileStrength()}%.
                        </p>
                        <div className="flex gap-3 w-full">
                            <button onClick={() => setShowProfileAlert(false)} className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-sm hover:bg-slate-50 transition-colors">Cancel</button>
                            <button 
                                onClick={() => {
                                    setShowProfileAlert(false);
                                    if(setActiveTab) setActiveTab('profile');
                                }} 
                                className="flex-1 py-2.5 rounded-xl bg-[#276738] text-white font-bold text-sm hover:bg-[#1e522a] shadow-[0_4px_15px_rgba(39,103,56,0.2)] transition-all"
                            >
                                Complete Profile
                            </button>
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </div>
    );
}
