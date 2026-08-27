import React, { useState, useEffect } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { HeaderLeft } from '../../../context/HeaderContext';
import { toast } from 'react-hot-toast';

export default function SettingsTab({ setActiveTab }) {
  const { user, updateSettings, updatePassword } = useAuth();
  
  // Password State
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwords, setPasswords] = useState({
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
  });
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  // Notifications State
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(false);

  // Initialize settings from user profile
  useEffect(() => {
      if (user?.settings) {
          setEmailNotifications(user.settings.emailNotifications ?? true);
          setSmsAlerts(user.settings.smsAlerts ?? false);
      }
  }, [user]);

  const handleToggle = async (type, value) => {
      if (type === 'email') {
          setEmailNotifications(value);
          const res = await updateSettings({ emailNotifications: value });
          if (res.success) toast.success('Email settings updated!');
          else {
              toast.error('Failed to update settings');
              setEmailNotifications(!value); // revert
          }
      } else if (type === 'sms') {
          setSmsAlerts(value);
          const res = await updateSettings({ smsAlerts: value });
          if (res.success) toast.success('SMS settings updated!');
          else {
              toast.error('Failed to update settings');
              setSmsAlerts(!value); // revert
          }
      }
  };

  const handlePasswordSubmit = async (e) => {
      e.preventDefault();
      
      if (!passwords.currentPassword || !passwords.newPassword || !passwords.confirmPassword) {
          return toast.error('Please fill in all password fields');
      }
      
      if (passwords.newPassword !== passwords.confirmPassword) {
          return toast.error('New passwords do not match');
      }
      
      if (passwords.newPassword.length < 6) {
          return toast.error('New password must be at least 6 characters');
      }

      setIsUpdatingPassword(true);
      const res = await updatePassword({
          currentPassword: passwords.currentPassword,
          newPassword: passwords.newPassword
      });
      
      setIsUpdatingPassword(false);
      
      if (res.success) {
          toast.success('Password updated successfully!');
          setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      } else {
          toast.error(res.message || 'Failed to update password');
      }
  };

  return (
    <div className="tab-content active">
        <HeaderLeft>
            <h1 className="text-xl sm:text-2xl font-bold text-brand-dark hidden lg:block">Account Settings</h1>
        </HeaderLeft>
        <div className="flex flex-col gap-6">
            
            {/* Notification Settings */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="px-6 py-5 border-b border-slate-100">
                    <h2 className="text-lg font-bold text-brand-dark">Notification Settings</h2>
                    <p className="text-sm text-slate-500 mt-1">Manage how you receive alerts from the Tutor platform.</p>
                </div>
                <div className="p-6 flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="font-bold text-sm text-brand-dark">Email Notifications</div>
                            <div className="text-xs text-slate-500">Receive emails for new leads and enrollments</div>
                        </div>
                        <div className="relative inline-block w-12 align-middle select-none transition duration-200 ease-in">
                            <input 
                                type="checkbox" 
                                id="toggle1" 
                                checked={emailNotifications}
                                onChange={(e) => handleToggle('email', e.target.checked)}
                                className={`toggle-checkbox absolute block w-6 h-6 rounded-full bg-white border-4 appearance-none cursor-pointer transition-transform duration-300 ${emailNotifications ? 'translate-x-6 border-brand-primary' : 'translate-x-0 border-slate-300'}`}
                            />
                            <label htmlFor="toggle1" className={`toggle-label block overflow-hidden h-6 rounded-full cursor-pointer ${emailNotifications ? 'bg-brand-primary' : 'bg-slate-300'}`}></label>
                        </div>
                    </div>
                    <hr className="border-slate-100" />
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="font-bold text-sm text-brand-dark">SMS Alerts</div>
                            <div className="text-xs text-slate-500">Get text messages for urgent reminders</div>
                        </div>
                        <div className="relative inline-block w-12 align-middle select-none transition duration-200 ease-in">
                            <input 
                                type="checkbox" 
                                id="toggle2" 
                                checked={smsAlerts}
                                onChange={(e) => handleToggle('sms', e.target.checked)}
                                className={`toggle-checkbox absolute block w-6 h-6 rounded-full bg-white border-4 appearance-none cursor-pointer transition-transform duration-300 ${smsAlerts ? 'translate-x-6 border-brand-primary' : 'translate-x-0 border-slate-300'}`}
                            />
                            <label htmlFor="toggle2" className={`toggle-label block overflow-hidden h-6 rounded-full cursor-pointer ${smsAlerts ? 'bg-brand-primary' : 'bg-slate-300'}`}></label>
                        </div>
                    </div>
                </div>
            </div>

            {/* Password Management */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="px-6 py-5 border-b border-slate-100">
                    <h2 className="text-lg font-bold text-brand-dark">Password Management</h2>
                </div>
                <div className="p-6">
                    <form onSubmit={handlePasswordSubmit} className="flex flex-col gap-4">
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1">Current Password</label>
                            <div className="relative">
                                <input 
                                    type={showCurrent ? "text" : "password"} 
                                    value={passwords.currentPassword}
                                    onChange={(e) => setPasswords({...passwords, currentPassword: e.target.value})}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary pr-10" 
                                />
                                <button type="button" onClick={() => setShowCurrent(!showCurrent)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none">
                                    {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1">New Password</label>
                            <div className="relative">
                                <input 
                                    type={showNew ? "text" : "password"} 
                                    value={passwords.newPassword}
                                    onChange={(e) => setPasswords({...passwords, newPassword: e.target.value})}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary pr-10" 
                                />
                                <button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none">
                                    {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1">Confirm New Password</label>
                            <div className="relative">
                                <input 
                                    type={showConfirm ? "text" : "password"} 
                                    value={passwords.confirmPassword}
                                    onChange={(e) => setPasswords({...passwords, confirmPassword: e.target.value})}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary pr-10" 
                                />
                                <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none">
                                    {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>
                        <div className="mt-2">
                            <button 
                                type="submit" 
                                disabled={isUpdatingPassword}
                                className="bg-slate-800 text-white font-semibold py-2 px-6 rounded-lg hover:bg-slate-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {isUpdatingPassword ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                        Updating...
                                    </>
                                ) : 'Update Password'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>

        </div>
    </div>
  );
}
