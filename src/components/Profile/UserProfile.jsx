import React, { useState, useEffect, useContext, useRef } from "react";
import {
    FaUser,
    FaEnvelope,
    FaPhone,
    FaBuilding,
    FaBriefcase,
    FaCalendarAlt,
    FaMapMarkerAlt,
    FaLock,
    FaCamera,
    FaSave,
    FaShieldAlt,
    FaSpinner,
    FaCheckCircle,
} from "react-icons/fa";
import { AuthContext } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";
import authService from "../../api/authService";

function UserProfile() {
    const { user, updateUser } = useContext(AuthContext);
    const { showToast } = useToast();

    const [activeTab, setActiveTab] = useState("personal"); // "personal" | "security"

    // Profile Form State
    const [profileData, setProfileData] = useState({
        name: "",
        email: "",
        phone: "",
        gender: "male",
        dob: "",
        address: "",
        city: "",
        state: "",
        country: "United States",
        pincode: "",
    });

    const [avatarFile, setAvatarFile] = useState(null);
    const [avatarPreview, setAvatarPreview] = useState(null);
    const [isSavingProfile, setIsSavingProfile] = useState(false);
    const [profileErrors, setProfileErrors] = useState({});
    const fileInputRef = useRef(null);

    // Password Change State
    const [passwordData, setPasswordData] = useState({
        current_password: "",
        password: "",
        password_confirmation: "",
    });
    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const [passwordErrors, setPasswordErrors] = useState({});

    useEffect(() => {
        if (user) {
            setProfileData({
                name: user.name || "",
                email: user.email || "",
                phone: user.phone || "",
                gender: user.gender || "male",
                dob: user.dob ? user.dob.split("T")[0] : "",
                address: user.address || "",
                city: user.city || "",
                state: user.state || "",
                country: user.country || "United States",
                pincode: user.pincode || "",
            });
            setAvatarPreview(user.avatar_url || user.avatar || null);
        }
    }, [user]);

    const handleProfileChange = (e) => {
        const { name, value } = e.target;
        setProfileData((prev) => ({ ...prev, [name]: value }));
        if (profileErrors[name]) {
            setProfileErrors((prev) => ({ ...prev, [name]: null }));
        }
    };

    const handleAvatarSelect = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            showToast("error", "Please select a valid image file (JPEG, PNG, WebP).");
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            showToast("error", "Avatar size should be under 2MB.");
            return;
        }

        setAvatarFile(file);
        setAvatarPreview(URL.createObjectURL(file));
    };

    const handleSaveProfile = async (e) => {
        e.preventDefault();
        setProfileErrors({});

        try {
            setIsSavingProfile(true);

            const formData = new FormData();
            Object.keys(profileData).forEach((key) => {
                if (profileData[key] !== null && profileData[key] !== undefined) {
                    formData.append(key, profileData[key]);
                }
            });

            if (avatarFile) {
                formData.append("avatar", avatarFile);
            }

            const res = await authService.updateProfile(formData);

            if (res.status && res.user) {
                updateUser(res.user);
                showToast("success", "Profile updated successfully!");
                setAvatarFile(null);
            } else {
                showToast("error", res.message || "Failed to update profile.");
            }
        } catch (error) {
            console.error("Profile update error", error);
            if (error.response?.data?.errors) {
                setProfileErrors(error.response.data.errors);
                showToast("error", "Please correct the errors in the form.");
            } else {
                showToast("error", error.response?.data?.message || "Failed to update profile.");
            }
        } finally {
            setIsSavingProfile(false);
        }
    };

    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswordData((prev) => ({ ...prev, [name]: value }));
        if (passwordErrors[name]) {
            setPasswordErrors((prev) => ({ ...prev, [name]: null }));
        }
    };

    const handleSavePassword = async (e) => {
        e.preventDefault();
        setPasswordErrors({});

        if (passwordData.password !== passwordData.password_confirmation) {
            setPasswordErrors({
                password_confirmation: ["Password confirmation does not match."],
            });
            showToast("error", "Passwords do not match.");
            return;
        }

        try {
            setIsChangingPassword(true);
            const res = await authService.changePassword(passwordData);

            if (res.status) {
                showToast("success", "Password updated successfully!");
                setPasswordData({
                    current_password: "",
                    password: "",
                    password_confirmation: "",
                });
            } else {
                showToast("error", res.message || "Failed to update password.");
            }
        } catch (error) {
            console.error("Password update error", error);
            if (error.response?.data?.errors) {
                setPasswordErrors(error.response.data.errors);
                showToast("error", "Please correct the highlighted errors.");
            } else {
                showToast("error", error.response?.data?.message || "Failed to update password.");
            }
        } finally {
            setIsChangingPassword(false);
        }
    };

    const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : "U";

    return (
        <div className="user-profile-page">
            {/* Header Profile Overview Banner */}
            <div className="profile-hero-card" style={{ marginBottom: 24 }}>
                <div className="hero-avatar-box">
                    {avatarPreview ? (
                        <img
                            src={avatarPreview}
                            alt={user?.name}
                            className="hero-avatar-image"
                        />
                    ) : (
                        <div className="hero-avatar-fallback">{userInitial}</div>
                    )}
                    <button
                        type="button"
                        className="change-avatar-btn"
                        onClick={() => fileInputRef.current?.click()}
                        title="Upload profile picture"
                    >
                        <FaCamera />
                    </button>
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleAvatarSelect}
                        accept="image/jpeg,image/png,image/webp"
                        style={{ display: "none" }}
                    />
                </div>

                <div className="hero-profile-details">
                    <div className="hero-title-row">
                        <h2>{user?.name}</h2>
                        <span className={`badge-pill badge-${user?.role || "user"}`}>
                            <FaShieldAlt className="tiny-icon-left" />
                            {(user?.role || "user").toUpperCase()}
                        </span>
                        <span className={`card-status-pill status-${user?.status || "active"}`}>
                            <span className="status-indicator-dot" />
                            {user?.status || "active"}
                        </span>
                    </div>
                    <p className="hero-subtitle">
                        {user?.designation || "Staff Member"} &bull; {user?.department || "Department Unassigned"}
                    </p>
                    <div className="hero-tags-row">
                        <span><FaEnvelope /> {user?.email}</span>
                        {user?.phone && <span><FaPhone /> {user?.phone}</span>}
                        {user?.joining_date && <span><FaCalendarAlt /> Joined {user.joining_date}</span>}
                    </div>
                </div>
            </div>

            {/* Profile Navigation Tabs */}
            <div className="profile-tabs-wrapper" style={{ display: "flex", gap: 12, marginBottom: 24 }}>
                <button
                    type="button"
                    className={`btn-filter ${activeTab === "personal" ? "active" : ""}`}
                    onClick={() => setActiveTab("personal")}
                >
                    <FaUser /> Personal Information
                </button>
                <button
                    type="button"
                    className={`btn-filter ${activeTab === "security" ? "active" : ""}`}
                    onClick={() => setActiveTab("security")}
                >
                    <FaLock /> Security & Password
                </button>
            </div>

            {/* Tab 1: Personal Details */}
            {activeTab === "personal" && (
                <div className="dashboard-card-panel">
                    <div className="panel-header">
                        <div>
                            <h3>Edit Personal Details</h3>
                            <p>Update your personal information and contact address</p>
                        </div>
                    </div>

                    <form onSubmit={handleSaveProfile} className="modal-form" style={{ padding: 24 }}>
                        <div className="form-grid-2">
                            <div className="form-group">
                                <label>Full Name *</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={profileData.name}
                                    onChange={handleProfileChange}
                                    required
                                    className="form-control"
                                />
                                {profileErrors.name && (
                                    <span className="error-feedback">{profileErrors.name[0]}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Email Address *</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={profileData.email}
                                    onChange={handleProfileChange}
                                    required
                                    className="form-control"
                                />
                                {profileErrors.email && (
                                    <span className="error-feedback">{profileErrors.email[0]}</span>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Phone Number</label>
                                <input
                                    type="tel"
                                    name="phone"
                                    value={profileData.phone}
                                    onChange={handleProfileChange}
                                    placeholder="+1 (555) 000-0000"
                                    className="form-control"
                                />
                            </div>

                            <div className="form-group">
                                <label>Gender</label>
                                <select
                                    name="gender"
                                    value={profileData.gender}
                                    onChange={handleProfileChange}
                                    className="form-control"
                                >
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Date of Birth</label>
                                <input
                                    type="date"
                                    name="dob"
                                    value={profileData.dob}
                                    onChange={handleProfileChange}
                                    className="form-control"
                                />
                            </div>

                            <div className="form-group">
                                <label>Country</label>
                                <input
                                    type="text"
                                    name="country"
                                    value={profileData.country}
                                    onChange={handleProfileChange}
                                    className="form-control"
                                />
                            </div>

                            <div className="form-group span-2">
                                <label>Street Address</label>
                                <input
                                    type="text"
                                    name="address"
                                    value={profileData.address}
                                    onChange={handleProfileChange}
                                    placeholder="Apartment, suite, unit, building, floor, etc."
                                    className="form-control"
                                />
                            </div>

                            <div className="form-group">
                                <label>City</label>
                                <input
                                    type="text"
                                    name="city"
                                    value={profileData.city}
                                    onChange={handleProfileChange}
                                    className="form-control"
                                />
                            </div>

                            <div className="form-group">
                                <label>State / Province</label>
                                <input
                                    type="text"
                                    name="state"
                                    value={profileData.state}
                                    onChange={handleProfileChange}
                                    className="form-control"
                                />
                            </div>
                        </div>

                        <div className="form-actions-footer" style={{ marginTop: 20 }}>
                            <button
                                type="submit"
                                className="btn-primary"
                                disabled={isSavingProfile}
                            >
                                {isSavingProfile ? (
                                    <>
                                        <FaSpinner className="spinner-icon" /> Saving...
                                    </>
                                ) : (
                                    <>
                                        <FaSave /> Save Profile Changes
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Tab 2: Security & Password */}
            {activeTab === "security" && (
                <div className="dashboard-card-panel">
                    <div className="panel-header">
                        <div>
                            <h3>Change Password</h3>
                            <p>Ensure your account stays secure with a strong password</p>
                        </div>
                    </div>

                    <form onSubmit={handleSavePassword} className="modal-form" style={{ padding: 24, maxWidth: 600 }}>
                        <div className="form-group" style={{ marginBottom: 16 }}>
                            <label>Current Password *</label>
                            <input
                                type="password"
                                name="current_password"
                                value={passwordData.current_password}
                                onChange={handlePasswordChange}
                                required
                                className="form-control"
                            />
                            {passwordErrors.current_password && (
                                <span className="error-feedback">{passwordErrors.current_password[0]}</span>
                            )}
                        </div>

                        <div className="form-group" style={{ marginBottom: 16 }}>
                            <label>New Password (min 6 characters) *</label>
                            <input
                                type="password"
                                name="password"
                                value={passwordData.password}
                                onChange={handlePasswordChange}
                                required
                                minLength={6}
                                className="form-control"
                            />
                            {passwordErrors.password && (
                                <span className="error-feedback">{passwordErrors.password[0]}</span>
                            )}
                        </div>

                        <div className="form-group" style={{ marginBottom: 24 }}>
                            <label>Confirm New Password *</label>
                            <input
                                type="password"
                                name="password_confirmation"
                                value={passwordData.password_confirmation}
                                onChange={handlePasswordChange}
                                required
                                minLength={6}
                                className="form-control"
                            />
                            {passwordErrors.password_confirmation && (
                                <span className="error-feedback">{passwordErrors.password_confirmation[0]}</span>
                            )}
                        </div>

                        <div className="form-actions-footer">
                            <button
                                type="submit"
                                className="btn-primary"
                                disabled={isChangingPassword}
                            >
                                {isChangingPassword ? (
                                    <>
                                        <FaSpinner className="spinner-icon" /> Updating...
                                    </>
                                ) : (
                                    <>
                                        <FaLock /> Update Password
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}

export default UserProfile;
