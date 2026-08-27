import React from 'react';

export default function StudentContactModal({ 
  showContactModal, 
  setShowContactModal, 
  studentContactForm, 
  setStudentContactForm, 
  handleStudentFormSubmit 
}) {
  if (!showContactModal) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in" onClick={() => setShowContactModal(false)}>
      <div 
        className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-100 animate-pop-in relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button 
          onClick={() => setShowContactModal(false)}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 text-lg font-bold"
        >
          ✕
        </button>
        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-[#276738] mx-auto mb-3">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
          </div>
          <h3 className="text-xl font-extrabold text-slate-800 tracking-tight">Enter Your Contact Info</h3>
          <p className="text-xs text-slate-500 font-medium mt-1">Please provide your details so the teacher can receive your inquiry and connect with you.</p>
        </div>

        <form onSubmit={handleStudentFormSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">Full Name *</label>
            <input 
              type="text" 
              required
              placeholder="e.g. Rahul Sharma"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#276738] outline-none text-xs font-bold text-slate-800 bg-slate-50 focus:bg-white transition-all"
              value={studentContactForm.name}
              onChange={(e) => setStudentContactForm(prev => ({ ...prev, name: e.target.value }))}
            />
          </div>

          <div>
            <label className="block text-[11px] font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">Email Address *</label>
            <input 
              type="email" 
              required
              placeholder="e.g. rahul@gmail.com"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#276738] outline-none text-xs font-bold text-slate-800 bg-slate-50 focus:bg-white transition-all"
              value={studentContactForm.email}
              onChange={(e) => setStudentContactForm(prev => ({ ...prev, email: e.target.value }))}
            />
          </div>

          <div>
            <label className="block text-[11px] font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">Mobile Number (+973) *</label>
            <input 
              type="tel" 
              required
              placeholder="e.g. 39123456"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#276738] outline-none text-xs font-bold text-slate-800 bg-slate-50 focus:bg-white transition-all"
              value={studentContactForm.phone}
              onChange={(e) => setStudentContactForm(prev => ({ ...prev, phone: e.target.value }))}
            />
          </div>

          <div>
            <label className="block text-[11px] font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">Your Area / Location *</label>
            <input 
              type="text" 
              required
              placeholder="e.g. Manama, Riffa, Juffair"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#276738] outline-none text-xs font-bold text-slate-800 bg-slate-50 focus:bg-white transition-all"
              value={studentContactForm.location}
              onChange={(e) => setStudentContactForm(prev => ({ ...prev, location: e.target.value }))}
            />
          </div>

          <button 
            type="submit"
            className="w-full py-3 bg-[#276738] hover:bg-[#1e522a] text-white font-extrabold text-xs rounded-xl shadow-md transition-all mt-2 active:scale-98"
          >
            Send Request to Teacher ➔
          </button>
        </form>
      </div>
    </div>
  );
}
