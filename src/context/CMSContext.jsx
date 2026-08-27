import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const CMSContext = createContext();

export const useCMS = () => useContext(CMSContext);

export const CMSProvider = ({ children }) => {
    const [cmsData, setCmsData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCMSData = async () => {
            try {
                const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5500';
                const API_URL = API_BASE.endsWith('/api') ? API_BASE : `${API_BASE}/api`;
                const res = await axios.get(`${API_URL}/cms`);
                setCmsData(res.data);
            } catch (err) {
                console.error("Failed to load CMS data:", err);
                // Set default empty state on failure so UI doesn't crash completely
                setCmsData({
                    global: {}, hero: {}, howItWorks: {}, testimonials: {}, footer: {}, categories: []
                });
            } finally {
                setLoading(false);
            }
        };

        fetchCMSData();
    }, []);

    return (
        <CMSContext.Provider value={{ cmsData, loading }}>
            {children}
        </CMSContext.Provider>
    );
};
