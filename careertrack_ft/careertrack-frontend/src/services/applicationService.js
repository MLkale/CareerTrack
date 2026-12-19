
import api from '../api/axiosConfig';

const getAll = async () => {
    const response = await api.get('/applications');
    return response.data;
};

const getById = async (id) => {
    const response = await api.get(`/applications/${id}`);
    return response.data;
};

const create = async (applicationData) => {
    const response = await api.post('/applications', applicationData);
    return response.data;
};

const update = async (id, applicationData) => {
    const response = await api.put(`/applications/${id}`, applicationData);
    return response.data;
};

const remove = async (id) => {
    await api.delete(`/applications/${id}`);
};

const getByStatus = async (status) => {
    const response = await api.get(`/applications/status/${status}`);
    return response.data;
};

const updateFollowUpCompletion = async (id, completed) => {
    const response = await api.patch(
        `/applications/${id}/follow-up`,
        { completed }
    );

    return response.data;
};

const applicationService = {
    getAll,
    getById,
    create,
    update,
    remove,
    getByStatus,
    updateFollowUpCompletion
};

export default applicationService;
