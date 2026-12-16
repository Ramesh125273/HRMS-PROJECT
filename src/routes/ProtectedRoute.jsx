import React, { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";
import AppLayout from "../components/Layout/AppLayout";

function ProtectedRoute({ children, role = null }) {
    const { user, isAuthenticated, isLoading } = useContext(AuthContext);

    // If still loading profile/auth, render minimal loading state
    if (isLoading) {
        return (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
                <div className="skeleton-line" style={{ width: 120, height: 24 }} />
            </div>
        );
    }

    // If not authenticated, redirect to login
    if (!isAuthenticated || !user) {
        return <Navigate to="/login" replace />;
    }

    // Role-based protection: if a specific role is required and user role doesn't match
    if (role && user.role !== role) {
        if (user.role === "admin") {
            return <Navigate to="/admin" replace />;
        } else if (user.role === "employee") {
            return <Navigate to="/employee" replace />;
        } else {
            return <Navigate to="/user" replace />;
        }
    }

    // Wrap authenticated view in standard enterprise layout
    return <AppLayout>{children}</AppLayout>;
}

export default ProtectedRoute;