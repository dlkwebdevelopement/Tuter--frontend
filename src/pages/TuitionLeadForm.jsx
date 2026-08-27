import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import toast from 'react-hot-toast';
import axios from 'axios';
import LocationDropdown from '../components/common/LocationDropdown';
import DynamicCategoryDropdown from '../components/common/DynamicCategoryDropdown';
import Header from '../components/common/Header';
import Breadcrumbs from '../components/common/Breadcrumbs';
import { publicApi } from '../services/publicApi';

export default function TuitionLeadForm() {
    const location = useLocation();
    const navigate = useNavigate();
    const queryParams = new URLSearchParams(location.search);
    const initialCategory = queryParams.get('category') || 'Class 10';
    
    const [categoriesData, setCategoriesData] = useState([]);
    const [curriculumsData, setCurriculumsData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            const catRes = await publicApi.getCategories();
            if (catRes.success) setCategoriesData(catRes.data || []);
            
            const currRes = await publicApi.getCurriculums();
            if (currRes.success) setCurriculumsData(currRes.data || []);
            
            setLoading(false);
        };
        fetchData();
    }, []);

    // Check if initialCategory is exactly a subject in categoriesData
    const isSpecificSubject = React.useMemo(() => {
        return categoriesData.some(cat => {
            const items = cat.subItems || cat.items || [];
            return items.some(sub => (sub.name || sub) === initialCategory);
        });
    }, [initialCategory, categoriesData]);

    useEffect(() => {
        if (isSpecificSubject && !formData.subject) {
            setFormData(prev => ({ ...prev, subject: initialCategory }));
        }
    }, [isSpecificSubject, initialCategory]);

    // Check if category is an academic class (needs curriculum)
    // We can infer this if it's not a specific subject and maybe belongs to certain parent categories.
    // For now, if it's not a specific subject, we might ask for it.
    const isAcademic = React.useMemo(() => {
        if (!initialCategory) return false;
        const cat = initialCategory.toLowerCase();
        
        // Exclude Nursery and Preschool if they shouldn't have a curriculum, 
        // but definitely include 'grade', 'class', 'school', 'academic'.
        const isEarlyChildhood = cat.includes('nursery') || cat.includes('pre school') || cat.includes('preschool') || cat.includes('kindergarten') || cat.includes('kg');
        
        if (isEarlyChildhood) return false; // Early childhood usually doesn't strictly follow CBSE/ICSE boards in this context
        
        return cat.includes('class') || cat.includes('school') || cat.includes('academic') || cat.includes('grade');
    }, [initialCategory]);

    // Check if category is a language selection
    const isLanguageCategory = React.useMemo(() => {
        const langNames = ['english', 'arabic', 'french', 'spanish', 'german', 'hindi', 'malayalam', 'tamil', 'urdu', 'mandarin', 'japanese', 'italian', 'language'];
        return langNames.some(l => initialCategory.toLowerCase().includes(l));
    }, [initialCategory]);

    const [animationParent] = useAutoAnimate();
    const [dropdownAnimation] = useAutoAnimate();
    const [locDropdownAnimation] = useAutoAnimate();

    const [step, setStep] = useState(1);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [formData, setFormData] = useState({
        category: initialCategory,
        city: '',
        curriculum: '',
        subject: isSpecificSubject ? initialCategory : '',
        variation: '',
        studentName: '',
        mobile: '',
        email: '',
        otp: ''
    });

    const stepsConfig = React.useMemo(() => {
        const config = [
            { id: 'location', title: 'Location' }
        ];
        
        if (!isSpecificSubject) {
            config.push({ id: 'subject', title: 'Subject' });
        }
        
        const currentSubject = formData.subject || initialCategory;
        const selectedSub = categoriesData.flatMap(c => c.subItems || []).find(sub => sub.name === currentSubject);
        if (selectedSub && selectedSub.variations && selectedSub.variations.length > 0) {
            config.push({ id: 'variation', title: 'Specialization' });
        }

        config.push(
            { id: 'contact', title: 'Contact' },
            { id: 'verify', title: 'Verify' }
        );
        return config;
    }, [isSpecificSubject, formData.subject, categoriesData, initialCategory]);

    const totalSteps = stepsConfig.length;

    // Handle navigation
    const updateField = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleNext = async () => {
        if (step < totalSteps) {
            if (stepsConfig[step - 1].id === 'contact') {
                setIsSubmitting(true);
                try {
                    const res = await axios.post('http://localhost:5500/api/auth/send-lead-otp', { email: formData.email });
                    if (res.data.success) {
                        toast.success(`OTP sent to ${formData.email}`);
                        setStep(step + 1);
                    } else {
                        toast.error(res.data.message || 'Failed to send OTP');
                    }
                } catch (error) {
                    toast.error(error.response?.data?.message || 'Error sending OTP');
                } finally {
                    setIsSubmitting(false);
                }
            } else {
                setStep(step + 1);
            }
        } else {
            submitForm();
        }
    };

    const handleBack = () => {
        if (step > 1) setStep(step - 1);
        else navigate(-1);
    };

    const submitForm = async () => {
        setIsSubmitting(true);
        try {
            const res = await axios.post('http://localhost:5500/api/auth/verify-lead-otp', { email: formData.email, otp: formData.otp });
            if (res.data.success) {
                toast.success('Email verified successfully!');
                const finalSubject = formData.variation ? formData.variation : (formData.subject !== 'Other (Not Listed)' && formData.subject ? formData.subject : (isSpecificSubject ? initialCategory : 'Mathematics'));
                
                const studentInfo = {
                    name: formData.studentName || 'Student Applicant',
                    email: formData.email,
                    phone: formData.mobile ? `+973 ${formData.mobile}` : '+973 39000000',
                    location: formData.city !== 'Other (Not Listed)' ? formData.city : 'Manama',
                    subject: finalSubject,
                    curriculum: formData.curriculum !== 'Other (Not Listed)' && formData.curriculum ? formData.curriculum : 'CBSE'
                };
                sessionStorage.setItem('student_contact_info', JSON.stringify(studentInfo));

                navigate('/teachers', {
                    state: {
                        city: formData.city !== 'Other (Not Listed)' ? formData.city : 'All',
                        subject: finalSubject,
                        board: formData.curriculum !== 'Other (Not Listed)' && formData.curriculum ? formData.curriculum : 'All'
                    }
                });
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Invalid or expired OTP');
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#f8fafc] flex flex-col font-sans">
            <Header />
            <Breadcrumbs />

            <main className="flex-1 flex flex-col items-center justify-center w-full max-w-3xl mx-auto px-4 py-6">
                <div className="bg-white rounded-[1.5rem] w-full max-w-lg shadow-[0_8px_30px_-4px_rgba(39,103,56,0.08)] border border-emerald-50/50 relative">
                        {/* Progress Bar */}
                        <div className="absolute top-0 left-0 h-1.5 bg-emerald-100/50 w-full overflow-hidden rounded-t-[1.5rem]">
                            <div className="h-full bg-[#276738] transition-all duration-500 ease-out rounded-r-full" style={{ width: `${(step / totalSteps) * 100}%` }}></div>
                        </div>

                        <div className="p-6 sm:p-8" ref={animationParent}>
                            
                            <div className="flex justify-between items-center mb-4">
                                {step > 1 ? (
                                    <button onClick={handleBack} className="inline-flex items-center text-sm font-bold text-slate-500 hover:text-[#276738] transition-colors">
                                        ← Back
                                    </button>
                                ) : <div />}
                                <span className="bg-emerald-50 text-[#276738] font-bold text-[10px] px-3 py-1 rounded-full tracking-wide">
                                    Step {step} of {totalSteps}
                                </span>
                            </div>

                            <h2 className="text-xl sm:text-2xl leading-tight font-black text-slate-800 mb-2 text-center">
                                Requesting tuition for {formData.category}
                            </h2>

                            {stepsConfig[step - 1].id === 'location' && (
                                <div className="animate-fade-in mt-4">
                                    <p className="text-[12px] text-slate-500 mb-5 font-medium text-center">We'll find the best teachers near your location.</p>
                                    
                                    <div className="grid grid-cols-1 gap-5 mb-4">
                                        <div>
                                            <label className="block text-[10px] font-bold text-slate-800 uppercase tracking-wide mb-1.5">City / Area</label>
                                            
                                            <LocationDropdown 
                                                value={formData.city.replace('Other (Not Listed)', '')}
                                                onChange={(val) => updateField('city', val)}
                                            />
                                            
                                            <div className="flex items-center gap-1 mt-1.5 text-slate-400 text-[10px] font-medium ml-1">
                                                <span className="text-rose-500 text-xs">📍</span> e.g. Koramangala, Bangalore
                                            </div>

                                            {formData.city === 'Other (Not Listed)' && (
                                                <div className="mt-3 animate-fade-in">
                                                    <input 
                                                        type="text" 
                                                        className="w-full px-4 py-2.5 rounded-xl border border-emerald-200 focus:border-[#276738] focus:ring-1 focus:ring-[#276738] outline-none text-slate-800 text-[14px] placeholder:text-slate-400 transition-all duration-300"
                                                        placeholder="Specify area"
                                                        onChange={(e) => updateField('customCity', e.target.value)}
                                                    />
                                                </div>
                                            )}
                                        </div>

                                        {isAcademic && (
                                            <div>
                                                <label className="block text-[10px] font-bold text-slate-800 uppercase tracking-wide mb-1.5">Curriculum</label>
                                                <select
                                                    className="w-full px-4 py-2.5 rounded-xl border border-emerald-200 focus:border-[#276738] focus:ring-1 focus:ring-[#276738] outline-none text-slate-800 text-[14px] bg-white transition-all duration-300"
                                                    value={formData.curriculum}
                                                    onChange={(e) => updateField('curriculum', e.target.value)}
                                                >
                                                    <option value="">Select Curriculum...</option>
                                                    {curriculumsData.map((curr) => (
                                                        <option key={curr._id} value={curr.name}>{curr.name}</option>
                                                    ))}
                                                    <option value="Other (Not Listed)">Other (Not Listed)</option>
                                                </select>

                                                {formData.curriculum === 'Other (Not Listed)' && (
                                                    <div className="mt-3 animate-fade-in">
                                                        <input 
                                                            type="text" 
                                                            className="w-full px-4 py-2.5 rounded-xl border border-emerald-200 focus:border-[#276738] focus:ring-1 focus:ring-[#276738] outline-none text-slate-800 text-[14px] placeholder:text-slate-400 transition-all duration-300"
                                                            placeholder="Specify curriculum"
                                                            onChange={(e) => updateField('customCurriculum', e.target.value)}
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {stepsConfig[step - 1].id === 'subject' && (
                                <div className="animate-fade-in mt-4">
                                    <p className="text-[12px] text-slate-500 mb-5 font-medium text-center">
                                        {isLanguageCategory ? 'Select your language learning goal & target level.' : `Select the specific subject you need help with.`}
                                    </p>
                                    
                                    {isLanguageCategory && (
                                        <div className="mb-4">
                                            <label className="block text-[10px] font-bold text-slate-800 uppercase tracking-wide mb-1.5">Learning Goal / Level</label>
                                            <select
                                                className="w-full px-4 py-2.5 rounded-xl border border-emerald-200 focus:border-[#276738] focus:ring-1 focus:ring-[#276738] outline-none text-slate-800 text-[14px] bg-white transition-all duration-300"
                                                value={formData.languageGoal || 'Spoken & Conversational'}
                                                onChange={(e) => updateField('languageGoal', e.target.value)}
                                            >
                                                <option value="Spoken & Conversational">Spoken & Conversational</option>
                                                <option value="Beginner (Basic Level)">Beginner (Basic Level)</option>
                                                <option value="Advanced Grammar & Writing">Advanced Grammar & Writing</option>
                                                <option value="IELTS / TOEFL Exam Prep">IELTS / TOEFL Exam Prep</option>
                                                <option value="Business Language">Business Language</option>
                                                <option value="Kids Language Learning">Kids Language Learning</option>
                                            </select>
                                        </div>
                                    )}

                                    <div className="mb-4">
                                        <label className="block text-[10px] font-bold text-slate-800 uppercase tracking-wide mb-1.5">
                                            {isLanguageCategory ? 'Target Language' : 'Subject'}
                                        </label>
                                        
                                        {isLanguageCategory ? (
                                            <input 
                                                type="text" 
                                                readOnly
                                                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 text-[14px] font-medium"
                                                value={formData.category}
                                            />
                                        ) : (
                                            <DynamicCategoryDropdown 
                                                categoriesData={categoriesData}
                                                selectedItems={formData.subject ? formData.subject.replace('Other (Not Listed)', '') : ''}
                                                onChange={(val) => updateField('subject', val)}
                                                singleSelect={true}
                                                placeholder="Select Subject..."
                                            />
                                        )}
                                    </div>
                                    
                                    {!isLanguageCategory && formData.subject === 'Other (Not Listed)' && (
                                        <div className="mb-4 animate-fade-in">
                                            <label className="block text-[10px] font-bold text-slate-800 uppercase tracking-wide mb-1.5">Specify Subject</label>
                                            <input 
                                                type="text" 
                                                className="w-full px-4 py-2.5 rounded-xl border border-emerald-200 focus:border-[#276738] focus:ring-1 focus:ring-[#276738] outline-none text-slate-800 text-[14px] placeholder:text-slate-400 transition-all duration-300"
                                                placeholder="Type your subject here"
                                                onChange={(e) => updateField('customSubject', e.target.value)}
                                            />
                                        </div>
                                    )}
                                </div>
                            )}

                            {stepsConfig[step - 1].id === 'variation' && (
                                <div className="animate-fade-in mt-4">
                                    <p className="text-[12px] text-slate-500 mb-5 font-medium text-center">Which specific area of {formData.subject || initialCategory} are you looking for?</p>
                                    
                                    <div className="mb-4">
                                        <label className="block text-[10px] font-bold text-slate-800 uppercase tracking-wide mb-1.5">Specialization / Variation</label>
                                        
                                        <select
                                            className="w-full px-4 py-2.5 rounded-xl border border-emerald-200 focus:border-[#276738] focus:ring-1 focus:ring-[#276738] outline-none text-slate-800 text-[14px] bg-white transition-all duration-300"
                                            value={formData.variation}
                                            onChange={(e) => updateField('variation', e.target.value)}
                                        >
                                            <option value="">Select a specialization...</option>
                                            {categoriesData.flatMap(c => c.subItems || []).find(sub => sub.name === (formData.subject || initialCategory))?.variations?.map((variation, idx) => (
                                                <option key={idx} value={variation}>{variation}</option>
                                            ))}
                                            <option value="Other (Not Listed)">Other (Not Listed)</option>
                                        </select>
                                    </div>
                                    
                                    {formData.variation === 'Other (Not Listed)' && (
                                        <div className="mb-4 animate-fade-in">
                                            <label className="block text-[10px] font-bold text-slate-800 uppercase tracking-wide mb-1.5">Specify Variation</label>
                                            <input 
                                                type="text" 
                                                className="w-full px-4 py-2.5 rounded-xl border border-emerald-200 focus:border-[#276738] focus:ring-1 focus:ring-[#276738] outline-none text-slate-800 text-[14px] placeholder:text-slate-400 transition-all duration-300"
                                                placeholder="Type your requirement here"
                                                onChange={(e) => updateField('customVariation', e.target.value)}
                                            />
                                        </div>
                                    )}
                                </div>
                            )}

                            {stepsConfig[step - 1].id === 'contact' && (
                                <div className="animate-fade-in mt-4">
                                    <p className="text-[12px] text-slate-500 mb-5 font-medium text-center">How can the teachers contact you?</p>
                                    
                                    <div className="space-y-4 mb-4">
                                        <div>
                                            <label className="block text-[10px] font-bold text-slate-800 uppercase tracking-wide mb-1.5">Student Name</label>
                                            <input 
                                                type="text" 
                                                className="w-full px-4 py-2.5 rounded-xl border border-emerald-200 focus:border-[#276738] focus:ring-1 focus:ring-[#276738] outline-none text-slate-800 text-[14px] placeholder:text-slate-400 transition-all duration-300"
                                                placeholder="Enter student name"
                                                value={formData.studentName}
                                                onChange={(e) => updateField('studentName', e.target.value)}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-bold text-slate-800 uppercase tracking-wide mb-1.5">Email Address</label>
                                            <input 
                                                type="email" 
                                                className="w-full px-4 py-2.5 rounded-xl border border-emerald-200 focus:border-[#276738] focus:ring-1 focus:ring-[#276738] outline-none text-slate-800 text-[14px] placeholder:text-slate-400 transition-all duration-300"
                                                placeholder="Enter email address"
                                                value={formData.email}
                                                onChange={(e) => updateField('email', e.target.value)}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-bold text-slate-800 uppercase tracking-wide mb-1.5">Mobile Number</label>
                                            <div className="relative flex items-center">
                                                <div className="absolute left-4 text-slate-800 text-[14px] font-bold pointer-events-none select-none">
                                                    +973
                                                </div>
                                                <input 
                                                    type="tel" 
                                                    maxLength="8"
                                                    className="w-full pl-14 pr-4 py-2.5 rounded-xl border border-emerald-200 focus:border-[#276738] focus:ring-1 focus:ring-[#276738] outline-none text-slate-800 text-[14px] placeholder:text-slate-400 transition-all duration-300 font-bold tracking-wide"
                                                    placeholder="3XXXXXXX"
                                                    value={formData.mobile}
                                                    onChange={(e) => updateField('mobile', e.target.value.replace(/\D/g, ''))}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {stepsConfig[step - 1].id === 'verify' && (
                                <div className="animate-fade-in text-center mt-4">
                                    <div className="w-12 h-12 bg-emerald-50 text-[#276738] rounded-full flex items-center justify-center mx-auto mb-4">
                                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                        </svg>
                                    </div>
                                    <h2 className="text-xl font-black text-slate-800 mb-1 tracking-tight">Verify Email Address</h2>
                                    <p className="text-[12px] text-slate-500 mb-5 font-medium">Enter the 4-digit OTP sent to {formData.email}</p>
                                    
                                    <div className="max-w-[200px] mx-auto mb-2">
                                        <input 
                                            type="text" 
                                            maxLength="4"
                                            className="w-full text-center tracking-[0.75em] font-mono px-4 py-3 rounded-xl border-2 border-emerald-200 focus:border-[#276738] outline-none text-slate-800 text-xl font-bold transition-all duration-300"
                                            placeholder="••••"
                                            value={formData.otp}
                                            onChange={(e) => updateField('otp', e.target.value.replace(/\D/g, ''))}
                                        />
                                    </div>
                                    <button 
                                        type="button"
                                        onClick={async () => {
                                            try {
                                                await axios.post('http://localhost:5500/api/auth/send-lead-otp', { email: formData.email });
                                                toast.success(`OTP resent to ${formData.email}`);
                                            } catch(err) {
                                                toast.error(err.response?.data?.message || 'Failed to resend OTP');
                                            }
                                        }}
                                        className="text-[11px] font-bold text-[#276738] hover:underline uppercase tracking-wide mt-2"
                                    >
                                        Resend Code
                                    </button>
                                </div>
                            )}

                            <div className="mt-6 pt-2">
                                <button 
                                    onClick={handleNext}
                                    disabled={
                                        isSubmitting || 
                                        (stepsConfig[step - 1].id === 'location' && (!formData.city || (isAcademic && !formData.curriculum))) || 
                                        (stepsConfig[step - 1].id === 'subject' && !formData.subject) || 
                                        (stepsConfig[step - 1].id === 'variation' && !formData.variation) || 
                                        (stepsConfig[step - 1].id === 'contact' && (!formData.studentName || !formData.email || !formData.mobile || formData.mobile.length < 8)) ||
                                        (stepsConfig[step - 1].id === 'verify' && formData.otp.length < 4)
                                    }
                                    className="w-full flex items-center justify-center gap-2 bg-[#276738] text-white font-bold rounded-full py-3.5 hover:bg-[#1e522b] transition-all duration-300 shadow-lg shadow-[#276738]/20 disabled:opacity-70 disabled:cursor-not-allowed text-[14px]"
                                >
                                    {isSubmitting ? 'Processing...' : (stepsConfig[step - 1].id === 'verify' ? 'Verify & Submit' : 'Continue')} 
                                    {!isSubmitting && stepsConfig[step - 1].id !== 'verify' && (
                                        <svg className="w-4 h-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
            </main>
        </div>
    );
}
