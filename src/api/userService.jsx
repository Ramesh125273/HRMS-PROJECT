import API from "./axios";

export const userService = {
    // Get paginated users with filters, search, sorting
    getUsers: async (params = {}) => {
        const response = await API.get("/users", { params });
        return response.data;
    },

    // Get HRMS user statistics
    getUserStats: async () => {
        const response = await API.get("/users/stats");
        return response.data;
    },

    // Get single user by ID
    getUserById: async (id) => {
        const response = await API.get(`/users/${id}`);
        return response.data;
    },

    // Create user (supports FormData for avatar upload)
    createUser: async (formData) => {
        const headers = formData instanceof FormData 
            ? { "Content-Type": "multipart/form-data" } 
            : { "Content-Type": "application/json" };

        const response = await API.post("/users", formData, { headers });
        return response.data;
    },

    // Update user (supports FormData for avatar upload)
    updateUser: async (id, formData) => {
        const headers = formData instanceof FormData 
            ? { "Content-Type": "multipart/form-data" } 
            : { "Content-Type": "application/json" };

        const response = await API.post(`/users/${id}`, formData, { headers });
        return response.data;
    },

    // Delete user
    deleteUser: async (id) => {
        const response = await API.delete(`/users/${id}`);
        return response.data;
    },

    // Quick toggle / update status
    toggleUserStatus: async (id, status = null) => {
        const response = await API.patch(`/users/${id}/status`, { status });
        return response.data;
    },

    // Bulk delete users
    bulkDeleteUsers: async (ids) => {
        const response = await API.post("/users/bulk-delete", { ids });
        return response.data;
    },

    // Bulk update status
    bulkUpdateStatus: async (ids, status) => {
        const response = await API.post("/users/bulk-status", { ids, status });
        return response.data;
    },
};

export default userService;
