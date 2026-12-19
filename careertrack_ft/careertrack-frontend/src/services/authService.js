
import api from '../api/axiosConfig';

const register = async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
};

const login = async (credentials) => {
    const response = await api.post('/auth/login', credentials);

    const data = response.data;

    localStorage.setItem('token', data.token);

    localStorage.setItem(
        'user',
        JSON.stringify({
            userId: data.userId,
            name: data.name,
            email: data.email,
            role: data.role
        })
    );

    return data;
};

const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
};

const getCurrentUser = () => {
    try {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    } catch (error) {
        console.error('Unable to read user data:', error);
        logout();
        return null;
    }
};

const authService = {
    register,
    login,
    logout,
    getCurrentUser
};

export default authService;
