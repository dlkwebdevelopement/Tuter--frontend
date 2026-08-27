import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Header from '../components/common/Header';
import Footer from '../components/common/Footer';
import { MOCK_TEACHERS } from '../data/mockTeachers';
import Breadcrumbs from '../components/common/Breadcrumbs';

export default function TeacherPublicProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [teacher, setTeacher] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [connecting, setConnecting] = useState(false);
  const [connected, setConnected] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [studentInfo, setStudentInfo] = useState({ name: '', email: '', phone: '', location: 'Manama' });

  useEffect(() => {
    // Scroll to top on load
    window.scrollTo(0, 0);

    const fetchTeacher = async () => {
      try {
        const res = await fetch(`http://localhost:5500/api/public/teachers/${id}`);
        const data = await res.json();

        if (data.success && data.data) {
          const user = data.data;
          const profile = user.profile || {};
          const subjectsStr = profile.primarySubjects || '';
          const subjectsArray = subjectsStr ? subjectsStr.split(',').map(s => s.trim()) : ['Mathematics'];

          const modes = [];
          if (profile.teachingMode?.online) modes.push('Online');
          if (profile.teachingMode?.studentHome) modes.push("Student's Home");
          if (profile.teachingMode?.tutorHome) modes.push("Tutor's Home");
          let mode = modes.length > 0 ? modes.join(', ') : 'Online';

          let homeVisit = 'Travels to Student';
          if (profile.teachingMode?.studentHome && profile.teachingMode?.tutorHome) homeVisit = 'Both';
          else if (profile.teachingMode?.tutorHome) homeVisit = 'Student Visits Tutor';

          const hourlyRate = profile.pricing?.[0]?.hourlyRate || 500;
          const monthlyFee = profile.pricing?.[0]?.monthlyPackage || 5000;

          const days = profile.availability?.map(a => a.day) || ['Monday-Friday'];

          const mappedTeacher = {
            id: user._id,
            name: user.name,
            about: profile.bio || `Hi, I'm ${user.name.split(' ')[0]}. I'm passionate about teaching and helping students achieve their goals.`,
            subjects: subjectsArray,
            mode: mode,
            board: profile.curriculums ? profile.curriculums.split(',')[0].trim() : 'CBSE',
            classType: 'Both',
            gender: profile.gender || 'Any',
            distance: '5km',
            hourlyRate: hourlyRate,
            monthlyFee: monthlyFee,
            rating: profile.rating || 0,
            reviews: profile.reviews || 0,
            verified: user.identityVerificationStatus === 'approved',
            freeDemo: profile.freeDemo || false,
            experience: profile.experience?.length ? `${profile.experience.length * 2} Years` : '3-5 Years',
            ageGroups: profile.gradeLevels ? profile.gradeLevels.split(',') : ['Teenagers'],
            languages: profile.languages?.length ? profile.languages : ['English'],
            qualification: profile.education?.[0]?.degree || 'Graduate',
            nationality: 'Any',
            availableDays: days,
            preferredTime: ['Evening'],
            onlinePlatform: ['Zoom', 'Google Meet'],
            homeVisit: homeVisit,
            locationArea: profile.address || 'Unknown',
            locationCity: profile.city || 'Unknown',
            image: profile.photo ? `http://localhost:5500${profile.photo}` : 'https://ui-avatars.com/api/?name=' + encodeURIComponent(user.name),
            tagline: profile.tagline || 'Expert Tutor',
            availability: profile.commitmentType || 'Part-Time',
            badges: user.identityVerificationStatus === 'approved' ? ['Premium', 'Verified'] : []
          };
          setTeacher(mappedTeacher);
        } else {
          const mockMatch = MOCK_TEACHERS.find(t => String(t.id) === String(id));
          if (mockMatch) {
            setTeacher(mockMatch);
            setError(null);
          } else {
            setError('Teacher not found');
          }
        }
      } catch (err) {
        const mockMatch = MOCK_TEACHERS.find(t => String(t.id) === String(id));
        if (mockMatch) {
          setTeacher(mockMatch);
          setError(null);
        } else {
          setError('Failed to fetch teacher profile');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchTeacher();
  }, [id]);

  const handleConnectClick = async () => {
    let savedInfo = null;
    try {
      const raw = sessionStorage.getItem('student_contact_info');
      if (raw) savedInfo = JSON.parse(raw);
    } catch (e) { }
    
    if (savedInfo && savedInfo.name && savedInfo.phone) {
      setConnecting(true);
      try {
        const res = await fetch('http://localhost:5500/api/public/connect', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            teacherId: id,
            teacherName: teacher?.name || '',
            studentName: savedInfo.name || 'Student Applicant',
            studentEmail: savedInfo.email || '',
            studentPhone: savedInfo.phone || '',
            location: savedInfo.location || 'Manama',
            subject: savedInfo.subject || teacher?.subjects?.[0] || 'Mathematics',
            studentClass: 'Class 10'
          })
        });
        const data = await res.json();
        
        if (!res.ok || !data.success) {
          throw new Error(data.message || 'Failed to send connect request');
        }

        setConnecting(false);
        setConnected(true);
      } catch (err) {
        console.error('Error sending connection request to backend:', err);
        alert('Failed to connect: ' + err.message);
        setConnecting(false);
      }
    } else {
      setShowModal(true);
    }
  };

  const submitRequest = async () => {
    setConnecting(true);
    try {
      const res = await fetch('http://localhost:5500/api/public/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teacherId: id,
          teacherName: teacher?.name || '',
          studentName: studentInfo.name || 'Student Applicant',
          studentEmail: studentInfo.email || '',
          studentPhone: studentInfo.phone || '',
          location: studentInfo.location || 'Manama',
          subject: selectedSubject || teacher?.subjects?.[0] || 'Mathematics',
          studentClass: 'Class 10'
        })
      });
      const data = await res.json();
      
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to send connect request');
      }

      setConnecting(false);
      setConnected(true);
      setShowModal(false);
    } catch (err) {
      console.error('Error sending connection request to backend:', err);
      alert('Failed to connect: ' + err.message);
      setConnecting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fafafa] flex flex-col font-sans">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-[#276738] border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (error || !teacher) {
    return (
      <div className="min-h-screen bg-[#fafafa] flex flex-col font-sans">
        <Header />
        <div className="flex-1 flex items-center justify-center text-slate-500 font-medium">
          {error || 'Teacher not found'}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafafa] flex flex-col font-sans">
      <Header />
      <Breadcrumbs customTitle={teacher?.name} />

      {/* Profile Hero Section */}
      <div className="bg-gradient-to-r from-[#1e522a] to-[#276738] text-white pt-20 pb-24 px-4 relative overflow-hidden shadow-lg border-b-4 border-[#1e522a]">
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] mix-blend-overlay"></div>
        <div className="max-w-6xl mx-auto relative z-10 flex flex-col md:flex-row items-center md:items-end gap-4 md:gap-6">

          {/* Avatar */}
          <div className="relative shrink-0 translate-y-16">
            <img
              src={teacher.image}
              alt={teacher.name}
              className="w-32 h-32 md:w-40 md:h-40 rounded-full object-cover border-4 border-white shadow-xl bg-white"
            />
            {teacher.verified && (
              <div className="absolute bottom-2 right-2 bg-white rounded-full p-1 shadow-lg" title="Verified Profile">
                <svg className="w-6 h-6 text-[#276738]" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
              </div>
            )}
          </div>

          <div className="flex-1 text-center md:text-left mt-4 md:mt-0">
            <h1 className="text-3xl md:text-4xl font-extrabold mb-2 tracking-tight text-white drop-shadow-sm flex flex-col md:flex-row items-center md:items-baseline gap-2 md:gap-4">
              {teacher.name}
              <span className="text-emerald-100 text-lg font-medium opacity-90">{teacher.qualification}</span>
            </h1>
            <p className="text-emerald-100 text-sm md:text-base font-medium leading-relaxed flex flex-wrap justify-center md:justify-start items-center gap-x-4 gap-y-2">
              <span className="flex items-center gap-1.5">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                {teacher.locationArea}, {teacher.locationCity}
              </span>
              <span className="flex items-center gap-1.5 text-amber-300 font-bold bg-black/10 px-2 py-0.5 rounded-lg border border-white/10 shadow-sm">
                ★ {teacher.rating} <span className="text-white/80 font-medium ml-1">({teacher.reviews} Reviews)</span>
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-6xl mx-auto px-4 w-full flex-1">

        {/* Back navigation */}
        <div className="flex justify-between items-center mb-6 pt-4 pb-2 border-b border-slate-200">
          <button onClick={() => navigate(-1)} className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-[#276738] transition-colors group">
            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-[#276738]/10 transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            </div>
            Back
          </button>

          <div className="hidden md:flex gap-3">
            <button className="p-2 rounded-xl border border-slate-200 text-slate-400 hover:text-[#276738] hover:border-[#276738]/30 hover:bg-emerald-50 transition-all shadow-sm">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6.632l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>
            </button>
            <button className="p-2 rounded-xl border border-slate-200 text-slate-400 hover:text-rose-500 hover:border-rose-200 hover:bg-rose-50 transition-all shadow-sm">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
            </button>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 pb-12">

          {/* Left Column - Details */}
          <div className="flex-1 space-y-4">

            {/* About */}
            <div className="bg-white rounded-2xl p-6 md:p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-slate-100">
              <h2 className="text-xl font-extrabold text-slate-800 mb-4 flex items-center gap-2">
                <div className="w-1.5 h-6 bg-[#276738] rounded-full"></div>
                About {teacher.name.split(' ')[0]}
              </h2>
              <p className="text-slate-600 leading-relaxed">
                {teacher.about}
              </p>

              <div className="flex flex-wrap gap-4 mt-6 pt-6 border-t border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-[#276738]">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Experience</div>
                    <div className="font-bold text-slate-700">{teacher.experience}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" /></svg>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Speaks</div>
                    <div className="font-bold text-slate-700">{teacher.languages.join(', ')}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Teaching Preferences */}
            <div className="bg-white rounded-2xl p-6 md:p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-slate-100">
              <h2 className="text-xl font-extrabold text-slate-800 mb-6 flex items-center gap-2">
                <div className="w-1.5 h-6 bg-[#276738] rounded-full"></div>
                Teaching Details
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-8">

                <div>
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-3">Subjects Taught</div>
                  <div className="flex flex-wrap gap-2">
                    {teacher.subjects.map((sub, i) => (
                      <span key={i} className="text-sm font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-3 py-1.5 rounded-lg">
                        {sub}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-3">Board & Level</div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-700 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg">{teacher.board}</span>
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-3">Target Age Groups</div>
                  <div className="flex flex-wrap gap-2">
                    {teacher.ageGroups.map((age, i) => (
                      <span key={i} className="text-sm font-bold text-slate-700 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg">
                        {age}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-3">Class Style</div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-blue-700 bg-blue-50 border border-blue-100 px-3 py-1.5 rounded-lg">
                      {teacher.classType}
                    </span>
                  </div>
                </div>

              </div>
            </div>

          </div>

          {/* Right Column - Booking & Logistics */}
          <div className="w-full lg:w-80 shrink-0 space-y-6">

            {/* Pricing Card */}
            <div className="bg-white rounded-2xl shadow-[0_4px_25px_rgba(0,0,0,0.06)] border border-slate-100 overflow-hidden sticky top-6">

              <div className="bg-gradient-to-r from-emerald-50 to-emerald-100/50 p-6 border-b border-emerald-100">
                <div className="flex justify-between items-end mb-1">
                  <div className="text-3xl font-extrabold text-[#276738] leading-none">BD{teacher.hourlyRate}</div>
                  <div className="text-sm font-bold text-slate-500 mb-1">/ hour</div>
                </div>
                <div className="text-sm font-bold text-slate-600 mt-2 flex justify-between items-center bg-white/60 p-2 rounded-lg">
                  <span>Monthly Package</span>
                  <span className="text-emerald-700">BD{teacher.monthlyFee}/mo</span>
                </div>
              </div>

              <div className="p-6">

                <ul className="space-y-4 mb-6">
                  <li className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-emerald-50 flex items-center justify-center shrink-0 mt-0.5">
                      <svg className="w-3.5 h-3.5 text-[#276738]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-700">Learning Mode</div>
                      <div className="text-xs text-slate-500">{teacher.mode}</div>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-emerald-50 flex items-center justify-center shrink-0 mt-0.5">
                      <svg className="w-3.5 h-3.5 text-[#276738]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-700">Availability</div>
                      <div className="text-xs text-slate-500">{teacher.availableDays.join(', ')} • {teacher.preferredTime.join(', ')}</div>
                    </div>
                  </li>
                  {teacher.onlinePlatform.length > 0 && (
                    <li className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-emerald-50 flex items-center justify-center shrink-0 mt-0.5">
                        <svg className="w-3.5 h-3.5 text-[#276738]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-700">Platforms</div>
                        <div className="text-xs text-slate-500">{teacher.onlinePlatform.join(', ')}</div>
                      </div>
                    </li>
                  )}
                  {teacher.freeDemo && (
                    <li className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-rose-50 flex items-center justify-center shrink-0 mt-0.5">
                        <svg className="w-3.5 h-3.5 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-700">Free Trial</div>
                        <div className="text-xs text-slate-500">First demo session is free</div>
                      </div>
                    </li>
                  )}
                </ul>

                <button
                  onClick={connected ? null : handleConnectClick}
                  disabled={connected || connecting}
                  className={`w-full py-3.5 rounded-xl font-bold text-sm shadow-[0_4px_12px_rgba(39,103,56,0.2)] transition-all duration-300
                    ${connecting
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-inner border-2 border-transparent'
                      : connected ? 'bg-white text-[#276738] border-2 border-[#276738]'
                        : 'bg-[#276738] text-white hover:bg-[#1e522a] hover:shadow-[0_8px_20px_rgba(39,103,56,0.3)] hover:-translate-y-0.5'}`}
                >
                  {connecting ? 'Connecting...' : connected ? 'Request Sent!' : 'Connect With Teacher'}
                </button>

                {connected && (
                  <p className="text-xs text-center text-emerald-600 font-bold mt-3 animate-fade-in">
                    We've successfully notified {teacher.name.split(' ')[0]}!
                  </p>
                )}
              </div>
            </div>

          </div>
        </div>

      </div>

      <Footer />

      {/* Modal Overlay */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-slide-up">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-emerald-50/50">
              <h3 className="text-lg font-bold text-slate-800">Request Information</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-rose-500 transition-colors p-1">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Your Name *</label>
                <input type="text" value={studentInfo.name} onChange={(e) => setStudentInfo({...studentInfo, name: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#276738] focus:ring-1 focus:ring-[#276738] transition-all" required />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Email Address</label>
                <input type="email" value={studentInfo.email} onChange={(e) => setStudentInfo({...studentInfo, email: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#276738] focus:ring-1 focus:ring-[#276738] transition-all" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Phone Number *</label>
                <input type="tel" value={studentInfo.phone} onChange={(e) => setStudentInfo({...studentInfo, phone: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#276738] focus:ring-1 focus:ring-[#276738] transition-all" required />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Which subject are you interested in? *</label>
                <select value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#276738] focus:ring-1 focus:ring-[#276738] transition-all" required>
                  <option value="" disabled>Select a subject</option>
                  {teacher.subjects?.map((s, idx) => (
                    <option key={idx} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <button 
                onClick={submitRequest}
                disabled={connecting || !studentInfo.name || !studentInfo.phone || !selectedSubject}
                className="w-full mt-4 bg-[#276738] text-white font-bold py-3 rounded-xl hover:bg-[#1e522a] transition-colors shadow-sm disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {connecting ? 'Sending Request...' : 'Send Request'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
