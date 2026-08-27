import React, { useState } from 'react';
import { useAutoAnimate } from '@formkit/auto-animate/react';

const FilterSection = ({ title, children, defaultOpen = true }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [parentRef] = useAutoAnimate();
  
  return (
    <div className="border-b border-slate-100 pb-4 mb-4 last:border-0 last:pb-0 last:mb-0" ref={parentRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className="w-full flex justify-between items-center text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-1 hover:text-[#276738] transition-colors"
      >
        {title}
        <svg className={`w-3.5 h-3.5 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {isOpen && <div className="mt-3 space-y-2.5 animate-fade-in">{children}</div>}
    </div>
  );
};

export default function TeacherFilters({ 
  searchTerm, setSearchTerm,
  selectedCity, setSelectedCity, cities,
  selectedArea, setSelectedArea, areas,
  selectedDistance, setSelectedDistance, distances,
  maxHourlyRate, setMaxHourlyRate,
  maxMonthlyFee, setMaxMonthlyFee,
  selectedRating, setSelectedRating, ratings,
  isVerified, setIsVerified,
  hasFreeDemo, setHasFreeDemo,
  selectedExperience, setSelectedExperience, experiences,
  selectedQualification, setSelectedQualification, qualifications,
  selectedGender, setSelectedGender, genders,
  selectedLanguage, setSelectedLanguage, languages,
  selectedMode, setSelectedMode, modes,
  selectedHomeVisit, setSelectedHomeVisit, homeVisits,
  selectedClassType, setSelectedClassType, classTypes,
  selectedAvailableDays, setSelectedAvailableDays, availableDaysList,
  selectedPreferredTime, setSelectedPreferredTime, preferredTimes,
  hasActiveFilters, resetFilters
}) {
  return (
    <>
      <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-100 sticky top-0 bg-white z-10 pt-1">
        <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
          <svg className="w-4 h-4 text-[#276738]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
          </svg>
          Filters
        </h3>
        {hasActiveFilters && (
          <button onClick={resetFilters} className="text-xs font-bold text-[#276738] hover:text-[#1e522a] transition-colors">
            Reset All
          </button>
        )}
      </div>

      <div className="space-y-2">
        <FilterSection title="Location" defaultOpen={true}>
          <div className="space-y-2.5">
            <select 
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-[#276738] outline-none text-sm text-slate-700 bg-slate-50 hover:bg-white transition-colors cursor-pointer appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%2394a3b8%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E')] bg-[length:10px_10px] bg-[right_12px_center] bg-no-repeat pr-8 shadow-sm"
              value={selectedCity}
              onChange={(e) => { setSelectedCity(e.target.value); setSelectedArea('All'); }}
            >
              {cities.map(city => <option key={city} value={city}>{city === 'All' ? 'Any City' : city}</option>)}
            </select>
            <select 
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-[#276738] outline-none text-sm text-slate-700 bg-slate-50 hover:bg-white transition-colors cursor-pointer appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%2394a3b8%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E')] bg-[length:10px_10px] bg-[right_12px_center] bg-no-repeat pr-8 shadow-sm disabled:opacity-50"
              value={selectedArea}
              onChange={(e) => setSelectedArea(e.target.value)}
              disabled={selectedCity === 'All' && areas.length === 1}
            >
              {areas.map(area => <option key={area} value={area}>{area === 'All' ? 'Any Area' : area}</option>)}
            </select>
            <select 
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-[#276738] outline-none text-sm text-slate-700 bg-slate-50 hover:bg-white transition-colors cursor-pointer appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%2394a3b8%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E')] bg-[length:10px_10px] bg-[right_12px_center] bg-no-repeat pr-8 shadow-sm"
              value={selectedDistance}
              onChange={(e) => setSelectedDistance(e.target.value)}
            >
              {distances.map(dist => <option key={dist} value={dist}>{dist === 'All' ? 'Any Distance' : dist}</option>)}
            </select>
          </div>
        </FilterSection>

        <FilterSection title="Price Range (Max)" defaultOpen={false}>
          <div className="space-y-5 pt-2 pb-1 px-1">
            <div>
              <label className="text-[10px] font-bold text-slate-400 block mb-2">Hourly Rate</label>
              <input 
                type="range" min="100" max="2000" step="50"
                value={maxHourlyRate}
                onChange={(e) => setMaxHourlyRate(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#276738] hover:accent-[#1e522a] transition-all"
              />
              <div className="flex justify-between mt-1.5 text-[11px] font-bold text-slate-500">
                <span>BD100</span><span className="text-[#276738] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">BD{maxHourlyRate}</span>
              </div>
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-400 block mb-2">Monthly Fee</label>
              <input 
                type="range" min="500" max="20000" step="500"
                value={maxMonthlyFee}
                onChange={(e) => setMaxMonthlyFee(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#276738] hover:accent-[#1e522a] transition-all"
              />
              <div className="flex justify-between mt-1.5 text-[11px] font-bold text-slate-500">
                <span>BD500</span><span className="text-[#276738] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">BD{maxMonthlyFee}</span>
              </div>
            </div>
          </div>
        </FilterSection>

        <FilterSection title="Rating & Quality" defaultOpen={false}>
          <div className="space-y-3">
            <select 
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-[#276738] outline-none text-sm text-slate-700 bg-slate-50 hover:bg-white transition-colors cursor-pointer appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%2394a3b8%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E')] bg-[length:10px_10px] bg-[right_12px_center] bg-no-repeat pr-8 shadow-sm mb-2"
              value={selectedRating}
              onChange={(e) => setSelectedRating(e.target.value)}
            >
              {ratings.map(rating => <option key={rating} value={rating}>{rating}</option>)}
            </select>

            <label className="flex items-center justify-between p-3 rounded-xl border border-emerald-100 bg-emerald-50/50 hover:bg-emerald-50 transition-colors cursor-pointer group">
              <span className="text-xs font-bold text-slate-700 group-hover:text-[#276738] transition-colors flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5 text-[#276738]" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                Verified Profile
              </span>
              <div className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-300 ease-in-out ${isVerified ? 'bg-[#276738]' : 'bg-slate-200'}`}>
                  <div className={`w-4 h-4 rounded-full bg-white shadow transform transition-transform duration-300 ease-in-out ${isVerified ? 'translate-x-4' : 'translate-x-0'}`} />
              </div>
              <input type="checkbox" className="hidden" checked={isVerified} onChange={(e) => setIsVerified(e.target.checked)} />
            </label>
            
            <label className="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer group">
              <span className="text-xs font-bold text-slate-700 group-hover:text-[#276738] transition-colors flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5 text-rose-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5 5a3 3 0 015-2.236A3 3 0 0114.83 6H16a2 2 0 110 4h-5V9a1 1 0 10-2 0v1H4a2 2 0 110-4h1.17C5.06 5.687 5 5.35 5 5zm4 1V5a1 1 0 10-1 1h1zm3 0a1 1 0 10-1-1v1h1z" clipRule="evenodd" /><path d="M9 11H3v5a2 2 0 002 2h4v-7zM11 18h4a2 2 0 002-2v-5h-6v7z" /></svg>
                Free Demo Class
              </span>
              <div className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-300 ease-in-out ${hasFreeDemo ? 'bg-[#276738]' : 'bg-slate-200'}`}>
                  <div className={`w-4 h-4 rounded-full bg-white shadow transform transition-transform duration-300 ease-in-out ${hasFreeDemo ? 'translate-x-4' : 'translate-x-0'}`} />
              </div>
              <input type="checkbox" className="hidden" checked={hasFreeDemo} onChange={(e) => setHasFreeDemo(e.target.checked)} />
            </label>
          </div>
        </FilterSection>

        <FilterSection title="Teacher Profile" defaultOpen={false}>
          <div className="space-y-2.5">
            <select className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none text-sm bg-slate-50 hover:bg-white transition-colors cursor-pointer appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%2394a3b8%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E')] bg-[length:10px_10px] bg-[right_12px_center] bg-no-repeat pr-8 shadow-sm" value={selectedExperience} onChange={e => setSelectedExperience(e.target.value)}>
              <option value="All" disabled hidden>Experience...</option>
              {experiences.map(exp => <option key={exp} value={exp}>{exp === 'All' ? 'Any Experience' : exp}</option>)}
            </select>
            <select className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none text-sm bg-slate-50 hover:bg-white transition-colors cursor-pointer appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%2394a3b8%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E')] bg-[length:10px_10px] bg-[right_12px_center] bg-no-repeat pr-8 shadow-sm" value={selectedQualification} onChange={e => setSelectedQualification(e.target.value)}>
              <option value="All" disabled hidden>Qualification...</option>
              {qualifications.map(q => <option key={q} value={q}>{q === 'All' ? 'Any Qualification' : q}</option>)}
            </select>
            <select className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none text-sm bg-slate-50 hover:bg-white transition-colors cursor-pointer appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%2394a3b8%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E')] bg-[length:10px_10px] bg-[right_12px_center] bg-no-repeat pr-8 shadow-sm" value={selectedGender} onChange={e => setSelectedGender(e.target.value)}>
              <option value="All" disabled hidden>Gender...</option>
              {genders.map(g => <option key={g} value={g}>{g === 'All' ? 'Any Gender' : g}</option>)}
            </select>
          </div>
        </FilterSection>

        <FilterSection title="Teaching Preferences" defaultOpen={false}>
          <div className="space-y-2.5">
            <select className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none text-sm bg-slate-50 hover:bg-white transition-colors cursor-pointer appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%2394a3b8%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E')] bg-[length:10px_10px] bg-[right_12px_center] bg-no-repeat pr-8 shadow-sm" value={selectedLanguage} onChange={e => setSelectedLanguage(e.target.value)}>
              <option value="All" disabled hidden>Teaching Language...</option>
              {languages.map(l => <option key={l} value={l}>{l === 'All' ? 'Any Language' : l}</option>)}
            </select>
          </div>
        </FilterSection>

        <FilterSection title="Learning Mode" defaultOpen={false}>
          <div className="space-y-2.5">
            <select className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none text-sm bg-slate-50 hover:bg-white transition-colors cursor-pointer appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%2394a3b8%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E')] bg-[length:10px_10px] bg-[right_12px_center] bg-no-repeat pr-8 shadow-sm" value={selectedMode} onChange={e => setSelectedMode(e.target.value)}>
              <option value="All" disabled hidden>Learning Mode...</option>
              {modes.map(m => <option key={m} value={m}>{m === 'All' ? 'Any Mode' : m}</option>)}
            </select>
            

            <select className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none text-sm bg-slate-50 hover:bg-white transition-colors cursor-pointer appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%2394a3b8%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E')] bg-[length:10px_10px] bg-[right_12px_center] bg-no-repeat pr-8 shadow-sm" value={selectedHomeVisit} onChange={e => setSelectedHomeVisit(e.target.value)}>
              <option value="All" disabled hidden>Home Visit...</option>
              {homeVisits.map(h => <option key={h} value={h}>{h === 'All' ? 'Any Visit Pref' : h}</option>)}
            </select>
            <select className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none text-sm bg-slate-50 hover:bg-white transition-colors cursor-pointer appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%2394a3b8%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E')] bg-[length:10px_10px] bg-[right_12px_center] bg-no-repeat pr-8 shadow-sm" value={selectedClassType} onChange={e => setSelectedClassType(e.target.value)}>
              <option value="All" disabled hidden>Class Type...</option>
              {classTypes.map(c => <option key={c} value={c}>{c === 'All' ? 'Any Class Type' : c}</option>)}
            </select>
          </div>
        </FilterSection>

        <FilterSection title="Availability" defaultOpen={false}>
          <div className="space-y-2.5">
            <select className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none text-sm bg-slate-50 hover:bg-white transition-colors cursor-pointer appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%2394a3b8%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E')] bg-[length:10px_10px] bg-[right_12px_center] bg-no-repeat pr-8 shadow-sm" value={selectedAvailableDays} onChange={e => setSelectedAvailableDays(e.target.value)}>
              <option value="All" disabled hidden>Available Days...</option>
              {availableDaysList.map(d => <option key={d} value={d}>{d === 'All' ? 'Any Days' : d}</option>)}
            </select>
            <select className="w-full px-3 py-2.5 rounded-xl border border-slate-200 outline-none text-sm bg-slate-50 hover:bg-white transition-colors cursor-pointer appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%2394a3b8%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E')] bg-[length:10px_10px] bg-[right_12px_center] bg-no-repeat pr-8 shadow-sm" value={selectedPreferredTime} onChange={e => setSelectedPreferredTime(e.target.value)}>
              <option value="All" disabled hidden>Preferred Time...</option>
              {preferredTimes.map(t => <option key={t} value={t}>{t === 'All' ? 'Any Time' : t}</option>)}
            </select>
          </div>
        </FilterSection>
      </div>
    </>
  );
}
