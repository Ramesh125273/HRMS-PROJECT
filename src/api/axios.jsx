 
import axios from "axios";
 

const API = axios.create({
    baseURL:
        process.env.REACT_APP_API_URL ||
        "http://127.0.0.1:8000/api",

    headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
    },
});

// Request interceptor: attach token
API.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor
API.interceptors.response.use(
    (response) => {
        return response;
    },

    (error) => {
        if (error.response && error.response.status === 401) {
            // Token expired or invalid
            const currentPath = window.location.pathname;

            if (
                currentPath !== "/login" &&
                currentPath !== "/register" &&
                currentPath !== "/"
            ) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");

                window.location.href = "/login?expired=1";
            }
        }

        return Promise.reject(error);
    }
);

export default API;
 
