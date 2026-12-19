
import api from '../api/axiosConfig';

const getAll = async () => {
    const response = await api.get('/interviews');
    return response.data;
};

const getById = async (id) => {
    const response = await api.get(`/interviews/${id}`);
    return response.data;
};

const create = async (interviewData) => {
    const response = await api.post('/interviews', interviewData);
    return response.data;
};

const update = async (id, interviewData) => {
    const response = await api.put(`/interviews/${id}`, interviewData);
    return response.data;
};

const remove = async (id) => {
    await api.delete(`/interviews/${id}`);
};

const interviewService = {
    getAll,
    getById,
    create,
    update,
    remove
};

export default interviewService;
