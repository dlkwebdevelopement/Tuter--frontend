import axios from 'axios';

const API_URL = 'http://localhost:5500/api/public';

export const publicApi = {
    getCategories: async () => {
        try {
            const res = await axios.get(`${API_URL}/categories`);
            return res.data;
        } catch (error) {
            console.error('Error fetching categories:', error);
            return { success: false, data: [] };
        }
    },
    getLocations: async () => {
        try {
            const res = await axios.get(`${API_URL}/locations`);
            return res.data;
        } catch (error) {
            console.error('Error fetching locations:', error);
            return { success: false, data: [] };
        }
    },
    getCurriculums: async () => {
        try {
            const res = await axios.get(`${API_URL}/curriculums`);
            return res.data;
        } catch (error) {
            console.error('Error fetching curriculums:', error);
            return { success: false, data: [] };
        }
    },
    getAcademies: async () => {
        try {
            const res = await axios.get(`${API_URL}/academies`);
            return res.data;
        } catch (error) {
            console.error('Error fetching academies:', error);
            return { success: false, data: [] };
        }
    },
    getTeachers: async () => {
        try {
            const res = await axios.get(`${API_URL}/teachers`);
            return res.data;
        } catch (error) {
            console.error('Error fetching teachers:', error);
            return { success: false, data: [] };
        }
    }
};
