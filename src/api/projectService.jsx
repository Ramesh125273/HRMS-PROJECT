import API from "./axios";

export const projectService = {
    getProjects: async (params = {}) => {
        const response = await API.get("/projects", { params });
        return response.data;
    },

    getAllProjects: async () => {
        const response = await API.get("/projects", { params: { per_page: 100 } });
        const payload = response.data?.data;
        if (Array.isArray(payload)) return payload;
        if (Array.isArray(payload?.data)) return payload.data;
        return Array.isArray(response.data) ? response.data : [];
    },

    getProjectById: async (id) => {
        const response = await API.get(`/projects/${id}`);
        return response.data;
    },

    createProject: async (data) => {
        const response = await API.post("/projects", data);
        return response.data;
    },

    updateProject: async (id, data) => {
        const response = await API.put(`/projects/${id}`, data);
        return response.data;
    },

    deleteProject: async (id) => {
        const response = await API.delete(`/projects/${id}`);
        return response.data;
    },
};

export default projectService;
