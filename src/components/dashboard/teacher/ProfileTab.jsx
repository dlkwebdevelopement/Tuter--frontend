import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { useAuth } from '../../../context/AuthContext';
import MultiSelectDropdown from '../../common/MultiSelectDropdown';
import LocationDropdown from '../../common/LocationDropdown';
import DynamicCategoryDropdown from '../../common/DynamicCategoryDropdown';
import { publicApi } from '../../../services/publicApi';
import { HeaderLeft } from '../../../context/HeaderContext';

export default function ProfileTab() {
    const [activeProfileTab, setActiveProfileTab] = useState('basic_prof');
    const [profileRef] = useAutoAnimate();
    const { user, updateProfile, updatePassword, toggleTwoFactor } = useAuth();
    const fileInputRef = useRef(null);

    const [formData, setFormData] = useState({
        name: '',
        mobile: '',
        profile: {
            tagline: '',
            bio: '',
            primarySubjects: '',
            gradeLevels: '',
            curriculums: '',
            mode: 'Online',
            homeVisit: 'Both',
            pricing: [],
            education: [],
            experience: [],
            commitmentType: 'Part-Time',
            hoursPerWeek: '',
            address: '',
            city: '',
            zipCode: '',
            linkedin: '',
            twitter: ''
        }
    });

    const [photoPreview, setPhotoPreview] = useState(null);
    const [photoFile, setPhotoFile] = useState(null);
    const [identityFile, setIdentityFile] = useState(null);
    const idInputRef = React.useRef(null);
    const idStatus = user?.identityVerificationStatus || 'unsubmitted';
    const isIdApproved = idStatus === 'approved';
    const isIdPending = idStatus === 'pending';
    const isIdRejected = idStatus === 'rejected';
    const isIdUnsubmitted = idStatus === 'unsubmitted' || !user?.identityVerificationStatus;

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
    const [loading, setLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');

    // Password Update State
    const [showPwdModal, setShowPwdModal] = useState(false);
    const [pwdData, setPwdData] = useState({ current: '', new: '', confirm: '' });
    const [pwdLoading, setPwdLoading] = useState(false);
    const [pwdError, setPwdError] = useState('');
    const [pwdSuccess, setPwdSuccess] = useState('');

    // State for dynamic Education/Experience forms
    const [showAddEdu, setShowAddEdu] = useState(false);
    const [newEdu, setNewEdu] = useState({ degree: '', institution: '', startYear: '', endYear: '' });
    const [eduError, setEduError] = useState('');

    const [showAddExp, setShowAddExp] = useState(false);
    const [newExp, setNewExp] = useState({ title: '', company: '', startYear: '', endYear: '', description: '' });

    const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const SLOTS = ['08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM', '06:00 PM', '07:00 PM', '08:00 PM'];
    const languageOptions = ['English', 'Hindi', 'Arabic', 'French', 'Spanish', 'Malayalam', 'Tamil', 'Urdu', 'German', 'Mandarin'];
    const [expError, setExpError] = useState('');

    const [homeCategoriesData, setHomeCategoriesData] = useState([]);

    useEffect(() => {
        const loadCategories = async () => {
            const res = await publicApi.getCategories();
            if (res.success) {
                setHomeCategoriesData(res.data);
            }
        };
        loadCategories();
    }, []);

    const [certFiles, setCertFiles] = useState([]);
    const [portFiles, setPortFiles] = useState([]);
    const certInputRef = useRef(null);
    const portInputRef = useRef(null);

    useEffect(() => {
        if (user) {
            setFormData({
                name: user.name || '',
                mobile: user.mobile || '',
                profile: {
                    tagline: user.profile?.tagline || '',
                    bio: user.profile?.bio || '',
                    primarySubjects: user.profile?.primarySubjects || '',
                    gradeLevels: user.profile?.gradeLevels || '',
                    curriculums: user.profile?.curriculums || '',
                    mode: user.profile?.mode || 'Online',
                    homeVisit: user.profile?.homeVisit || 'Both',
                    pricing: user.profile?.pricing || [],
                    education: user.profile?.education || [],
                    experience: user.profile?.experience || [],
                    certificates: user.profile?.certificates || [],
                    portfolio: user.profile?.portfolio || [],
                    commitmentType: user.profile?.commitmentType || 'Part-Time',
                    hoursPerWeek: user.profile?.hoursPerWeek || '',
                    address: user.profile?.address || '',
                    city: user.profile?.city || '',
                    zipCode: user.profile?.zipCode || '',
                    linkedin: user.profile?.linkedin || '',
                    twitter: user.profile?.twitter || '',
                    languages: user.profile?.languages || [],
                    gender: user.profile?.gender || 'Any',
                    freeDemo: user.profile?.freeDemo || false
                }
            });
            if (user.profile?.photo) {
                setPhotoPreview(`http://localhost:5500${user.profile.photo}`);
            }
        }
    }, [user]);

    // Derived arrays for multiselect dropdowns
    const selectedCategories = formData.profile.primarySubjects ? formData.profile.primarySubjects.split(', ').filter(Boolean) : [];
    const selectedLanguages = formData.profile.languages || [];

    const handleProfileChange = (e) => {
        const { name, value, type, checked } = e.target;
        if (name in formData.profile) {
            setFormData(prev => ({
                ...prev,
                profile: {
                    ...prev.profile,
                    [name]: value
                }
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }
    };



    const handlePricingChange = (className, field, value) => {
        setFormData(prev => {
            const newPricing = [...(prev.profile.pricing || [])];
            const existingIndex = newPricing.findIndex(p => p.className === className);
            
            if (existingIndex >= 0) {
                newPricing[existingIndex] = { ...newPricing[existingIndex], [field]: value };
            } else {
                newPricing.push({ className, hourlyRate: '', monthlyPackage: '', [field]: value });
            }
            
            return {
                ...prev,
                profile: {
                    ...prev.profile,
                    pricing: newPricing
                }
            };
        });
    };

    const handleAddEdu = () => {
        if (!newEdu.degree || !newEdu.institution || !newEdu.startYear || !newEdu.endYear) {
            setEduError('Please fill in all education fields.');
            return;
        }
        if (newEdu.startYear.length !== 4 || newEdu.endYear.length !== 4) {
            setEduError('Year must be exactly 4 digits.');
            return;
        }
        const startY = parseInt(newEdu.startYear);
        const endY = parseInt(newEdu.endYear);
        if (startY < 1950 || startY > new Date().getFullYear() + 10 || endY < 1950 || endY > new Date().getFullYear() + 10) {
            setEduError('Please enter a valid year.');
            return;
        }
        if (startY > endY) {
            setEduError('Start year cannot be after end year.');
            return;
        }
        setEduError('');
        setFormData(prev => ({
            ...prev,
            profile: { ...prev.profile, education: [...prev.profile.education, newEdu] }
        }));
        setNewEdu({ degree: '', institution: '', startYear: '', endYear: '' });
        setShowAddEdu(false);
    };

    const handleRemoveEdu = (index) => {
        setFormData(prev => {
            const updated = [...prev.profile.education];
            updated.splice(index, 1);
            return { ...prev, profile: { ...prev.profile, education: updated } };
        });
    };

    const handleAddExp = () => {
        if (!newExp.title || !newExp.company || !newExp.startYear || !newExp.endYear || !newExp.description) {
            setExpError('Please fill in all required experience fields.');
            return;
        }
        if (newExp.startYear.length !== 4 || (newExp.endYear !== 'Present' && newExp.endYear.length !== 4)) {
            setExpError('Year must be exactly 4 digits.');
            return;
        }
        const startY = parseInt(newExp.startYear);
        if (startY < 1950 || startY > new Date().getFullYear() + 10) {
            setExpError('Please enter a valid start year.');
            return;
        }
        if (newExp.endYear !== 'Present') {
            const endY = parseInt(newExp.endYear);
            if (endY < 1950 || endY > new Date().getFullYear() + 10) {
                setExpError('Please enter a valid end year.');
                return;
            }
            if (startY > endY) {
                setExpError('Start year cannot be after end year.');
                return;
            }
        }
        setExpError('');
        setFormData(prev => ({
            ...prev,
            profile: { ...prev.profile, experience: [...prev.profile.experience, newExp] }
        }));
        setNewExp({ title: '', company: '', startYear: '', endYear: '', description: '' });
        setShowAddExp(false);
    };

    const handleRemoveExp = (index) => {
        setFormData(prev => {
            const updated = [...prev.profile.experience];
            updated.splice(index, 1);
            return { ...prev, profile: { ...prev.profile, experience: updated } };
        });
    };

    const toggleAvailabilitySlot = (day, slot) => {
        setFormData(prev => {
            const currentAvailability = prev.profile.availability || [];
            const dayIndex = currentAvailability.findIndex(a => a.day === day);
            
            if (dayIndex === -1) {
                return {
                    ...prev,
                    profile: {
                        ...prev.profile,
                        availability: [...currentAvailability, { day, slots: [slot] }]
                    }
                };
            } else {
                const dayObj = currentAvailability[dayIndex];
                const hasSlot = dayObj.slots.includes(slot);
                
                const newSlots = hasSlot 
                    ? dayObj.slots.filter(s => s !== slot)
                    : [...dayObj.slots, slot];
                
                const newAvailability = [...currentAvailability];
                newAvailability[dayIndex] = { ...dayObj, slots: newSlots };
                
                return {
                    ...prev,
                    profile: {
                        ...prev.profile,
                        availability: newAvailability
                    }
                };
            }
        });
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        setPwdError('');
        setPwdSuccess('');
        
        if (pwdData.new !== pwdData.confirm) {
            setPwdError('New passwords do not match');
            return;
        }
        if (pwdData.new.length < 8) {
            setPwdError('Password must be at least 8 characters long');
            return;
        }

        setPwdLoading(true);
        const res = await updatePassword(pwdData.current, pwdData.new);
        if (res.success) {
            setPwdSuccess('Password updated successfully!');
            setPwdData({ current: '', new: '', confirm: '' });
            setTimeout(() => {
                setShowPwdModal(false);
                setPwdSuccess('');
            }, 2000);
        } else {
            setPwdError(res.message || 'Failed to update password');
        }
        setPwdLoading(false);
    };

    const handle2FAToggle = async (e) => {
        const enabled = e.target.checked;
        const res = await toggleTwoFactor(enabled);
        if (!res.success) {
            alert('Failed to toggle Two-Factor Authentication');
        }
    };

    const handlePhotoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setPhotoFile(file);
            setPhotoPreview(URL.createObjectURL(file));
        }
    };

    const handleIdFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setIdentityFile(file);
        }
    };

    const handleCertChange = (e) => {
        if (e.target.files) {
            setCertFiles(prev => [...prev, ...Array.from(e.target.files)]);
        }
    };

    const handleRemoveCertFile = (index) => {
        setCertFiles(prev => prev.filter((_, i) => i !== index));
    };

    const handleRemoveExistingCert = (index) => {
        setFormData(prev => {
            const updated = [...prev.profile.certificates];
            updated.splice(index, 1);
            return { ...prev, profile: { ...prev.profile, certificates: updated } };
        });
    };

    const handlePortChange = (e) => {
        if (e.target.files) {
            setPortFiles(prev => [...prev, ...Array.from(e.target.files)]);
        }
    };

    const handleRemovePortFile = (index) => {
        setPortFiles(prev => prev.filter((_, i) => i !== index));
    };

    const handleRemoveExistingPort = (index) => {
        setFormData(prev => {
            const updated = [...prev.profile.portfolio];
            updated.splice(index, 1);
            return { ...prev, profile: { ...prev.profile, portfolio: updated } };
        });
    };

    const handleSubmit = async () => {
        setLoading(true);
        setSuccessMessage('');
        
        const submitData = new FormData();
        
        // Add profile data as JSON string
        submitData.append('profile', JSON.stringify(formData.profile));
        
        // Add photo if exists
        if (photoFile) {
            submitData.append('photo', photoFile);
        }

        // Add certificates
        certFiles.forEach(file => {
            submitData.append('certificates', file);
        });

        // Add portfolio
        portFiles.forEach(file => {
            submitData.append('portfolio', file);
        });

        if (identityFile) {
            submitData.append('identityDocument', identityFile);
        }

        const res = await updateProfile(submitData);
        if (res.success) {
            setSuccessMessage('Profile updated successfully!');
            setCertFiles([]);
            setPortFiles([]);
            setPhotoFile(null);
            setTimeout(() => setSuccessMessage(''), 3000);
        } else {
            alert('Error updating profile: ' + res.message);
        }
        setLoading(false);
    };

    const profileTabs = [
        { id: 'basic_prof', label: 'Basic & Professional', icon: '👤' },
        { id: 'teach_price', label: 'Teaching & Pricing', icon: '📚' },
        { id: 'edu_exp', label: 'Edu & Exp', icon: '🎓' },
        { id: 'cert_port', label: 'Cert & Portfolio', icon: '🖼' },
        { id: 'acc_soc_ver', label: 'Account & Social', icon: '🔐' },
        { id: 'avail_loc_cal', label: 'Schedule & Location', icon: '📅' }
    ];

    return (
        <div className="w-full animate-fade-in pb-20">
            <HeaderLeft>
                <h1 className="text-xl sm:text-2xl font-bold text-brand-dark hidden lg:block">Tutor Profile</h1>
            </HeaderLeft>
            {/* Profile Sub Tabs */}
            <div className="flex w-full gap-2 pb-2 mb-2">
                {profileTabs.map(tab => (
                    <button 
                        key={tab.id}
                        onClick={() => setActiveProfileTab(tab.id)}
                        className={`flex-1 flex items-center justify-center gap-2 px-2 py-2 rounded-xl text-[13px] lg:text-sm font-bold whitespace-nowrap transition-all ${activeProfileTab === tab.id ? 'bg-[#276738] text-white shadow-md' : 'bg-white text-slate-500 hover:bg-slate-50 border border-slate-100'}`}
                    >
                        <span>{tab.icon}</span>
                        <span className="hidden sm:inline">{tab.label}</span>
                        <span className="sm:hidden">{tab.label.split(' ')[0]}</span>
                    </button>
                ))}
            </div>

            <div className="space-y-6" ref={profileRef}>
                {/* 👤 Basic Information */}
                {activeProfileTab === 'basic_prof' && (
                <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgba(39,103,56,0.08)] p-6 lg:p-8">
                    <h3 className="text-lg font-extrabold text-slate-800 mb-6 flex items-center gap-2"><span>👤</span> Basic Information</h3>
                    <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 pb-8 border-b border-slate-100 mb-6">
                        <div className="relative">
                            <img src={photoPreview || "https://ui-avatars.com/api/?name=" + (user?.name || "Tutor") + "&background=276738&color=fff"} alt="Avatar" className="w-24 h-24 rounded-2xl object-cover ring-4 ring-slate-50 shadow-sm bg-slate-100" />
                        </div>
                        <div className="text-center sm:text-left mt-2">
                            <input 
                                type="file" 
                                accept="image/*" 
                                className="hidden" 
                                ref={fileInputRef} 
                                onChange={handlePhotoChange} 
                            />
                            <button onClick={() => fileInputRef.current?.click()} className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 px-5 py-2.5 rounded-xl text-sm font-bold transition-colors mb-2 shadow-sm">
                                Change Photo
                            </button>
                            <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wide">JPG, GIF or PNG. Max size of 1MB</p>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-2">First Name</label>
                            <input type="text" name="name" value={formData.name.split(' ')[0] || ''} readOnly className="w-full bg-slate-100/50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-500 cursor-not-allowed" />
                        </div>
                        <div>
                            <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-2">Last Name</label>
                            <input type="text" name="lastName" value={formData.name.split(' ').slice(1).join(' ') || ''} readOnly className="w-full bg-slate-100/50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-500 cursor-not-allowed" />
                        </div>
                        <div>
                            <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-2">Email Address</label>
                            <input type="email" defaultValue={user?.email || ''} className="w-full bg-slate-100/50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-500 cursor-not-allowed" readOnly />
                        </div>
                        <div>
                            <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-2">Phone Number</label>
                            <input type="tel" name="mobile" value={formData.mobile} readOnly className="w-full bg-slate-100/50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-500 cursor-not-allowed" />
                        </div>
                        <div>
                            <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-2">Gender</label>
                            <select name="gender" value={formData.profile.gender || 'Any'} onChange={handleProfileChange} className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 focus:outline-none focus:border-[#276738] focus:bg-white transition-colors">
                                <option value="Any">Any / Prefer not to say</option>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                            </select>
                        </div>
                    </div>
                </div>
                )}

                {/* 🎓 Professional Information */}
                {activeProfileTab === 'basic_prof' && (
                <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgba(39,103,56,0.08)] p-6 lg:p-8">
                    <h3 className="text-lg font-extrabold text-slate-800 mb-6 flex items-center gap-2"><span>🎓</span> Professional Information</h3>
                    <div className="space-y-6">
                        <div>
                            <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-2">Professional Tagline</label>
                            <input type="text" name="tagline" value={formData.profile.tagline} onChange={handleProfileChange} placeholder="Senior Mathematics & Science Tutor" className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 focus:outline-none focus:border-[#276738] focus:bg-white transition-colors" />
                        </div>
                        <div>
                            <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-2">Professional Bio</label>
                            <textarea rows="4" name="bio" value={formData.profile.bio} onChange={handleProfileChange} placeholder="Passionate educator with over 10 years of experience..." className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 focus:outline-none focus:border-[#276738] focus:bg-white transition-colors resize-none"></textarea>
                        </div>
                        <div className="animate-fade-in">
                            <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-2">Languages Spoken</label>
                            <MultiSelectDropdown 
                                options={languageOptions}
                                selectedValues={selectedLanguages}
                                onChange={(val) => {
                                    setFormData(prev => ({
                                        ...prev,
                                        profile: { ...prev.profile, languages: val }
                                    }));
                                }}
                                placeholder="Select languages you can teach in"
                            />
                        </div>
                    </div>
                </div>
                )}

                {/* 📚 Teaching Profile */}
                {activeProfileTab === 'teach_price' && (
                <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgba(39,103,56,0.08)] p-6 lg:p-8">
                    <h3 className="text-lg font-extrabold text-slate-800 mb-6 flex items-center gap-2"><span>📚</span> Teaching Profile</h3>
                    <div className="grid grid-cols-1 gap-6">
                        <div>
                            <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-2">Categories & Subjects</label>
                            <DynamicCategoryDropdown 
                                categoriesData={homeCategoriesData}
                                selectedItems={formData.profile.primarySubjects ? formData.profile.primarySubjects.split(', ').filter(Boolean) : []}
                                onChange={(val) => {
                                    setFormData(prev => ({
                                        ...prev,
                                        profile: {
                                            ...prev.profile,
                                            primarySubjects: val.join(', ')
                                        }
                                    }));
                                }}
                                placeholder="Select categories and subjects you teach"
                            />
                        </div>
                        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-2">Learning Mode</label>
                                <select name="mode" value={formData.profile.mode} onChange={handleProfileChange} className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 focus:outline-none focus:border-[#276738] focus:bg-white transition-colors">
                                    <option value="Online">Online</option>
                                    <option value="Offline">Offline</option>
                                    <option value="Online & Offline">Online & Offline</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-2">Home Visit Preferences</label>
                                <select name="homeVisit" value={formData.profile.homeVisit} onChange={handleProfileChange} className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 focus:outline-none focus:border-[#276738] focus:bg-white transition-colors">
                                    <option value="Tutor travels to student">Tutor travels to student</option>
                                    <option value="Student travels to tutor">Student travels to tutor</option>
                                    <option value="Both">Both</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>
                )}

                {/* 🕒 Teaching Availability */}
                {activeProfileTab === 'avail_loc_cal' && (
                <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgba(39,103,56,0.08)] p-6 lg:p-8">
                    <h3 className="text-lg font-extrabold text-slate-800 mb-6 flex items-center gap-2"><span>🕒</span> Teaching Availability</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-2">Commitment Type</label>
                            <select name="commitmentType" value={formData.profile.commitmentType} onChange={handleProfileChange} className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 focus:outline-none focus:border-[#276738] focus:bg-white transition-colors">
                                <option>Part-Time</option>
                                <option>Full-Time</option>
                                <option>Weekends Only</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-2">Hours per week</label>
                            <input type="number" name="hoursPerWeek" value={formData.profile.hoursPerWeek} onChange={handleProfileChange} placeholder="20" className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 focus:outline-none focus:border-[#276738] focus:bg-white transition-colors" />
                        </div>
                        <div className="sm:col-span-2 flex items-center justify-between p-4 border border-emerald-100 rounded-xl bg-emerald-50/30">
                            <div>
                                <div className="font-extrabold text-slate-800 text-sm">Offer a Free Demo Class?</div>
                                <div className="text-xs font-semibold text-slate-500 mt-1">Allow students to book a 30-minute free trial with you to see if it's a good fit.</div>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer shrink-0">
                                <input type="checkbox" className="sr-only peer" checked={formData.profile.freeDemo} onChange={(e) => setFormData(prev => ({ ...prev, profile: { ...prev.profile, freeDemo: e.target.checked } }))} />
                                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#276738]"></div>
                            </label>
                        </div>
                    </div>
                </div>
                )}

                {/* 📍 Location */}
                {activeProfileTab === 'avail_loc_cal' && (
                <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgba(39,103,56,0.08)] p-6 lg:p-8">
                    <h3 className="text-lg font-extrabold text-slate-800 mb-6 flex items-center gap-2"><span>📍</span> Location</h3>
                    <div className="grid grid-cols-1 gap-6">
                        <div>
                            <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-2">City / Area</label>
                            <LocationDropdown 
                                value={formData.profile.city}
                                onChange={(val) => setFormData(prev => ({ ...prev, profile: { ...prev.profile, city: val } }))}
                            />
                        </div>
                    </div>
                </div>
                )}

                {/* 💰 Pricing */}
                {activeProfileTab === 'teach_price' && (
                <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgba(39,103,56,0.08)] p-6 lg:p-8">
                    <h3 className="text-lg font-extrabold text-slate-800 mb-6 flex items-center gap-2"><span>💰</span> Pricing</h3>
                    {selectedCategories.length === 0 ? (
                        <div className="text-sm font-bold text-slate-500 text-center py-4 bg-slate-50 rounded-xl border border-slate-100">
                            Please select at least one Class / Category above to set your pricing.
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {selectedCategories.map((className) => {
                                const pricingData = formData.profile.pricing?.find(p => p.className === className) || { hourlyRate: '', monthlyPackage: '' };
                                return (
                                    <div key={className} className="p-5 border border-emerald-100 bg-emerald-50/20 rounded-xl">
                                        <div className="font-extrabold text-emerald-800 text-sm mb-4 border-b border-emerald-100 pb-2">{className} Pricing</div>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                            <div>
                                                <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-2">Hourly Rate (BD)</label>
                                                <input 
                                                    type="number" 
                                                    value={pricingData.hourlyRate} 
                                                    onChange={(e) => handlePricingChange(className, 'hourlyRate', e.target.value)} 
                                                    placeholder="800" 
                                                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 focus:outline-none focus:border-[#276738] transition-colors shadow-sm" 
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-2">Monthly Package (BD)</label>
                                                <input 
                                                    type="number" 
                                                    value={pricingData.monthlyPackage} 
                                                    onChange={(e) => handlePricingChange(className, 'monthlyPackage', e.target.value)} 
                                                    placeholder="10000" 
                                                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 focus:outline-none focus:border-[#276738] transition-colors shadow-sm" 
                                                />
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
                )}

                {/* 🎓 Education */}
                {activeProfileTab === 'edu_exp' && (
                <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgba(39,103,56,0.08)] p-6 lg:p-8">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-extrabold text-slate-800 flex items-center gap-2"><span>🎓</span> Education</h3>
                        <button type="button" onClick={() => setShowAddEdu(!showAddEdu)} className="text-xs font-bold text-[#276738] hover:text-[#1e522a]">{showAddEdu ? 'Cancel' : '+ Add Degree'}</button>
                    </div>

                    {showAddEdu && (
                        <div className="bg-slate-50 border border-slate-100 p-5 rounded-xl mb-6 space-y-4">
                            {eduError && <div className="text-red-500 text-xs font-bold bg-red-50 p-2 rounded-lg border border-red-100">{eduError}</div>}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Degree</label>
                                    <select value={newEdu.degree} onChange={e => setNewEdu({...newEdu, degree: e.target.value})} className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm font-bold text-slate-800 focus:outline-none focus:border-[#276738]">
                                        <option value="">Select Degree</option>
                                        <option value="High School">High School</option>
                                        <option value="Diploma">Diploma</option>
                                        <option value="B.A.">B.A.</option>
                                        <option value="B.Sc.">B.Sc.</option>
                                        <option value="B.Com.">B.Com.</option>
                                        <option value="B.E./B.Tech.">B.E./B.Tech.</option>
                                        <option value="M.A.">M.A.</option>
                                        <option value="M.Sc.">M.Sc.</option>
                                        <option value="M.Com.">M.Com.</option>
                                        <option value="M.E./M.Tech.">M.E./M.Tech.</option>
                                        <option value="Ph.D.">Ph.D.</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Institution</label>
                                    <input type="text" placeholder="e.g. University of Delhi" value={newEdu.institution} onChange={e => setNewEdu({...newEdu, institution: e.target.value})} className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm font-bold text-slate-800 focus:outline-none focus:border-[#276738]" />
                                </div>
                                <div>
                                    <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Start Year</label>
                                    <input type="text" placeholder="YYYY" value={newEdu.startYear} onChange={e => setNewEdu({...newEdu, startYear: e.target.value.replace(/\D/g, '').slice(0, 4)})} className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm font-bold text-slate-800 focus:outline-none focus:border-[#276738]" />
                                </div>
                                <div>
                                    <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">End Year</label>
                                    <input type="text" placeholder="YYYY" value={newEdu.endYear} onChange={e => setNewEdu({...newEdu, endYear: e.target.value.replace(/\D/g, '').slice(0, 4)})} className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm font-bold text-slate-800 focus:outline-none focus:border-[#276738]" />
                                </div>
                            </div>
                            <button type="button" onClick={handleAddEdu} className="w-full sm:w-auto bg-[#276738] text-white px-5 py-2 rounded-lg text-sm font-bold hover:bg-[#1e522a] transition-colors">Add</button>
                        </div>
                    )}

                    <div className="space-y-4">
                        {formData.profile.education?.map((edu, idx) => (
                            <div key={idx} className="bg-slate-50/50 p-4 rounded-xl border border-slate-100 flex justify-between items-start group">
                                <div>
                                    <div className="font-extrabold text-slate-800">{edu.degree}</div>
                                    <div className="text-xs font-bold text-slate-500">{edu.institution} • {edu.startYear} - {edu.endYear}</div>
                                </div>
                                <button type="button" onClick={() => handleRemoveEdu(idx)} className="text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity" title="Remove">
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                </button>
                            </div>
                        ))}
                        {formData.profile.education?.length === 0 && !showAddEdu && (
                            <div className="text-sm font-bold text-slate-400 text-center py-4">No education details added yet.</div>
                        )}
                    </div>
                </div>
                )}

                {/* 💼 Experience */}
                {activeProfileTab === 'edu_exp' && (
                <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgba(39,103,56,0.08)] p-6 lg:p-8 mt-6">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-extrabold text-slate-800 flex items-center gap-2"><span>💼</span> Experience</h3>
                        <button type="button" onClick={() => setShowAddExp(!showAddExp)} className="text-xs font-bold text-[#276738] hover:text-[#1e522a]">{showAddExp ? 'Cancel' : '+ Add Experience'}</button>
                    </div>

                    {showAddExp && (
                        <div className="bg-slate-50 border border-slate-100 p-5 rounded-xl mb-6 space-y-4">
                            {expError && <div className="text-red-500 text-xs font-bold bg-red-50 p-2 rounded-lg border border-red-100">{expError}</div>}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Job Title / Role</label>
                                    <input type="text" placeholder="e.g. Senior Faculty" value={newExp.title} onChange={e => setNewExp({...newExp, title: e.target.value})} className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm font-bold text-slate-800 focus:outline-none focus:border-[#276738]" />
                                </div>
                                <div>
                                    <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Company / Institution</label>
                                    <input type="text" placeholder="e.g. Apex Learning" value={newExp.company} onChange={e => setNewExp({...newExp, company: e.target.value})} className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm font-bold text-slate-800 focus:outline-none focus:border-[#276738]" />
                                </div>
                                <div>
                                    <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Start Year</label>
                                    <input type="text" placeholder="YYYY" value={newExp.startYear} onChange={e => setNewExp({...newExp, startYear: e.target.value.replace(/\D/g, '').slice(0, 4)})} className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm font-bold text-slate-800 focus:outline-none focus:border-[#276738]" />
                                </div>
                                <div>
                                    <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">End Year</label>
                                    <div className="flex items-center gap-2">
                                        <input type="text" disabled={newExp.endYear === 'Present'} placeholder="YYYY" value={newExp.endYear === 'Present' ? '' : newExp.endYear} onChange={e => setNewExp({...newExp, endYear: e.target.value.replace(/\D/g, '').slice(0, 4)})} className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm font-bold text-slate-800 focus:outline-none focus:border-[#276738] disabled:bg-slate-100 disabled:text-slate-400" />
                                        <label className="flex items-center gap-1 text-xs font-bold text-slate-600 whitespace-nowrap cursor-pointer">
                                            <input type="checkbox" checked={newExp.endYear === 'Present'} onChange={e => setNewExp({...newExp, endYear: e.target.checked ? 'Present' : ''})} className="w-3.5 h-3.5 rounded border-slate-300 text-[#276738] focus:ring-[#276738]" />
                                            Present
                                        </label>
                                    </div>
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="block text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-1">Description</label>
                                    <textarea rows="2" placeholder="Briefly describe your responsibilities..." value={newExp.description} onChange={e => setNewExp({...newExp, description: e.target.value})} className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm font-bold text-slate-800 focus:outline-none focus:border-[#276738] resize-none"></textarea>
                                </div>
                            </div>
                            <button type="button" onClick={handleAddExp} className="w-full sm:w-auto bg-[#276738] text-white px-5 py-2 rounded-lg text-sm font-bold hover:bg-[#1e522a] transition-colors">Add</button>
                        </div>
                    )}

                    <div className="space-y-4">
                        {formData.profile.experience?.map((exp, idx) => (
                            <div key={idx} className="bg-slate-50/50 p-4 rounded-xl border border-slate-100 flex justify-between items-start group">
                                <div>
                                    <div className="font-extrabold text-slate-800">{exp.title}</div>
                                    <div className="text-xs font-bold text-slate-500">{exp.company} • {exp.startYear} - {exp.endYear}</div>
                                    {exp.description && <p className="text-xs font-semibold text-slate-600 mt-2">{exp.description}</p>}
                                </div>
                                <button type="button" onClick={() => handleRemoveExp(idx)} className="text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity" title="Remove">
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                </button>
                            </div>
                        ))}
                        {formData.profile.experience?.length === 0 && !showAddExp && (
                            <div className="text-sm font-bold text-slate-400 text-center py-4">No experience details added yet.</div>
                        )}
                    </div>
                </div>
                )}

                {/* 📄 Certificates */}
                {activeProfileTab === 'cert_port' && (
                <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgba(39,103,56,0.08)] p-6 lg:p-8">
                    <h3 className="text-lg font-extrabold text-slate-800 mb-6 flex items-center gap-2"><span>📄</span> Certificates</h3>
                    <div className="space-y-4 mb-6">
                        {formData.profile.certificates?.map((cert, idx) => (
                            <div key={`exist-cert-${idx}`} className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border border-slate-200">
                                <a href={`http://localhost:5500${cert}`} target="_blank" rel="noreferrer" className="text-sm font-bold text-[#276738] hover:underline break-all">{cert.split('/').pop()}</a>
                                <button type="button" onClick={() => handleRemoveExistingCert(idx)} className="text-red-400 hover:text-red-600"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                            </div>
                        ))}
                        {certFiles.map((file, idx) => (
                            <div key={`new-cert-${idx}`} className="flex justify-between items-center bg-blue-50 p-4 rounded-xl border border-blue-200">
                                <span className="text-sm font-bold text-blue-700 break-all">{file.name} (New)</span>
                                <button type="button" onClick={() => handleRemoveCertFile(idx)} className="text-red-400 hover:text-red-600"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                            </div>
                        ))}
                    </div>
                    <input type="file" multiple accept=".pdf,.jpg,.jpeg,.png" ref={certInputRef} onChange={handleCertChange} className="hidden" />
                    <div onClick={() => certInputRef.current.click()} className="border-2 border-dashed border-slate-200 rounded-xl p-8 flex flex-col items-center justify-center text-center bg-slate-50/50 hover:bg-slate-50 transition-colors cursor-pointer">
                        <svg className="w-8 h-8 text-slate-400 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
                        <div className="text-sm font-bold text-slate-700">Click to upload certificates</div>
                        <div className="text-[10px] font-bold text-slate-400 uppercase mt-1">PDF, JPG, PNG</div>
                    </div>
                </div>
                )}

                {/* 🖼 Portfolio */}
                {activeProfileTab === 'cert_port' && (
                <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgba(39,103,56,0.08)] p-6 lg:p-8 mt-6">
                    <h3 className="text-lg font-extrabold text-slate-800 mb-6 flex items-center gap-2"><span>🖼</span> Portfolio</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {formData.profile.portfolio?.map((imgUrl, idx) => (
                            <div key={`exist-port-${idx}`} className="relative aspect-square bg-slate-100 rounded-xl overflow-hidden border border-slate-200 group">
                                <img src={`http://localhost:5500${imgUrl}`} className="w-full h-full object-cover" alt="Portfolio" />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <button type="button" onClick={() => handleRemoveExistingPort(idx)} className="bg-white p-2 rounded-full text-red-500 hover:scale-110 transition-transform"><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                                </div>
                            </div>
                        ))}
                        {portFiles.map((file, idx) => (
                            <div key={`new-port-${idx}`} className="relative aspect-square bg-slate-100 rounded-xl overflow-hidden border border-blue-200 group">
                                <img src={URL.createObjectURL(file)} className="w-full h-full object-cover" alt="New Portfolio" />
                                <div className="absolute top-2 right-2 bg-blue-500 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow">NEW</div>
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <button type="button" onClick={() => handleRemovePortFile(idx)} className="bg-white p-2 rounded-full text-red-500 hover:scale-110 transition-transform"><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                                </div>
                            </div>
                        ))}
                        
                        <input type="file" multiple accept="image/*" ref={portInputRef} onChange={handlePortChange} className="hidden" />
                        <div onClick={() => portInputRef.current.click()} className="aspect-square border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center text-slate-400 hover:bg-slate-50 cursor-pointer transition-colors">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
                        </div>
                    </div>
                </div>
                )}

                {/* 🌐 Social Links */}
                {activeProfileTab === 'acc_soc_ver' && (
                <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgba(39,103,56,0.08)] p-6 lg:p-8">
                    <h3 className="text-lg font-extrabold text-slate-800 mb-6 flex items-center gap-2"><span>🌐</span> Social Links</h3>
                    <div className="space-y-4">
                        <div className="flex bg-slate-50/50 border border-slate-200 rounded-xl overflow-hidden focus-within:border-[#276738] transition-colors">
                            <div className="bg-slate-100 px-4 py-3 text-slate-500 font-bold text-sm border-r border-slate-200 flex items-center min-w-[100px] justify-center">LinkedIn</div>
                            <input type="text" name="linkedin" value={formData.profile.linkedin} onChange={handleProfileChange} placeholder="linkedin.com/in/aditisharma" className="w-full bg-transparent px-4 py-3 text-sm font-bold text-slate-800 focus:outline-none" />
                        </div>
                        <div className="flex bg-slate-50/50 border border-slate-200 rounded-xl overflow-hidden focus-within:border-[#276738] transition-colors">
                            <div className="bg-slate-100 px-4 py-3 text-slate-500 font-bold text-sm border-r border-slate-200 flex items-center min-w-[100px] justify-center">Twitter</div>
                            <input type="text" name="twitter" value={formData.profile.twitter} onChange={handleProfileChange} placeholder="@adititutors" className="w-full bg-transparent px-4 py-3 text-sm font-bold text-slate-800 focus:outline-none" />
                        </div>
                    </div>
                </div>
                )}

                {/* 🔐 Account Settings */}
                {activeProfileTab === 'acc_soc_ver' && (
                <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgba(39,103,56,0.08)] p-6 lg:p-8">
                    <h3 className="text-lg font-extrabold text-slate-800 mb-6 flex items-center gap-2"><span>🔐</span> Account Settings</h3>
                    
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border border-slate-100 rounded-xl bg-slate-50/50 mb-4 gap-4">
                        <div>
                            <div className="font-extrabold text-slate-800 text-sm">Change Password</div>
                            <div className="text-xs font-semibold text-slate-500 mt-1">Update your account password regularly to keep your account secure.</div>
                        </div>
                        <button className="bg-white border border-slate-200 text-slate-700 px-5 py-2.5 rounded-xl text-xs font-bold hover:bg-slate-50 shadow-sm transition-colors shrink-0">Update Password</button>
                    </div>

                    <div className="flex items-center justify-between p-4 border border-slate-100 rounded-xl bg-slate-50/50">
                        <div>
                            <div className="font-extrabold text-slate-800 text-sm">Two-Factor Authentication</div>
                            <div className="text-xs font-semibold text-slate-500 mt-1">Require an email verification code when logging in.</div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer shrink-0">
                            <input type="checkbox" className="sr-only peer" checked={user?.twoFactorEnabled || false} onChange={handle2FAToggle} />
                            <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#276738]"></div>
                        </label>
                    </div>
                </div>
                )}

                {/* ✅ Verification */}
                {activeProfileTab === 'acc_soc_ver' && (
                <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgba(39,103,56,0.08)] p-6 lg:p-8">
                    <h3 className="text-lg font-extrabold text-slate-800 mb-6 flex items-center gap-2"><span>✅</span> Verification</h3>
                    
                    <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6">
                        {/* Progress Stepper */}
                        <div className="flex items-center justify-between mb-8 relative px-2 sm:px-8">
                            <div className="absolute top-5 left-[10%] right-[10%] h-1 bg-slate-200 -translate-y-1/2 z-0 rounded-full hidden sm:block"></div>
                            
                            {/* Step 1: Upload */}
                            <div className="relative z-10 flex flex-col items-center flex-1">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black transition-all duration-300 ${
                                    !isIdUnsubmitted ? 'bg-[#276738] text-white shadow-lg ring-4 ring-emerald-50' : 'bg-slate-200 text-slate-400'
                                }`}>
                                    {!isIdUnsubmitted ? <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg> : '1'}
                                </div>
                                <div className="text-[10px] sm:text-xs font-bold text-slate-600 mt-2 text-center">Upload ID</div>
                            </div>
                            
                            {/* Line 1 */}
                            <div className={`hidden sm:block absolute top-5 left-[15%] w-[35%] h-1 -translate-y-1/2 z-0 transition-all duration-700 ${!isIdUnsubmitted ? 'bg-[#276738]' : 'bg-transparent'}`}></div>

                            {/* Step 2: Under Review */}
                            <div className="relative z-10 flex flex-col items-center flex-1">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black transition-all duration-300 ${
                                    isIdApproved || isIdPending ? 'bg-[#276738] text-white shadow-lg ring-4 ring-emerald-50' : 
                                    isIdRejected ? 'bg-rose-500 text-white shadow-lg ring-4 ring-rose-50' : 'bg-slate-200 text-slate-400'
                                }`}>
                                    {isIdApproved ? <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg> : 
                                     isIdRejected ? <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg> :
                                     isIdPending ? <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg> : '2'}
                                </div>
                                <div className={`text-[10px] sm:text-xs font-bold mt-2 text-center ${isIdRejected ? 'text-rose-600' : 'text-slate-600'}`}>
                                    {isIdRejected ? 'Rejected' : 'Under Review'}
                                </div>
                            </div>

                            {/* Line 2 */}
                            <div className={`hidden sm:block absolute top-5 left-[50%] w-[35%] h-1 -translate-y-1/2 z-0 transition-all duration-700 delay-300 ${isIdApproved ? 'bg-[#276738]' : 'bg-transparent'}`}></div>

                            {/* Step 3: Verified */}
                            <div className="relative z-10 flex flex-col items-center flex-1">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black transition-all duration-300 ${
                                    isIdApproved ? 'bg-[#276738] text-white shadow-lg ring-4 ring-emerald-50' : 'bg-slate-200 text-slate-400'
                                }`}>
                                    {isIdApproved ? <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg> : '3'}
                                </div>
                                <div className={`text-[10px] sm:text-xs font-bold mt-2 text-center ${isIdApproved ? 'text-[#276738]' : 'text-slate-600'}`}>Verified</div>
                            </div>
                        </div>

                        {/* Content based on status */}
                        {isIdApproved && (
                            <div className="flex items-center gap-4 bg-emerald-50 p-4 sm:p-5 rounded-xl border border-emerald-100 animate-fade-in">
                                <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 shrink-0">
                                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                                </div>
                                <div>
                                    <div className="font-extrabold text-slate-800 text-sm">Identity Verified</div>
                                    <div className="text-xs font-semibold text-slate-600 mt-1">Your government ID has been successfully verified by our team.</div>
                                </div>
                            </div>
                        )}

                        {isIdPending && (
                            <div className="flex items-center gap-4 bg-amber-50 p-4 sm:p-5 rounded-xl border border-amber-100 animate-fade-in">
                                <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center text-amber-600 shrink-0">
                                    <svg className="w-6 h-6 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                </div>
                                <div>
                                    <div className="font-extrabold text-slate-800 text-sm">Verification in progress</div>
                                    <div className="text-xs font-semibold text-slate-600 mt-1">Our team is reviewing your uploaded ID. This usually takes 24-48 hours.</div>
                                </div>
                            </div>
                        )}

                        {(isIdUnsubmitted || isIdRejected) && (
                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-white p-4 sm:p-5 rounded-xl border border-slate-200 animate-fade-in">
                                <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${isIdRejected ? 'bg-rose-100 text-rose-600' : 'bg-slate-100 text-slate-500'}`}>
                                    {isIdRejected ? (
                                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                                    ) : (
                                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M10 21h7a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v11m0 5l3-3m-3 3l-3-3m3 3V10" /></svg>
                                    )}
                                </div>
                                <div className="flex-1 w-full">
                                    <div className={`font-extrabold text-sm ${isIdRejected ? 'text-rose-600' : 'text-slate-800'}`}>
                                        {isIdRejected ? 'Verification Rejected' : 'Upload Identity Document'}
                                    </div>
                                    {getProfileStrength() < 100 ? (
                                        <div className="text-xs font-semibold text-rose-500 mt-1 mb-3">
                                            Please complete your profile to 100% before applying for verification.
                                        </div>
                                    ) : (
                                        <>
                                            <div className="text-xs font-semibold text-slate-600 mt-1 mb-3">
                                                {isIdRejected 
                                                    ? 'Your previous document was rejected. Please upload a clear, valid government ID.' 
                                                    : 'Please upload a valid government ID (Passport, CPR, etc.) to verify your identity.'}
                                            </div>
                                            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                                                <input 
                                                    type="file" 
                                                    accept=".jpg,.jpeg,.png,.pdf" 
                                                    className="hidden" 
                                                    ref={idInputRef} 
                                                    onChange={handleIdFileChange} 
                                                />
                                                <button 
                                                    onClick={() => idInputRef.current?.click()} 
                                                    className="bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-xl text-xs font-bold hover:bg-slate-50 shadow-sm transition-colors w-full sm:w-auto text-center"
                                                >
                                                    Choose File
                                                </button>
                                                <span className="text-xs font-bold text-slate-500 truncate max-w-full sm:max-w-[200px]">
                                                    {identityFile ? identityFile.name : 'No file chosen'}
                                                </span>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
                )}

                {/* 📅 Availability Calendar */}
                {activeProfileTab === 'avail_loc_cal' && (
                <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgba(39,103,56,0.08)] p-6 lg:p-8">
                    <h3 className="text-lg font-extrabold text-slate-800 mb-6 flex items-center gap-2"><span>📅</span> Availability Schedule</h3>
                    <div className="border border-slate-100 rounded-xl overflow-hidden">
                        <div className="bg-slate-50 p-4 border-b border-slate-100 flex justify-between items-center">
                            <div>
                                <div className="font-extrabold text-slate-800 text-sm">Weekly Availability</div>
                                <div className="text-xs font-semibold text-slate-500 mt-1">Select the times you are available to teach each day.</div>
                            </div>
                        </div>
                        <div className="p-6 bg-white overflow-x-auto">
                            <div className="min-w-[800px]">
                                {DAYS.map(day => {
                                    const dayData = (formData.profile.availability || []).find(a => a.day === day) || { slots: [] };
                                    const isActive = dayData.slots.length > 0;
                                    
                                    return (
                                        <div key={day} className="flex border-b border-slate-100 last:border-0 hover:bg-slate-50/50 transition-colors">
                                            <div className="w-32 p-4 flex items-center shrink-0 border-r border-slate-50">
                                                <span className={`text-sm font-extrabold ${isActive ? 'text-[#276738]' : 'text-slate-400'}`}>{day}</span>
                                            </div>
                                            <div className="p-4 flex flex-wrap gap-2 flex-1">
                                                {SLOTS.map(slot => {
                                                    const isSelected = dayData.slots.includes(slot);
                                                    return (
                                                        <button 
                                                            type="button"
                                                            key={`${day}-${slot}`}
                                                            onClick={() => toggleAvailabilitySlot(day, slot)}
                                                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                                                                isSelected 
                                                                    ? 'bg-[#276738] border-[#276738] text-white shadow-sm' 
                                                                    : 'bg-white border-slate-200 text-slate-500 hover:border-[#276738] hover:text-[#276738]'
                                                            }`}
                                                        >
                                                            {slot}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
                )}

                {/* Save Button */}
                <div className="mt-8 flex justify-end items-center gap-4">
                    {successMessage && <span className="text-emerald-600 font-bold text-sm animate-pulse">{successMessage}</span>}
                    <button 
                        onClick={handleSubmit} 
                        disabled={loading}
                        className="bg-[#276738] text-white px-8 py-3 rounded-xl text-sm font-extrabold hover:bg-[#1e522a] shadow-lg shadow-[#276738]/20 transition-all active:scale-95 disabled:opacity-50"
                    >
                        {loading ? 'Saving...' : 'Save All Changes'}
                    </button>
                </div>
            </div>
        </div>
    );
}
