
import axios from 'axios';

const api = axios.create({
    baseURL:
        import.meta.env.VITE_API_BASE_URL ||
        (import.meta.env.PROD ? '/api' : 'http://localhost:8080/api'),
    headers: {
        'Content-Type': 'application/json'
    }
});

// Attach JWT and handle multipart requests
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        // Allow Axios/browser to set the multipart boundary automatically
        if (config.data instanceof FormData) {
            config.headers.delete('Content-Type');
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// Handle expired or invalid JWT tokens
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            const token = localStorage.getItem('token');

            if (token) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');

                if (window.location.pathname !== '/login') {
                    window.location.href = '/login';
                }
            }
        }

        return Promise.reject(error);
    }
);

export default api;
