import React, { createContext, useState, useEffect, useCallback } from "react";
import authService from "../api/authService";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        try {
            const savedUser = localStorage.getItem("user");
            return savedUser ? JSON.parse(savedUser) : null;
        } catch (e) {
            return null;
        }
    });

    const [token, setToken] = useState(() => localStorage.getItem("token") || null);
    const [isLoading, setIsLoading] = useState(false);

    const login = useCallback((jwtToken, userData) => {
        localStorage.setItem("token", jwtToken);
        localStorage.setItem("user", JSON.stringify(userData));
        setToken(jwtToken);
        setUser(userData);
    }, []);

    const logout = useCallback(async () => {
        setIsLoading(true);
        try {
            await authService.logout();
        } catch (err) {
            console.error("Logout error:", err);
        } finally {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            setToken(null);
            setUser(null);
            setIsLoading(false);
        }
    }, []);

    const updateUser = useCallback((updateUserData) => {
        setUser((prev) => {
            const merged = { ...prev, ...updateUserData };
            localStorage.setItem("user", JSON.stringify(merged));
            return merged;
        });
    }, []);

    useEffect(() => {
        const fetchCurrentProfile = async () => {
            if (token) {
                try {
                    const res = await authService.getProfile();
                    if (res && res.user) {
                        setUser(res.user);
                        localStorage.setItem("user", JSON.stringify(res.user));
                    }
                } catch (error) {
                    console.warn("Could not refresh profile automatically", error);
                }
            }
        };

        fetchCurrentProfile();
    }, [token]);

    const isAuthenticated = Boolean(token && user);

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                isAuthenticated,
                isLoading,
                login,
                logout,
                updateUser,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export default AuthProvider;