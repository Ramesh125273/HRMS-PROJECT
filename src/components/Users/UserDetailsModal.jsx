import React from "react";
import {
    FaTimes,
    FaEnvelope,
    FaPhone,
    FaBuilding,
    FaBriefcase,
    FaCalendarAlt,
    FaMapMarkerAlt,
    FaMoneyBillWave,
    FaBirthdayCake,
    FaVenusMars,
    FaEdit,
    FaShieldAlt,
    FaCheckCircle,
    FaTimesCircle
} from "react-icons/fa";

function UserDetailsModal({
    isOpen,
    onClose,
    user,
    onEdit,
}) {
    if (!isOpen || !user) return null;

    const formattedSalary = user.salary
        ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(user.salary)
        : "Not Specified";

    return (
        <div className="modal-backdrop-overlay">
            <div className="hrms-modal-container user-details-modal">
                <div className="modal-header details-modal-header">
                    <h3>User Profile & Details</h3>
                    <button
                        type="button"
                        className="modal-close-btn"
                        onClick={onClose}
                        aria-label="Close modal"
                    >
                        <FaTimes />
                    </button>
                </div>

                <div className="details-body">
                    {/* Top Hero Card */}
                    <div className="profile-hero-card">
                        <div className="hero-avatar-box">
                            {user.avatar_url || user.avatar ? (
                                <img
                                    src={user.avatar_url || user.avatar}
                                    alt={user.name}
                                    className="hero-avatar-image"
                                />
                            ) : (
                                <div className="hero-avatar-fallback">
                                    {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                                </div>
                            )}
                            <span className={`hero-status-pill status-${user.status || "active"}`}>
                                {user.status === "active" ? <FaCheckCircle /> : <FaTimesCircle />}
                                {user.status || "active"}
                            </span>
                        </div>

                        <div className="hero-info-box">
                            <div className="hero-name-row">
                                <h2>{user.name}</h2>
                                <span className={`badge-pill badge-${user.role || "user"}`}>
                                    {user.role === "admin" && <FaShieldAlt className="tiny-icon-left" />}
                                    {(user.role || "user").toUpperCase()}
                                </span>
                            </div>
                            <p className="hero-designation-text">
                                {user.designation || "Staff Member"} &bull; <span className="hero-dept">{user.department || "General"}</span>
                            </p>
                            <div className="hero-quick-contacts">
                                <a href={`mailto:${user.email}`} className="quick-contact-link">
                                    <FaEnvelope /> {user.email}
                                </a>
                                {user.phone && (
                                    <a href={`tel:${user.phone}`} className="quick-contact-link">
                                        <FaPhone /> {user.phone}
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Information Sections Grid */}
                    <div className="details-sections-grid">
                        {/* 1. Employment Details */}
                        <div className="details-card-section">
                            <h4 className="section-title">
                                <FaBriefcase className="section-icon" /> Employment Details
                            </h4>
                            <div className="details-kv-list">
                                <div className="kv-row">
                                    <span className="kv-label">Department:</span>
                                    <span className="kv-value">{user.department || "Not Assigned"}</span>
                                </div>
                                <div className="kv-row">
                                    <span className="kv-label">Job Title:</span>
                                    <span className="kv-value">{user.designation || "Staff"}</span>
                                </div>
                                <div className="kv-row">
                                    <span className="kv-label">Employment Type:</span>
                                    <span className="kv-value text-capitalize">
                                        {user.employment_type ? user.employment_type.replace("-", " ") : "Full Time"}
                                    </span>
                                </div>
                                <div className="kv-row">
                                    <span className="kv-label">Joining Date:</span>
                                    <span className="kv-value">
                                        {user.joining_date ? new Date(user.joining_date).toLocaleDateString("en-US", { dateStyle: "long" }) : "N/A"}
                                    </span>
                                </div>
                                <div className="kv-row">
                                    <span className="kv-label">Annual Salary:</span>
                                    <span className="kv-value font-weight-bold text-success">{formattedSalary}</span>
                                </div>
                            </div>
                        </div>

                        {/* 2. Personal Information */}
                        <div className="details-card-section">
                            <h4 className="section-title">
                                <FaBirthdayCake className="section-icon" /> Personal Details
                            </h4>
                            <div className="details-kv-list">
                                <div className="kv-row">
                                    <span className="kv-label">Gender:</span>
                                    <span className="kv-value text-capitalize">{user.gender || "Not specified"}</span>
                                </div>
                                <div className="kv-row">
                                    <span className="kv-label">Date of Birth:</span>
                                    <span className="kv-value">
                                        {user.dob ? new Date(user.dob).toLocaleDateString("en-US", { dateStyle: "medium" }) : "Not specified"}
                                    </span>
                                </div>
                                <div className="kv-row">
                                    <span className="kv-label">Account Created:</span>
                                    <span className="kv-value">
                                        {user.created_at ? new Date(user.created_at).toLocaleDateString("en-US", { dateStyle: "medium" }) : "N/A"}
                                    </span>
                                </div>
                                <div className="kv-row">
                                    <span className="kv-label">Account Status:</span>
                                    <span className="kv-value text-capitalize">{user.status || "active"}</span>
                                </div>
                            </div>
                        </div>

                        {/* 3. Address & Location */}
                        <div className="details-card-section full-width-section">
                            <h4 className="section-title">
                                <FaMapMarkerAlt className="section-icon" /> Location & Address
                            </h4>
                            <div className="details-kv-list address-grid">
                                <div className="kv-row">
                                    <span className="kv-label">Street Address:</span>
                                    <span className="kv-value">{user.address || "No address on file"}</span>
                                </div>
                                <div className="kv-row">
                                    <span className="kv-label">City / State:</span>
                                    <span className="kv-value">
                                        {[user.city, user.state].filter(Boolean).join(", ") || "N/A"}
                                    </span>
                                </div>
                                <div className="kv-row">
                                    <span className="kv-label">Country:</span>
                                    <span className="kv-value">{user.country || "N/A"}</span>
                                </div>
                                <div className="kv-row">
                                    <span className="kv-label">Postal Code:</span>
                                    <span className="kv-value">{user.pincode || "N/A"}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="modal-footer">
                    <button type="button" className="btn-secondary" onClick={onClose}>
                        Close
                    </button>
                    <button
                        type="button"
                        className="btn-primary"
                        onClick={() => {
                            onClose();
                            onEdit(user);
                        }}
                    >
                        <FaEdit /> Edit Profile
                    </button>
                </div>
            </div>
        </div>
    );
}

export default UserDetailsModal;
