
import api from '../api/axiosConfig';

const notificationService = {

    getPreferences: async () => {
        const response = await api.get('/notifications/preferences');
        return response.data;
    },

    savePreferences: async (preferences) => {
        const response = await api.put(
            '/notifications/preferences',
            preferences
        );

        return response.data;
    }

};

export default notificationService;
