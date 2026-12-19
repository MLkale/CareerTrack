
import api from '../api/axiosConfig';

const getAnalytics = async () => {
    const response = await api.get('/analytics');
    return response.data;
};

const analyticsService = {
    getAnalytics
};

export default analyticsService;
