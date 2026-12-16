import React from "react";
import {FaEye, FaEdit, FaTrash, FaSort, FaSortUp, FaSortDown, FaEnvelope, FaPhone, FaShieldAlt, FaToggleOn, FaToggleOff, FaUserSlash
} from "react-icons/fa";

function UserTable({ users = [], isLoading = false, selectedIds = [],
    onSelectAll, onSelectOne, sortBy, sortOrder, onSort, onViewUser,
    onEditUser, onDeleteUser, onToggleStatus, currentUserId,}) {
    const isAllSelected = users.length > 0 && users.every((u) => selectedIds.includes(u.id));

    const renderSortIcon = (column) => {
        if (sortBy !== column) return <FaSort className="sort-icon-neutral" />;
        return sortOrder === "asc" ? <FaSortUp className="sort-icon-active" /> : <FaSortDown className="sort-icon-active" />;
    };

    if (isLoading) {
        return (
            <div className="table-responsive-wrapper">
                <table className="hrms-table">
                    <thead>
                        <tr>
                            <th style={{ width: 40 }}><input type="checkbox" disabled /></th>
                            <th>User Details</th>
                            <th>Role</th>
                            <th>Department & Title</th>
                            <th>Employment</th>
                            <th>Status</th>
                            <th style={{ width: 140 }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {[...Array(6)].map((_, i) => (
                            <tr key={i} className="skeleton-row">
                                <td><div className="skeleton-cell check" /></td>
                                <td>
                                    <div className="user-cell-skeleton">
                                        <div className="skeleton-avatar" />
                                        <div className="skeleton-lines">
                                            <div className="skeleton-line full" />
                                            <div className="skeleton-line half" />
                                        </div>
                                    </div>
                                </td>
                                <td><div className="skeleton-badge" /></td>
                                <td><div className="skeleton-line three-quarter" /></td>
                                <td><div className="skeleton-line half" /></td>
                                <td><div className="skeleton-badge" /></td>
                                <td><div className="skeleton-actions" /></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    }

    if (users.length === 0) {
        return (
            <div className="empty-state-box">
                <div className="empty-icon"><FaUserSlash /></div>
                <h3>No Users Found</h3>
                <p>No user records matched your search query or filter criteria. Try adjusting your filters.</p>
            </div>
        );
    }

    return (
        <div className="table-responsive-wrapper">
            <table className="hrms-table">
                <thead>
                    <tr>
                        <th style={{ width: 40 }}>
                            <input
                                type="checkbox"
                                checked={isAllSelected}
                                onChange={(e) => onSelectAll(e.target.checked)}
                                aria-label="Select all users"
                            />
                        </th>
                        <th onClick={() => onSort("name")} className="sortable-th">
                            <span>User Profile</span>
                            {renderSortIcon("name")}
                        </th>
                        <th onClick={() => onSort("role")} className="sortable-th">
                            <span>Role</span>
                            {renderSortIcon("role")}
                        </th>
                        <th onClick={() => onSort("department")} className="sortable-th">
                            <span>Department & Designation</span>
                            {renderSortIcon("department")}
                        </th>
                        <th onClick={() => onSort("joining_date")} className="sortable-th">
                            <span>Employment & Date</span>
                            {renderSortIcon("joining_date")}
                        </th>
                        <th onClick={() => onSort("status")} className="sortable-th">
                            <span>Status</span>
                            {renderSortIcon("status")}
                        </th>
                        <th style={{ width: 140, textAlign: "right" }}>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map((u) => {
                        const isSelected = selectedIds.includes(u.id);
                        const isSelf = currentUserId === u.id;

                        return (
                            <tr key={u.id} className={isSelected ? "row-selected" : ""}>
                                <td>
                                    <input
                                        type="checkbox"
                                        checked={isSelected}
                                        onChange={(e) => onSelectOne(u.id, e.target.checked)}
                                        aria-label={`Select ${u.name}`}
                                    />
                                </td>
                                <td>
                                    <div className="user-profile-cell">
                                        <div className="user-cell-avatar">
                                            {u.avatar_url || u.avatar ? (
                                                <img
                                                    src={u.avatar_url || u.avatar}
                                                    alt={u.name}
                                                    className="avatar-img"
                                                />
                                            ) : (
                                                <div className="avatar-placeholder">
                                                    {u.name ? u.name.charAt(0).toUpperCase() : "U"}
                                                </div>
                                            )}
                                        </div>
                                        <div className="user-cell-info">
                                            <div className="user-cell-name">
                                                <span>{u.name}</span>
                                                {isSelf && <span className="you-tag">You</span>}
                                            </div>
                                            <div className="user-cell-contact">
                                                <span title={u.email}><FaEnvelope className="tiny-icon" /> {u.email}</span>
                                                {u.phone && <span><FaPhone className="tiny-icon" /> {u.phone}</span>}
                                            </div>
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    <span className={`badge-pill badge-${u.role || "user"}`}>
                                        {u.role === "admin" && <FaShieldAlt className="tiny-icon-left" />}
                                        {(u.role || "user").toUpperCase()}
                                    </span>
                                </td>
                                <td>
                                    <div className="dept-designation-cell">
                                        <strong>{u.department || "Unassigned"}</strong>
                                        <span>{u.designation || "Staff Member"}</span>
                                    </div>
                                </td>
                                <td>
                                    <div className="employment-cell">
                                        <span className="type-badge">
                                            {u.employment_type ? u.employment_type.replace("-", " ") : "Full Time"}
                                        </span>
                                        <span className="date-sub">
                                            {u.joining_date ? new Date(u.joining_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "N/A"}
                                        </span>
                                    </div>
                                </td>
                                <td>
                                    <button
                                        type="button"
                                        className={`status-toggle-btn status-${u.status || "active"}`}
                                        onClick={() => onToggleStatus(u)}
                                        title="Click to toggle status"
                                    >
                                        {u.status === "active" ? <FaToggleOn className="toggle-icon" /> : <FaToggleOff className="toggle-icon" />}
                                        <span>{u.status || "active"}</span>
                                    </button>
                                </td>
                                <td>
                                    <div className="action-buttons-group">
                                        <button
                                            type="button"
                                            className="action-btn view-btn"
                                            title="View Details"
                                            onClick={() => onViewUser(u)}
                                        >
                                            <FaEye />
                                        </button>
                                        <button
                                            type="button"
                                            className="action-btn edit-btn"
                                            title="Edit User"
                                            onClick={() => onEditUser(u)}
                                        >
                                            <FaEdit />
                                        </button>
                                        <button
                                            type="button"
                                            className="action-btn delete-btn"
                                            title={isSelf ? "You cannot delete your own account" : "Delete User"}
                                            disabled={isSelf}
                                            onClick={() => onDeleteUser(u)}
                                        >
                                            <FaTrash />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

export default UserTable;
