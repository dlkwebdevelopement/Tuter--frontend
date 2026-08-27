import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token') || null);
    const [loading, setLoading] = useState(true);

    // Set token in localStorage and state
    const updateToken = (newToken) => {
        if (newToken) {
            localStorage.setItem('token', newToken);
        } else {
            localStorage.removeItem('token');
        }
        setToken(newToken);
    };

    // Load user profile if token exists
    useEffect(() => {
        const fetchUser = async () => {
            if (!token) {
                setLoading(false);
                return;
            }

            try {
                const res = await axios.get('http://localhost:5500/api/auth/me', {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                const data = res.data;
                if (data.success) {
                    setUser(data.data);
                } else {
                    updateToken(null);
                    setUser(null);
                }
            } catch (error) {
                console.error("Auth Error:", error);
                updateToken(null);
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        fetchUser();
    }, [token]);

    const login = async (email, password) => {
        try {
            const res = await axios.post('http://localhost:5500/api/auth/login', { email, password });
            const data = res.data;
            if (data.success) {
                updateToken(data.token);
                setUser(data.user);
                return { success: true, user: data.user };
            }
            return { success: false, message: data.message || 'Login failed' };
        } catch (error) {
            console.error("Login Error:", error);
            const message = error.response?.data?.message || 'Network error or server is unreachable. Please try again later.';
            return { success: false, message };
        }
    };

    const register = async (userData) => {
        try {
            const res = await axios.post('http://localhost:5500/api/auth/register', userData);
            return res.data;
        } catch (err) {
            return err.response?.data || { success: false, message: 'Server error during registration' };
        }
    };

    const verifyOTP = async (email, otp) => {
        try {
            const res = await axios.post('http://localhost:5500/api/auth/verify-email', { email, otp });
            const data = res.data;
            if (data.success) {
                updateToken(data.token);
                setUser(data.user);
                return { success: true, user: data.user };
            }
            return { success: false, message: data.message };
        } catch (err) {
            const message = err.response?.data?.message || 'Server error during verification';
            return { success: false, message };
        }
    };

    const updateProfile = async (formData) => {
        try {
            const res = await axios.put('http://localhost:5500/api/auth/profile', formData, {
                headers: {
                    'Authorization': `Bearer ${token}`
                    // Do not set Content-Type for FormData, the browser will set it with the boundary
                }
            });
            const data = res.data;
            if (data.success) {
                setUser(data.data);
                return { success: true, user: data.data };
            }
            return { success: false, message: data.message };
        } catch (err) {
            const message = err.response?.data?.message || 'Server error during profile update';
            return { success: false, message };
        }
    };

    const updatePassword = async (currentPasswordOrData, newPassword) => {
        try {
            const passwordData = typeof currentPasswordOrData === 'object' 
                ? currentPasswordOrData 
                : { currentPassword: currentPasswordOrData, newPassword };
                
            const res = await axios.put('http://localhost:5500/api/auth/updatepassword', passwordData, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            return res.data;
        } catch (err) {
            return err.response?.data || { success: false, message: 'Server error during password update' };
        }
    };

    const toggleTwoFactor = async (enabled) => {
        try {
            const res = await axios.put('http://localhost:5500/api/auth/toggle2fa',
                { enabled },
                {
                    headers: { 'Authorization': `Bearer ${token}` }
                }
            );
            const data = res.data;
            if (data.success) {
                setUser(data.data);
            }
            return data;
        } catch (err) {
            return err.response?.data || { success: false, message: 'Server error during 2FA toggle' };
        }
    };


    const updateSettings = async (settingsData) => {
        try {
            const res = await axios.put('http://localhost:5500/api/auth/settings', settingsData, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            const data = res.data;
            if (data.success) {
                // Update local user state with new settings
                setUser(prev => ({ ...prev, settings: data.data }));
            }
            return data;
        } catch (err) {
            return err.response?.data || { success: false, message: 'Server error' };
        }
    };

    const logout = () => {
        updateToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, token, loading, login, register, verifyOTP, logout, updateProfile, updatePassword, updateSettings, toggleTwoFactor }}>
            {children}
        </AuthContext.Provider>
    );
};
