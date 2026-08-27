import React, { useState, useEffect, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { MOCK_TEACHERS } from '../data/mockTeachers';
import Breadcrumbs from '../components/common/Breadcrumbs';
import TeacherCard from '../components/teachers/TeacherCard';
import TeacherFilters from '../components/teachers/TeacherFilters';
import StudentContactModal from '../components/teachers/StudentContactModal';
import { publicApi } from '../services/publicApi';

export default function TeachersListing() {
  const location = useLocation();
  const searchState = location.state || {};

  const [teachers, setTeachers] = useState(MOCK_TEACHERS);
  const [loading, setLoading] = useState(false);

  // Search state
  const [searchTerm, setSearchTerm] = useState('');
  
  // Basic Filters
  const [selectedSubject, setSelectedSubject] = useState(searchState.subject || 'All');
  const [selectedMode, setSelectedMode] = useState('All');
  
  // High Priority Filters
  const [selectedCity, setSelectedCity] = useState(searchState.city || 'All');
  const [selectedArea, setSelectedArea] = useState('All');
  const [selectedDistance, setSelectedDistance] = useState('All');
  
  const [maxHourlyRate, setMaxHourlyRate] = useState(2000);
  const [maxMonthlyFee, setMaxMonthlyFee] = useState(20000);
  
  const [selectedRating, setSelectedRating] = useState('Any');
  const [isVerified, setIsVerified] = useState(false);
  const [hasFreeDemo, setHasFreeDemo] = useState(false);
  
  const [selectedExperience, setSelectedExperience] = useState('All');
  const [selectedLanguage, setSelectedLanguage] = useState('All');
  
  const [selectedAvailableDays, setSelectedAvailableDays] = useState('All');
  const [selectedPreferredTime, setSelectedPreferredTime] = useState('All');
  
  const [selectedQualification, setSelectedQualification] = useState('All');
  const [selectedHomeVisit, setSelectedHomeVisit] = useState('All');
  
  const [selectedBoard, setSelectedBoard] = useState(searchState.board || 'All');
  const [selectedClassType, setSelectedClassType] = useState('All');
  const [selectedGender, setSelectedGender] = useState('All');

  // Dynamic Options
  const [cities, setCities] = useState(['All']);
  const [allSubjects, setAllSubjects] = useState(['All']);

  // UI State
  const [connectingId, setConnectingId] = useState(null);
  const [justConnectedId, setJustConnectedId] = useState(null);
  const [requestedTeacherIds, setRequestedTeacherIds] = useState([]);
  const [viewMode, setViewMode] = useState('grid'); 
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Student Contact Info Modal State
  const [showContactModal, setShowContactModal] = useState(false);
  const [pendingConnectId, setPendingConnectId] = useState(null);
  const [studentContactForm, setStudentContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    location: 'Manama'
  });

  // Animation hooks
  const [listRef] = useAutoAnimate();
  const [filtersRef] = useAutoAnimate();
  const [mobileFilterRef] = useAutoAnimate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [teachersRes, locationsRes, categoriesRes] = await Promise.all([
          publicApi.getTeachers(),
          publicApi.getLocations(),
          publicApi.getCategories()
        ]);
        
        // Setup locations
        if (locationsRes.success) {
            const allAreas = new Set();
            locationsRes.data.forEach(gov => {
                gov.areas.forEach(area => allAreas.add(area));
            });
            setCities(['All', ...Array.from(allAreas).sort()]);
        }
        
        // Setup subjects list
        if (categoriesRes.success && Array.isArray(categoriesRes.data)) {
            const allSubItems = new Set();
            categoriesRes.data.forEach(cat => {
                if (Array.isArray(cat.subItems) && cat.title !== 'Sports Academy') {
                    cat.subItems.forEach(s => allSubItems.add(s.name));
                }
            });
            setAllSubjects(['All', ...Array.from(allSubItems).sort()]);
        }

        if (teachersRes.success) {
          // Adapter: Convert MongoDB User objects to UI format
          const mappedTeachers = teachersRes.data.map(user => {
            const profile = user.profile || {};
            const subjectsStr = profile.primarySubjects || '';
            const subjectsArray = subjectsStr ? subjectsStr.split(',').map(s => s.trim()) : ['Mathematics'];
            
            let mode = 'Online';
            if (profile.teachingMode?.online && (profile.teachingMode?.studentHome || profile.teachingMode?.tutorHome)) mode = 'Online & Offline';
            else if (!profile.teachingMode?.online && (profile.teachingMode?.studentHome || profile.teachingMode?.tutorHome)) mode = 'Offline';

            const displayModes = [];
            if (profile.teachingMode?.online) displayModes.push('Online');
            if (profile.teachingMode?.studentHome) displayModes.push("Student's Home");
            if (profile.teachingMode?.tutorHome) displayModes.push("Tutor's Home");
            const displayMode = displayModes.length > 0 ? displayModes.join(', ') : 'Online';

            let homeVisit = 'Travels to Student';
            if (profile.teachingMode?.studentHome && profile.teachingMode?.tutorHome) homeVisit = 'Both';
            else if (profile.teachingMode?.tutorHome) homeVisit = 'Student Visits Tutor';

            const hourlyRate = profile.pricing?.[0]?.hourlyRate || 500;
            const monthlyFee = profile.pricing?.[0]?.monthlyPackage || 5000;

            const days = profile.availability?.map(a => a.day) || ['Monday-Friday'];
            
            let totalExpYears = 0;
            if (profile.experience && profile.experience.length > 0) {
                profile.experience.forEach(exp => {
                    const start = parseInt(exp.startYear) || 2020;
                    const end = exp.endYear === 'Present' ? new Date().getFullYear() : (parseInt(exp.endYear) || new Date().getFullYear());
                    totalExpYears += (end - start);
                });
            }
            let expStr = '0–2 Years';
            if (totalExpYears > 10) expStr = '10+ Years';
            else if (totalExpYears >= 5) expStr = '5–10 Years';
            else if (totalExpYears >= 3) expStr = '3–5 Years';

            const grades = profile.gradeLevels ? profile.gradeLevels.split(',').map(s => s.trim()) : [];
            let ages = [];
            if (grades.some(g => g.includes('Class 1') || g.includes('Class 2') || g.includes('Class 3') || g.includes('Class 4') || g.includes('Class 5'))) ages.push('Kids');
            if (grades.some(g => g.includes('Class 6') || g.includes('Class 7') || g.includes('Class 8') || g.includes('Class 9') || g.includes('Class 10') || g.includes('Class 11') || g.includes('Class 12'))) ages.push('Teenagers');
            if (ages.length === 0) ages = ['All Ages'];

            const availabilityDays = profile.availability?.map(a => a.day) || [];
            let availDays = [];
            if (availabilityDays.includes('Saturday') || availabilityDays.includes('Sunday')) availDays.push('Weekend');
            if (availabilityDays.some(d => ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].includes(d))) availDays.push('Monday–Friday');
            if (availDays.includes('Weekend') && availDays.includes('Monday–Friday')) availDays.push('Every Day');
            if (availDays.length === 0) availDays = ['Monday–Friday'];

            let qual = 'Graduate';
            const deg = profile.education?.[0]?.degree || '';
            if (deg.startsWith('M.')) qual = 'Post Graduate';
            else if (deg === 'Ph.D.') qual = 'PhD';

            return {
              id: user._id,
              name: user.name,
              subjects: subjectsArray,
              mode: mode,
              displayMode: displayMode,
              board: profile.curriculums || 'CBSE',
              classType: 'Both', // Not explicitly in DB yet
              gender: profile.gender || 'Any',
              distance: '5km', // Safe default
              hourlyRate: hourlyRate,
              monthlyFee: monthlyFee,
              rating: profile.rating || 0,
              reviews: profile.reviews || 0,
              verified: user.identityVerificationStatus === 'approved',
              freeDemo: profile.freeDemo || false,
              experienceLevel: expStr,
              ageGroups: ages,
              languages: profile.languages?.length ? profile.languages : ['English'],
              qualification: qual,
              nationality: 'Any',
              availableDays: availDays,
              preferredTime: ['Evening'], // Default
              onlinePlatform: ['Zoom', 'Google Meet'],
              homeVisit: homeVisit,
              locationArea: profile.address || 'Unknown',
              locationCity: profile.city || 'Unknown',
              image: profile.photo ? `http://localhost:5500${profile.photo}` : 'https://ui-avatars.com/api/?name=' + encodeURIComponent(user.name),
              tagline: profile.tagline || 'Expert Tutor',
              availability: profile.commitmentType || 'Part-Time',
              badges: user.identityVerificationStatus === 'approved' ? ['Premium', 'Verified'] : []
            };
          });
          setTeachers([...mappedTeachers, ...MOCK_TEACHERS]);
        }
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  // Option Lists
  const boards = ['All', 'CBSE', 'ICSE', 'State Board', 'IGCSE', 'IB', 'Other'];
  const classTypes = ['All', 'One-to-One', 'Group Class', 'Both'];
  const genders = ['All', 'Male', 'Female'];
  const modes = ['All', 'Online', 'Offline', 'Online & Offline'];
  const distances = ['All', '2km', '5km', '10km'];
  const ratings = ['Any', '4★ & Above', '4.5★ & Above', '5★ Only'];
  const experiences = ['All', '0–2 Years', '3–5 Years', '5–10 Years', '10+ Years'];
  const languages = ['All', 'English', 'Arabic', 'Hindi', 'Malayalam', 'Tamil', 'Urdu'];
  const availableDaysList = ['All', 'Monday–Friday', 'Weekend', 'Every Day'];
  const preferredTimes = ['All', 'Morning', 'Afternoon', 'Evening', 'Night'];
  const qualifications = ['All', 'Graduate', 'Post Graduate', 'PhD', 'Certified Trainer'];
  const homeVisits = ['All', 'Travels to Student', 'Student Visits Tutor', 'Both'];

  // Dynamically extract areas based on city, or show all
  const areas = useMemo(() => ['All', ...new Set(teachers.filter(t => selectedCity === 'All' || t.locationCity === selectedCity).map(t => t.locationArea))].sort(), [teachers, selectedCity]);

  // Filter logic
  const filteredTeachers = teachers.filter(teacher => {
    const matchesSearch = teacher.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          teacher.locationArea.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          teacher.locationCity.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesSubject = selectedSubject === 'All' || teacher.subjects.some(sub => 
      sub.toLowerCase().includes(selectedSubject.toLowerCase()) || 
      selectedSubject.toLowerCase().includes(sub.toLowerCase())
    );
    const matchesMode = selectedMode === 'All' || teacher.mode.includes(selectedMode) || teacher.mode === 'Online & Offline';
    const matchesBoard = selectedBoard === 'All' || 
      teacher.board.toLowerCase().includes(selectedBoard.toLowerCase()) || 
      selectedBoard.toLowerCase().includes(teacher.board.toLowerCase());
    const matchesClassType = selectedClassType === 'All' || teacher.classType === selectedClassType || teacher.classType === 'Both';
    const matchesGender = selectedGender === 'All' || teacher.gender === selectedGender;
    
    // Location
    const matchesCity = selectedCity === 'All' || 
      teacher.locationCity.toLowerCase().includes(selectedCity.toLowerCase()) || 
      selectedCity.toLowerCase().includes(teacher.locationCity.toLowerCase());
    const matchesArea = selectedArea === 'All' || teacher.locationArea === selectedArea;
    const matchesDistance = selectedDistance === 'All' || teacher.distance === selectedDistance || (selectedDistance === '10km' && ['2km', '5km'].includes(teacher.distance)) || (selectedDistance === '5km' && teacher.distance === '2km');
    
    // Pricing
    const matchesHourly = teacher.hourlyRate <= maxHourlyRate;
    const matchesMonthly = teacher.monthlyFee <= maxMonthlyFee;
    
    // Rating & Toggles
    let matchesRating = true;
    if (selectedRating === '4★ & Above') matchesRating = teacher.rating >= 4.0;
    if (selectedRating === '4.5★ & Above') matchesRating = teacher.rating >= 4.5;
    if (selectedRating === '5★ Only') matchesRating = teacher.rating === 5.0;
    
    const matchesVerified = !isVerified || teacher.verified;
    const matchesFreeDemo = !hasFreeDemo || teacher.freeDemo;
    
    // Teacher Attributes
    const matchesExp = selectedExperience === 'All' || teacher.experienceLevel === selectedExperience;
    const matchesLanguage = selectedLanguage === 'All' || teacher.languages.includes(selectedLanguage);
    const matchesQualification = selectedQualification === 'All' || teacher.qualification === selectedQualification;
    
    // Logistics
    const matchesDays = selectedAvailableDays === 'All' || teacher.availableDays.includes(selectedAvailableDays) || teacher.availableDays.includes('Every Day');
    const matchesTime = selectedPreferredTime === 'All' || teacher.preferredTime.includes(selectedPreferredTime);
    const matchesHomeVisit = selectedHomeVisit === 'All' || teacher.homeVisit === selectedHomeVisit || teacher.homeVisit === 'Both';
    
    return matchesSearch && matchesSubject && matchesMode && matchesBoard && matchesClassType && matchesGender && 
           matchesCity && matchesArea && matchesDistance && matchesHourly && matchesMonthly && 
           matchesRating && matchesVerified && matchesFreeDemo && matchesExp && 
           matchesLanguage && matchesDays && matchesTime && matchesQualification && 
           matchesHomeVisit;
  });

  const handleConnect = async (id) => {
    let savedInfo = null;
    try {
      const raw = sessionStorage.getItem('student_contact_info');
      if (raw) savedInfo = JSON.parse(raw);
    } catch (e) {}

    if (!savedInfo || !savedInfo.name || !savedInfo.email) {
      setPendingConnectId(id);
      setShowContactModal(true);
      return;
    }

    sendConnectRequest(id, savedInfo);
  };

  const sendConnectRequest = async (id, studentInfo) => {
    setConnectingId(id);
    const teacherObj = filteredTeachers.find(t => String(t.id) === String(id));

    try {
      const res = await fetch('http://localhost:5500/api/public/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teacherId: id,
          teacherName: teacherObj?.name || '',
          studentName: studentInfo.name,
          studentEmail: studentInfo.email,
          studentPhone: studentInfo.phone,
          location: studentInfo.location || 'Manama',
          subject: teacherObj?.subjects?.[0] || 'Mathematics',
          studentClass: 'Class 10'
        })
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to send connect request');
      }

      setConnectingId(null);
      setJustConnectedId(id);
      setTimeout(() => setJustConnectedId(null), 2500);
      setRequestedTeacherIds(prev => Array.from(new Set([...prev, String(id)])));
    } catch (err) {
      console.error('Error creating connection in backend:', err);
      alert('Failed to connect: ' + err.message);
      setConnectingId(null);
    }
  };

  const handleStudentFormSubmit = (e) => {
    e.preventDefault();
    if (!studentContactForm.name || !studentContactForm.email || !studentContactForm.phone) {
      return;
    }
    const info = {
      name: studentContactForm.name,
      email: studentContactForm.email,
      phone: studentContactForm.phone,
      location: studentContactForm.location || 'Manama'
    };
    try {
      sessionStorage.setItem('student_contact_info', JSON.stringify(info));
    } catch (e) {}

    setShowContactModal(false);
    if (pendingConnectId) {
      sendConnectRequest(pendingConnectId, info);
      setPendingConnectId(null);
    }
  };

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedSubject('All');
    setSelectedMode('All');
    setSelectedBoard('All');
    setSelectedClassType('All');
    setSelectedGender('All');
    setSelectedCity('All');
    setSelectedArea('All');
    setSelectedDistance('All');
    setMaxHourlyRate(2000);
    setMaxMonthlyFee(20000);
    setSelectedRating('Any');
    setIsVerified(false);
    setHasFreeDemo(false);
    setSelectedExperience('All');
    setSelectedLanguage('All');
    setSelectedAvailableDays('All');
    setSelectedPreferredTime('All');
    setSelectedQualification('All');
    setSelectedHomeVisit('All');
  };

  const hasActiveFilters = searchTerm || selectedSubject !== 'All' || selectedMode !== 'All' || selectedBoard !== 'All' || 
                           selectedClassType !== 'All' || selectedGender !== 'All' || selectedCity !== 'All' || 
                           selectedArea !== 'All' || selectedDistance !== 'All' || maxHourlyRate < 2000 || maxMonthlyFee < 20000 || 
                           selectedRating !== 'Any' || isVerified || hasFreeDemo || selectedExperience !== 'All' || 
                           selectedLanguage !== 'All' || selectedAvailableDays !== 'All' || 
                           selectedPreferredTime !== 'All' || selectedQualification !== 'All' || 
                           selectedHomeVisit !== 'All';

  const filterProps = {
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
  };

  const FilterPill = ({ label, onRemove }) => (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-50 border border-slate-200 text-[11px] font-bold text-slate-700 shadow-sm hover:border-slate-300">
      {label}
      <button onClick={onRemove} className="hover:text-rose-500 hover:bg-rose-50 rounded-full p-0.5">
        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
      </button>
    </span>
  );

  return (
    <div className="min-h-screen bg-[#fafafa] font-sans pb-8">
      <Breadcrumbs />
      {/* Header Area */}
      <div className="bg-gradient-to-r from-[#1e522a] to-[#276738] text-white pt-8 pb-8 px-4 relative overflow-hidden shadow-lg">
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] mix-blend-overlay"></div>
        <div className="max-w-7xl mx-auto relative z-10">
          <h1 className="text-3xl font-extrabold mb-2 tracking-tight text-white drop-shadow-sm">Find Your Perfect Teacher</h1>
          <p className="text-emerald-100 text-sm md:text-base font-medium max-w-xl leading-relaxed">
            Connect with verified, experienced tutors tailored to your exact learning needs.
          </p>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 mt-6 flex flex-col lg:flex-row gap-6">
        
        {/* Mobile Filter Toggle */}
        <div className="lg:hidden" ref={mobileFilterRef}>
          <button 
            onClick={() => setShowMobileFilters(!showMobileFilters)}
            className="w-full flex justify-between items-center bg-white p-4 rounded-xl shadow-[0_2px_10px_rgba(0,0,0,0.04)] border border-slate-200/60 font-bold text-slate-700 transition-all active:scale-[0.98]"
          >
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-[#276738]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
              Filters {hasActiveFilters && <span className="w-2 h-2 rounded-full bg-rose-500"></span>}
            </div>
            <svg className={`w-5 h-5 transition-transform duration-300 ${showMobileFilters ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </button>
        </div>

        {/* Sidebar / Filters */}
        <div className={`w-full lg:w-72 shrink-0 transition-all duration-500 ${showMobileFilters ? 'block animate-slide-up-fast' : 'hidden lg:block'}`}>
          <div className="bg-white rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-slate-100 p-5 sticky top-6 max-h-[85vh] overflow-y-auto custom-scrollbar">
            <TeacherFilters {...filterProps} />
          </div>
        </div>

        {/* Main Content List/Grid */}
        <div className="w-full lg:flex-1 flex flex-col gap-4">
          
          {/* Active Filters Summary */}
          <div ref={filtersRef}>
            {hasActiveFilters && (
              <div className="bg-white rounded-xl p-3 shadow-sm border border-slate-200/60 flex flex-wrap items-center gap-2 mb-2">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mr-1">Active Filters:</span>
              
              {searchTerm && <FilterPill label={`Search: ${searchTerm}`} onRemove={() => setSearchTerm('')} />}
              {selectedSubject !== 'All' && <FilterPill label={selectedSubject} onRemove={() => setSelectedSubject('All')} />}
              {selectedCity !== 'All' && <FilterPill label={selectedCity} onRemove={() => { setSelectedCity('All'); setSelectedArea('All'); }} />}
              {selectedArea !== 'All' && <FilterPill label={selectedArea} onRemove={() => setSelectedArea('All')} />}
              {selectedDistance !== 'All' && <FilterPill label={selectedDistance} onRemove={() => setSelectedDistance('All')} />}
              {maxHourlyRate < 2000 && <FilterPill label={`Max BD${maxHourlyRate}/hr`} onRemove={() => setMaxHourlyRate(2000)} />}
              {maxMonthlyFee < 20000 && <FilterPill label={`Max BD${maxMonthlyFee}/mo`} onRemove={() => setMaxMonthlyFee(20000)} />}
              {selectedRating !== 'Any' && <FilterPill label={selectedRating} onRemove={() => setSelectedRating('Any')} />}
              {isVerified && <FilterPill label="Verified Profile" onRemove={() => setIsVerified(false)} />}
              {hasFreeDemo && <FilterPill label="Free Demo" onRemove={() => setHasFreeDemo(false)} />}
              {selectedExperience !== 'All' && <FilterPill label={selectedExperience} onRemove={() => setSelectedExperience('All')} />}
              {selectedQualification !== 'All' && <FilterPill label={selectedQualification} onRemove={() => setSelectedQualification('All')} />}
              {selectedGender !== 'All' && <FilterPill label={selectedGender} onRemove={() => setSelectedGender('All')} />}
              {selectedBoard !== 'All' && <FilterPill label={selectedBoard} onRemove={() => setSelectedBoard('All')} />}
              {selectedLanguage !== 'All' && <FilterPill label={selectedLanguage} onRemove={() => setSelectedLanguage('All')} />}
              {selectedMode !== 'All' && <FilterPill label={selectedMode} onRemove={() => setSelectedMode('All')} />}
              {selectedHomeVisit !== 'All' && <FilterPill label={selectedHomeVisit} onRemove={() => setSelectedHomeVisit('All')} />}
              {selectedClassType !== 'All' && <FilterPill label={selectedClassType} onRemove={() => setSelectedClassType('All')} />}
              {selectedAvailableDays !== 'All' && <FilterPill label={selectedAvailableDays} onRemove={() => setSelectedAvailableDays('All')} />}
              {selectedPreferredTime !== 'All' && <FilterPill label={selectedPreferredTime} onRemove={() => setSelectedPreferredTime('All')} />}

              <button onClick={resetFilters} className="ml-auto px-3 py-1 rounded-full text-[11px] font-bold text-rose-500 bg-rose-50 hover:bg-rose-100 transition-colors">
                Clear All
              </button>
              </div>
            )}
          </div>

          {/* Toolbar */}
          <div className="flex justify-between items-center bg-white p-3 rounded-xl shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-slate-100">
            <h2 className="text-sm font-bold text-slate-800 ml-2">
              <span className="text-[#276738]">{filteredTeachers.length}</span> Results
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

          {/* Teachers Container */}
          <div ref={listRef} className={viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5' : 'space-y-4'}>
            {filteredTeachers.map((teacher, index) => (
              <div 
                key={teacher.id} 
                className={`relative group flex animate-slide-up ${viewMode === 'grid' ? 'flex-col h-full' : 'flex-col sm:flex-row gap-5 items-start sm:items-center w-full'}`}
                style={{ animationDelay: `${index * 0.08}s`, opacity: 0 }}
              >
                {/* Thank You Overlay */}
                {justConnectedId === teacher.id && (
                  <div className="absolute inset-0 bg-[#276738]/95 z-20 flex flex-col items-center justify-center text-center p-4 animate-fade-in backdrop-blur-md rounded-3xl">
                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mb-3 shadow-lg transform scale-0 animate-pop-in">
                       <svg className="w-6 h-6 text-[#276738]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                    </div>
                    <h3 className="text-xl font-extrabold text-white mb-1">Request Sent!</h3>
                    <p className="text-emerald-50 text-sm font-medium">We've notified {teacher.name}.</p>
                  </div>
                )}
                <TeacherCard
                  teacher={teacher}
                  viewMode={viewMode}
                  handleConnect={handleConnect}
                  connectingId={connectingId}
                  requestedTeacherIds={requestedTeacherIds}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Student Contact Info Modal */}
      <StudentContactModal 
        showContactModal={showContactModal}
        setShowContactModal={setShowContactModal}
        studentContactForm={studentContactForm}
        setStudentContactForm={setStudentContactForm}
        handleStudentFormSubmit={handleStudentFormSubmit}
      />

      <style dangerouslySetInnerHTML={{ __html: `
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
      ` }} />
    </div>
  );
}
