
import api from '../api/axiosConfig';

const getAll = async () => {
    const response = await api.get('/resume');
    return response.data;
};


const upload = async (file) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post('/resume/upload', formData);

    return response.data;
};


const download = async (id) => {
    const response = await api.get(`/resume/download/${id}`, {
        responseType: 'blob'
    });

    return response.data;
};

const remove = async (id) => {
    await api.delete(`/resume/${id}`);
};

const resumeService = {
    getAll,
    upload,
    download,
    remove
};

export default resumeService;
