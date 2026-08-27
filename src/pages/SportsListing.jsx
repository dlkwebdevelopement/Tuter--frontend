import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import Breadcrumbs from '../components/common/Breadcrumbs';
import AcademyCard from '../components/sports/AcademyCard';
import { publicApi } from '../services/publicApi';

export default function SportsListing() {
  const location = useLocation();
  const state = location.state || {};

  const [academies, setAcademies] = useState([]);
  const [loading, setLoading] = useState(false);

  // Search state
  const [searchTerm, setSearchTerm] = useState('');
  
  // Basic Filters
  const [selectedSport, setSelectedSport] = useState(state.category || 'All');
  
  // Priority Filters
  const [selectedLocation, setSelectedLocation] = useState(state.city || 'All');
  const [selectedLearningMode, setSelectedLearningMode] = useState('All');
  const [maxFee, setMaxFee] = useState(200); // Default max fee
  const [selectedRating, setSelectedRating] = useState('Any'); // Any, 4★ & Above, 4.5★ & Above
  const [isVerified, setIsVerified] = useState(false);
  const [hasFreeDemo, setHasFreeDemo] = useState(false);
  const [selectedClassTiming, setSelectedClassTiming] = useState('All');
  const [selectedAgeGroup, setSelectedAgeGroup] = useState('All');
  const [selectedLanguage, setSelectedLanguage] = useState('All');
  const [selectedClassType, setSelectedClassType] = useState('All');

  // New states
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedClassDays, setSelectedClassDays] = useState('All');
  const [selectedAcademyType, setSelectedAcademyType] = useState('All');
  const [selectedFacilities, setSelectedFacilities] = useState([]);
  const [selectedCoachingStyle, setSelectedCoachingStyle] = useState('All');

  // Dynamic Options
  const [locations, setLocations] = useState(['All']);
  const [sportsList, setSportsList] = useState(['All']);

  // UI State
  const [connectingId, setConnectingId] = useState(null);
  const [connectedId, setConnectedId] = useState(null);
  const [viewMode, setViewMode] = useState('grid'); 
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Animation hooks
  const [listRef] = useAutoAnimate();
  const [filtersRef] = useAutoAnimate();
  const [mobileFilterRef] = useAutoAnimate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [academiesRes, locationsRes, categoriesRes] = await Promise.all([
          publicApi.getAcademies(),
          publicApi.getLocations(),
          publicApi.getCategories()
        ]);
        
        // Setup locations
        if (locationsRes.success) {
            const allAreas = new Set();
            locationsRes.data.forEach(gov => {
                gov.areas.forEach(area => allAreas.add(area));
            });
            setLocations(['All', ...Array.from(allAreas).sort()]);
        }
        
        // Setup sports list
        if (categoriesRes.success && Array.isArray(categoriesRes.data)) {
            const sportsCat = categoriesRes.data.find(c => c.title === 'Sports Academy');
            if (sportsCat && Array.isArray(sportsCat.subItems)) {
                const subNames = sportsCat.subItems.map(s => s.name);
                setSportsList(['All', ...subNames.sort()]);
            }
        }

        // Setup academies
        if (academiesRes.success) {
          const mappedAcademies = academiesRes.data.map(user => {
            const profile = user.profile || {};
            
            let mode = ['Offline'];
            if (profile.teachingMode?.online && (profile.teachingMode?.studentHome || profile.teachingMode?.tutorHome)) mode = ['Online', 'Offline'];
            else if (profile.teachingMode?.online) mode = ['Online'];
            else if (!profile.teachingMode?.online && (profile.teachingMode?.studentHome || profile.teachingMode?.tutorHome)) mode = ['Offline'];

            const feeValue = profile.pricing?.[0]?.monthlyPackage || 50;

            return {
              id: user._id,
              name: user.name,
              sport: profile.sportsCategories || ["General Sports"],
              skillLevels: ["Beginner", "Intermediate", "Advanced"], // Mocked as not in schema directly
              goals: ["Learn basics", "Fitness / Recreation"], // Mocked
              genderPref: profile.gender || "Both",
              rating: profile.rating || 4.5,
              reviews: profile.reviews || 0,
              location: `${profile.location || 'Manama'}, Bahrain`,
              locationArea: profile.city || profile.location || 'Manama',
              fee: `${feeValue} BD/mo`,
              feeValue: feeValue,
              learningMode: mode,
              verified: user.identityVerificationStatus === 'approved',
              freeDemo: profile.freeDemo || false,
              classTiming: profile.availability?.map(a => a.day) || ["Evening", "Weekend"],
              ageGroup: ["Kids", "Teens", "Adults"], // Mocked
              teachingLanguage: profile.languages && profile.languages.length > 0 ? profile.languages : ["English"],
              classType: ["Group Class", "Batch"], // Mocked
              category: ["Team Sports", "Fitness"], // Mocked
              classDays: ["Weekdays", "Weekends"], // Mocked
              academyType: "Private Academy", // Mocked
              facilities: ["Parking", "Showers", "Indoor Court", "Equipment Provided"], // Mocked
              coachingStyle: ["Group", "1-on-1"], // Mocked
              image: profile.photo || "https://images.unsplash.com/photo-1531415074968-036ba1b575da?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80",
              about: profile.bio || "Premier sports coaching facility.",
              experience: `Est. ${profile.established || '2020'}`
            };
          });
          setAcademies(mappedAcademies);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Static Options
  const learningModes = ['All', 'Online', 'Offline', 'Home Tuition', "At Tutor's Place", 'Both'];
  const ratings = ['Any', '4★ & Above', '4.5★ & Above'];
  const classTimings = ['All', 'Morning', 'Afternoon', 'Evening', 'Weekend'];
  const ageGroups = ['All', 'Kids', 'Teens', 'Adults', 'All Ages'];
  const languages = ['All', 'English', 'Arabic', 'Hindi', 'Malayalam', 'Tamil', 'Urdu'];
  const classTypes = ['All', 'One-to-One', 'Group Class', 'Batch'];
  const categories = ['All', 'Individual Sports', 'Team Sports', 'Martial Arts', 'Fitness', 'Water Sports', 'Racquet Sports'];
  const classDaysList = ['All', 'Weekdays', 'Weekends', 'Flexible'];
  const academyTypesList = ['All', 'Professional Club', 'Private Academy', 'School-based', 'Community Center'];
  const facilitiesList = ['Parking', 'Showers', 'Indoor Court', 'Outdoor Field', 'Equipment Provided', 'Waiting Area', 'Locker Room', 'Cafeteria'];
  const coachingStylesList = ['All', '1-on-1', 'Group', 'Team Training', 'Casual / Recreational', 'Competitive / Pro'];

  // Filter logic
  const filteredAcademies = academies.filter(academy => {
    const matchesSearch = academy.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSport = selectedSport === 'All' || academy.sport.includes(selectedSport);
    const matchesLocation = selectedLocation === 'All' || academy.locationArea === selectedLocation;
    const matchesLearningMode = selectedLearningMode === 'All' || academy.learningMode.includes(selectedLearningMode) || academy.learningMode.includes('Both');
    const matchesFee = academy.feeValue <= maxFee;
    
    let matchesRating = true;
    if (selectedRating === '4★ & Above') matchesRating = academy.rating >= 4.0;
    if (selectedRating === '4.5★ & Above') matchesRating = academy.rating >= 4.5;
    
    const matchesVerified = !isVerified || academy.verified;
    const matchesFreeDemo = !hasFreeDemo || academy.freeDemo;
    const matchesClassTiming = selectedClassTiming === 'All' || academy.classTiming.includes(selectedClassTiming);
    const matchesAgeGroup = selectedAgeGroup === 'All' || academy.ageGroup.includes(selectedAgeGroup) || academy.ageGroup.includes('All Ages');
    const matchesLanguage = selectedLanguage === 'All' || academy.teachingLanguage.includes(selectedLanguage);
    const matchesClassType = selectedClassType === 'All' || academy.classType.includes(selectedClassType);

    const matchesCategory = selectedCategory === 'All' || academy.category.includes(selectedCategory);
    const matchesClassDays = selectedClassDays === 'All' || academy.classDays.includes(selectedClassDays);
    const matchesAcademyType = selectedAcademyType === 'All' || academy.academyType === selectedAcademyType;
    const matchesFacilities = selectedFacilities.length === 0 || selectedFacilities.every(f => academy.facilities.includes(f));
    const matchesCoachingStyle = selectedCoachingStyle === 'All' || academy.coachingStyle.includes(selectedCoachingStyle);

    return matchesSearch && matchesSport && matchesLocation && matchesLearningMode && 
           matchesFee && matchesRating && matchesVerified && matchesFreeDemo && 
           matchesClassTiming && matchesAgeGroup && matchesLanguage && matchesClassType &&
           matchesCategory && matchesClassDays && matchesAcademyType && matchesFacilities && matchesCoachingStyle;
  });

  const handleConnect = async (id) => {
    let savedInfo = null;
    try {
      const raw = sessionStorage.getItem('student_contact_info');
      if (raw) savedInfo = JSON.parse(raw);
    } catch (e) {}

    const academy = academies.find(a => a.id === id);

    setConnectingId(id);
    try {
      const res = await fetch('http://localhost:5500/api/public/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teacherId: id,
          teacherName: academy?.name || '',
          studentName: savedInfo?.name || 'Student Applicant',
          studentEmail: savedInfo?.email || '',
          studentPhone: savedInfo?.phone || '',
          location: savedInfo?.location || 'Manama',
          subject: academy?.sport?.[0] || 'Sports',
          studentClass: 'Academy Training'
        })
      });
      const data = await res.json();
      
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to send connect request');
      }

      setConnectingId(null);
      setConnectedId(id);
      setTimeout(() => setConnectedId(null), 3000);
    } catch (err) {
      console.error('Error sending connection request to backend:', err);
      alert('Failed to connect: ' + err.message);
      setConnectingId(null);
    }
  };

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedSport('All');
    setSelectedLocation('All');
    setSelectedLearningMode('All');
    setMaxFee(200);
    setSelectedRating('Any');
    setIsVerified(false);
    setHasFreeDemo(false);
    setSelectedClassTiming('All');
    setSelectedAgeGroup('All');
    setSelectedLanguage('All');
    setSelectedClassType('All');
    setSelectedCategory('All');
    setSelectedClassDays('All');
    setSelectedAcademyType('All');
    setSelectedFacilities([]);
    setSelectedCoachingStyle('All');
  };

  const hasActiveFilters = searchTerm || selectedSport !== 'All' || selectedLocation !== 'All' || 
                           selectedLearningMode !== 'All' || maxFee < 200 || selectedRating !== 'Any' || 
                           isVerified || hasFreeDemo || selectedClassTiming !== 'All' || 
                           selectedAgeGroup !== 'All' || selectedLanguage !== 'All' || selectedClassType !== 'All' ||
                           selectedCategory !== 'All' || selectedClassDays !== 'All' || selectedAcademyType !== 'All' ||
                           selectedFacilities.length > 0 || selectedCoachingStyle !== 'All';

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

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex flex-col">
      {/* Navigation Breadcrumbs */}
      <div className="bg-white border-b border-slate-200 py-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <Breadcrumbs items={[
            { label: 'Home', path: '/' },
            { label: 'Sports Academies' }
          ]} />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-grow">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black text-slate-800 tracking-tight flex items-center gap-3">
              Find Sports Academies
            </h1>
            <p className="text-slate-500 font-semibold mt-2 text-sm">Discover top-rated sports academies and coaches in Bahrain.</p>
          </div>
          
          <div className="mt-4 md:mt-0 flex items-center gap-3">
            {/* Search Input */}
            <div className="relative">
              <input 
                type="text" 
                placeholder="Search academies..." 
                className="pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-[#276738]/20 focus:border-[#276738] w-full md:w-64 shadow-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <svg className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left Sidebar - Filters (Desktop) */}
          <div className="hidden lg:block w-72 shrink-0">
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm sticky top-6">
              <div className="p-5 border-b border-slate-100 flex justify-between items-center">
                <h3 className="font-bold text-slate-800">Filters</h3>
                {hasActiveFilters && <button onClick={resetFilters} className="text-xs font-bold text-[#276738]">Reset</button>}
              </div>
              <div className="p-5 max-h-[calc(100vh-150px)] overflow-y-auto custom-scrollbar">
                <FilterSection title="📍 Location">
                  <select className="w-full p-2 border border-slate-200 rounded-lg text-sm" value={selectedLocation} onChange={(e) => setSelectedLocation(e.target.value)}>
                    {locations.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </FilterSection>
                <FilterSection title="📚 Category">
                  <select className="w-full p-2 border border-slate-200 rounded-lg text-sm" value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
                    {categories.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </FilterSection>
                <FilterSection title="📖 Sports">
                  <select className="w-full p-2 border border-slate-200 rounded-lg text-sm" value={selectedSport} onChange={(e) => setSelectedSport(e.target.value)}>
                    {sportsList.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </FilterSection>
                <FilterSection title="💰 Fee Range" defaultOpen={false}>
                  <input type="range" min="0" max="500" value={maxFee} onChange={(e) => setMaxFee(e.target.value)} className="w-full accent-[#276738]" />
                  <div className="text-xs text-slate-500 mt-2 text-right">Max: {maxFee} BD/mo</div>
                </FilterSection>
                <FilterSection title="⭐ Rating" defaultOpen={false}>
                  <select className="w-full p-2 border border-slate-200 rounded-lg text-sm" value={selectedRating} onChange={(e) => setSelectedRating(e.target.value)}>
                    {ratings.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </FilterSection>
                <FilterSection title="🏆 Verified Academy" defaultOpen={false}>
                  <label className="flex items-center gap-2 cursor-pointer text-sm text-slate-700">
                    <input type="checkbox" checked={isVerified} onChange={(e) => setIsVerified(e.target.checked)} className="w-4 h-4 text-[#276738] rounded focus:ring-[#276738]" />
                    Verified Only
                  </label>
                </FilterSection>
                <FilterSection title="🎁 Free Trial" defaultOpen={false}>
                  <label className="flex items-center gap-2 cursor-pointer text-sm text-slate-700">
                    <input type="checkbox" checked={hasFreeDemo} onChange={(e) => setHasFreeDemo(e.target.checked)} className="w-4 h-4 text-[#276738] rounded focus:ring-[#276738]" />
                    Offers Free Demo
                  </label>
                </FilterSection>
                <FilterSection title="👥 Age Group" defaultOpen={false}>
                  <select className="w-full p-2 border border-slate-200 rounded-lg text-sm" value={selectedAgeGroup} onChange={(e) => setSelectedAgeGroup(e.target.value)}>
                    {ageGroups.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </FilterSection>
                <FilterSection title="🗣 Teaching Language" defaultOpen={false}>
                  <select className="w-full p-2 border border-slate-200 rounded-lg text-sm" value={selectedLanguage} onChange={(e) => setSelectedLanguage(e.target.value)}>
                    {languages.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </FilterSection>
                <FilterSection title="📅 Class Days" defaultOpen={false}>
                  <select className="w-full p-2 border border-slate-200 rounded-lg text-sm" value={selectedClassDays} onChange={(e) => setSelectedClassDays(e.target.value)}>
                    {classDaysList.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </FilterSection>
                <FilterSection title="🕒 Class Timing" defaultOpen={false}>
                  <select className="w-full p-2 border border-slate-200 rounded-lg text-sm" value={selectedClassTiming} onChange={(e) => setSelectedClassTiming(e.target.value)}>
                    {classTimings.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </FilterSection>
                <FilterSection title="🏫 Academy Type" defaultOpen={false}>
                  <select className="w-full p-2 border border-slate-200 rounded-lg text-sm" value={selectedAcademyType} onChange={(e) => setSelectedAcademyType(e.target.value)}>
                    {academyTypesList.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </FilterSection>
                <FilterSection title="🏢 Facilities" defaultOpen={false}>
                  <div className="space-y-2">
                    {facilitiesList.map(f => (
                      <label key={f} className="flex items-center gap-2 cursor-pointer text-sm text-slate-700">
                        <input type="checkbox" checked={selectedFacilities.includes(f)} onChange={(e) => {
                          if (e.target.checked) setSelectedFacilities([...selectedFacilities, f]);
                          else setSelectedFacilities(selectedFacilities.filter(item => item !== f));
                        }} className="w-4 h-4 text-[#276738] rounded focus:ring-[#276738]" />
                        {f}
                      </label>
                    ))}
                  </div>
                </FilterSection>
                <FilterSection title="👨‍🏫 Coaching Style" defaultOpen={false}>
                  <select className="w-full p-2 border border-slate-200 rounded-lg text-sm" value={selectedCoachingStyle} onChange={(e) => setSelectedCoachingStyle(e.target.value)}>
                    {coachingStylesList.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </FilterSection>
              </div>
            </div>
          </div>

          {/* Main Content - Academy List */}
          <div className="flex-1 flex flex-col gap-4">
            
            {/* Toolbar */}
            <div className="flex justify-between items-center bg-white p-3 rounded-xl shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-slate-100">
              <h2 className="text-sm font-bold text-slate-800 ml-2">
                <span className="text-[#276738]">{filteredAcademies.length}</span> Results
              </h2>
              
              <div className="flex items-center bg-slate-50 p-1 rounded-lg border border-slate-200">
                <button 
                  onClick={() => setViewMode('grid')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all duration-300 ${viewMode === 'grid' ? 'bg-white text-[#276738] shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
                  <span className="hidden sm:inline">Grid</span>
                </button>
                <button 
                  onClick={() => setViewMode('list')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all duration-300 ${viewMode === 'list' ? 'bg-white text-[#276738] shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" /></svg>
                  <span className="hidden sm:inline">List</span>
                </button>
              </div>
            </div>

            <div className={viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5' : 'space-y-4'} ref={listRef}>
              {loading ? (
                <div className="flex flex-col items-center justify-center py-20 text-slate-400 col-span-full">
                  <div className="w-10 h-10 border-4 border-[#276738] border-t-transparent rounded-full animate-spin mb-4"></div>
                  <p className="font-semibold">Loading academies...</p>
                </div>
              ) : filteredAcademies.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-sm col-span-full">
                  <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-10 h-10 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-black text-slate-800 mb-1">No academies found</h3>
                  <p className="text-slate-500 font-semibold text-sm">Try adjusting your filters or search term to find what you're looking for.</p>
                  
                    <button 
                      onClick={resetFilters}
                      className="mt-6 px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-colors text-sm"
                    >
                      Clear All Filters
                    </button>
                  </div>
                ) : (
                  filteredAcademies.map((academy, index) => (
                    <div 
                      key={academy.id} 
                      className={`relative group flex animate-slide-up ${viewMode === 'grid' ? 'flex-col h-full' : 'flex-col sm:flex-row gap-5 items-start sm:items-center w-full'}`}
                      style={{ animationDelay: `${index * 0.08}s`, opacity: 0 }}
                    >
                      {/* Thank You Overlay */}
                      {connectedId === academy.id && (
                        <div className="absolute inset-0 bg-[#276738]/95 z-20 flex flex-col items-center justify-center text-center p-4 animate-fade-in backdrop-blur-md rounded-3xl">
                          <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mb-3 shadow-lg transform scale-0 animate-pop-in">
                             <svg className="w-6 h-6 text-[#276738]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                          </div>
                          <h3 className="text-xl font-extrabold text-white mb-1">Request Sent!</h3>
                          <p className="text-emerald-50 text-sm font-medium">We've notified {academy.name}.</p>
                        </div>
                      )}
                      <AcademyCard 
                        academy={academy}
                        viewMode={viewMode}
                        handleConnect={handleConnect}
                        connectingId={connectingId}
                        requestedAcademyIds={[]}
                      />
                    </div>
                  ))
                )}
            </div>
          </div>
        </div>

      </div>

      <style jsx>{`
        .animate-fade-in {
          animation: fadeIn 0.4s ease-out forwards;
        }
        @keyframes fadeIn {
          from { opacity: 0; backdrop-filter: blur(0px); }
          to { opacity: 1; backdrop-filter: blur(8px); }
        }
        .animate-slide-up {
          animation: slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-up-fast {
          animation: slideUpFast 0.3s ease-out forwards;
        }
        @keyframes slideUpFast {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-pop-in {
          animation: popIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
          animation-delay: 0.1s;
        }
        @keyframes popIn {
          from { transform: scale(0); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: #cbd5e1;
          border-radius: 20px;
        }
        .animate-pop-in {
          animation: popIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes popIn {
          0% { transform: scale(0); opacity: 0; }
          60% { transform: scale(1.1); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
