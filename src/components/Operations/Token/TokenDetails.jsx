import React, { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
    FaArrowLeft,
    FaEdit,
    FaTrash,
    FaTicketAlt,
    FaUser,
    FaProjectDiagram,
    FaTasks,
    FaClock,
    FaSyncAlt,
    FaCheckCircle,
    FaLock,
    FaSpinner,
    FaEnvelope,
    FaCalendarAlt,
} from "react-icons/fa";
import tokenService from "../../../api/tokenService";
import { useToast } from "../../../contexts/ToastContext";

const STATUS_LABELS = {
    open: "Open",
    in_progress: "In Progress",
    resolved: "Resolved",
    closed: "Closed",
};

const PRIORITY_LABELS = {
    low: "Low",
    medium: "Medium",
    high: "High",
    critical: "Critical",
};

const CATEGORY_LABELS = {
    support: "Support",
    bug: "Bug",
    feature: "Feature",
    access: "Access",
    other: "Other",
};

export default function TokenDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { showToast } = useToast();

    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        let isMounted = true;
        const loadToken = async () => {
            try {
                setLoading(true);
                const res = await tokenService.getTokenById(id);
                if (isMounted) setToken(res.data || res);
            } catch (error) {
                console.error("Fetch Token Error:", error);
                showToast("error", "Failed to load token details.");
            } finally {
                if (isMounted) setLoading(false);
            }
        };
        if (id) loadToken();
        return () => {
            isMounted = false;
        };
    }, [id, showToast]);

    const handleQuickStatusChange = async (newStatus) => {
        if (!token || token.status === newStatus || updatingStatus) return;

        try {
            setUpdatingStatus(true);
            const payload = {
                title: token.title,
                description: token.description || "",
                category: token.category || "support",
                priority: token.priority || "medium",
                status: newStatus,
                created_by: token.created_by || null,
                assigned_to: token.assigned_to || null,
                project_id: token.project_id || null,
                task_id: token.task_id || null,
            };

            const res = await tokenService.updateToken(token.id, payload);
            const updated = res.data || res;
            setToken((prev) => ({
                ...prev,
                ...updated,
                status: newStatus,
                creator: updated.creator || prev.creator,
                assigned_user: updated.assigned_user || prev.assigned_user,
                project: updated.project || prev.project,
                task: updated.task || prev.task,
            }));
            showToast("success", `Token moved to ${STATUS_LABELS[newStatus] || newStatus}.`);
        } catch (error) {
            console.error("Status update error:", error);
            showToast("error", "Failed to update token status.");
        } finally {
            setUpdatingStatus(false);
        }
    };

    const handleDelete = async () => {
        if (!token) return;
        const label = token.token_number || `#${token.id}`;
        const confirmed = window.confirm(`Are you sure you want to delete token "${label}"?`);
        if (!confirmed) return;

        try {
            setDeleting(true);
            await tokenService.deleteToken(token.id);
            showToast("success", "Token deleted successfully.");
            navigate("/tokens");
        } catch (error) {
            console.error("Delete Token Error:", error);
            showToast("error", "Failed to delete token.");
            setDeleting(false);
        }
    };

    if (loading) {
        return (
            <div className="um-content-card" style={{ padding: 48, textAlign: "center" }}>
                <FaSpinner className="spin" size={24} />
                <p style={{ marginTop: 10 }}>Loading token details...</p>
            </div>
        );
    }

    if (!token) {
        return (
            <div className="um-content-card" style={{ padding: 48, textAlign: "center" }}>
                <h3>Token Not Found</h3>
                <Link to="/tokens" className="btn-primary-action" style={{ marginTop: 12 }}>
                    <FaArrowLeft /> Back to Tokens
                </Link>
            </div>
        );
    }

    const tokenCode = token.token_number || `TKN-${String(token.id).padStart(4, "0")}`;
    const creator = token.creator;
    const assignedUser = token.assigned_user;
    const steps = [
        { key: "open", label: "Open", icon: FaClock },
        { key: "in_progress", label: "In Progress", icon: FaSyncAlt },
        { key: "resolved", label: "Resolved", icon: FaCheckCircle },
        { key: "closed", label: "Closed", icon: FaLock },
    ];
    const currentStepIndex = steps.findIndex((s) => s.key === token.status);

    return (
        <div className="task-management-page">
            {/* Header */}
            <div className="um-header-section">
                <div className="task-header-title-row">
                    <div className="task-header-icon-box">
                        <FaTicketAlt />
                    </div>
                    <div className="um-title-group">
                        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                            <span className="token-code-badge">{tokenCode}</span>
                            <h1>{token.title}</h1>
                            <span className={`task-priority-badge priority-${token.priority || "medium"}`}>
                                <span className="priority-dot" />
                                {PRIORITY_LABELS[token.priority] || token.priority}
                            </span>
                            <span className={`token-status-pill status-${token.status || "open"}`}>
                                {STATUS_LABELS[token.status] || token.status}
                            </span>
                        </div>
                        <p>
                            Category: {CATEGORY_LABELS[token.category] || token.category || "Support"} &bull; Created{" "}
                            {token.created_at ? new Date(token.created_at).toLocaleString() : "N/A"}
                        </p>
                    </div>
                </div>

                <div className="um-header-actions">
                    <Link to="/tokens" className="btn-export-outline">
                        <FaArrowLeft /> Back
                    </Link>
                    <Link to={`/tokens/${token.id}/edit`} className="btn-export-outline">
                        <FaEdit /> Edit Token
                    </Link>
                    <button
                        type="button"
                        className="btn-export-outline"
                        style={{ color: "var(--danger)", borderColor: "#fecaca" }}
                        onClick={handleDelete}
                        disabled={deleting}
                    >
                        <FaTrash /> {deleting ? "Deleting..." : "Delete"}
                    </button>
                </div>
            </div>

            {/* Workflow Stepper + Quick Status Switch */}
            <div className="um-content-card" style={{ padding: 22, marginBottom: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 18 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap" }}>
                        {steps.map((step, idx) => {
                            const IconComp = step.icon;
                            const active = idx <= currentStepIndex;
                            return (
                                <div key={step.key} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                    <div
                                        style={{
                                            width: 34,
                                            height: 34,
                                            borderRadius: "50%",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            background: active ? "var(--primary)" : "var(--bg-subtle)",
                                            color: active ? "#fff" : "var(--text-muted)",
                                            fontSize: 14,
                                            fontWeight: 700,
                                        }}
                                    >
                                        <IconComp />
                                    </div>
                                    <span
                                        style={{
                                            fontSize: 13,
                                            fontWeight: token.status === step.key ? 700 : 500,
                                            color: active ? "var(--text-main)" : "var(--text-muted)",
                                        }}
                                    >
                                        {step.label}
                                    </span>
                                    {idx < steps.length - 1 && (
                                        <span style={{ color: "var(--border-light)", marginLeft: 4 }}>—</span>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        {steps.map((step) => (
                            <button
                                key={step.key}
                                type="button"
                                className={
                                    token.status === step.key ? "btn-primary-action" : "btn-export-outline"
                                }
                                style={{ padding: "7px 12px", fontSize: 12.5 }}
                                disabled={updatingStatus || token.status === step.key}
                                onClick={() => handleQuickStatusChange(step.key)}
                            >
                                {step.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="project-detail-grid">
                {/* Left Column: Employee, Project, Task Linkage */}
                <div className="um-content-card" style={{ padding: 24 }}>
                    <h3 className="project-picker-title" style={{ marginBottom: 14 }}>
                        <FaUser /> Created By Employee
                    </h3>
                    {creator ? (
                        <div className="project-member-card" style={{ marginBottom: 20 }}>
                            <div className="project-emp-avatar">
                                {creator.name?.charAt(0).toUpperCase() || "U"}
                            </div>
                            <div className="project-emp-meta">
                                <div className="project-emp-name">{creator.name}</div>
                                <div className="project-emp-sub">
                                    {creator.designation || creator.department || "Employee"}
                                </div>
                                {creator.email && (
                                    <div className="project-emp-sub">
                                        <FaEnvelope size={10} style={{ marginRight: 4 }} />
                                        {creator.email}
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <p style={{ color: "var(--text-muted)", marginBottom: 20 }}>Not specified</p>
                    )}

                    <h3 className="project-picker-title" style={{ marginBottom: 12 }}>
                        <FaProjectDiagram /> Assigned Project
                    </h3>
                    <div className="project-meta-list" style={{ marginBottom: 20 }}>
                        <div className="project-meta-row">
                            <span>Project Name</span>
                            <strong>
                                {token.project ? (
                                    <Link to={`/projects/${token.project.id}`} style={{ color: "var(--primary)" }}>
                                        {token.project.name}
                                    </Link>
                                ) : (
                                    "Not assigned"
                                )}
                            </strong>
                        </div>
                        {token.project?.code && (
                            <div className="project-meta-row">
                                <span>Project Code</span>
                                <strong>{token.project.code}</strong>
                            </div>
                        )}
                        {token.project?.status && (
                            <div className="project-meta-row">
                                <span>Project Status</span>
                                <strong style={{ textTransform: "capitalize" }}>
                                    {token.project.status.replace("_", " ")}
                                </strong>
                            </div>
                        )}
                    </div>

                    <h3 className="project-picker-title" style={{ marginBottom: 12 }}>
                        <FaTasks /> Related Task
                    </h3>
                    <div className="project-meta-list" style={{ marginBottom: 20 }}>
                        <div className="project-meta-row">
                            <span>Task</span>
                            <strong>
                                {token.task ? (
                                    <Link to={`/task/${token.task.id}`} style={{ color: "var(--primary)" }}>
                                        #{token.task.id} {token.task.title}
                                    </Link>
                                ) : (
                                    "No specific task linked"
                                )}
                            </strong>
                        </div>
                        {token.task && (
                            <>
                                <div className="project-meta-row">
                                    <span>Task Status</span>
                                    <strong style={{ textTransform: "capitalize" }}>
                                        {(token.task.status || "pending").replace("_", " ")}
                                    </strong>
                                </div>
                                <div className="project-meta-row">
                                    <span>Task Assignee</span>
                                    <strong>{token.task.assigned_user?.name || "Unassigned"}</strong>
                                </div>
                            </>
                        )}
                    </div>

                    <h3 className="project-picker-title" style={{ marginBottom: 12 }}>
                        <FaCalendarAlt /> Handler &amp; Metadata
                    </h3>
                    <div className="project-meta-list">
                        <div className="project-meta-row">
                            <span>Assigned Handler</span>
                            <strong>{assignedUser?.name || "Unassigned"}</strong>
                        </div>
                        <div className="project-meta-row">
                            <span>Token Number</span>
                            <strong>{tokenCode}</strong>
                        </div>
                        {token.resolved_at && (
                            <div className="project-meta-row">
                                <span>Resolved At</span>
                                <strong>{new Date(token.resolved_at).toLocaleString()}</strong>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Column: Description & Linked Task Details */}
                <div className="um-content-card" style={{ padding: 24 }}>
                    <h3 className="project-picker-title" style={{ marginBottom: 14 }}>
                        <FaTicketAlt /> Token Description
                    </h3>
                    <div
                        style={{
                            padding: 18,
                            borderRadius: "var(--radius-md)",
                            background: "var(--bg-subtle)",
                            border: "1px solid var(--border-light)",
                            whiteSpace: "pre-wrap",
                            lineHeight: 1.65,
                            minHeight: 140,
                            color: "var(--text-main)",
                        }}
                    >
                        {token.description || (
                            <span style={{ color: "var(--text-muted)", fontStyle: "italic" }}>
                                No description provided for this token.
                            </span>
                        )}
                    </div>

                    {token.task && (
                        <div style={{ marginTop: 24 }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                                <h3 className="project-picker-title">
                                    <FaTasks /> Linked Task Overview
                                </h3>
                                <Link to={`/task/${token.task.id}`} className="btn-export-outline" style={{ padding: "6px 12px", fontSize: 12.5 }}>
                                    View Task #{token.task.id}
                                </Link>
                            </div>
                            <div
                                style={{
                                    padding: 16,
                                    borderRadius: "var(--radius-md)",
                                    border: "1px solid var(--border-light)",
                                    background: "#fff",
                                }}
                            >
                                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>
                                    {token.task.title}
                                </div>
                                {token.task.description && (
                                    <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 10 }}>
                                        {token.task.description}
                                    </p>
                                )}
                                <div style={{ display: "flex", gap: 12, flexWrap: "wrap", fontSize: 12.5, color: "var(--text-muted)" }}>
                                    <span>
                                        Priority: <strong style={{ textTransform: "capitalize" }}>{token.task.priority}</strong>
                                    </span>
                                    <span>
                                        Status:{" "}
                                        <strong style={{ textTransform: "capitalize" }}>
                                            {(token.task.status || "pending").replace("_", " ")}
                                        </strong>
                                    </span>
                                    {token.task.due_date && (
                                        <span>
                                            Due: <strong>{String(token.task.due_date).substring(0, 10)}</strong>
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
