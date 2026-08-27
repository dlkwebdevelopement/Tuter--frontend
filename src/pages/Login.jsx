import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Breadcrumbs from '../components/common/Breadcrumbs';
import { Eye, EyeOff } from 'lucide-react';

export default function Login() {
    const navigate = useNavigate();
    const [loginType, setLoginType] = useState('teacher'); // 'teacher' or 'academy'
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const { login } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError('');
        
        const res = await login(formData.email, formData.password);
        
        if (res.success) {
            if (res.user.role === 'tutor') {
                navigate('/teacher-dashboard');
            } else if (res.user.role === 'academy') {
                navigate('/academy-dashboard');
            } else {
                // If an admin logs in here by mistake, redirect or show error
                setError('Invalid account type for this portal.');
                setIsSubmitting(false);
            }
        } else {
            setError(res.message);
            setIsSubmitting(false);
        }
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
                    
                    {/* Header */}
                    <div className="text-center mb-8">
                        <Link to="/" className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-[#276738] to-emerald-500 text-white shadow-lg mb-4 hover:scale-105 transition-transform">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                            </svg>
                        </Link>
                        <h1 className="text-[24px] font-extrabold text-slate-800 leading-tight tracking-tight">
                            Welcome Back
                        </h1>
                        <p className="text-[14px] text-slate-500 mt-1 font-medium">Login to your account to continue</p>
                    </div>



                    <form onSubmit={handleSubmit} className="space-y-5">
                        
                        {error && (
                            <div className="bg-red-50 text-red-600 p-3 rounded-xl text-[14px] font-medium text-center border border-red-100">
                                {error}
                            </div>
                        )}
                        
                        <div>
                            <label className="block text-[11px] font-bold text-slate-800 uppercase tracking-wide mb-2">Email Address</label>
                            <input 
                                type="email" 
                                value={formData.email}
                                onChange={(e) => setFormData({...formData, email: e.target.value})}
                                placeholder="Enter your registered email" 
                                className="w-full px-4 py-3 rounded-[14px] border border-emerald-200 focus:border-[#276738] focus:ring-1 focus:ring-[#276738] outline-none text-slate-800 text-[15px] placeholder:text-slate-400 transition-all duration-300 bg-white"
                                required
                            />
                        </div>

                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <label className="block text-[11px] font-bold text-slate-800 uppercase tracking-wide">Password</label>
                                <Link to="/forgot-password" className="text-[12px] font-bold text-[#276738] hover:underline">Forgot Password?</Link>
                            </div>
                            <div className="relative">
                                <input 
                                    type={showPassword ? "text" : "password"} 
                                    value={formData.password}
                                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                                    placeholder="Enter your password" 
                                    className="w-full px-4 py-3 rounded-[14px] border border-emerald-200 focus:border-[#276738] focus:ring-1 focus:ring-[#276738] outline-none text-slate-800 text-[15px] placeholder:text-slate-400 transition-all duration-300 bg-white pr-10"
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

                        <div className="pt-2">
                            <button 
                                type="submit"
                                disabled={isSubmitting}
                                className={`w-full py-4 rounded-xl bg-[#276738] text-white font-bold text-[15px] transition-all duration-300 shadow-[0_8px_20px_-8px_rgba(39,103,56,0.5)] flex justify-center items-center gap-2
                                    ${isSubmitting ? 'opacity-75 cursor-not-allowed' : 'hover:bg-[#1e522a] hover:shadow-[0_12px_25px_-8px_rgba(39,103,56,0.6)] hover:-translate-y-0.5'}`}
                            >
                                {isSubmitting ? (
                                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                ) : (
                                    'Login'
                                )}
                            </button>
                        </div>
                    </form>

                    <div className="mt-8 text-center">
                        <p className="text-[14px] text-slate-500 font-medium mb-2">
                            Don't have an account?
                        </p>
                        <div className="flex justify-center gap-4 text-[14px]">
                            <Link to="/tutor-join" className="text-[#276738] font-bold hover:underline">Sign up as Tutor</Link>
                            <span className="text-slate-300">|</span>
                            <Link to="/sports-academy-registration" className="text-[#276738] font-bold hover:underline">Register Academy</Link>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    </div>
);
}
