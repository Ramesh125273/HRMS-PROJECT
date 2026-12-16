import React, { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import {
    FaUsers,
    FaUserCheck,
    FaBuilding,
    FaUserPlus,
    FaArrowRight,
    FaCalendarCheck,
    FaPlaneDeparture,
    FaShieldAlt,
    FaChartPie
} from "react-icons/fa";
import { AuthContext } from "../contexts/AuthContext";
import userService from "../api/userService";
import UserStatsCards from "../components/Users/UserStatsCards";

function AdminDashboard() {
    const { user } = useContext(AuthContext);
    const [stats, setStats] = useState({});
    const [recentUsers, setRecentUsers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadDashboardData = async () => {
            try {
                setIsLoading(true);
                const [statsRes, usersRes] = await Promise.allSettled([
                    userService.getUserStats(),
                    userService.getUsers({ per_page: 5, sort_by: "created_at", sort_order: "desc" }),
                ]);

                if (statsRes.status === "fulfilled" && statsRes.value?.stats) {
                    setStats(statsRes.value.stats);
                }
                if (usersRes.status === "fulfilled" && usersRes.value?.data) {
                    setRecentUsers(usersRes.value.data);
                }
            } catch (error) {
                console.error("Dashboard error", error);
            } finally {
                setIsLoading(false);
            }
        };

        loadDashboardData();
    }, []);

    return (
        <div className="admin-dashboard-container">
            {/* Welcome Banner */}
            <div className="dashboard-welcome-card">
                <div className="welcome-text-side">
                    <h2>Welcome back, {user?.name || "Admin"}! 👋</h2>
                    <p>
                        Here is the high-level executive summary of your organization's workforce, user directory, and personnel statuses.
                    </p>
                    <div className="welcome-quick-links">
                        <Link to="/admin/users" className="quick-btn primary">
                            <FaUsers /> Manage Users Directory
                        </Link>
                        <Link to="/attendance" className="quick-btn secondary">
                            <FaCalendarCheck /> Attendance Tracker
                        </Link>
                        <Link to="/leave" className="quick-btn secondary">
                            <FaPlaneDeparture /> Leave Requests
                        </Link>
                    </div>
                </div>
            </div>

            {/* KPI Metrics */}
            <UserStatsCards stats={stats} isLoading={isLoading} />

            {/* Dashboard 2-Column Grid */}
            <div className="dashboard-sections-grid">
                {/* Recent Users Table */}
                <div className="dashboard-card-panel">
                    <div className="panel-header">
                        <div>
                            <h3>Recent User Registrations</h3>
                            <p>Latest team members added to the platform</p>
                        </div>
                        <Link to="/admin/users" className="view-all-link">
                            View All <FaArrowRight />
                        </Link>
                    </div>

                    <div className="panel-body">
                        {recentUsers.length > 0 ? (
                            <div className="mini-users-list">
                                {recentUsers.map((u) => (
                                    <div key={u.id} className="mini-user-item">
                                        <div className="mini-avatar">
                                            {u.avatar_url || u.avatar ? (
                                                <img src={u.avatar_url || u.avatar} alt={u.name} />
                                            ) : (
                                                <span>{u.name ? u.name.charAt(0).toUpperCase() : "U"}</span>
                                            )}
                                        </div>
                                        <div className="mini-user-info">
                                            <h4>{u.name}</h4>
                                            <span>{u.designation || u.department || "Staff Member"} &bull; {u.email}</span>
                                        </div>
                                        <div className="mini-user-meta">
                                            <span className={`badge-pill badge-${u.role || "user"}`}>
                                                {u.role}
                                            </span>
                                            <span className={`status-dot dot-${u.status || "active"}`} title={u.status} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="panel-empty-text">No recent user activities found.</div>
                        )}
                    </div>
                </div>

                {/* Department Distribution Card */}
                <div className="dashboard-card-panel">
                    <div className="panel-header">
                        <div>
                            <h3>Department Breakdown</h3>
                            <p>Workforce distribution across teams</p>
                        </div>
                        <span className="panel-tag"><FaChartPie /> {stats.departments_count || 0} Depts</span>
                    </div>

                    <div className="panel-body">
                        {stats.department_distribution && stats.department_distribution.length > 0 ? (
                            <div className="department-dist-list">
                                {stats.department_distribution.map((dept, i) => {
                                    const total = stats.total_users || 1;
                                    const pct = Math.round((dept.count / total) * 100);

                                    return (
                                        <div key={i} className="dept-dist-item">
                                            <div className="dept-dist-header">
                                                <span className="dept-name">{dept.department}</span>
                                                <span className="dept-count">
                                                    <strong>{dept.count}</strong> staff ({pct}%)
                                                </span>
                                            </div>
                                            <div className="dept-dist-bar-wrapper">
                                                <div
                                                    className="dept-dist-bar-fill"
                                                    style={{ width: `${Math.max(pct, 5)}%` }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="panel-empty-text">No department assignments recorded yet.</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AdminDashboard;