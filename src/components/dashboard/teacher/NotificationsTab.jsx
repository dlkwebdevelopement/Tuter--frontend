import React from 'react';
import { useSocket } from '../../../context/SocketContext';
import { HeaderLeft } from '../../../context/HeaderContext';
import { formatDistanceToNow } from 'date-fns';

export default function NotificationsTab({ setActiveTab }) {
    const { notifications, markAsRead, markAllAsRead } = useSocket();

    const handleNotificationClick = (notification) => {
        if (!notification.isRead) {
            markAsRead(notification._id);
        }
        
        // If there's a link (like /dashboard?tab=leads), parse it and navigate
        if (notification.link) {
            const urlParams = new URLSearchParams(notification.link.split('?')[1]);
            const targetTab = urlParams.get('tab');
            if (targetTab && setActiveTab) {
                setActiveTab(targetTab);
            }
        }
    };

    return (
        <div className="w-full animate-fade-in">
            <HeaderLeft>
                <h1 className="text-xl sm:text-2xl font-bold text-brand-dark hidden lg:block">Notifications</h1>
            </HeaderLeft>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-extrabold text-slate-800">Notifications List</h2>
                {notifications.some(n => !n.isRead) && (
                    <button 
                        onClick={markAllAsRead}
                        className="text-sm font-bold text-brand-primary hover:text-emerald-700 transition-colors"
                    >
                        Mark all as read
                    </button>
                )}
            </div>
            
            <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgba(39,103,56,0.08)] divide-y divide-slate-100/80 overflow-hidden">
                {notifications.length === 0 ? (
                    <div className="p-8 text-center text-slate-500 font-semibold">
                        You have no notifications yet.
                    </div>
                ) : (
                    notifications.map((alert) => (
                        <div 
                            key={alert._id} 
                            onClick={() => handleNotificationClick(alert)}
                            className={`p-5 sm:px-6 flex items-start gap-4 transition-colors cursor-pointer ${!alert.isRead ? 'bg-[#276738]/[0.03]' : 'hover:bg-slate-50/80'}`}
                        >
                            <div className={`w-2.5 h-2.5 mt-2 rounded-full shrink-0 ${!alert.isRead ? 'bg-[#276738] shadow-[0_0_8px_rgba(39,103,56,0.5)]' : 'bg-slate-200'}`}></div>
                            <div>
                                <div className={`text-sm font-extrabold ${!alert.isRead ? 'text-slate-800' : 'text-slate-700'}`}>{alert.title}</div>
                                <div className="text-xs font-bold text-slate-500 mt-1.5 mb-2.5">{alert.message}</div>
                                <div className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                                    {formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true })}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
