
import api from '../api/axiosConfig';

const getProfile = async () => {
    const response = await api.get('/profile');
    return response.data;
};

const createProfile = async (profileData) => {
    const response = await api.post('/profile', profileData);
    return response.data;
};

const updateProfile = async (profileData) => {
    const response = await api.put('/profile', profileData);
    return response.data;
};

const profileService = {
    getProfile,
    createProfile,
    updateProfile
};

export default profileService;
