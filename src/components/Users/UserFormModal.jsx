import React, { useState, useEffect, useRef } from "react";
import {
    FaTimes,
    FaUser,
    FaBriefcase,
    FaMapMarkerAlt,
    FaLock,
    FaCamera,
    FaTrash,
    FaSpinner,
    FaSave
} from "react-icons/fa";

const DEPARTMENTS = [
    "Engineering",
    "Human Resources",
    "Finance",
    "Marketing",
    "Sales",
    "Operations",
    "Executive",
    "Legal",
    "Customer Support",
];

const EMPLOYMENT_TYPES = [
    { value: "full-time", label: "Full Time" },
    { value: "part-time", label: "Part Time" },
    { value: "contract", label: "Contractor" },
    { value: "intern", label: "Intern" },
];

function UserFormModal({
    isOpen,
    onClose,
    onSubmit,
    user = null, // null if creating, User object if editing
    isSubmitting = false,
    serverErrors = {},
}) {
    const [activeTab, setActiveTab] = useState("basic");
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        gender: "male",
        dob: "",
        role: "employee",
        department: "Engineering",
        designation: "",
        employment_type: "full-time",
        joining_date: new Date().toISOString().split("T")[0],
        salary: "",
        status: "active",
        address: "",
        city: "",
        state: "",
        country: "United States",
        pincode: "",
        password: "",
        password_confirmation: "",
    });

    const [avatarFile, setAvatarFile] = useState(null);
    const [avatarPreview, setAvatarPreview] = useState(null);
    const fileInputRef = useRef(null);

    const isEditMode = Boolean(user && user.id);

    // Sync form data when editing
    useEffect(() => {
        if (user) {
            setFormData({
                name: user.name || "",
                email: user.email || "",
                phone: user.phone || "",
                gender: user.gender || "male",
                dob: user.dob || "",
                role: user.role || "employee",
                department: user.department || "Engineering",
                designation: user.designation || "",
                employment_type: user.employment_type || "full-time",
                joining_date: user.joining_date || new Date().toISOString().split("T")[0],
                salary: user.salary ? String(user.salary) : "",
                status: user.status || "active",
                address: user.address || "",
                city: user.city || "",
                state: user.state || "",
                country: user.country || "United States",
                pincode: user.pincode || "",
                password: "",
                password_confirmation: "",
            });
            setAvatarPreview(user.avatar_url || user.avatar || null);
            setAvatarFile(null);
        } else {
            setFormData({
                name: "",
                email: "",
                phone: "",
                gender: "male",
                dob: "",
                role: "employee",
                department: "Engineering",
                designation: "",
                employment_type: "full-time",
                joining_date: new Date().toISOString().split("T")[0],
                salary: "",
                status: "active",
                address: "",
                city: "",
                state: "",
                country: "United States",
                pincode: "",
                password: "",
                password_confirmation: "",
            });
            setAvatarPreview(null);
            setAvatarFile(null);
        }
        setActiveTab("basic");
    }, [user, isOpen]);

    if (!isOpen) return null;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleAvatarChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setAvatarFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setAvatarPreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleRemoveAvatar = () => {
        setAvatarFile(null);
        setAvatarPreview(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        // Build FormData for multipart upload
        const data = new FormData();
        Object.keys(formData).forEach((key) => {
            if (formData[key] !== null && formData[key] !== undefined && formData[key] !== "") {
                data.append(key, formData[key]);
            }
        });

        if (avatarFile) {
            data.append("avatar", avatarFile);
        }

        onSubmit(data);
    };

    const getFieldError = (fieldName) => {
        if (serverErrors && serverErrors[fieldName]) {
            return Array.isArray(serverErrors[fieldName])
                ? serverErrors[fieldName][0]
                : serverErrors[fieldName];
        }
        return null;
    };

    return (
        <div className="modal-backdrop-overlay">
            <div className="hrms-modal-container user-form-modal">
                <div className="modal-header">
                    <div className="modal-title-group">
                        <div className="modal-icon-badge">
                            <FaUser />
                        </div>
                        <div>
                            <h3>{isEditMode ? `Edit User: ${user?.name}` : "Create New User Account"}</h3>
                            <p>{isEditMode ? "Update user profile, job details, and credentials." : "Fill in the details to add a new employee or administrator."}</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        className="modal-close-btn"
                        onClick={onClose}
                        aria-label="Close modal"
                    >
                        <FaTimes />
                    </button>
                </div>

                {/* Tab Navigation */}
                <div className="modal-tab-bar">
                    <button
                        type="button"
                        className={`modal-tab-btn ${activeTab === "basic" ? "active" : ""}`}
                        onClick={() => setActiveTab("basic")}
                    >
                        <FaUser className="tab-icon" />
                        <span>Basic Details</span>
                        {(getFieldError("name") || getFieldError("email") || getFieldError("phone")) && (
                            <span className="tab-error-dot" />
                        )}
                    </button>
                    <button
                        type="button"
                        className={`modal-tab-btn ${activeTab === "job" ? "active" : ""}`}
                        onClick={() => setActiveTab("job")}
                    >
                        <FaBriefcase className="tab-icon" />
                        <span>Employment Info</span>
                        {(getFieldError("role") || getFieldError("department") || getFieldError("salary")) && (
                            <span className="tab-error-dot" />
                        )}
                    </button>
                    <button
                        type="button"
                        className={`modal-tab-btn ${activeTab === "address" ? "active" : ""}`}
                        onClick={() => setActiveTab("address")}
                    >
                        <FaMapMarkerAlt className="tab-icon" />
                        <span>Address & Contact</span>
                    </button>
                    <button
                        type="button"
                        className={`modal-tab-btn ${activeTab === "security" ? "active" : ""}`}
                        onClick={() => setActiveTab("security")}
                    >
                        <FaLock className="tab-icon" />
                        <span>Security & Password</span>
                        {getFieldError("password") && <span className="tab-error-dot" />}
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="modal-form-body">
                    {/* Basic Info Tab */}
                    {activeTab === "basic" && (
                        <div className="tab-content-panel animate-fade-in">
                            {/* Avatar Section */}
                            <div className="avatar-upload-section">
                                <div className="avatar-preview-box">
                                    {avatarPreview ? (
                                        <img src={avatarPreview} alt="Preview" className="avatar-preview-image" />
                                    ) : (
                                        <div className="avatar-preview-fallback">
                                            {formData.name ? formData.name.charAt(0).toUpperCase() : <FaCamera />}
                                        </div>
                                    )}
                                </div>
                                <div className="avatar-upload-controls">
                                    <label className="upload-file-btn">
                                        <FaCamera /> {avatarPreview ? "Change Photo" : "Upload Photo"}
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            accept="image/*"
                                            onChange={handleAvatarChange}
                                            style={{ display: "none" }}
                                        />
                                    </label>
                                    {avatarPreview && (
                                        <button
                                            type="button"
                                            className="remove-avatar-btn"
                                            onClick={handleRemoveAvatar}
                                        >
                                            <FaTrash /> Remove
                                        </button>
                                    )}
                                    <span className="upload-hint">Allowed formats: PNG, JPG, WEBP. Max size 2MB.</span>
                                </div>
                            </div>

                            <div className="form-grid-2">
                                <div className="form-group">
                                    <label className="form-label">Full Name <span className="text-danger">*</span></label>
                                    <input
                                        type="text"
                                        name="name"
                                        className={`hrms-input ${getFieldError("name") ? "input-error" : ""}`}
                                        placeholder="e.g. Johnathan Doe"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                    />
                                    {getFieldError("name") && <span className="error-text">{getFieldError("name")}</span>}
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Email Address <span className="text-danger">*</span></label>
                                    <input
                                        type="email"
                                        name="email"
                                        className={`hrms-input ${getFieldError("email") ? "input-error" : ""}`}
                                        placeholder="john.doe@company.com"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                    />
                                    {getFieldError("email") && <span className="error-text">{getFieldError("email")}</span>}
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Phone Number</label>
                                    <input
                                        type="text"
                                        name="phone"
                                        className={`hrms-input ${getFieldError("phone") ? "input-error" : ""}`}
                                        placeholder="+1 (555) 123-4567"
                                        value={formData.phone}
                                        onChange={handleChange}
                                    />
                                    {getFieldError("phone") && <span className="error-text">{getFieldError("phone")}</span>}
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Gender</label>
                                    <select
                                        name="gender"
                                        className="hrms-select"
                                        value={formData.gender}
                                        onChange={handleChange}
                                    >
                                        <option value="male">Male</option>
                                        <option value="female">Female</option>
                                        <option value="other">Other / Prefer not to say</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Date of Birth</label>
                                    <input
                                        type="date"
                                        name="dob"
                                        className="hrms-input"
                                        value={formData.dob}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Job Details Tab */}
                    {activeTab === "job" && (
                        <div className="tab-content-panel animate-fade-in">
                            <div className="form-grid-2">
                                <div className="form-group">
                                    <label className="form-label">Account Role <span className="text-danger">*</span></label>
                                    <select
                                        name="role"
                                        className="hrms-select"
                                        value={formData.role}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="admin">Administrator (Full Access)</option>
                                        <option value="employee">Employee (Staff Member)</option>
                                        <option value="user">Standard User (Basic Access)</option>
                                    </select>
                                    {getFieldError("role") && <span className="error-text">{getFieldError("role")}</span>}
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Status <span className="text-danger">*</span></label>
                                    <select
                                        name="status"
                                        className="hrms-select"
                                        value={formData.status}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="active">Active (Full system login)</option>
                                        <option value="inactive">Inactive (Access disabled)</option>
                                        <option value="suspended">Suspended (Blocked)</option>
                                    </select>
                                    {getFieldError("status") && <span className="error-text">{getFieldError("status")}</span>}
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Department</label>
                                    <select
                                        name="department"
                                        className="hrms-select"
                                        value={formData.department}
                                        onChange={handleChange}
                                    >
                                        {DEPARTMENTS.map((dept) => (
                                            <option key={dept} value={dept}>{dept}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Designation / Job Title</label>
                                    <input
                                        type="text"
                                        name="designation"
                                        className="hrms-input"
                                        placeholder="e.g. Senior Software Architect"
                                        value={formData.designation}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Employment Type</label>
                                    <select
                                        name="employment_type"
                                        className="hrms-select"
                                        value={formData.employment_type}
                                        onChange={handleChange}
                                    >
                                        {EMPLOYMENT_TYPES.map((t) => (
                                            <option key={t.value} value={t.value}>{t.label}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Joining Date</label>
                                    <input
                                        type="date"
                                        name="joining_date"
                                        className="hrms-input"
                                        value={formData.joining_date}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Annual Base Salary ($)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        name="salary"
                                        className="hrms-input"
                                        placeholder="e.g. 85000"
                                        value={formData.salary}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Address Tab */}
                    {activeTab === "address" && (
                        <div className="tab-content-panel animate-fade-in">
                            <div className="form-group full-width-group">
                                <label className="form-label">Street Address</label>
                                <textarea
                                    name="address"
                                    rows="3"
                                    className="hrms-textarea"
                                    placeholder="Apartment, suite, street address..."
                                    value={formData.address}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="form-grid-2">
                                <div className="form-group">
                                    <label className="form-label">City</label>
                                    <input
                                        type="text"
                                        name="city"
                                        className="hrms-input"
                                        placeholder="e.g. San Francisco"
                                        value={formData.city}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">State / Province</label>
                                    <input
                                        type="text"
                                        name="state"
                                        className="hrms-input"
                                        placeholder="e.g. California"
                                        value={formData.state}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Country</label>
                                    <input
                                        type="text"
                                        name="country"
                                        className="hrms-input"
                                        placeholder="e.g. United States"
                                        value={formData.country}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Pincode / Postal Code</label>
                                    <input
                                        type="text"
                                        name="pincode"
                                        className="hrms-input"
                                        placeholder="e.g. 94105"
                                        value={formData.pincode}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Security Tab */}
                    {activeTab === "security" && (
                        <div className="tab-content-panel animate-fade-in">
                            <div className="security-notice-box">
                                <FaLock className="notice-icon" />
                                <div>
                                    <h5>Password Management</h5>
                                    <p>
                                        {isEditMode
                                            ? "Leave password fields blank if you do not wish to change this user's current password."
                                            : "Create a secure initial password for this user account (minimum 6 characters)."}
                                    </p>
                                </div>
                            </div>

                            <div className="form-grid-2">
                                <div className="form-group">
                                    <label className="form-label">
                                        Password {isEditMode ? "(Optional)" : <span className="text-danger">*</span>}
                                    </label>
                                    <input
                                        type="password"
                                        name="password"
                                        className={`hrms-input ${getFieldError("password") ? "input-error" : ""}`}
                                        placeholder={isEditMode ? "••••••••" : "Minimum 6 characters"}
                                        value={formData.password}
                                        onChange={handleChange}
                                        required={!isEditMode}
                                    />
                                    {getFieldError("password") && <span className="error-text">{getFieldError("password")}</span>}
                                </div>

                                <div className="form-group">
                                    <label className="form-label">
                                        Confirm Password {isEditMode && formData.password ? <span className="text-danger">*</span> : ""}
                                    </label>
                                    <input
                                        type="password"
                                        name="password_confirmation"
                                        className="hrms-input"
                                        placeholder="Repeat password"
                                        value={formData.password_confirmation}
                                        onChange={handleChange}
                                        required={Boolean(!isEditMode || formData.password)}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Footer Actions */}
                    <div className="modal-footer">
                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={onClose}
                            disabled={isSubmitting}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="btn-primary"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? (
                                <>
                                    <FaSpinner className="spinner-icon" /> Saving User...
                                </>
                            ) : (
                                <>
                                    <FaSave /> {isEditMode ? "Update User" : "Create User"}
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default UserFormModal;
