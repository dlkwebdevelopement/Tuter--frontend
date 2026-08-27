import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import LocationDropdown from '../components/common/LocationDropdown';
import DynamicCategoryDropdown from '../components/common/DynamicCategoryDropdown';
import Header from '../components/common/Header';
import Breadcrumbs from '../components/common/Breadcrumbs';
import { publicApi } from '../services/publicApi';

export default function SportsAcademyForm() {
    const location = useLocation();
    const navigate = useNavigate();
    const queryParams = new URLSearchParams(location.search);
    const initialCategory = queryParams.get('category') || '';
    const [animationParent] = useAutoAnimate();

    const [categoriesData, setCategoriesData] = React.useState([]);

    React.useEffect(() => {
        const fetchCategories = async () => {
            const res = await publicApi.getCategories();
            if (res.success) {
                setCategoriesData(res.data || []);
            }
        };
        fetchCategories();
    }, []);

    const [step, setStep] = useState(1);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [teacherCount, setTeacherCount] = useState(Math.floor(Math.random() * 20) + 15);

    const [formData, setFormData] = useState({
        category: initialCategory,
        city: '',
        sportsSkill: '',
        sportsCoachingType: '',
        studentName: '',
        studentDob: '',
        genderPreference: '',
        requirements: '',
        mobile: '',
        email: '',
        otp: ''
    });

    const [otpArray, setOtpArray] = useState(['', '', '', '']);

    const totalSteps = 3;

    const updateField = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleOtpChange = (index, value) => {
        if (isNaN(value)) return;
        const newOtp = [...otpArray];
        newOtp[index] = value.substring(value.length - 1);
        setOtpArray(newOtp);
        updateField('otp', newOtp.join(''));

        if (value !== '' && index < 3) {
            const nextInput = document.getElementById(`otp-input-${index + 1}`);
            if (nextInput) nextInput.focus();
        }
    };

    const handleOtpKeyDown = (index, e) => {
        if (e.key === 'Backspace' && otpArray[index] === '' && index > 0) {
            const prevInput = document.getElementById(`otp-input-${index - 1}`);
            if (prevInput) prevInput.focus();
        }
    };

    const handleNext = async () => {
        if (step === 1 && !formData.category) {
            alert('Please select a sport');
            return;
        }

        if (step === 2) {
            if (!formData.email || !formData.email.includes('@') || !formData.email.includes('.')) {
                alert('Please enter a valid email ID to receive the OTP');
                return;
            }
            setIsSubmitting(true);
            try {
                const res = await fetch('http://localhost:5500/api/auth/send-lead-otp', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: formData.email })
                });
                const data = await res.json();
                setIsSubmitting(false);
                if (!data.success) {
                    alert(data.message || 'Failed to send OTP');
                    return;
                }
            } catch (err) {
                setIsSubmitting(false);
                alert('Error connecting to server.');
                return;
            }
        }

        if (step < totalSteps) {
            setStep(step + 1);
        } else {
            submitForm();
        }
    };

    const handleBack = () => {
        if (step > 1) {
            setStep(step - 1);
        } else {
            navigate(-1);
        }
    };

    const submitForm = async () => {
        setIsSubmitting(true);
        try {
            const res = await fetch('http://localhost:5500/api/auth/verify-lead-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: formData.email, otp: formData.otp })
            });
            const data = await res.json();
            setIsSubmitting(false);
            if (data.success) {
                navigate('/sports-listing', { state: { category: formData.category, city: formData.city.replace('Other (Not Listed)', '') } });
            } else {
                alert(data.message || 'Invalid OTP');
            }
        } catch (err) {
            setIsSubmitting(false);
            alert('Error verifying OTP.');
        }
    };

    const resendOtp = async () => {
        try {
            const res = await fetch('http://localhost:5500/api/auth/send-lead-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: formData.email })
            });
            const data = await res.json();
            if (data.success) {
                alert('OTP resent successfully!');
            }
        } catch (err) {
            console.error(err);
        }
    };

    const renderStep = () => {
        switch (step) {
            case 1:
                return (
                    <div className="animate-fade-in">                     
                        <div className="space-y-5">
                            {/* Sport Selection */}
                            {!initialCategory && (
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-800 uppercase tracking-wide mb-1.5">Select Sport</label>
                                    <DynamicCategoryDropdown 
                                        categoriesData={categoriesData}
                                        categoryFilter={['Sports', 'Indoor Sports', 'Outdoor Sports', 'Activities']}
                                        selectedItems={formData.category}
                                        onChange={(val) => updateField('category', val)}
                                        singleSelect={true}
                                        placeholder="Select a sport..."
                                    />
                                </div>
                            )}

                            {/* Location */}
                            <div>
                                <label className="block text-[10px] font-bold text-slate-800 uppercase tracking-wide mb-1.5">City / Area</label>
                                <LocationDropdown 
                                    value={formData.city.replace('Other (Not Listed)', '')}
                                    onChange={(val) => updateField('city', val)}
                                />
                                {formData.city === 'Other (Not Listed)' && (
                                    <div className="mt-3 animate-fade-in">
                                        <input 
                                            type="text" 
                                            className="w-full px-4 py-2.5 rounded-xl border border-emerald-200 focus:border-[#276738] focus:ring-1 focus:ring-[#276738] outline-none text-slate-800 text-[14px] placeholder:text-slate-400 transition-all duration-300"
                                            placeholder="Type your area here"
                                            onChange={(e) => updateField('customCity', e.target.value)}
                                        />
                                    </div>
                                )}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                {/* Skill Level */}
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-800 uppercase tracking-wide mb-1.5">Skill Level</label>
                                    <select 
                                        className="w-full px-4 py-2.5 rounded-xl border border-emerald-200 focus:border-[#276738] focus:ring-1 focus:ring-[#276738] outline-none text-slate-800 text-[14px] bg-white transition-all duration-300"
                                        value={formData.sportsSkill}
                                        onChange={(e) => updateField('sportsSkill', e.target.value)}
                                    >
                                        <option value="">Select Level</option>
                                        <option value="Beginner">Beginner</option>
                                        <option value="Intermediate">Intermediate</option>
                                        <option value="Advanced">Advanced</option>
                                        <option value="Professional">Professional</option>
                                    </select>
                                </div>

                                {/* Coaching Type */}
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-800 uppercase tracking-wide mb-1.5">Coaching Type</label>
                                    <select 
                                        className="w-full px-4 py-2.5 rounded-xl border border-emerald-200 focus:border-[#276738] focus:ring-1 focus:ring-[#276738] outline-none text-slate-800 text-[14px] bg-white transition-all duration-300"
                                        value={formData.sportsCoachingType}
                                        onChange={(e) => updateField('sportsCoachingType', e.target.value)}
                                    >
                                        <option value="">Select Type</option>
                                        <option value="One-on-One Coaching">One-on-One Coaching</option>
                                        <option value="Group Coaching">Group Coaching</option>
                                        <option value="Academy Team Joining">Academy Team Joining</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            case 2:
                return (
                    <div className="animate-fade-in">
                        <p className="text-[12px] text-slate-500 mb-5 font-medium text-center">Student and Contact Details.</p>
                        <div className="space-y-4 mb-2">
                            <div>
                                <label className="block text-[10px] font-bold text-slate-800 uppercase tracking-wide mb-1.5">Student Name</label>
                                <input type="text" className="w-full px-4 py-2.5 rounded-[14px] border border-emerald-200 focus:border-[#276738] focus:ring-1 focus:ring-[#276738] outline-none text-slate-800 text-[15px] transition-all duration-300" value={formData.studentName} onChange={(e) => updateField('studentName', e.target.value)} />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-800 uppercase tracking-wide mb-1.5">Student DOB</label>
                                    <input 
                                        type="date" 
                                        max={new Date().toISOString().split('T')[0]}
                                        className="w-full px-4 py-2.5 rounded-[14px] border border-emerald-200 focus:border-[#276738] focus:ring-1 focus:ring-[#276738] outline-none text-slate-800 text-[15px] transition-all duration-300" 
                                        value={formData.studentDob} 
                                        onChange={(e) => updateField('studentDob', e.target.value)} 
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-800 uppercase tracking-wide mb-1.5">Gender Pref.</label>
                                    <select className="w-full px-3 py-2.5 rounded-[14px] border border-emerald-200 focus:border-[#276738] focus:ring-1 focus:ring-[#276738] outline-none text-slate-800 text-[14px] transition-all duration-300 bg-white" value={formData.genderPreference} onChange={(e) => updateField('genderPreference', e.target.value)}>
                                        <option value="">Any</option>
                                        <option value="Male">Male Coach</option>
                                        <option value="Female">Female Coach</option>
                                    </select>
                                </div>
                            </div>
                            
                            <div>
                                <label className="block text-[10px] font-bold text-slate-800 uppercase tracking-wide mb-1.5">Mobile Number</label>
                                <div className="flex rounded-[14px] border border-emerald-200 focus-within:border-[#276738] focus-within:ring-1 focus-within:ring-[#276738] overflow-hidden bg-white transition-all duration-300">
                                    <span className="inline-flex items-center px-4 border-r border-emerald-100 bg-emerald-50/30 text-slate-600 font-bold text-[15px]">
                                        +973
                                    </span>
                                    <input type="tel" maxLength="8" className="flex-1 px-4 py-2.5 outline-none text-slate-800 font-bold text-[15px] tracking-wide" value={formData.mobile} onChange={(e) => updateField('mobile', e.target.value)} />
                                </div>
                            </div>
                            
                            <div>
                                <label className="block text-[10px] font-bold text-slate-800 uppercase tracking-wide mb-1.5">Email ID</label>
                                <input type="email" className="w-full px-4 py-2.5 rounded-[14px] border border-emerald-200 focus:border-[#276738] focus:ring-1 focus:ring-[#276738] outline-none text-slate-800 text-[15px] transition-all duration-300" value={formData.email} onChange={(e) => updateField('email', e.target.value)} />
                            </div>
                        </div>
                    </div>
                );
            case 3:
                return (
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
                            onClick={resendOtp}
                            className="text-[11px] font-bold text-[#276738] hover:underline uppercase tracking-wide mt-2"
                        >
                            Resend Code
                        </button>
                    </div>
                );
            default: return null;
        }
    };

    if (showSuccess) {
        return (
            <div className="min-h-screen bg-[#F0FDF4] flex items-center justify-center p-4 font-sans">
                <div className="bg-white rounded-3xl p-8 shadow-[0_20px_60px_-15px_rgba(34,197,94,0.15)] max-w-[500px] w-full text-center animate-slide-down transition-all duration-500">
                    <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl hover:scale-110 transition-transform duration-300 cursor-default">
                        🎉
                    </div>
                    <h2 className="text-2xl font-black text-slate-800 mb-3 leading-tight">Found <span className="text-[#276738]">{teacherCount}</span> Academies!</h2>
                    <p className="text-[14px] text-slate-500 mb-8 leading-relaxed font-medium">
                        Your request has been matched. Contact them directly.
                    </p>
                    <button onClick={() => navigate('/sports-listing')} className="w-full py-4 rounded-full bg-[#276738] hover:bg-[#1e522a] hover:-translate-y-0.5 text-white font-bold text-[15px] transition-all duration-300 shadow-[0_8px_20px_-8px_rgba(39,103,56,0.6)]">
                        View Academies ➔
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col min-h-screen bg-[#f8fafc] font-sans">
            <Header />
            <Breadcrumbs />
            <main className="flex-1 flex flex-col items-center justify-center w-full max-w-3xl mx-auto px-4 py-6">
                <div className="bg-white rounded-[1.5rem] w-full max-w-lg shadow-[0_8px_30px_-4px_rgba(39,103,56,0.08)] border border-emerald-50/50 relative">
                    
                    {/* Top edge progress bar */}
                    <div className="absolute top-0 left-0 h-1.5 bg-emerald-100/50 w-full overflow-hidden rounded-t-[1.5rem]">
                        <div className="h-full bg-[#276738] transition-all duration-500 ease-out rounded-r-full" style={{ width: `${(step / totalSteps) * 100}%` }}></div>
                    </div>

                    <div className="p-6 sm:p-8">
                        <div className="flex justify-between items-center mb-4 min-h-[30px]">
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
                        {formData.category ? `Requesting academy for ${formData.category}` : "Join Sports Academy"}
                    </h2>

                    <div ref={animationParent} className="min-h-[200px]">
                        <div key={step}>
                            {renderStep()}
                        </div>
                    </div>

                    <div className="mt-4">
                        <button 
                            onClick={handleNext}
                            disabled={isSubmitting}
                            className="w-full flex items-center justify-center gap-2 bg-[#276738] text-white font-bold rounded-full py-3.5 hover:bg-[#1e522b] transition-all duration-300 shadow-lg shadow-[#276738]/20 disabled:opacity-70 disabled:cursor-not-allowed text-[14px]"
                        >
                            {isSubmitting ? (
                                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                            ) : (
                                <>
                                    {step === totalSteps ? 'Submit Request' : 'Continue'} ➔
                                </>
                            )}
                        </button>
                    </div>

                    </div>
                </div>
            </main>
        </div>
    );
}
