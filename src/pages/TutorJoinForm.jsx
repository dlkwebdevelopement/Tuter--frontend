import React, { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import DynamicCategoryDropdown from '../components/common/DynamicCategoryDropdown';
import LocationDropdown from '../components/common/LocationDropdown';
import Header from '../components/common/Header';
import Breadcrumbs from '../components/common/Breadcrumbs';
import { publicApi } from '../services/publicApi';
import { Eye, EyeOff } from 'lucide-react';

export default function TutorJoinForm() {
    const navigate = useNavigate();
    const { register, verifyOTP } = useAuth();
    const [animationParent] = useAutoAnimate();
    
    const [step, setStep] = useState(1);
    const totalSteps = 3;
    const [homeCategoriesData, setHomeCategoriesData] = useState([]);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    useEffect(() => {
        const loadCategories = async () => {
            const res = await publicApi.getCategories();
            if (res.success && res.data) {
                const academicOnly = res.data.filter(cat => cat.title !== 'Sports Academy');
                setHomeCategoriesData(academicOnly);
            }
        };
        loadCategories();
    }, []);
    
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        countryCode: '+91',
        mobile: '',
        gender: '',
        selectedCategories: [],
        pincode: '',
        otp: '',
        password: '',
        confirmPassword: ''
    });
    
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [error, setError] = useState('');

    const updateField = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleNext = (e) => {
        if (e) e.preventDefault();
        
        if (step === 1) {
            // Basic validation for Step 1
            if (!formData.fullName || !formData.email || !formData.mobile || !formData.gender) {
                alert('Please fill all required fields.');
                return;
            }
            if (!/^\d{8}$/.test(formData.mobile)) {
                alert('Mobile number must be exactly 8 digits.');
                return;
            }
            setStep(2);
        } else if (step === 2) {
            if (formData.selectedCategories.length === 0 || !formData.pincode || !formData.password || !formData.confirmPassword) {
                alert('Please fill all required fields.');
                return;
            }
            const pwdRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
            if (!pwdRegex.test(formData.password)) {
                alert('Password must contain at least 8 characters, one uppercase, one lowercase, one number and one special character.');
                return;
            }
            if (formData.password !== formData.confirmPassword) {
                alert('Passwords do not match.');
                return;
            }
            submitForm();
        } else if (step === 3) {
            submitOTP();
        }
    };

    const handleBack = () => {
        if (step > 1) setStep(step - 1);
    };

    const submitForm = async () => {
        setIsSubmitting(true);
        setError('');
        
        const finalLocation = formData.pincode === 'Other (Not Listed)' && formData.customPincode 
            ? formData.customPincode 
            : formData.pincode;

        // Use auth context register
        const res = await register({
            name: formData.fullName,
            email: formData.email,
            mobile: formData.mobile,
            password: formData.password,
            role: 'tutor',
            profile: {
                gender: formData.gender,
                gradeLevels: '',
                curriculums: '',
                primarySubjects: formData.selectedCategories.join(', '),
                zipCode: finalLocation,
                city: finalLocation
            }
        });
        
        if (res.success) {
            setIsSubmitting(false);
            setStep(3); // Move to OTP step
        } else {
            setError(res.message);
            setIsSubmitting(false);
        }
    };

    const submitOTP = async () => {
        setIsSubmitting(true);
        setError('');
        
        const res = await verifyOTP(formData.email, formData.otp);
        if (res.success) {
            setIsSubmitting(false);
            setShowSuccess(true);
        } else {
            setError(res.message);
            setIsSubmitting(false);
        }
    };

    // Dynamic dropdown will use homeCategoriesData directly.

    const renderStep = () => {
        switch (step) {
            case 1:
                return (
                    <div className="animate-fade-in space-y-4">
                        <p className="text-[13px] text-slate-500 mb-5 font-medium text-center">Personal Details</p>
                        
                        <div>
                            <label className="block text-[11px] font-bold text-slate-800 uppercase tracking-wide mb-2">Full Name</label>
                            <input 
                                type="text" 
                                value={formData.fullName}
                                onChange={(e) => updateField('fullName', e.target.value)}
                                placeholder="Eg: Amit Singh" 
                                className="w-full px-4 py-2.5 rounded-[14px] border border-emerald-200 focus:border-[#276738] focus:ring-1 focus:ring-[#276738] outline-none text-slate-800 text-[15px] placeholder:text-slate-400 transition-all duration-300"
                                required
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[11px] font-bold text-slate-800 uppercase tracking-wide mb-2">Gender</label>
                                <select 
                                    value={formData.gender}
                                    onChange={(e) => updateField('gender', e.target.value)}
                                    className="w-full px-4 py-2.5 rounded-[14px] border border-emerald-200 focus:border-[#276738] focus:ring-1 focus:ring-[#276738] outline-none text-[15px] transition-all duration-300 bg-white cursor-pointer appearance-none text-slate-800"
                                    required
                                >
                                    <option value="" disabled hidden>Select Gender</option>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                </select>
                            </div>
                            
                            <div>
                                <label className="block text-[11px] font-bold text-slate-800 uppercase tracking-wide mb-2">Email ID</label>
                                <input 
                                    type="email" 
                                    value={formData.email}
                                    onChange={(e) => updateField('email', e.target.value)}
                                    placeholder="Eg: amit@gmail.com" 
                                    className="w-full px-4 py-2.5 rounded-[14px] border border-emerald-200 focus:border-[#276738] focus:ring-1 focus:ring-[#276738] outline-none text-slate-800 text-[15px] placeholder:text-slate-400 transition-all duration-300"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-slate-800 uppercase tracking-wide mb-2">Mobile Number</label>
                            <div className="flex rounded-[14px] border border-emerald-200 focus-within:border-[#276738] focus-within:ring-1 focus-within:ring-[#276738] overflow-hidden bg-white transition-all duration-300">
                                <span className="inline-flex items-center px-4 border-r border-emerald-100 bg-emerald-50/30 text-slate-600 font-bold text-[15px]">
                                    +973
                                </span>
                                <input 
                                    type="tel" 
                                    value={formData.mobile}
                                    onChange={(e) => {
                                        const val = e.target.value.replace(/\D/g, '').slice(0, 8);
                                        updateField('mobile', val);
                                    }}
                                    placeholder="Eg: 3xxxxxxx"
                                    className="flex-1 px-4 py-2.5 outline-none text-slate-800 font-bold text-[15px] tracking-wide placeholder:font-normal placeholder:text-[14px] placeholder:tracking-normal placeholder:text-slate-400" 
                                    required
                                />
                            </div>
                        </div>
                    </div>
                );
            case 2:
                return (
                    <div className="animate-fade-in space-y-4">
                        <p className="text-[13px] text-slate-500 mb-5 font-medium text-center">Tutoring Details</p>
                        
                        {error && (
                            <div className="bg-red-50 text-red-600 p-3 rounded-xl text-[14px] font-medium text-center border border-red-100 mb-4">
                                {error}
                            </div>
                        )}
                        
                        <div>
                            <label className="block text-[11px] font-bold text-slate-800 uppercase tracking-wide mb-2">Categories & Subjects</label>
                            <DynamicCategoryDropdown 
                                categoriesData={homeCategoriesData}
                                selectedItems={formData.selectedCategories}
                                onChange={(val) => updateField('selectedCategories', val)}
                                placeholder="Select categories and subjects you teach"
                            />
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-slate-800 uppercase tracking-wide mb-2">Location / Area</label>
                            <LocationDropdown 
                                value={formData.pincode.replace('Other (Not Listed)', '')}
                                onChange={(val) => updateField('pincode', val)}
                                placeholder="Select your location"
                            />
                            {formData.pincode === 'Other (Not Listed)' && (
                                <div className="mt-3 animate-fade-in">
                                    <input 
                                        type="text" 
                                        placeholder="Type your area here"
                                        onChange={(e) => updateField('customPincode', e.target.value)}
                                        className="w-full px-4 py-2.5 rounded-[14px] border border-emerald-200 focus:border-[#276738] focus:ring-1 focus:ring-[#276738] outline-none text-slate-800 text-[15px] placeholder:text-slate-400 transition-all duration-300"
                                    />
                                </div>
                            )}
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-slate-800 uppercase tracking-wide mb-2">Create Password</label>
                            <div className="relative">
                                <input 
                                    type={showPassword ? "text" : "password"} 
                                    value={formData.password}
                                    onChange={(e) => updateField('password', e.target.value)}
                                    placeholder="Create a strong password" 
                                    className="w-full px-4 py-2.5 rounded-[14px] border border-emerald-200 focus:border-[#276738] focus:ring-1 focus:ring-[#276738] outline-none text-slate-800 text-[15px] placeholder:text-slate-400 transition-all duration-300 pr-10"
                                    required
                                />
                                <button 
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                            
                            <div className="mt-3 grid grid-cols-2 gap-y-2 gap-x-4">
                                <div className={`text-[11px] font-medium flex items-center gap-1.5 transition-colors duration-300 ${formData.password.length >= 8 ? 'text-[#276738]' : 'text-slate-400'}`}>
                                    <div className={`w-3 h-3 rounded-full flex items-center justify-center border ${formData.password.length >= 8 ? 'bg-[#276738] border-[#276738]' : 'border-slate-300'}`}>
                                        {formData.password.length >= 8 && <svg className="w-2 h-2 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                                    </div>
                                    Min 8 chars
                                </div>
                                <div className={`text-[11px] font-medium flex items-center gap-1.5 transition-colors duration-300 ${/[A-Z]/.test(formData.password) ? 'text-[#276738]' : 'text-slate-400'}`}>
                                    <div className={`w-3 h-3 rounded-full flex items-center justify-center border ${/[A-Z]/.test(formData.password) ? 'bg-[#276738] border-[#276738]' : 'border-slate-300'}`}>
                                        {/[A-Z]/.test(formData.password) && <svg className="w-2 h-2 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                                    </div>
                                    1 Uppercase
                                </div>
                                <div className={`text-[11px] font-medium flex items-center gap-1.5 transition-colors duration-300 ${/[a-z]/.test(formData.password) ? 'text-[#276738]' : 'text-slate-400'}`}>
                                    <div className={`w-3 h-3 rounded-full flex items-center justify-center border ${/[a-z]/.test(formData.password) ? 'bg-[#276738] border-[#276738]' : 'border-slate-300'}`}>
                                        {/[a-z]/.test(formData.password) && <svg className="w-2 h-2 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                                    </div>
                                    1 Lowercase
                                </div>
                                <div className={`text-[11px] font-medium flex items-center gap-1.5 transition-colors duration-300 ${/\d/.test(formData.password) ? 'text-[#276738]' : 'text-slate-400'}`}>
                                    <div className={`w-3 h-3 rounded-full flex items-center justify-center border ${/\d/.test(formData.password) ? 'bg-[#276738] border-[#276738]' : 'border-slate-300'}`}>
                                        {/\d/.test(formData.password) && <svg className="w-2 h-2 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                                    </div>
                                    1 Number
                                </div>
                                <div className={`text-[11px] font-medium flex items-center gap-1.5 transition-colors duration-300 ${/[@$!%*?&]/.test(formData.password) ? 'text-[#276738]' : 'text-slate-400'}`}>
                                    <div className={`w-3 h-3 rounded-full flex items-center justify-center border ${/[@$!%*?&]/.test(formData.password) ? 'bg-[#276738] border-[#276738]' : 'border-slate-300'}`}>
                                        {/[@$!%*?&]/.test(formData.password) && <svg className="w-2 h-2 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                                    </div>
                                    1 Special (@$!%*?&)
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-slate-800 uppercase tracking-wide mb-2">Confirm Password</label>
                            <div className="relative">
                                <input 
                                    type={showConfirmPassword ? "text" : "password"} 
                                    value={formData.confirmPassword}
                                    onChange={(e) => updateField('confirmPassword', e.target.value)}
                                    placeholder="Confirm your password" 
                                    className="w-full px-4 py-2.5 rounded-[14px] border border-emerald-200 focus:border-[#276738] focus:ring-1 focus:ring-[#276738] outline-none text-slate-800 text-[15px] placeholder:text-slate-400 transition-all duration-300 pr-10"
                                    required
                                />
                                <button 
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
                                >
                                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                            {formData.confirmPassword && (
                                <div className="mt-2 text-[11px] font-medium flex items-center gap-1.5 transition-colors duration-300">
                                    {formData.password === formData.confirmPassword ? (
                                        <span className="text-[#276738] flex items-center gap-1">
                                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                                            Passwords match
                                        </span>
                                    ) : (
                                        <span className="text-rose-500 flex items-center gap-1">
                                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                                            Passwords do not match
                                        </span>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                );
            case 3:
                return (
                    <div className="animate-fade-in space-y-4">
                        <p className="text-[13px] text-slate-500 mb-5 font-medium text-center">Verify Email</p>
                        
                        {error && (
                            <div className="bg-red-50 text-red-600 p-3 rounded-xl text-[14px] font-medium text-center border border-red-100 mb-4">
                                {error}
                            </div>
                        )}
                        
                        <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-100 text-center mb-6">
                            <p className="text-[14px] text-slate-600 font-medium">
                                We've sent a 4-digit OTP to <strong className="text-slate-800">{formData.email}</strong>
                            </p>
                        </div>
                        
                        <div className="mt-4">
                            <label className="block text-[11px] font-bold text-[#276738] uppercase tracking-wide mb-2">Enter OTP</label>
                            <input 
                                type="text" 
                                placeholder="● ● ● ●" 
                                value={formData.otp}
                                onChange={(e) => updateField('otp', e.target.value)}
                                className="w-full px-4 py-3 rounded-[14px] border border-[#276738]/40 focus:border-[#276738] bg-white outline-none text-center tracking-[0.75em] text-xl font-black text-slate-800 transition-colors" 
                                maxLength="4" 
                            />
                        </div>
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
                    <h2 className="text-2xl font-black text-slate-800 mb-3 leading-tight">Profile Created!</h2>
                    <p className="text-[14px] text-slate-500 mb-8 leading-relaxed font-medium">
                        Your tutor profile has been successfully created.
                    </p>
                    <Link to="/teacher-dashboard" className="inline-block w-full py-4 rounded-full bg-[#276738] hover:bg-[#1e522a] hover:-translate-y-0.5 text-white font-bold text-[15px] transition-all duration-300 shadow-[0_8px_20px_-8px_rgba(39,103,56,0.6)]">
                        Go to Dashboard ➔
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F0FDF4] flex flex-col font-sans">
            <Header />
            <Breadcrumbs />
            <div className="flex-1 flex items-center justify-center p-4 py-10">
            <div className="w-full max-w-[500px] transition-all duration-500">
                <div className="bg-white rounded-[2rem] p-6 sm:p-7 shadow-[0_20px_60px_-15px_rgba(34,197,94,0.15)] relative transition-all duration-300 overflow-hidden">
                    
                    {/* Top edge progress bar */}
                    <div className="absolute top-0 left-0 w-full h-1.5 bg-emerald-50">
                        <div className="h-full bg-[#276738] transition-all duration-500 ease-out" style={{ width: `${(step / totalSteps) * 100}%` }}></div>
                    </div>

                    <div className="flex justify-between items-center mb-6 mt-2 min-h-[30px]">
                        {step > 1 ? (
                            <button type="button" onClick={handleBack} className="inline-flex items-center text-sm font-bold text-slate-500 hover:text-[#276738] transition-colors">
                                ← Back
                            </button>
                        ) : <div />}
                        <span className="text-xs font-bold text-[#276738] bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
                            Step {step} of {totalSteps}
                        </span>
                    </div>

                    <h1 className="text-[20px] sm:text-[22px] font-extrabold text-slate-800 mb-6 leading-tight tracking-tight text-center">
                        Sign up as a Tutor
                    </h1>

                    <form onSubmit={handleNext} className="space-y-4">
                        <div ref={animationParent} className="min-h-[220px]">
                            {renderStep()}
                        </div>

                        <div className="pt-4">
                            <button 
                                type="submit"
                                disabled={isSubmitting}
                                className={`w-full py-3.5 rounded-full bg-[#276738] text-white font-bold text-[15px] transition-all duration-300 shadow-[0_8px_20px_-8px_rgba(39,103,56,0.5)] flex justify-center items-center gap-2
                                    ${isSubmitting ? 'opacity-75 cursor-not-allowed' : 'hover:bg-[#1e522a] hover:shadow-[0_12px_25px_-8px_rgba(39,103,56,0.6)] hover:-translate-y-0.5'}`}
                            >
                                {isSubmitting ? (
                                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                ) : (
                                    step === 1 ? 'Next Step ➔' : (step === 2 ? 'Register ➔' : 'Verify OTP ➔')
                                )}
                            </button>
                        </div>

                        <div className="mt-4 pt-2 border-t border-emerald-50">
                            <p className="text-[11px] text-slate-500 font-medium text-center">
                                By Signing Up, you agree to our <Link to="#" className="text-[#276738] hover:underline">Terms of Use</Link> & <Link to="#" className="text-[#276738] hover:underline">Privacy Policy</Link>
                            </p>
                        </div>
                    </form>

                </div>
            </div>
        </div>
    </div>
);
}
