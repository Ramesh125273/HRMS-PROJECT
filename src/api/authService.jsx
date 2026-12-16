import API from "./axios";

export const authService = {
    // Register new user
    register: async (userData) => {
        const response = await API.post("/auth/register", userData);
        return response.data;
    },

    // Login user
    login: async (credentials) => {
        const response = await API.post("/auth/login", credentials);
        return response.data;
    },

    // Get current user profile
    getProfile: async () => {
        const response = await API.get("/auth/profile");
        return response.data;
    },

    // Update profile (accepts FormData or standard object)
    updateProfile: async (formData) => {
        const headers = formData instanceof FormData
            ? { "Content-Type": "multipart/form-data" }
            : { "Content-Type": "application/json" };

        const response = await API.post("/auth/profile", formData, { headers });
        return response.data;
    },

    // Change Password
    changePassword: async (passwordData) => {
        const response = await API.post("/auth/change-password", passwordData);
        return response.data;
    },

    // Refresh JWT Token
    refreshToken: async () => {
        const response = await API.post("/auth/refresh");
        return response.data;
    },

    // Logout
    logout: async () => {
        try {
            await API.post("/auth/logout");
        } catch (error) {
            console.error("Logout request error", error);
        } finally {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
        }
    },
};

export default authService;
