import React, { useState, useContext } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
    FaBuilding, FaUsers, FaUser, FaSignOutAlt, FaBars, FaChevronDown, FaBell, FaShieldAlt,
    FaThLarge, FaKey, FaTimes, FaTasks, FaTicketAlt, FaCalendarAlt, FaProjectDiagram,} from "react-icons/fa";
import { AuthContext } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";

function AppLayout({ children }) {
    const { user, logout } = useContext(AuthContext);
    const { showToast } = useToast();
    const location = useLocation();
    const navigate = useNavigate();

    const [mobileOpen, setMobileOpen] = useState(false);
    const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

    const handleLogout = async () => {
        try {
            await logout();
            showToast("info", "You have been logged out.");
            navigate("/login");
        } catch (error) {
            console.error("Logout error", error);
        }
    };

    const toggleMobileSidebar = () => {
        setMobileOpen((prev) => !prev);
    };

    const closeMobileSidebar = () => {
        setMobileOpen(false);
    };

    // Determine active menu item
    const isActive = (path) => {
        if (path === "/admin" && location.pathname === "/admin") return true;
        if (path === "/admin/users" && location.pathname === "/admin/users") return true;
        if (path === "/profile" && location.pathname === "/profile") return true;
        if (path === "/employee" && location.pathname === "/employee") return true;
        if (path === "/user" && location.pathname === "/user") return true;
        if ((path === "/task" || path === "/tasks") && location.pathname.startsWith("/task")) return true;
        if (path === "/projects" && location.pathname.startsWith("/projects")) return true;
        if (path === "/tokens" && location.pathname.startsWith("/tokens")) return true;
        return false;
    };

    const userRole = user?.role || "user";
    const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : "U";
    const userAvatar = user?.avatar_url || user?.avatar;

    return (
        <div className="hrms-app-wrapper">
            {/* Mobile Backdrop */}
            {mobileOpen && (
                <div className="sidebar-backdrop" onClick={closeMobileSidebar} />
            )}

            {/* Sidebar Navigation */}
            <aside className={`hrms-sidebar ${mobileOpen ? "mobile-open" : ""}`}>
                {/* Brand Header */}
                <div className="sidebar-brand">
                    <div className="brand-icon">
                        <FaBuilding />
                    </div>
                    <div className="brand-text">
                        <h3>HRMS <span>Pro</span></h3>
                        <p>Workforce Suite</p>
                    </div>
                </div>

                {/* Sidebar User Mini Card */}
                <div className="sidebar-user-card">
                    <div className="user-avatar-wrapper">
                        {userAvatar ? (
                            <img
                                src={userAvatar}
                                alt={user?.name}
                                className="user-sidebar-avatar"
                            />
                        ) : (
                            <div className="user-avatar-initials">{userInitial}</div>
                        )}
                        <span
                            className={`status-dot dot-${user?.status || "active"}`}
                            title={`Status: ${user?.status || "active"}`}
                        />
                    </div>
                    <div className="user-details">
                        <h4>{user?.name || "Team Member"}</h4>
                        <span className={`badge-pill badge-${userRole}`}>
                            {userRole.toUpperCase()}
                        </span>
                    </div>
                </div>

                {/* Sidebar Menu Links */}
                <div className="sidebar-menu-wrapper">
                    <div className="menu-group-label">NAVIGATION</div>
                    <ul className="sidebar-menu">
                        {/* Admin Navigation */}
                        {userRole === "admin" && (
                            <>
                                <li>
                                    <Link
                                        to="/admin"
                                        className={`nav-link ${isActive("/admin") ? "active" : ""}`}
                                        onClick={closeMobileSidebar}
                                    >
                                        <FaThLarge className="nav-icon" />
                                        <span>Dashboard</span>
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        to="/admin/users"
                                        className={`nav-link ${isActive("/admin/users") ? "active" : ""}`}
                                        onClick={closeMobileSidebar}
                                    >
                                        <FaUsers className="nav-icon" />
                                        <span>User Management</span>
                                    </Link>
                                </li>
                            </>
                        )}

                        {/* Employee Navigation */}
                        {userRole === "employee" && (
                            <li>
                                <Link
                                    to="/employee"
                                    className={`nav-link ${isActive("/employee") ? "active" : ""}`}
                                    onClick={closeMobileSidebar}
                                >
                                    <FaThLarge className="nav-icon" />
                                    <span>Employee Portal</span>
                                </Link>
                            </li>
                        )}
                         
                         
                        

                        {/* Regular User Navigation */}
                        {userRole === "user" && (
                            <li>
                                <Link
                                    to="/user"
                                    className={`nav-link ${isActive("/user") ? "active" : ""}`}
                                    onClick={closeMobileSidebar}
                                >
                                    <FaThLarge className="nav-icon" />
                                    <span>User Portal</span>
                                </Link>
                            </li>
                        )}

                        {/* Shared Profile & Account */}
                <div className="menu-group-label" style={{ marginTop: 16 }}>ACCOUNT</div>
                        <li>
                            <Link
                                to="/profile"
                                className={`nav-link ${isActive("/profile") ? "active" : ""}`}
                                onClick={closeMobileSidebar}
                            >
                                <FaUser className="nav-icon" />
                                <span>My Profile</span>
                            </Link>
                        </li>

                        <li className="operations-menu">
                            <div className="nav-link operations-link">
                               <FaUser className="nav-icon" />

                               <span>Operations</span>

                               <FaChevronDown className="dropdown-arrow" />
                            </div>

                            <ul className="operations-dropdown">
                                <li>
                                    <Link to="/projects" className={`dropdown-link ${isActive("/projects") ? "active":"" }`}
                                    onClick={closeMobileSidebar} >
                                        <FaProjectDiagram />
                                        <span>Projects</span>    
                                    </Link> 
                                </li>
                                <li>
                                    <Link to="/task" className={`dropdown-link ${isActive("/tasks") ? "active":"" }`}
                                    onClick={closeMobileSidebar} >
                                        <FaTasks />
                                        <span>Tasks</span>    
                                    </Link> 
                                </li>
                                <li>
                                    <Link to="/tokens" className={`dropdown-link ${isActive("/tokens") ? "active":"" }`}
                                    onClick={closeMobileSidebar} >
                                        <FaTicketAlt />
                                        <span>Tokens</span>    
                                    </Link> 
                                </li>
                                <li>
                                    <Link to="/leave" className={`dropdown-link ${isActive("/leave") ? "active":"" }`}
                                    onClick={closeMobileSidebar} >
                                        <FaCalendarAlt />
                                        <span>Leave</span>    
                                    </Link> 
                                </li>

                            </ul>

                        </li>
                    </ul>
                </div>

                {/* Sidebar Footer Logout */}
                <div className="sidebar-footer">
                    <button
                        type="button"
                        className="sidebar-logout-btn"
                        onClick={handleLogout}
                    >
                        <FaSignOutAlt />
                        <span>Sign Out</span>
                    </button>
                </div>
            </aside>

            {/* Main Application Area */}
            <div className="hrms-main-content">
                {/* Topbar Header */}
                <header className="hrms-topbar">
                    <div className="topbar-left">
                        <button
                            type="button"
                            className="mobile-toggle-btn"
                            onClick={toggleMobileSidebar}
                            aria-label="Toggle navigation sidebar"
                        >
                            {mobileOpen ? <FaTimes /> : <FaBars />}
                        </button>
                        <div className="page-breadcrumb">
                            <h2>
                                {location.pathname === "/admin" && "Executive Dashboard"}
                                {location.pathname === "/admin/users" && "User Directory & Management"}
                                {location.pathname === "/employee" && "Employee Workspace"}
                                {location.pathname === "/user" && "Member Dashboard"}
                                {location.pathname.startsWith("/projects") && "Project Management"}
                                {location.pathname.startsWith("/task") && "Task Management"}
                                {location.pathname.startsWith("/tokens") && "Token Management"}
                                {location.pathname === "/profile" && "Account & Security Profile"}
                            </h2>
                            <span className="breadcrumb-sub">
                                HRMS Workforce & Identity Management System
                            </span>
                        </div>
                    </div>

                    <div className="topbar-right">
                        {/* Profile Dropdown */}
                        <div className="dropdown-wrapper">
                            <button
                                type="button"
                                className="user-profile-toggle"
                                onClick={() => setProfileDropdownOpen((prev) => !prev)}
                                aria-label="Open profile options"
                            >
                                {userAvatar ? (
                                    <img
                                        src={userAvatar}
                                        alt={user?.name}
                                        className="topbar-avatar"
                                    />
                                ) : (
                                    <div className="topbar-avatar-initials">{userInitial}</div>
                                )}
                                <div className="user-profile-meta">
                                    <span className="user-meta-name">{user?.name || "User"}</span>
                                    <span className="user-meta-role">
                                        <FaShieldAlt className="shield-icon" />
                                        {userRole}
                                    </span>
                                </div>
                                <FaChevronDown
                                    className={`chevron-icon ${profileDropdownOpen ? "open" : ""}`}
                                />
                            </button>

                            {profileDropdownOpen && (
                                <div
                                    className="topbar-dropdown-menu"
                                    onMouseLeave={() => setProfileDropdownOpen(false)}
                                >
                                    <div className="profile-dropdown-header">
                                        <strong>{user?.name}</strong>
                                        <span>{user?.email}</span>
                                    </div>
                                    <div className="dropdown-divider" />
                                    <Link
                                        to="/profile"
                                        className="dropdown-item"
                                        onClick={() => setProfileDropdownOpen(false)}
                                    >
                                        <FaUser />
                                        <span>Edit Profile</span>
                                    </Link>
                                    <Link
                                        to="/profile"
                                        className="dropdown-item"
                                        onClick={() => setProfileDropdownOpen(false)}
                                    >
                                        <FaKey />
                                        <span>Change Password</span>
                                    </Link>
                                    <div className="dropdown-divider" />
                                    <button
                                        type="button"
                                        className="dropdown-item text-danger"
                                        onClick={() => {
                                            setProfileDropdownOpen(false);
                                            handleLogout();
                                        }}
                                    >
                                        <FaSignOutAlt />
                                        <span>Sign Out</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                {/* Page View Container */}
                <main className="hrms-page-container">
                    {children}
                </main>
            </div>
        </div>
    );
}

export default AppLayout;
