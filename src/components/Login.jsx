import React, { useState, useContext } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { FaUser, FaLock, FaBuilding, FaSpinner, FaEye, FaEyeSlash, FaShieldAlt
} from "react-icons/fa";

import { AuthContext } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import authService from "../api/authService";

function Login() {

    const [identifier, setIdentifier] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");

    const { login } = useContext(AuthContext);
    const { showToast } = useToast();

    const navigate = useNavigate();
    const location = useLocation();

    const queryParams = new URLSearchParams(location.search);
    const isExpired = queryParams.get("expired");

    const handleLogin = async (e) => {
        e.preventDefault();

        setErrorMsg("");

        if (!identifier.trim() || !password) {
            setErrorMsg("Please enter email/username and password.");
            return;
        }

        try {
            setIsLoading(true);

            const response = await authService.login({
                email: identifier,
                password: password,
                remember: rememberMe
            });

            console.log("Login Response:", response);

            if (
                response.status &&
                response.access_token &&
                response.user
            ) {

                login(
                    response.access_token,
                    response.user
                );

                showToast(
                    "success",
                    `Welcome back, ${response.user.name}!`
                );

                if (response.user.role === "admin") {

                    navigate("/admin");

                } else if (response.user.role === "employee") {

                    navigate("/employee");

                } else {

                    navigate("/user");
                }

            } else {

                setErrorMsg(
                    response.message ||
                    "Invalid login credentials."
                );
            }

        } catch (error) {

            console.error("Login Failed:", error);

            const message =
                error.response?.data?.message ||
                "Invalid email or password. Please try again.";

            setErrorMsg(message);

            showToast(
                "error",
                message
            );

        } finally {

            setIsLoading(false);
        }
    };


    // Quick demo credentials
    const fillDemoCredentials = (roleType) => {

        if (roleType === "admin") {

            setIdentifier("admin@hrms.com");
            setPassword("password123");

        } else if (roleType === "employee") {

            setIdentifier("sarah.smith@hrms.com");
            setPassword("password123");

        } else {

            setIdentifier("user@hrms.com");
            setPassword("password123");
        }
    };


    return (
        <div className="auth-fullscreen-page">

            <div className="auth-card-container">

                {/* LEFT SIDE */}
                <div className="auth-visual-panel">

                    <div className="auth-brand-badge">

                        <FaBuilding className="brand-logo-icon" />

                        <span>
                            HRMS Enterprise
                        </span>

                    </div>


                    <div className="auth-hero-copy">

                        <h1>
                         Human Resource Management
                        </h1>

                        <p>
                            Streamline your workforce operations,
                            employee directories, performance reviews,
                            attendance, and role-based permissions
                            in one unified suite.
                        </p>

                    </div>


                    {/* DEMO LOGIN */}
                    <div className="demo-accounts-box">

                        <span className="demo-accounts-title">
                            Quick Demo Login:
                        </span>

                        <div className="demo-chips">

                            <button
                                type="button"
                                onClick={() =>
                                    fillDemoCredentials("admin")
                                }
                                className="demo-chip chip-admin"
                            >
                                <FaShieldAlt />
                                Admin Demo
                            </button>


                            <button
                                type="button"
                                onClick={() =>
                                    fillDemoCredentials("employee")
                                }
                                className="demo-chip chip-admin"
                            >
                                <FaShieldAlt />
                                Employee Demo
                            </button>


                            <button
                                type="button"
                                onClick={() =>
                                    fillDemoCredentials("user")
                                }
                                className="demo-chip chip-admin"
                            >
                                <FaShieldAlt />
                                User Demo
                            </button>

                        </div>

                    </div>

                </div>


                {/* RIGHT SIDE */}
                <div className="auth-form-panel">

                    <div className="auth-form-header">

                        <h2>
                            Sign In
                        </h2>

                        <p>
                            Enter your credentials to access
                            your HRMS Dashboard
                        </p>

                    </div>


                    {/* SESSION EXPIRED */}
                    {isExpired && (
                        <div className="auth-alert alert-warning">
                            Your session has expired.
                            Please sign in again.
                        </div>
                    )}


                    {/* LOGIN ERROR */}
                    {errorMsg && (
                        <div className="auth-alert alert-warning">
                            {errorMsg}
                        </div>
                    )}


                    <form
                        onSubmit={handleLogin}
                        className="auth-form"
                    >

                        {/* EMAIL / USERNAME */}
                        <div className="auth-form-group">

                            <label className="form-label">
                                Email or Username
                            </label>

                            <div className="input-with-icon">

                                <FaUser className="field-icon" />

                                <input
                                    type="text"
                                    placeholder="e.g. admin@hrms.com"
                                    value={identifier}
                                    onChange={(e) =>
                                        setIdentifier(e.target.value)
                                    }
                                    className="auth-input"
                                    required
                                    autoFocus
                                />

                            </div>

                        </div>


                        {/* PASSWORD */}
                        <div className="auth-form-group">

                            <div className="form-label-row">

                                <label className="form-label">
                                    Password
                                </label>

                                <span className="forgot-password-link">
                                    Forgot Password?
                                </span>

                            </div>


                            <div className="input-with-icon">

                                <FaLock className="field-icon" />

                                <input
                                    type={
                                        showPassword
                                            ? "text"
                                            : "password"
                                    }
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    className="auth-input"
                                    required
                                />


                                <button
                                    type="button"
                                    className="password-toggle-btn"
                                    onClick={() =>
                                        setShowPassword(
                                            !showPassword
                                        )
                                    }
                                    aria-label="Toggle password visibility"
                                >
                                    {showPassword ? (
                                        <FaEyeSlash />
                                    ) : (
                                        <FaEye />
                                    )}
                                </button>

                            </div>

                        </div>


                        {/* REMEMBER ME */}
                        <div className="auth-options-row">

                            <label className="checkbox-container">

                                <input
                                    type="checkbox"
                                    checked={rememberMe}
                                    onChange={(e) =>
                                        setRememberMe(
                                            e.target.checked
                                        )
                                    }
                                />

                                <span className="checkbox-text">
                                    Keep me signed in
                                </span>

                            </label>

                        </div>


                        {/* SUBMIT */}
                        <button
                            type="submit"
                            className="auth-submit-btn"
                            disabled={isLoading}
                        >

                            {isLoading ? (
                                <>
                                    <FaSpinner className="spinner-icon" />
                                    Signing in...
                                </>
                            ) : (
                                "Sign In"
                            )}

                        </button>

                        {/* DEMO ACCOUNTS QUICK-FILL */}
                        <div style={{ marginTop: 16, marginBottom: 8, padding: 12, background: "var(--bg-subtle, #f8fafc)", borderRadius: 8, border: "1px solid var(--border-light, #e2e8f0)" }}>
                            <span style={{ fontSize: 11, fontWeight: 700, color: "var(--text-muted, #64748b)", textTransform: "uppercase", letterSpacing: 0.5, display: "block", marginBottom: 8 }}>
                                Quick Demo Logins:
                            </span>
                            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIdentifier("admin@example.com");
                                        setPassword("password123");
                                    }}
                                    style={{ flex: 1, padding: "6px 10px", fontSize: 12, fontWeight: 600, borderRadius: 6, border: "1px solid #c7d2fe", background: "#eef2ff", color: "#4338ca", cursor: "pointer" }}
                                >
                                    🛡️ Admin
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIdentifier("employee@example.com");
                                        setPassword("password123");
                                    }}
                                    style={{ flex: 1, padding: "6px 10px", fontSize: 12, fontWeight: 600, borderRadius: 6, border: "1px solid #bae6fd", background: "#f0f9ff", color: "#0369a1", cursor: "pointer" }}
                                >
                                    💼 Employee
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIdentifier("user@example.com");
                                        setPassword("password123");
                                    }}
                                    style={{ flex: 1, padding: "6px 10px", fontSize: 12, fontWeight: 600, borderRadius: 6, border: "1px solid #e2e8f0", background: "#ffffff", color: "#334155", cursor: "pointer" }}
                                >
                                    👤 User
                                </button>
                            </div>
                        </div>
                        <div className="auth-footer-prompt">

                            Don't have an account yet?{" "}

                            <Link
                                to="/register"
                                className="auth-link"
                            >
                                Create Account
                            </Link>

                        </div>

                    </form>

                </div>

            </div>

        </div>
    );
}

export default Login;