import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import Breadcrumbs from '../components/common/Breadcrumbs';
import { Eye, EyeOff } from 'lucide-react';

export default function ForgotPassword() {
    const navigate = useNavigate();
    const [animationParent] = useAutoAnimate();
    
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        email: '',
        otp: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [error, setError] = useState('');
    const [resetToken, setResetToken] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const updateField = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleNext = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError('');
        
        try {
            if (step === 1) {
                // Request Reset Token
                const res = await fetch('http://localhost:5500/api/auth/forgotpassword', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: formData.email })
                });
                const data = await res.json();
                if (data.success) {
                    setStep(2); // In reality this would tell them to check email. For our mockup, we just move to the next screen.
                } else {
                    setError(data.message);
                }
                setIsSubmitting(false);

            } else if (step === 2) {
                // For this demo, we assume the user pasted the token from the console into the "OTP" field
                setResetToken(formData.otp);
                setStep(3);
                setIsSubmitting(false);

            } else if (step === 3) {
                // Validate strong password
                const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
                if (!passwordRegex.test(formData.newPassword)) {
                    setError('Please create a stronger password according to the rules.');
                    setIsSubmitting(false);
                    return;
                }

                if (formData.newPassword !== formData.confirmPassword) {
                    setError('Passwords do not match');
                    setIsSubmitting(false);
                    return;
                }
                
                // Execute Reset
                const res = await fetch(`http://localhost:5500/api/auth/resetpassword/${resetToken}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ password: formData.newPassword })
                });
                const data = await res.json();
                
                if (data.success) {
                    setShowSuccess(true);
                } else {
                    setError(data.message);
                }
                setIsSubmitting(false);
            }
        } catch (err) {
            setError('Something went wrong');
            setIsSubmitting(false);
        }
    };

    if (showSuccess) {
        return (
            <div className="min-h-screen bg-[#F0FDF4] flex items-center justify-center p-4 font-sans py-10 relative overflow-hidden">
                <div className="bg-white rounded-3xl p-8 shadow-[0_20px_60px_-15px_rgba(34,197,94,0.15)] max-w-[420px] w-full text-center animate-slide-down relative z-10">
                    <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">
                        🔒
                    </div>
                    <h2 className="text-2xl font-black text-slate-800 mb-3 leading-tight">Password Reset!</h2>
                    <p className="text-[14px] text-slate-500 mb-8 leading-relaxed font-medium">
                        Your password has been successfully updated. You can now login with your new credentials.
                    </p>
                    <Link to="/login" className="inline-block w-full py-4 rounded-xl bg-[#276738] hover:bg-[#1e522a] hover:-translate-y-0.5 text-white font-bold text-[15px] transition-all duration-300 shadow-[0_8px_20px_-8px_rgba(39,103,56,0.6)]">
                        Go to Login ➔
                    </Link>
                </div>
            </div>
        );
    }

    const renderStep = () => {
        switch (step) {
            case 1:
                return (
                    <div className="space-y-4">
                        <p className="text-[14px] text-slate-500 font-medium mb-6">
                            Enter the email address associated with your account and we'll send you a verification code.
                        </p>
                        <div>
                            <label className="block text-[11px] font-bold text-slate-800 uppercase tracking-wide mb-2">Email Address</label>
                            <input 
                                type="email" 
                                value={formData.email}
                                onChange={(e) => updateField('email', e.target.value)}
                                placeholder="Eg: contact@example.com" 
                                className="w-full px-4 py-3 rounded-[14px] border border-emerald-200 focus:border-[#276738] focus:ring-1 focus:ring-[#276738] outline-none text-slate-800 text-[15px] placeholder:text-slate-400 transition-all duration-300 bg-white"
                                required
                                autoFocus
                            />
                        </div>
                    </div>
                );
            case 2:
                return (
                    <div className="space-y-4">
                        <p className="text-[14px] text-slate-500 font-medium mb-6">
                            We've sent a 4-digit code to <span className="font-bold text-slate-800">{formData.email}</span>
                        </p>
                        <div>
                            <label className="block text-[11px] font-bold text-[#276738] uppercase tracking-wide mb-2">Enter OTP</label>
                            <input 
                                type="text" 
                                value={formData.otp}
                                onChange={(e) => updateField('otp', e.target.value)}
                                placeholder="● ● ● ●" 
                                className="w-full px-4 py-4 rounded-[14px] border border-[#276738]/40 focus:border-[#276738] outline-none text-slate-800 text-2xl font-black text-center tracking-[1em] transition-all duration-300 bg-white"
                                maxLength="4"
                                required
                                autoFocus
                            />
                        </div>
                    </div>
                );
            case 3:
                return (
                    <div className="space-y-4">
                        <p className="text-[14px] text-slate-500 font-medium mb-6">
                            Create a new password for your account. Make sure it's secure.
                        </p>
                        <div>
                            <label className="block text-[11px] font-bold text-slate-800 uppercase tracking-wide mb-2">New Password</label>
                            <div className="relative">
                                <input 
                                    type={showPassword ? "text" : "password"} 
                                    value={formData.newPassword}
                                    onChange={(e) => updateField('newPassword', e.target.value)}
                                    placeholder="Create a strong password" 
                                    className="w-full px-4 py-3 rounded-[14px] border border-emerald-200 focus:border-[#276738] focus:ring-1 focus:ring-[#276738] outline-none text-slate-800 text-[15px] placeholder:text-slate-400 transition-all duration-300 bg-white pr-10"
                                    required
                                    minLength="8"
                                    autoFocus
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
                                <div className={`text-[11px] font-medium flex items-center gap-1.5 transition-colors duration-300 ${formData.newPassword.length >= 8 ? 'text-[#276738]' : 'text-slate-400'}`}>
                                    <div className={`w-3 h-3 rounded-full flex items-center justify-center border ${formData.newPassword.length >= 8 ? 'bg-[#276738] border-[#276738]' : 'border-slate-300'}`}>
                                        {formData.newPassword.length >= 8 && <svg className="w-2 h-2 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                                    </div>
                                    Min 8 chars
                                </div>
                                <div className={`text-[11px] font-medium flex items-center gap-1.5 transition-colors duration-300 ${/[A-Z]/.test(formData.newPassword) ? 'text-[#276738]' : 'text-slate-400'}`}>
                                    <div className={`w-3 h-3 rounded-full flex items-center justify-center border ${/[A-Z]/.test(formData.newPassword) ? 'bg-[#276738] border-[#276738]' : 'border-slate-300'}`}>
                                        {/[A-Z]/.test(formData.newPassword) && <svg className="w-2 h-2 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                                    </div>
                                    1 Uppercase
                                </div>
                                <div className={`text-[11px] font-medium flex items-center gap-1.5 transition-colors duration-300 ${/[a-z]/.test(formData.newPassword) ? 'text-[#276738]' : 'text-slate-400'}`}>
                                    <div className={`w-3 h-3 rounded-full flex items-center justify-center border ${/[a-z]/.test(formData.newPassword) ? 'bg-[#276738] border-[#276738]' : 'border-slate-300'}`}>
                                        {/[a-z]/.test(formData.newPassword) && <svg className="w-2 h-2 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                                    </div>
                                    1 Lowercase
                                </div>
                                <div className={`text-[11px] font-medium flex items-center gap-1.5 transition-colors duration-300 ${/\d/.test(formData.newPassword) ? 'text-[#276738]' : 'text-slate-400'}`}>
                                    <div className={`w-3 h-3 rounded-full flex items-center justify-center border ${/\d/.test(formData.newPassword) ? 'bg-[#276738] border-[#276738]' : 'border-slate-300'}`}>
                                        {/\d/.test(formData.newPassword) && <svg className="w-2 h-2 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                                    </div>
                                    1 Number
                                </div>
                                <div className={`text-[11px] font-medium flex items-center gap-1.5 transition-colors duration-300 ${/[@$!%*?&]/.test(formData.newPassword) ? 'text-[#276738]' : 'text-slate-400'}`}>
                                    <div className={`w-3 h-3 rounded-full flex items-center justify-center border ${/[@$!%*?&]/.test(formData.newPassword) ? 'bg-[#276738] border-[#276738]' : 'border-slate-300'}`}>
                                        {/[@$!%*?&]/.test(formData.newPassword) && <svg className="w-2 h-2 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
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
                                    className="w-full px-4 py-3 rounded-[14px] border border-emerald-200 focus:border-[#276738] focus:ring-1 focus:ring-[#276738] outline-none text-slate-800 text-[15px] placeholder:text-slate-400 transition-all duration-300 bg-white pr-10"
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
                                    {formData.newPassword === formData.confirmPassword ? (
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
            default: return null;
        }
    };

    const getButtonText = () => {
        if (isSubmitting) return '';
        if (step === 1) return 'Send Code';
        if (step === 2) return 'Verify Code';
        return 'Reset Password';
    };

    return (
        <div className="min-h-screen bg-[#F0FDF4] flex flex-col font-sans">
            <Breadcrumbs />
            <div className="flex-1 flex items-center justify-center p-4 py-10 relative overflow-hidden">
            
            {/* Background elements */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-300/20 rounded-full blur-3xl pointer-events-none"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-[#276738]/10 rounded-full blur-3xl pointer-events-none"></div>

            <div className="w-full max-w-[420px] transition-all duration-500 z-10">
                <div className="bg-white rounded-[2rem] p-7 sm:p-8 shadow-[0_20px_60px_-15px_rgba(34,197,94,0.15)] relative overflow-hidden animate-slide-down">
                    
                    <div className="mb-6 flex items-center">
                        <Link to="/login" className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors mr-3">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" /></svg>
                        </Link>
                        <h1 className="text-[20px] font-extrabold text-slate-800 leading-tight tracking-tight">
                            Forgot Password
                        </h1>
                    </div>

                    <form onSubmit={handleNext}>
                        {error && (
                            <div className="bg-red-50 text-red-600 p-3 rounded-xl text-[14px] font-medium text-center border border-red-100 mb-4">
                                {error}
                            </div>
                        )}
                        <div ref={animationParent}>
                            {renderStep()}
                        </div>

                        <div className="pt-8">
                            <button 
                                type="submit"
                                disabled={isSubmitting}
                                className={`w-full py-4 rounded-xl bg-[#276738] text-white font-bold text-[15px] transition-all duration-300 shadow-[0_8px_20px_-8px_rgba(39,103,56,0.5)] flex justify-center items-center gap-2
                                    ${isSubmitting ? 'opacity-75 cursor-not-allowed' : 'hover:bg-[#1e522a] hover:shadow-[0_12px_25px_-8px_rgba(39,103,56,0.6)] hover:-translate-y-0.5'}`}
                            >
                                {isSubmitting ? (
                                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                ) : (
                                    getButtonText()
                                )}
                            </button>
                        </div>
                    </form>

                </div>
            </div>
        </div>
    </div>
);
}
