import React from 'react';
import { Link } from 'react-router-dom';

export default function TeacherCard({ 
  teacher, 
  viewMode, 
  handleConnect, 
  connectingId, 
  requestedTeacherIds 
}) {
  if (viewMode === 'grid') {
    return (
      <div className="h-full w-full bg-white rounded-3xl p-5 shadow-[0_8px_30px_rgba(39,103,56,0.06)] border border-slate-100 hover:shadow-[0_8px_30px_rgba(39,103,56,0.12)] transition-all duration-300 hover:-translate-y-1 flex flex-col group">
        <div className="flex items-start gap-4 mb-4">
          <div className="relative shrink-0">
            <img 
              src={teacher.image} 
              alt={teacher.name} 
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(teacher.name)}&background=276738&color=fff&bold=true`;
              }}
              className="w-16 h-16 rounded-2xl object-cover border border-slate-100 shadow-sm group-hover:scale-105 transition-transform duration-300" 
            />
            {teacher.verified && (
              <div className="absolute -top-1.5 -right-1.5 bg-white rounded-full p-0.5 shadow-sm" title="Verified Profile">
                <svg className="w-4 h-4 text-[#276738]" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0 pt-1 pr-24">
            <h3 className="text-base font-extrabold text-slate-900 truncate hover:text-[#276738] transition-colors cursor-pointer">
              {teacher.name}
            </h3>
            <div className="flex items-center gap-1.5 text-amber-500 text-xs font-bold mt-0.5">
              ★ {teacher.rating || 4.8} <span className="text-slate-400 font-medium">({teacher.reviews || 45})</span>
            </div>
          </div>
        </div>

        {/* Pricing tag */}
        <div className="absolute top-5 right-5 text-right bg-emerald-50/80 p-1.5 px-2.5 rounded-xl border border-emerald-200/60 shadow-sm backdrop-blur-sm group-hover:bg-emerald-100/80 transition-colors">
          <div className="text-xs font-extrabold text-[#276738]">BD{teacher.hourlyRate}/hr</div>
          <div className="text-[9px] font-bold text-[#276738]/80 leading-none mt-0.5">BD{teacher.monthlyFee}/mo</div>
        </div>

        {/* Subjects */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {teacher.subjects.slice(0, 3).map((s, i) => (
            <span key={i} className="text-[10px] font-bold text-[#276738] bg-emerald-50 border border-emerald-200/60 px-2 py-0.5 rounded-md">
              {s}
            </span>
          ))}
          {teacher.subjects.length > 3 && (
            <span className="text-[10px] font-bold text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-md">
              +{teacher.subjects.length - 3}
            </span>
          )}
          {teacher.freeDemo && (
            <span className="text-[10px] font-bold text-rose-600 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-md flex items-center gap-1">
              🎁 Free Demo
            </span>
          )}
        </div>

        {/* Bio */}
        <p className="text-xs text-slate-500 mb-3 line-clamp-2 leading-relaxed font-normal w-full">
          {teacher.about || teacher.tagline || 'Passionate about helping students achieve academic excellence.'}
        </p>

        {/* Logistics */}
        <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-slate-500 mb-4 w-full">
          <div className="flex items-center gap-1">
            <svg className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
            {teacher.experienceLevel}
          </div>
          <div className="flex items-center gap-1">
            <svg className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            {teacher.locationArea || teacher.locationCity}
          </div>
          <div className="flex items-center gap-1">
            <svg className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
            {teacher.displayMode || teacher.mode}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="w-full pt-3 border-t border-slate-100 flex gap-2.5 mt-auto">
          <Link 
            to={`/teacher/${teacher.id}`}
            className="flex-1 px-3 py-2.5 rounded-xl font-bold text-xs text-center border-2 border-[#276738] text-[#276738] hover:bg-[#276738] hover:text-white transition-all duration-300"
          >
            View Profile
          </Link>
          {requestedTeacherIds.includes(String(teacher.id)) ? (
            <button 
              disabled
              className="flex-1 px-3 py-2.5 rounded-xl font-bold text-xs bg-emerald-100/90 text-[#276738] border border-emerald-300 flex items-center justify-center gap-1.5 cursor-default shadow-xs"
            >
              <svg className="w-4 h-4 text-[#276738]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              Request Sent
            </button>
          ) : (
            <button 
              onClick={() => handleConnect(teacher.id)}
              disabled={connectingId === teacher.id}
              className={`flex-1 px-3 py-2.5 rounded-xl font-bold text-xs transition-all duration-300
                ${connectingId === teacher.id 
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-inner border-2 border-transparent' 
                  : 'bg-[#276738] text-white border-2 border-[#276738] hover:bg-[#1e522a] hover:border-[#1e522a] hover:shadow-md'}`}
            >
              {connectingId === teacher.id ? 'Connecting...' : 'Connect Now'}
            </button>
          )}
        </div>
      </div>
    );
  }

  // LIST VIEW CARD
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 flex-1 w-full bg-white rounded-2xl p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-slate-100 hover:border-[#276738]/30 hover:shadow-[0_8px_30px_rgba(39,103,56,0.08)] hover:-translate-y-1.5 transition-all duration-300">
      {/* Avatar */}
      <div className="relative shrink-0">
        <img 
          src={teacher.image} 
          alt={teacher.name} 
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(teacher.name)}&background=276738&color=fff&bold=true`;
          }}
          className="w-20 h-20 rounded-2xl object-cover border border-slate-100 shadow-sm" 
        />
        {teacher.verified && (
          <div className="absolute -top-1.5 -right-1.5 bg-white rounded-full p-0.5 shadow-sm" title="Verified Profile">
            <svg className="w-4 h-4 text-[#276738]" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
          </div>
        )}
      </div>

      {/* Main Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 mb-1 flex-wrap">
          <h3 className="text-lg font-extrabold text-slate-900 hover:text-[#276738] transition-colors cursor-pointer">
            {teacher.name}
          </h3>
          <div className="flex items-center gap-1.5 text-amber-500 text-xs font-bold">
            ★ {teacher.rating || 4.8} <span className="text-slate-400 font-medium">({teacher.reviews || 45} reviews)</span>
          </div>
        </div>

        {/* Subjects */}
        <div className="flex flex-wrap gap-1.5 mb-2">
          {teacher.subjects.map((s, i) => (
            <span key={i} className="text-[11px] font-bold text-[#276738] bg-emerald-50 border border-emerald-200/60 px-2.5 py-0.5 rounded-md">
              {s}
            </span>
          ))}
          {teacher.freeDemo && (
            <span className="text-[11px] font-bold text-rose-600 bg-rose-50 border border-rose-200 px-2.5 py-0.5 rounded-md flex items-center gap-1">
              🎁 Free Demo
            </span>
          )}
        </div>

        {/* Bio */}
        <p className="text-xs text-slate-500 mb-2.5 line-clamp-2 leading-relaxed">
          {teacher.about || teacher.tagline || 'Passionate about helping students achieve academic excellence.'}
        </p>

        {/* Details Footer */}
        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500">
          <div className="flex items-center gap-1">
            <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
            {teacher.experienceLevel}
          </div>
          <div className="flex items-center gap-1">
            <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            {teacher.locationArea || teacher.locationCity}
          </div>
          <div className="flex items-center gap-1">
            <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
            {teacher.displayMode || teacher.mode}
          </div>
        </div>
      </div>

      {/* Right Side: Price & Action Buttons */}
      <div className="w-full md:w-48 shrink-0 flex flex-col items-stretch md:items-end justify-between border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-6 gap-3">
        <div className="text-left md:text-right bg-emerald-50/80 p-2.5 rounded-xl border border-emerald-200/60 w-full">
          <div className="text-sm font-extrabold text-[#276738]">BD{teacher.hourlyRate}/hr</div>
          <div className="text-xs font-bold text-[#276738]/80">BD{teacher.monthlyFee}/mo</div>
        </div>

        <div className="flex flex-col gap-2 w-full">
          <Link 
            to={`/teacher/${teacher.id}`}
            className="w-full px-4 py-2 rounded-xl font-bold text-xs text-center border-2 border-[#276738] text-[#276738] hover:bg-[#276738] hover:text-white transition-all duration-300"
          >
            View Profile
          </Link>
          {requestedTeacherIds.includes(String(teacher.id)) ? (
            <button 
              disabled
              className="w-full px-4 py-2 rounded-xl font-bold text-xs bg-emerald-100/90 text-[#276738] border border-emerald-300 flex items-center justify-center gap-1.5 cursor-default shadow-xs"
            >
              <svg className="w-4 h-4 text-[#276738]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              Request Sent
            </button>
          ) : (
            <button 
              onClick={() => handleConnect(teacher.id)}
              disabled={connectingId === teacher.id}
              className={`w-full px-4 py-2 rounded-xl font-bold text-xs transition-all duration-300
                ${connectingId === teacher.id 
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-inner border-2 border-transparent' 
                  : 'bg-[#276738] text-white border-2 border-[#276738] hover:bg-[#1e522a] hover:border-[#1e522a] hover:shadow-md'}`}
            >
              {connectingId === teacher.id ? 'Connecting...' : 'Connect Now'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
