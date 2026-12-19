
import api from '../api/axiosConfig';

const getDashboard = async () => {
    const response = await api.get('/dashboard');
    return response.data;
};

const dashboardService = {
    getDashboard
};

export default dashboardService;
