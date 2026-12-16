import React, { useContext } from "react";
import { Route, Routes, Navigate } from "react-router-dom";
import "./style.css";

import { AuthProvider, AuthContext } from "./contexts/AuthContext";
import { ToastProvider } from "./contexts/ToastContext";
import ProtectedRoute from "./routes/ProtectedRoute";

// Authentication Components
import Login from "./components/Login";
import Register from "./components/Register";

// User Management Component
import UserManagement from "./components/Users/UserManagement";

// Profile Component
import UserProfile from "./components/Profile/UserProfile";

// Role-Based Dashboards
import AdminDashboard from "./dashboard/AdminDashboard";
import EmployeeDashboard from "./dashboard/EmployeeDashboard";
import UserDashboard from "./dashboard/UserDashboard";
import TaskCreate from "./components/Operations/Task/TaskCreate";
import TaskDetails from "./components/Operations/Task/TaskDetails";
import Task from "./components/Operations/Task/Tasks";
import Projects from "./components/Operations/Project/Projects";
import ProjectCreate from "./components/Operations/Project/ProjectCreate";
import ProjectDetails from "./components/Operations/Project/ProjectDetails";
import Tokens from "./components/Operations/Tokens";
import TokenCreate from "./components/Operations/Token/TokenCreate";
import TokenDetails from "./components/Operations/Token/TokenDetails";


// Root Redirect Helper
function RootRedirect() {
    const { user, isAuthenticated } = useContext(AuthContext);

    if (!isAuthenticated || !user) {
        return <Navigate to="/login" replace />;
    }

    if (user.role === "admin") {
        return <Navigate to="/admin" replace />;
    } else if (user.role === "employee") {
        return <Navigate to="/employee" replace />;
    } else {
        return <Navigate to="/user" replace />;
    }
}

function App() {
    return (
        <AuthProvider>
            <ToastProvider>
                <Routes>
                    {/* Public Authentication Routes */}
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    {/* Admin Routes */}
                    <Route
                        path="/admin"
                        element={
                            <ProtectedRoute role="admin">
                                <AdminDashboard />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/users"
                        element={
                            <ProtectedRoute role="admin">
                                <UserManagement />
                            </ProtectedRoute>
                        }
                    />

                    {/* Employee Routes */}
                    <Route path="/employee" element={ <ProtectedRoute role="employee"> <EmployeeDashboard /> </ProtectedRoute> } />

                    {/* Standard User Routes */}
                    <Route path="/user" element={ <ProtectedRoute role="user"> <UserDashboard /> </ProtectedRoute> } />
                    {/* Shared Authenticated Profile Route */}
                    <Route path="/profile" element={ <ProtectedRoute> <UserProfile /> </ProtectedRoute> } />

                    {/* Operations - Project Routes */}
                    <Route path="/projects" element={<ProtectedRoute><Projects /></ProtectedRoute>} />
                    <Route path="/projects/create" element={<ProtectedRoute><ProjectCreate /></ProtectedRoute>} />
                    <Route path="/projects/:id" element={<ProtectedRoute><ProjectDetails /></ProtectedRoute>} />
                    <Route path="/projects/:id/edit" element={<ProtectedRoute><ProjectCreate /></ProtectedRoute>} />

                    {/* Operations - Task Routes */}
                    <Route path="/task" element={<ProtectedRoute><Task /></ProtectedRoute>} />
                    <Route path="/tasks" element={<Navigate to="/task" replace />} />
                    <Route path="/task/create" element={<ProtectedRoute><TaskCreate /></ProtectedRoute>} />
                    <Route path="/task/:id" element={<ProtectedRoute><TaskDetails /></ProtectedRoute>} />
                    <Route path="/task/:id/edit" element={<ProtectedRoute><TaskCreate /></ProtectedRoute>} />
                    <Route path="/taskDetails" element={<ProtectedRoute><TaskDetails /></ProtectedRoute>} />
                    <Route path="/taskDetails/:id" element={<ProtectedRoute><TaskDetails /></ProtectedRoute>} />

                    {/* Operations - Token Routes */}
                    <Route path="/tokens" element={<ProtectedRoute><Tokens /></ProtectedRoute>} />
                    <Route path="/tokens/create" element={<ProtectedRoute><TokenCreate /></ProtectedRoute>} />
                    <Route path="/tokens/:id" element={<ProtectedRoute><TokenDetails /></ProtectedRoute>} />
                    <Route path="/tokens/:id/edit" element={<ProtectedRoute><TokenCreate /></ProtectedRoute>} />

                    {/* Root & Fallback */}
                    <Route path="/" element={<RootRedirect />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </ToastProvider>
        </AuthProvider>
    );
}

export default App;
