import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { HeaderLeft } from '../../context/HeaderContext';
import LocationDropdown from '../common/LocationDropdown';
import DynamicCategoryDropdown from '../common/DynamicCategoryDropdown';
import { publicApi } from '../../services/publicApi';

export default function AcademyProfileTab({ setActiveTab }) {
    const { user, updateProfile } = useAuth();

    const [formData, setFormData] = useState({
        academyName: '',
        email: '',
        mobile: '',
        description: '',
        established: '',
        location: '',
        totalCoaches: '',
        sportsCategories: [],
        academyType: '',
        coachingTypes: []
    });

    const [isSaving, setIsSaving] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState(false);
    const [galleryFiles, setGalleryFiles] = useState([]);
    const [galleryPreviews, setGalleryPreviews] = useState([]);
    const [sportsDetails, setSportsDetails] = useState([]);
    const [sportsImagesQueue, setSportsImagesQueue] = useState([]);
    const [activeSection, setActiveSection] = useState(null);
    const [activeSport, setActiveSport] = useState(null);
    const [profilePhoto, setProfilePhoto] = useState(null);
    const [profilePhotoPreview, setProfilePhotoPreview] = useState('');
    
    // Identity Verification State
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
    
    const [categoriesData, setCategoriesData] = useState([]);

    useEffect(() => {
        const fetchCategories = async () => {
            const res = await publicApi.getCategories();
            if (res.success && res.data) {
                setCategoriesData(res.data);
            }
        };
        fetchCategories();
    }, []);

    useEffect(() => {
        if (user) {
            const profile = user.profile || {};
            setFormData({
                academyName: user.name || '',
                email: user.email || '',
                mobile: user.mobile || '',
                description: profile.bio || '',
                established: profile.established || '',
                location: profile.location || '',
                totalCoaches: profile.totalCoaches || '',
                sportsCategories: profile.sportsCategories && Array.isArray(profile.sportsCategories) ? profile.sportsCategories : [],
                academyType: profile.academyType || '',
                coachingTypes: profile.coachingTypes || []
            });
            setSportsDetails(profile.sportsDetails || []);
            setProfilePhotoPreview(profile.photo ? `http://localhost:5500${profile.photo}` : '');
        }
    }, [user]);

    useEffect(() => {
        setSportsDetails(prev => {
            const prevMap = new Map(prev.map(p => [p.sportName, p]));
            return formData.sportsCategories.map(sport => {
                if (prevMap.has(sport)) return prevMap.get(sport);
                return { sportName: sport, coachName: '', time: '', images: [] };
            });
        });
    }, [formData.sportsCategories]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        setSaveSuccess(false);
    };

    const handleProfilePhotoChange = async (e) => {
        const file = e.target.files[0];
        if (file) {
            setProfilePhoto(file);
            setProfilePhotoPreview(URL.createObjectURL(file));

            const submitData = new FormData();
            submitData.append('photo', file);
            
            setIsSaving(true);
            try {
                const res = await updateProfile(submitData);
                if (res && res.success) {
                    setProfilePhoto(null); // Clear local state since it's saved
                } else {
                    alert("Failed to save profile photo.");
                }
            } catch (err) {
                console.error("Error saving photo", err);
            } finally {
                setIsSaving(false);
            }
        }
    };

    const handleGalleryChange = (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;

        setGalleryFiles(prev => [...prev, ...files]);

        const previews = files.map(file => URL.createObjectURL(file));
        setGalleryPreviews(prev => [...prev, ...previews]);
    };

    const handleSportDetailChange = (sportName, field, value) => {
        setSportsDetails(prev => prev.map(s => s.sportName === sportName ? { ...s, [field]: value } : s));
    };

    const handleSportImageChange = (sportName, e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;

        const existingImagesCount = sportsDetails.find(s => s.sportName === sportName)?.images?.length || 0;
        const queuedImagesCount = sportsImagesQueue.filter(q => q.sportName === sportName).length;
        if (existingImagesCount + queuedImagesCount + files.length > 5) {
            alert(`You can only upload a maximum of 5 images for ${sportName}.`);
            return;
        }

        const newItems = files.map(f => ({
            sportName,
            file: f,
            preview: URL.createObjectURL(f)
        }));
        setSportsImagesQueue(prev => [...prev, ...newItems]);
    };

    const handleIdFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setIdentityFile(file);
        }
    };

    const toggleSection = (sectionName) => {
        setActiveSection(prev => prev === sectionName ? null : sectionName);
    };

    const toggleSport = (sportName) => {
        setActiveSport(prev => prev === sportName ? null : sportName);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            let response;
            if (galleryFiles.length > 0 || sportsImagesQueue.length > 0 || profilePhoto) {
                const submitData = new FormData();
                const profileObj = {
                    bio: formData.description,
                    established: formData.established,
                    location: formData.location,
                    totalCoaches: formData.totalCoaches,
                    sportsCategories: formData.sportsCategories,
                    academyType: formData.academyType,
                    coachingTypes: formData.coachingTypes,
                    sportsDetails: sportsDetails
                };
                submitData.append('profile', JSON.stringify(profileObj));
                submitData.append('name', formData.academyName);
                submitData.append('mobile', formData.mobile);

                if (profilePhoto) {
                    submitData.append('photo', profilePhoto);
                }

                galleryFiles.forEach(file => {
                    submitData.append('portfolio', file);
                });

                if (sportsImagesQueue.length > 0) {
                    const sportsMap = sportsImagesQueue.map(q => q.sportName);
                    submitData.append('sportsImagesMap', JSON.stringify(sportsMap));
                    sportsImagesQueue.forEach(q => {
                        submitData.append('sportsImages', q.file);
                    });
                }

                if (identityFile) {
                    submitData.append('identityDocument', identityFile);
                }

                response = await updateProfile(submitData);
            } else if (identityFile) {
                const submitData = new FormData();
                const profileObj = {
                    bio: formData.description,
                    established: formData.established,
                    location: formData.location,
                    totalCoaches: formData.totalCoaches,
                    sportsCategories: formData.sportsCategories,
                    academyType: formData.academyType,
                    coachingTypes: formData.coachingTypes,
                    sportsDetails: sportsDetails
                };
                submitData.append('profile', JSON.stringify(profileObj));
                submitData.append('name', formData.academyName);
                submitData.append('mobile', formData.mobile);
                submitData.append('identityDocument', identityFile);
                response = await updateProfile(submitData);
            } else {
                response = await updateProfile({
                    name: formData.academyName,
                    mobile: formData.mobile,
                    bio: formData.description,
                    established: formData.established,
                    location: formData.location,
                    totalCoaches: formData.totalCoaches,
                    sportsCategories: formData.sportsCategories,
                    academyType: formData.academyType,
                    coachingTypes: formData.coachingTypes,
                    sportsDetails: sportsDetails
                });
            }

            if (response && response.success) {
                setSaveSuccess(true);
                setTimeout(() => setSaveSuccess(false), 3000);

                galleryPreviews.forEach(URL.revokeObjectURL);
                setGalleryPreviews([]);
                setGalleryFiles([]);
                sportsImagesQueue.forEach(q => URL.revokeObjectURL(q.preview));
                setSportsImagesQueue([]);
            } else {
                alert("Failed to save profile: " + (response?.message || "Unknown error"));
            }
        } catch (error) {
            console.error("Failed to update profile", error);
        } finally {
            setIsSaving(false);
        }
    };

    const displayInitials = formData.academyName ? formData.academyName.substring(0, 2).toUpperCase() : 'EA';

    return (
        <div className="tab-content active">
            <HeaderLeft>
                <h1 className="text-xl sm:text-2xl font-bold text-brand-dark hidden lg:block">Academy Profile</h1>
            </HeaderLeft>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/*  Left: Profile Info  */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col items-center">
                    <label className="relative mb-4 group cursor-pointer">
                        <div className="w-32 h-32 rounded-2xl overflow-hidden border-4 border-emerald-50 bg-emerald-100 flex items-center justify-center text-4xl font-bold text-brand-primary relative">
                            {profilePhotoPreview ? (
                                <img src={profilePhotoPreview} className="w-full h-full object-cover" alt="Profile" />
                            ) : (
                                displayInitials
                            )}
                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                            </div>
                        </div>
                        <input type="file" accept="image/*" className="hidden" onChange={handleProfilePhotoChange} />
                    </label>
                    <h3 className="text-xl font-bold text-brand-dark text-center">{formData.academyName || 'No Name Set'}</h3>
                    <p className="text-brand-primary font-medium text-sm mb-4">{formData.academyType || 'Not Set'}</p>
                    <div className="w-full border-t border-slate-100 pt-4 flex flex-col gap-3">
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-slate-500">Established</span>
                            <span className="font-bold text-brand-dark">{formData.established || 'Not Set'}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-slate-500">Location</span>
                            <span className="font-bold text-brand-dark">{formData.location || 'Not Set'}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-slate-500">Total Coaches</span>
                            <span className="font-bold text-brand-dark">{formData.totalCoaches || 'Not Set'}</span>
                        </div>
                    </div>

                    <div className="w-full mt-6">
                        <h4 className="text-sm font-bold text-brand-dark mb-2">Sports Categories</h4>
                        <div className="flex flex-wrap gap-2">
                            {formData.sportsCategories && formData.sportsCategories.length > 0 ? formData.sportsCategories.map((sport, index) => (
                                <span key={index} className="bg-slate-100 text-slate-700 text-[11px] font-semibold px-2 py-1 rounded">{sport}</span>
                            )) : <span className="text-slate-400 text-xs italic">No sports added</span>}
                        </div>
                    </div>
                </div>

                {/*  Right: Edit Form & Gallery  */}
                <form className="lg:col-span-2 flex flex-col gap-4" onSubmit={handleSubmit}>
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                        <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center cursor-pointer hover:bg-slate-50 transition-colors" onClick={() => toggleSection('editForm')}>
                            <div className="flex items-center gap-2">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-brand-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                <h2 className="text-lg font-bold text-brand-dark">Edit Academy Profile</h2>
                                <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 text-slate-400 transition-transform duration-300 ${activeSection === 'editForm' ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                            </div>
                        </div>
                        <div className={`grid transition-all duration-300 ease-in-out ${activeSection === 'editForm' ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                            <div className="overflow-hidden">
                                <div className="p-6">
                                <div className="flex flex-col gap-5">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-semibold text-slate-700 mb-1">Academy Name</label>
                                        <input type="text" name="academyName" value={formData.academyName} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all" />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-semibold text-slate-700 mb-1">Academy Type</label>
                                        <input type="text" name="academyType" value={formData.academyType} onChange={handleChange} placeholder="e.g. Multi-Sport Complex" className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-1">Email Address (Read Only)</label>
                                        <input type="email" name="email" value={formData.email} readOnly className="w-full bg-slate-100 border border-slate-200 text-slate-500 rounded-lg px-4 py-2.5 text-sm focus:outline-none cursor-not-allowed transition-all" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-1">Phone Number</label>
                                        <input type="text" name="mobile" value={formData.mobile} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all" />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-semibold text-slate-700 mb-1">Description</label>
                                        <textarea rows="3" name="description" value={formData.description} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all"></textarea>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-1">Established Year</label>
                                        <input type="text" name="established" value={formData.established} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-1">Location</label>
                                        <LocationDropdown
                                            value={formData.location}
                                            onChange={(val) => setFormData({ ...formData, location: val })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-1">Total Coaches</label>
                                        <input type="text" name="totalCoaches" value={formData.totalCoaches} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-1">Sports</label>
                                        <DynamicCategoryDropdown
                                            categoriesData={categoriesData}
                                            selectedItems={formData.sportsCategories}
                                            onChange={(val) => setFormData({ ...formData, sportsCategories: val })}
                                        />
                                    </div>
                                    <div className="md:col-span-2 mt-2">
                                        <label className="block text-sm font-semibold text-slate-700 mb-2">Coaching Types</label>
                                        <div className="flex flex-wrap gap-3">
                                            {['One-on-One Coaching', 'Group Coaching', 'Academy Team Joining'].map(type => (
                                                <label key={type} className={`cursor-pointer flex items-center gap-2 px-4 py-2.5 rounded-lg border ${formData.coachingTypes?.includes(type) ? 'border-brand-primary bg-emerald-50 text-brand-primary' : 'border-slate-200 bg-slate-50 text-slate-600'} transition-all hover:border-brand-primary/50`}>
                                                    <input 
                                                        type="checkbox" 
                                                        className="w-4 h-4 text-brand-primary rounded focus:ring-brand-primary border-slate-300"
                                                        checked={formData.coachingTypes?.includes(type) || false}
                                                        onChange={(e) => {
                                                            const current = formData.coachingTypes || [];
                                                            if (e.target.checked) {
                                                                setFormData(prev => ({ ...prev, coachingTypes: [...current, type] }));
                                                            } else {
                                                                setFormData(prev => ({ ...prev, coachingTypes: current.filter(t => t !== type) }));
                                                            }
                                                            setSaveSuccess(false);
                                                        }}
                                                    />
                                                    <span className="text-sm font-semibold">{type}</span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center justify-end gap-4 mt-6 border-t border-slate-100 pt-4">
                                    {saveSuccess && activeSection === 'editForm' && <span className="text-sm font-medium text-emerald-600 flex items-center gap-1"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg> Saved!</span>}
                                    <button type="submit" disabled={isSaving} className="flex items-center gap-2 bg-brand-primary text-white font-semibold py-2 px-6 rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-70 disabled:cursor-not-allowed">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" /></svg>
                                        {isSaving ? 'Saving...' : 'Save Details'}
                                    </button>
                                </div>
                                </div>
                        </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                        <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center cursor-pointer hover:bg-slate-50 transition-colors" onClick={() => toggleSection('gallery')}>
                            <div className="flex items-center gap-2">
                                <h2 className="text-lg font-bold text-brand-dark">Facility Gallery</h2>
                                <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 text-slate-400 transition-transform duration-300 ${activeSection === 'gallery' ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                            </div>
                            <label className="text-sm text-brand-primary font-semibold hover:underline cursor-pointer" onClick={(e) => e.stopPropagation()}>
                                Upload Images
                                <input type="file" multiple accept="image/*" className="hidden" onChange={handleGalleryChange} />
                            </label>
                        </div>
                        <div className={`grid transition-all duration-300 ease-in-out ${activeSection === 'gallery' ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                            <div className="overflow-hidden">
                                <div className="p-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
                                {user?.profile?.portfolio?.map((url, i) => (
                                    <div key={`exist-${i}`} className="aspect-square bg-slate-100 rounded-xl overflow-hidden relative group">
                                        <img src={`http://localhost:5500${url}`} className="w-full h-full object-cover" />
                                    </div>
                                ))}

                                {galleryPreviews.map((preview, i) => (
                                    <div key={`prev-${i}`} className="aspect-square bg-slate-100 rounded-xl overflow-hidden relative opacity-70">
                                        <img src={preview} className="w-full h-full object-cover" />
                                        {isSaving && (
                                            <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                                                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                </svg>
                                            </div>
                                        )}
                                    </div>
                                ))}

                                <label className="aspect-square bg-slate-100 rounded-xl overflow-hidden border-2 border-dashed border-slate-300 flex items-center justify-center text-slate-400 cursor-pointer hover:bg-slate-50 hover:text-brand-primary transition-colors">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                                    <input type="file" multiple accept="image/*" className="hidden" onChange={handleGalleryChange} />
                                </label>
                            </div>
                                <div className="flex items-center justify-end gap-4 mt-6 border-t border-slate-100 pt-4 px-6 pb-6">
                                    {saveSuccess && activeSection === 'gallery' && <span className="text-sm font-medium text-emerald-600 flex items-center gap-1"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg> Saved!</span>}
                                    <button type="submit" disabled={isSaving} className="bg-brand-primary text-white font-semibold py-2 px-6 rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-70 disabled:cursor-not-allowed">
                                        {isSaving ? 'Saving...' : 'Save Gallery'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {sportsDetails.length > 0 && (
                        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                            <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center cursor-pointer hover:bg-slate-50 transition-colors" onClick={() => toggleSection('sports')}>
                                <div>
                                    <h2 className="text-lg font-bold text-brand-dark">Sports Management</h2>
                                    <p className="text-xs text-slate-500 mt-1">Add specific details and images for each sport you offer.</p>
                                </div>
                                <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 text-slate-400 transition-transform duration-300 ${activeSection === 'sports' ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                            </div>
                            <div className={`grid transition-all duration-300 ease-in-out ${activeSection === 'sports' ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                                <div className="overflow-hidden">
                                    <div className="p-6 flex flex-col gap-8">
                                        {sportsDetails.map((sport, index) => {
                                    const queuedImages = sportsImagesQueue.filter(q => q.sportName === sport.sportName);
                                    const currentCount = (sport.images?.length || 0) + queuedImages.length;

                                    return (
                                        <div key={index} className="bg-slate-50 rounded-xl border border-slate-200 overflow-hidden">
                                            <div className="px-5 py-4 flex justify-between items-center cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => toggleSport(sport.sportName)}>
                                                <h3 className="text-md font-bold text-brand-dark">{sport.sportName}</h3>
                                                <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 text-slate-400 transition-transform duration-300 ${activeSport === sport.sportName ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                                            </div>
                                            
                                            <div className={`grid transition-all duration-300 ease-in-out ${activeSport === sport.sportName ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                                                <div className="overflow-hidden">
                                                    <div className="p-5 border-t border-slate-200">
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                                                        <div>
                                                            <label className="block text-sm font-semibold text-slate-700 mb-1">Coach Name</label>
                                                            <input type="text" value={sport.coachName} onChange={(e) => handleSportDetailChange(sport.sportName, 'coachName', e.target.value)} placeholder="e.g. John Doe" className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all" />
                                                        </div>
                                                        <div>
                                                            <label className="block text-sm font-semibold text-slate-700 mb-1">Timings</label>
                                                            <input type="text" value={sport.time} onChange={(e) => handleSportDetailChange(sport.sportName, 'time', e.target.value)} placeholder="e.g. Mon-Fri 4PM-8PM" className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all" />
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <div className="flex justify-between items-center mb-2">
                                                            <label className="block text-sm font-semibold text-slate-700">Sport Images</label>
                                                            <span className="text-xs font-semibold text-slate-500">{currentCount}/5 uploaded</span>
                                                        </div>
                                                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                                                            {sport.images?.map((url, i) => (
                                                                <div key={`exist-${i}`} className="aspect-square bg-white rounded-lg overflow-hidden border border-slate-200">
                                                                    <img src={`http://localhost:5500${url}`} className="w-full h-full object-cover" />
                                                                </div>
                                                            ))}
                                                            {queuedImages.map((q, i) => (
                                                                <div key={`queue-${i}`} className="aspect-square bg-white rounded-lg overflow-hidden border border-slate-200 relative opacity-70">
                                                                    <img src={q.preview} className="w-full h-full object-cover" />
                                                                    {isSaving && (
                                                                        <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                                                                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            ))}
                                                            {currentCount < 5 && (
                                                                <label className="aspect-square bg-white rounded-lg overflow-hidden border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 cursor-pointer hover:bg-slate-50 hover:text-brand-primary transition-colors">
                                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                                                                    <span className="text-[10px] font-semibold">Add Image</span>
                                                                    <input type="file" multiple accept="image/*" className="hidden" onChange={(e) => handleSportImageChange(sport.sportName, e)} />
                                                                </label>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    );
                                })}
                            </div>
                                <div className="flex items-center justify-end gap-4 mt-6 border-t border-slate-100 pt-4 px-6 pb-6">
                                    {saveSuccess && activeSection === 'sports' && <span className="text-sm font-medium text-emerald-600 flex items-center gap-1"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg> Saved!</span>}
                                    <button type="submit" disabled={isSaving} className="bg-brand-primary text-white font-semibold py-2 px-6 rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-70 disabled:cursor-not-allowed">
                                        {isSaving ? 'Saving...' : 'Save Sports'}
                                    </button>
                                </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Verification Section */}
                    <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgba(39,103,56,0.08)] p-6 lg:p-8 mt-4">
                        <h3 className="text-lg font-extrabold text-slate-800 mb-6 flex items-center gap-2"><span>🛡️</span> Verification</h3>
                        <div className="space-y-4">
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
                                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-slate-50 p-4 sm:p-5 rounded-xl border border-slate-200 animate-fade-in">
                                    <div className={`w-12 h-12 ${isIdRejected ? 'bg-rose-100 text-rose-600' : 'bg-slate-200 text-slate-500'} rounded-full flex items-center justify-center shrink-0`}>
                                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" /></svg>
                                    </div>
                                    <div className="flex-1 w-full">
                                        <div className={`font-extrabold text-sm ${isIdRejected ? 'text-rose-600' : 'text-slate-800'}`}>
                                            {isIdRejected ? 'Verification Rejected' : 'Upload Identity Document'}
                                        </div>
                                        {getProfileStrength() < 100 ? (
                                            <div className="text-xs font-semibold text-rose-500 mt-1 mb-3">
                                                Please complete your academy profile to 100% before applying for verification.
                                            </div>
                                        ) : (
                                            <>
                                                <div className="text-xs font-semibold text-slate-600 mt-1 mb-3">
                                                    {isIdRejected 
                                                        ? 'Your previous document was rejected. Please upload a clear, valid government ID or CR document.' 
                                                        : 'Please upload a valid government ID or CR document to verify your academy.'}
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
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            idInputRef.current?.click();
                                                        }} 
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
                            {(isIdUnsubmitted || isIdRejected) && getProfileStrength() === 100 && (
                                <div className="flex justify-end mt-4">
                                    <button 
                                        type="submit" 
                                        disabled={isSaving} 
                                        className="bg-brand-primary text-white font-semibold py-2 px-6 rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
                                    >
                                        {isSaving ? 'Submitting...' : 'Submit ID for Verification'}
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                </form>
            </div>
        </div>
    );
}
