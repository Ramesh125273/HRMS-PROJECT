import React from "react";
import { FaEnvelope, FaPhone, FaBuilding, FaBriefcase, FaEye, FaEdit, FaTrash, FaShieldAlt, FaCalendarAlt, FaUserSlash} from "react-icons/fa";

function UserCardGrid({
    users = [],
    isLoading = false,
    onViewUser,
    onEditUser,
    onDeleteUser,
    onToggleStatus,
    currentUserId,
}) {
    if (isLoading) {
        return (
            <div className="cards-grid">
                {[...Array(6)].map((_, i) => (
                    <div key={i} className="user-card skeleton-card">
                        <div className="card-skeleton-header">
                            <div className="skeleton-avatar large" />
                            <div className="skeleton-line full" />
                            <div className="skeleton-line half" />
                        </div>
                        <div className="card-skeleton-body">
                            <div className="skeleton-line full" />
                            <div className="skeleton-line three-quarter" />
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (users.length === 0) {
        return (
            <div className="empty-state-box">
                <div className="empty-icon"><FaUserSlash /></div>
                <h3>No Users Found</h3>
                <p>No user records matched your search query or filter criteria.</p>
            </div>
        );
    }

    return (
        <div className="cards-grid">
            {users.map((u) => {
                const isSelf = currentUserId === u.id;

                return (
                    <div key={u.id} className="user-profile-card">
                        <div className="card-header-bar">
                            <span className={`badge-pill badge-${u.role || "user"}`}>
                                {u.role === "admin" && <FaShieldAlt className="tiny-icon-left" />}
                                {(u.role || "user").toUpperCase()}
                            </span>
                            <button type="button" className={`card-status-pill status-${u.status || "active"}`} onClick={() => onToggleStatus(u)} title="Toggle status" >
                                <span className="status-indicator-dot" />
                                {u.status || "active"}
                            </button>
                        </div>

                        <div className="card-user-main">
                            <div className="card-avatar-container">
                                {u.avatar_url || u.avatar ? (
                                    <img src={u.avatar_url || u.avatar} alt={u.name} className="card-avatar-img" />
                                ) : (
                                    <div className="card-avatar-fallback">
                                        {u.name ? u.name.charAt(0).toUpperCase() : "U"}
                                    </div>
                                )}
                            </div>
                            <h3 className="card-user-name">
                                {u.name}
                                {isSelf && <span className="you-pill">You</span>}
                            </h3>
                            <p className="card-user-designation">
                                {u.designation || "Staff Member"}
                            </p>
                        </div>

                        <div className="card-details-list">
                            <div className="card-detail-item">
                                <FaBuilding className="detail-icon" />
                                <span>{u.department || "General Department"}</span>
                            </div>
                            <div className="card-detail-item">
                                <FaEnvelope className="detail-icon" />
                                <a href={`mailto:${u.email}`} className="detail-link" title={u.email}>
                                    {u.email}
                                </a>
                            </div>
                            {u.phone && (
                                <div className="card-detail-item">
                                    <FaPhone className="detail-icon" />
                                    <a href={`tel:${u.phone}`} className="detail-link">
                                        {u.phone}
                                    </a>
                                </div>
                            )}
                            <div className="card-detail-item">
                                <FaCalendarAlt className="detail-icon" />
                                <span>
                                    Joined {u.joining_date ? new Date(u.joining_date).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : "Recently"}
                                </span>
                            </div>
                        </div>

                        <div className="card-actions-footer">
                            <button
                                type="button"
                                className="card-btn btn-view"
                                onClick={() => onViewUser(u)}
                            >
                                <FaEye /> View
                            </button>
                            <button
                                type="button"
                                className="card-btn btn-edit"
                                onClick={() => onEditUser(u)}
                            >
                                <FaEdit /> Edit
                            </button>
                            <button
                                type="button"
                                className="card-btn btn-delete"
                                disabled={isSelf}
                                title={isSelf ? "Cannot delete own account" : "Delete"}
                                onClick={() => onDeleteUser(u)}
                            >
                                <FaTrash />
                            </button>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

export default UserCardGrid;
