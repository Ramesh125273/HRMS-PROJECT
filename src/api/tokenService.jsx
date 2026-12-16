import API from "./axios";

export const tokenService = {
    // Get paginated tokens with filters & search
    getTokens: async (params = {}) => {
        const response = await API.get("/tokens", { params });
        return response.data;
    },

    // Get single token by ID
    getTokenById: async (id) => {
        const response = await API.get(`/tokens/${id}`);
        return response.data;
    },

    // Create a new token
    createToken: async (tokenData) => {
        const response = await API.post("/tokens", tokenData);
        return response.data;
    },

    // Update existing token
    updateToken: async (id, tokenData) => {
        const response = await API.put(`/tokens/${id}`, tokenData);
        return response.data;
    },

    // Delete a token
    deleteToken: async (id) => {
        const response = await API.delete(`/tokens/${id}`);
        return response.data;
    },

    // Fetch employees for creator / assignee dropdowns
    getEmployees: async (params = {}) => {
        try {
            const response = await API.get("/employees", { params });
            return response.data?.data || response.data || [];
        } catch (error) {
            console.warn("Failed to fetch /employees:", error);
            return [];
        }
    },

    // Fetch projects for project assignment dropdown
    getProjects: async (params = { per_page: 100 }) => {
        try {
            const response = await API.get("/projects", { params });
            const payload = response.data?.data;
            if (Array.isArray(payload)) return payload;
            if (Array.isArray(payload?.data)) return payload.data;
            return Array.isArray(response.data) ? response.data : [];
        } catch (error) {
            console.warn("Failed to fetch /projects:", error);
            return [];
        }
    },

    // Fetch tasks (optionally filtered by project_id)
    getTasks: async (params = { per_page: 200 }) => {
        try {
            const response = await API.get("/tasks", { params });
            const payload = response.data?.data;
            if (Array.isArray(payload)) return payload;
            if (Array.isArray(payload?.data)) return payload.data;
            return Array.isArray(response.data) ? response.data : [];
        } catch (error) {
            console.warn("Failed to fetch /tasks:", error);
            return [];
        }
    },
};

export default tokenService;
