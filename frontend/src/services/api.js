import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5000/api',
});

// Request Interceptor to add JWT
api.interceptors.request.use(
    (config) => {
        const userInfo = localStorage.getItem('auth-storage');
        if (userInfo) {
            try {
                const parsed = JSON.parse(userInfo);
                if (parsed.state && parsed.state.user && parsed.state.user.token) {
                    config.headers.Authorization = `Bearer ${parsed.state.user.token}`;
                }
            } catch (error) {
                console.error("Error parsing auth token", error);
            }
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default api;
