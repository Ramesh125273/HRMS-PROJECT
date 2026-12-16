import React, { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaUser, FaEnvelope, FaLock, FaPhone, FaBuilding, FaBriefcase, FaSpinner, FaEye, FaEyeSlash, FaShieldAlt} from "react-icons/fa";
import { AuthContext } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import authService from "../api/authService";

const DEPARTMENTS = [ "Engineering", "Human Resources", "Finance", "Marketing", "Sales", "Operations",];

function Register() {
    const [formData, setFormData] = useState({ name: "", email: "", phone: "", role: "employee", department: "Engineering", designation: "Software Engineer",
        password: "", password_confirmation: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState({});

    const { login } = useContext(AuthContext);
    const { showToast } = useToast();
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrors({});

        if (formData.password !== formData.password_confirmation) {
            setErrors({ password_confirmation: ["Password confirmation does not match."] });
            showToast("error", "Passwords do not match.");
            return;
        }

        try {
            setIsLoading(true);
            const response = await authService.register(formData);

            if (response.status && response.access_token && response.user) {
                login(response.access_token, response.user);
                showToast("success", "Account created successfully!");

                if (response.user.role === "admin") {
                    navigate("/admin");
                } else if (response.user.role === "employee") {
                    navigate("/employee");
                } else {
                    navigate("/user");
                }
            } else {
                showToast("success", "Registration successful. Please log in.");
                navigate("/login");
            }
        } catch (error) {
            console.error("Registration failed", error);
            if (error.response && error.response.status === 422 && error.response.data.errors) {
                setErrors(error.response.data.errors);
                showToast("error", "Please fix the highlighted validation errors.");
            } else {
                showToast("error", error.response?.data?.message || "Registration failed.");
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="auth-fullscreen-page">
            <div className="auth-card-container register-card-container">
                {/* Left Side */}
                <div className="auth-visual-panel">
                    <div className="auth-brand-badge">
                        <FaBuilding className="brand-logo-icon" />
                        <span>HRMS Enterprise</span>
                    </div>

                    <div className="auth-hero-copy">
                        <h1>Join the Enterprise Portal</h1>
                        <p>
                            Create your account to get access to real-time payroll, attendance tracker, leave applications, and company resources.
                        </p>
                    </div>

                    <div className="security-guarantee-box">
                        <FaShieldAlt className="sec-icon" />
                        <div>
                            <strong>Enterprise Grade Security</strong>
                            <span>Your data and credentials are cryptographically protected.</span>
                        </div>
                    </div>
                </div>

                {/* Right Form Side */}
                <div className="auth-form-panel">
                    <div className="auth-form-header">
                        <h2>Create Account</h2>
                        <p>Fill in your basic information to get started.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="auth-form">
                        <div className="form-grid-2">
                            <div className="auth-form-group">
                                <label className="form-label">Full Name <span className="text-danger">*</span></label>
                                <div className="input-with-icon">
                                    <FaUser className="field-icon" />
                                    <input type="text" name="name" placeholder="Jane Doe" value={formData.name}
                                        onChange={handleChange} className={`auth-input ${errors.name ? "input-error" : ""}`} required/>
                                </div>
                                {errors.name && <span className="error-text">{errors.name[0]}</span>}
                            </div>

                            <div className="auth-form-group">
                                <label className="form-label">Email Address <span className="text-danger">*</span></label>
                                <div className="input-with-icon">
                                    <FaEnvelope className="field-icon" />
                                    <input type="email" name="email"  placeholder="jane.doe@company.com" value={formData.email}
                                        onChange={handleChange} className={`auth-input ${errors.email ? "input-error" : ""}`} required />
                                </div>
                                {errors.email && <span className="error-text">{errors.email[0]}</span>}
                            </div>

                            <div className="auth-form-group">
                                <label className="form-label">Phone Number</label>
                                <div className="input-with-icon">
                                    <FaPhone className="field-icon" />
                                    <input type="text" name="phone" placeholder="+1 (555) 012-3456" value={formData.phone} onChange={handleChange} className="auth-input"
                                    />
                                </div>
                            </div>

                            <div className="auth-form-group">
                                <label className="form-label">Account Role <span className="text-danger">*</span></label>
                                <select name="role" value={formData.role} onChange={handleChange} className="auth-select" >
                                    <option value="employee">Employee</option>
                                    <option value="user">Standard User</option>
                                    <option value="admin">Administrator</option>
                                </select>
                            </div>

                            <div className="auth-form-group">
                                <label className="form-label">Department</label>
                                <select name="department" value={formData.department} onChange={handleChange} className="auth-select" >
                                    {DEPARTMENTS.map((dept) => (
                                        <option key={dept} value={dept}>{dept}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="auth-form-group">
                                <label className="form-label">Designation / Title</label>
                                <input type="text" name="designation" placeholder="e.g. Software Engineer" value={formData.designation} onChange={handleChange} className="auth-input"
                                />
                            </div>

                            <div className="auth-form-group">
                                <label className="form-label">Password <span className="text-danger">*</span></label>
                                <div className="input-with-icon">
                                    <FaLock className="field-icon" />
                                    <input type={showPassword ? "text" : "password"} name="password" placeholder="Min. 6 characters" value={formData.password}
                                        onChange={handleChange} className={`auth-input ${errors.password ? "input-error" : ""}`} required
                                    />
                                    <button
                                        type="button"
                                        className="password-toggle-btn"
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        {showPassword ? <FaEyeSlash /> : <FaEye />}
                                    </button>
                                </div>
                                {errors.password && <span className="error-text">{errors.password[0]}</span>}
                            </div>

                            <div className="auth-form-group">
                                <label className="form-label">Confirm Password <span className="text-danger">*</span></label>
                                <div className="input-with-icon">
                                    <FaLock className="field-icon" />
                                    <input type={showPassword ? "text" : "password"} name="password_confirmation" placeholder="Repeat password"
                                     value={formData.password_confirmation} onChange={handleChange} className={`auth-input ${errors.password_confirmation ? "input-error" : ""}`}
                                        required
                                    />
                                </div>
                                {errors.password_confirmation && (
                                    <span className="error-text">{errors.password_confirmation[0]}</span>
                                )}
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="auth-submit-btn"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <FaSpinner className="spinner-icon" /> Registering Account...
                                </>
                            ) : (
                                "Complete Registration"
                            )}
                        </button>

                        <div className="auth-footer-prompt">
                            Already have an account? <Link to="/login" className="auth-link">Sign In</Link>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default Register;