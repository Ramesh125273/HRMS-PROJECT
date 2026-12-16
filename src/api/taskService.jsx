import API from "./axios";

export const taskService = {
    // Get paginated tasks with filters & search
    getTasks: async (params = {}) => {
        const response = await API.get("/tasks", { params });
        return response.data;
    },

    // Get single task by ID
    getTaskById: async (id) => {
        const response = await API.get(`/tasks/${id}`);
        return response.data;
    },

    // Create a new task
    createTask: async (taskData) => {
        const response = await API.post("/tasks", taskData);
        return response.data;
    },

    // Update existing task
    updateTask: async (id, taskData) => {
        const response = await API.put(`/tasks/${id}`, taskData);
        return response.data;
    },

    // Delete a task
    deleteTask: async (id) => {
        const response = await API.delete(`/tasks/${id}`);
        return response.data;
    },

    // Get list of employees for assignment dropdown
    getEmployees: async () => {
        try {
            const response = await API.get("/employees");
            return response.data?.data || response.data || [];
        } catch (error) {
            console.warn("Failed to fetch /employees, attempting /users fallback:", error);
            try {
                const fallbackResponse = await API.get("/users", { params: { per_page: 100 } });
                return fallbackResponse.data?.data || fallbackResponse.data || [];
            } catch (fallbackError) {
                console.error("Failed to load employees:", fallbackError);
                return [];
            }
        }
    },

    getProjects: async (params = {}) => {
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

    createProject: async (data) => {
        const response = await API.post("/projects", data);
        return response.data;
    },
    
};

export default taskService;
