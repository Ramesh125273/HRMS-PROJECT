import React, { useContext } from "react";
import { Link } from "react-router-dom";
import {
    FaUser,
    FaEnvelope,
    FaPhone,
    FaShieldAlt,
    FaCheckCircle,
    FaKey,
    FaBuilding
} from "react-icons/fa";
import { AuthContext } from "../contexts/AuthContext";

function UserDashboard() {
    const { user } = useContext(AuthContext);

    const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : "U";
    const userAvatar = user?.avatar_url || user?.avatar;

    return (
        <div className="user-dashboard-container">
            {/* Welcome Banner */}
            <div className="dashboard-welcome-card" style={{ marginBottom: 24 }}>
                <div className="welcome-text-side">
                    <h2>Hello, {user?.name || "User"}! 👋</h2>
                    <p>
                        Welcome to your account portal. Manage your profile, credentials, and organizational interactions.
                    </p>
                    <div className="welcome-quick-links">
                        <Link to="/profile" className="quick-btn primary">
                            <FaUser /> My Profile
                        </Link>
                        <Link to="/profile" className="quick-btn secondary">
                            <FaKey /> Change Password
                        </Link>
                    </div>
                </div>
            </div>

            {/* Profile Overview Panel */}
            <div className="dashboard-card-panel">
                <div className="panel-header">
                    <div>
                        <h3>My Account Information</h3>
                        <p>Personal profile and platform credentials</p>
                    </div>
                    <Link to="/profile" className="btn-primary" style={{ padding: "8px 16px", fontSize: "13px" }}>
                        <FaUser /> Edit Profile
                    </Link>
                </div>

                <div className="panel-body" style={{ padding: 24 }}>
                    <div style={{ display: "flex", gap: 24, alignItems: "center", marginBottom: 24 }}>
                        <div className="user-avatar-wrapper" style={{ width: 68, height: 68 }}>
                            {userAvatar ? (
                                <img
                                    src={userAvatar}
                                    alt={user?.name}
                                    style={{ width: 68, height: 68, borderRadius: "50%", objectFit: "cover" }}
                                />
                            ) : (
                                <div
                                    className="user-avatar-initials"
                                    style={{ width: 68, height: 68, fontSize: 24 }}
                                >
                                    {userInitial}
                                </div>
                            )}
                        </div>
                        <div>
                            <h3 style={{ fontSize: 18, marginBottom: 4 }}>{user?.name}</h3>
                            <p style={{ color: "var(--text-muted)", fontSize: 14 }}>{user?.email}</p>
                            <span className="badge-pill badge-user" style={{ marginTop: 6, display: "inline-block" }}>
                                STANDARD USER
                            </span>
                        </div>
                    </div>

                    <div className="form-grid-2" style={{ borderTop: "1px solid var(--border-light)", paddingTop: 20 }}>
                        <div>
                            <label style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 600 }}>CONTACT PHONE</label>
                            <p style={{ fontSize: 15, fontWeight: 500, marginTop: 4 }}>{user?.phone || "Not specified"}</p>
                        </div>
                        <div>
                            <label style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 600 }}>ACCOUNT STATUS</label>
                            <p style={{ fontSize: 15, fontWeight: 500, marginTop: 4, textTransform: "capitalize", color: "var(--success)" }}>
                                <FaCheckCircle /> {user?.status || "Active"}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default UserDashboard;
