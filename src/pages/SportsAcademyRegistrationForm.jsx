import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import LocationDropdown from '../components/common/LocationDropdown';
import DynamicCategoryDropdown from '../components/common/DynamicCategoryDropdown';
import Header from '../components/common/Header';
import Breadcrumbs from '../components/common/Breadcrumbs';
import { publicApi } from '../services/publicApi';
import { Eye, EyeOff } from 'lucide-react';

export default function SportsAcademyRegistrationForm() {
    const navigate = useNavigate();
    const { register, verifyOTP } = useAuth();
    const [animationParent] = useAutoAnimate();
    
    const [step, setStep] = useState(1);
    const totalSteps = 3;
    const [showPassword, setShowPassword] = useState(false);

    const [formData, setFormData] = useState({
        academyName: '',
        contactPerson: '',
        email: '',
        countryCode: '+973',
        mobile: '',
        sportsOffered: [],
        pincode: '',
        otp: '',
        password: ''
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [error, setError] = useState('');
    const [categoriesData, setCategoriesData] = useState([]);

    useEffect(() => {
        const fetchCategories = async () => {
            const res = await publicApi.getCategories();
            if (res.success && res.data) {
                const sportsOnly = res.data.filter(cat => cat.title === 'Sports Academy');
                setCategoriesData(sportsOnly);
            }
        };
        fetchCategories();
    }, []);

    const updateField = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleNext = (e) => {
        if (e) e.preventDefault();
        
        if (step === 1) {
            // Validation for Step 1
            if (!formData.academyName || formData.sportsOffered.length === 0 || !formData.pincode) {
                alert('Please fill all required fields in this step.');
                return;
            }
            setStep(2);
        } else if (step === 2) {
            if (!formData.contactPerson || !formData.email || !formData.mobile || !formData.password) {
                alert('Please fill all required fields in this step.');
                return;
            }
            if (!/^\d{8}$/.test(formData.mobile)) {
                alert('Mobile number must be exactly 8 digits.');
                return;
            }
            const pwdRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
            if (!pwdRegex.test(formData.password)) {
                alert('Password must contain at least 8 characters, one uppercase, one lowercase, one number and one special character.');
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
        
        const res = await register({
            name: formData.academyName,
            email: formData.email,
            mobile: formData.mobile,
            password: formData.password,
            role: 'academy',
            profile: {
                sportsCategories: formData.sportsOffered,
                location: formData.pincode
            }
        });

        if (res.success) {
            setIsSubmitting(false);
            setStep(3);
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

    const renderStep = () => {
        switch (step) {
            case 1:
                return (
                    <div className="animate-fade-in space-y-4">
                        <p className="text-[13px] text-slate-500 mb-5 font-medium text-center">Basic Academy Info</p>
                        
                        {error && (
                            <div className="bg-red-50 text-red-600 p-3 rounded-xl text-[14px] font-medium text-center border border-red-100 mb-4">
                                {error}
                            </div>
                        )}
                        
                        {/* Academy Name */}
                        <div>
                            <label className="block text-[11px] font-bold text-slate-800 uppercase tracking-wide mb-2">Academy Name</label>
                            <input 
                                type="text" 
                                value={formData.academyName}
                                onChange={(e) => updateField('academyName', e.target.value)}
                                placeholder="Eg: Pro Sports Academy" 
                                className="w-full px-4 py-2.5 rounded-xl border border-emerald-200 focus:border-[#276738] focus:ring-1 focus:ring-[#276738] outline-none text-slate-800 text-[14px] placeholder:text-slate-400 transition-all duration-300"
                                required
                            />
                        </div>

                        {/* Sports Offered */}
                        <div>
                            <label className="block text-[10px] font-bold text-slate-800 uppercase tracking-wide mb-1.5">Sports Offered</label>
                            <DynamicCategoryDropdown 
                                categoriesData={categoriesData}
                                selectedItems={formData.sportsOffered}
                                onChange={(val) => updateField('sportsOffered', val)}
                                placeholder="Select sports (multiple allowed)..."
                            />
                        </div>

                        {/* Pincode / Locality */}
                        <div>
                            <label className="block text-[10px] font-bold text-slate-800 uppercase tracking-wide mb-1.5">Locality / Area</label>
                            <LocationDropdown 
                                value={formData.pincode.replace('Other (Not Listed)', '')}
                                onChange={(val) => updateField('pincode', val)}
                                placeholder="Select academy location..."
                            />
                            {formData.pincode === 'Other (Not Listed)' && (
                                <div className="mt-3 animate-fade-in">
                                    <input 
                                        type="text" 
                                        placeholder="Type your area here"
                                        onChange={(e) => updateField('customPincode', e.target.value)}
                                        className="w-full px-4 py-2.5 rounded-xl border border-emerald-200 focus:border-[#276738] focus:ring-1 focus:ring-[#276738] outline-none text-slate-800 text-[14px] placeholder:text-slate-400 transition-all duration-300"
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                );
            case 2:
                return (
                    <div className="animate-fade-in space-y-4">
                        <p className="text-[13px] text-slate-500 mb-5 font-medium text-center">Contact Details</p>
                        
                        {error && (
                            <div className="bg-red-50 text-red-600 p-3 rounded-xl text-[14px] font-medium text-center border border-red-100 mb-4">
                                {error}
                            </div>
                        )}
                        
                        {/* Contact Person */}
                        <div>
                            <label className="block text-[10px] font-bold text-slate-800 uppercase tracking-wide mb-1.5">Contact Person</label>
                            <input 
                                type="text" 
                                value={formData.contactPerson}
                                onChange={(e) => updateField('contactPerson', e.target.value)}
                                placeholder="Eg: Amit Singh" 
                                className="w-full px-4 py-2.5 rounded-xl border border-emerald-200 focus:border-[#276738] focus:ring-1 focus:ring-[#276738] outline-none text-slate-800 text-[14px] placeholder:text-slate-400 transition-all duration-300"
                                required
                            />
                        </div>

                        {/* Email */}
                        <div>
                            <label className="block text-[10px] font-bold text-slate-800 uppercase tracking-wide mb-1.5">Email ID</label>
                            <input 
                                type="email" 
                                value={formData.email}
                                onChange={(e) => updateField('email', e.target.value)}
                                placeholder="Eg: contact@academy.com" 
                                className="w-full px-4 py-2.5 rounded-xl border border-emerald-200 focus:border-[#276738] focus:ring-1 focus:ring-[#276738] outline-none text-slate-800 text-[14px] placeholder:text-slate-400 transition-all duration-300"
                                required
                            />
                        </div>

                        {/* Mobile Number */}
                        <div>
                            <label className="block text-[10px] font-bold text-slate-800 uppercase tracking-wide mb-1.5">Mobile Number</label>
                            <div className="flex rounded-[14px] border border-emerald-200 focus-within:border-[#276738] focus-within:ring-1 focus-within:ring-[#276738] overflow-hidden bg-white transition-all duration-300">
                                <select 
                                    value={formData.countryCode}
                                    onChange={(e) => updateField('countryCode', e.target.value)}
                                    className="inline-flex items-center px-3 border-r border-emerald-100 bg-emerald-50/30 text-slate-600 font-bold text-[14px] outline-none cursor-pointer appearance-none"
                                >
                                    <option value="+973">BH (+973)</option>
                                </select>
                                <input 
                                    type="tel" 
                                    value={formData.mobile}
                                    onChange={(e) => {
                                        const val = e.target.value.replace(/\D/g, '');
                                        updateField('mobile', val);
                                    }}
                                    placeholder="Enter your 8-digit Mobile Number"
                                    className="flex-1 px-4 py-2.5 outline-none text-slate-800 font-bold text-[15px] tracking-wide placeholder:font-normal placeholder:text-[14px] placeholder:tracking-normal placeholder:text-slate-400" 
                                    maxLength="8"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-[10px] font-bold text-slate-800 uppercase tracking-wide mb-1.5">Create Password</label>
                            <div className="relative">
                                <input 
                                    type={showPassword ? "text" : "password"} 
                                    value={formData.password}
                                    onChange={(e) => updateField('password', e.target.value)}
                                    placeholder="Min. 8 characters with upper, lower, number, special" 
                                    className="w-full px-4 py-2.5 rounded-xl border border-emerald-200 focus:border-[#276738] focus:ring-1 focus:ring-[#276738] outline-none text-slate-800 text-[14px] placeholder:text-slate-400 transition-all duration-300 pr-10"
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
                        
                        {error && (
                            <div className="bg-red-50 text-red-600 p-3 rounded-xl text-[14px] font-medium text-center border border-red-100 mb-4">
                                {error}
                            </div>
                        )}
                        
                        <div className="max-w-[200px] mx-auto mb-2">
                            <input 
                                type="text" 
                                maxLength="4"
                                className="w-full text-center tracking-[0.75em] font-mono px-4 py-3 rounded-xl border-2 border-emerald-200 focus:border-[#276738] outline-none text-slate-800 text-xl font-bold transition-all duration-300"
                                placeholder="••••"
                                value={formData.otp}
                                onChange={(e) => updateField('otp', e.target.value.replace(/\D/g, ''))}
                                required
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
                        🏆
                    </div>
                    <h2 className="text-2xl font-black text-slate-800 mb-3 leading-tight">Registration Successful!</h2>
                    <p className="text-[14px] text-slate-500 mb-8 leading-relaxed font-medium">
                        Your sports academy has been registered. Our team will contact you shortly.
                    </p>
                    <button onClick={() => navigate('/')} className="inline-block w-full py-4 rounded-full bg-[#276738] hover:bg-[#1e522a] hover:-translate-y-0.5 text-white font-bold text-[15px] transition-all duration-300 shadow-[0_8px_20px_-8px_rgba(39,103,56,0.6)]">
                        Back to Home ➔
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
                                <button type="button" onClick={handleBack} className="inline-flex items-center text-sm font-bold text-slate-500 hover:text-[#276738] transition-colors">
                                    ← Back
                                </button>
                            ) : <div />}
                            <span className="bg-emerald-50 text-[#276738] font-bold text-[10px] px-3 py-1 rounded-full tracking-wide">
                                Step {step} of {totalSteps}
                            </span>
                        </div>

                    <h2 className="text-xl sm:text-2xl leading-tight font-black text-slate-800 mb-2 text-center">
                        Register Sports Academy
                    </h2>

                    <form onSubmit={handleNext} className="space-y-4">
                        
                        <div ref={animationParent} className="min-h-[220px]">
                            {renderStep()}
                        </div>

                        {/* Submit Button */}
                        <div className="pt-4">
                            <button 
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full flex items-center justify-center gap-2 bg-[#276738] text-white font-bold rounded-full py-3.5 hover:bg-[#1e522b] transition-all duration-300 shadow-lg shadow-[#276738]/20 disabled:opacity-70 disabled:cursor-not-allowed text-[14px]"
                            >
                                {isSubmitting ? (
                                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                ) : (
                                    <>
                                        {step === totalSteps ? 'Verify & Register' : 'Continue'}
                                    </>
                                )}
                            </button>
                        </div>

                        {/* Footer */}
                        <div className="mt-4 pt-4 border-t border-emerald-50 space-y-3">
                            <p className="text-[13px] text-slate-600 font-medium text-center">
                                Already have an account? <Link to="/login" className="text-[#276738] font-bold hover:underline">Login here</Link>
                            </p>
                            <p className="text-[11px] text-slate-500 font-medium text-center">
                                By Registering, you agree to our <Link to="#" className="text-[#276738] hover:underline">Terms of Use</Link> & <Link to="#" className="text-[#276738] hover:underline">Privacy Policy</Link>
                            </p>
                        </div>

                    </form>

                    </div>
                </div>
            </main>
        </div>
    );
}
