import React, { useContext } from "react";
import { Link } from "react-router-dom";
import {
    FaUser,
    FaBuilding,
    FaBriefcase,
    FaCalendarAlt,
    FaShieldAlt,
    FaEnvelope,
    FaPhone,
    FaKey,
    FaCheckCircle,
} from "react-icons/fa";
import { AuthContext } from "../contexts/AuthContext";

function EmployeeDashboard() {
    const { user } = useContext(AuthContext);

    const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : "E";
    const userAvatar = user?.avatar_url || user?.avatar;

    return (
        <div className="employee-dashboard-container">
            {/* Welcome Banner */}
            <div className="dashboard-welcome-card" style={{ marginBottom: 24 }}>
                <div className="welcome-text-side">
                    <h2>Welcome to your Workspace, {user?.name || "Employee"}! 👋</h2>
                    <p>
                        Access your employment profile, contact details, organizational role, and personal security settings.
                    </p>
                    <div className="welcome-quick-links">
                        <Link to="/profile" className="quick-btn primary">
                            <FaUser /> Manage Profile & Avatar
                        </Link>
                        <Link to="/profile" className="quick-btn secondary">
                            <FaKey /> Update Password
                        </Link>
                    </div>
                </div>
            </div>

            {/* Employee Quick Info Cards */}
            <div className="stats-grid" style={{ marginBottom: 24 }}>
                <div className="stat-card stat-blue">
                    <div className="stat-card-top">
                        <div className="stat-icon-container"><FaBuilding /></div>
                        <span className="stat-subtitle">Department</span>
                    </div>
                    <div className="stat-card-body">
                        <div className="stat-value" style={{ fontSize: "1.3rem" }}>
                            {user?.department || "General"}
                        </div>
                        <h4 className="stat-title">Assigned Team</h4>
                    </div>
                </div>

                <div className="stat-card stat-indigo">
                    <div className="stat-card-top">
                        <div className="stat-icon-container"><FaBriefcase /></div>
                        <span className="stat-subtitle">Designation</span>
                    </div>
                    <div className="stat-card-body">
                        <div className="stat-value" style={{ fontSize: "1.3rem" }}>
                            {user?.designation || "Staff Member"}
                        </div>
                        <h4 className="stat-title">Position</h4>
                    </div>
                </div>

                <div className="stat-card stat-green">
                    <div className="stat-card-top">
                        <div className="stat-icon-container"><FaCheckCircle /></div>
                        <span className="stat-subtitle">Account Status</span>
                    </div>
                    <div className="stat-card-body">
                        <div className="stat-value" style={{ fontSize: "1.3rem", textTransform: "capitalize" }}>
                            {user?.status || "Active"}
                        </div>
                        <h4 className="stat-title">Personnel Status</h4>
                    </div>
                </div>

                <div className="stat-card stat-purple">
                    <div className="stat-card-top">
                        <div className="stat-icon-container"><FaCalendarAlt /></div>
                        <span className="stat-subtitle">Start Date</span>
                    </div>
                    <div className="stat-card-body">
                        <div className="stat-value" style={{ fontSize: "1.3rem" }}>
                            {user?.joining_date ? user.joining_date.split("T")[0] : "Active"}
                        </div>
                        <h4 className="stat-title">Joining Date</h4>
                    </div>
                </div>
            </div>

            {/* Personnel Profile Dossier Card */}
            <div className="dashboard-card-panel">
                <div className="panel-header">
                    <div>
                        <h3>My Personnel Information</h3>
                        <p>Detailed overview of your employee credentials and records</p>
                    </div>
                    <Link to="/profile" className="btn-primary" style={{ padding: "8px 16px", fontSize: "13px" }}>
                        <FaUser /> Edit Details
                    </Link>
                </div>

                <div className="panel-body" style={{ padding: 24 }}>
                    <div style={{ display: "flex", gap: 24, alignItems: "center", marginBottom: 24 }}>
                        <div className="user-avatar-wrapper" style={{ width: 72, height: 72 }}>
                            {userAvatar ? (
                                <img
                                    src={userAvatar}
                                    alt={user?.name}
                                    style={{ width: 72, height: 72, borderRadius: "50%", objectFit: "cover" }}
                                />
                            ) : (
                                <div
                                    className="user-avatar-initials"
                                    style={{ width: 72, height: 72, fontSize: 28 }}
                                >
                                    {userInitial}
                                </div>
                            )}
                        </div>
                        <div>
                            <h3 style={{ fontSize: 20, marginBottom: 4 }}>{user?.name}</h3>
                            <p style={{ color: "var(--text-muted)", fontSize: 14 }}>
                                {user?.designation || "Staff Member"} &bull; {user?.department || "Engineering"}
                            </p>
                            <span className={`badge-pill badge-${user?.role || "employee"}`} style={{ marginTop: 6, display: "inline-block" }}>
                                {(user?.role || "employee").toUpperCase()}
                            </span>
                        </div>
                    </div>

                    <div className="form-grid-2" style={{ borderTop: "1px solid var(--border-light)", paddingTop: 20 }}>
                        <div>
                            <label style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 600 }}>EMAIL ADDRESS</label>
                            <p style={{ fontSize: 15, fontWeight: 500, marginTop: 4 }}>{user?.email}</p>
                        </div>
                        <div>
                            <label style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 600 }}>CONTACT PHONE</label>
                            <p style={{ fontSize: 15, fontWeight: 500, marginTop: 4 }}>{user?.phone || "Not specified"}</p>
                        </div>
                        <div>
                            <label style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 600 }}>EMPLOYMENT TYPE</label>
                            <p style={{ fontSize: 15, fontWeight: 500, marginTop: 4, textTransform: "capitalize" }}>
                                {user?.employment_type || "Full-Time"}
                            </p>
                        </div>
                        <div>
                            <label style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 600 }}>LOCATION</label>
                            <p style={{ fontSize: 15, fontWeight: 500, marginTop: 4 }}>
                                {[user?.city, user?.state, user?.country].filter(Boolean).join(", ") || "United States"}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default EmployeeDashboard;
