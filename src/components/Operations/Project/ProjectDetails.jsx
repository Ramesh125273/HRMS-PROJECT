import React, { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
    FaArrowLeft,
    FaEdit,
    FaTrash,
    FaProjectDiagram,
    FaUsers,
    FaTasks,
    FaCalendarAlt,
    FaUserTie,
    FaPlus,
    FaSpinner,
    FaTicketAlt,
} from "react-icons/fa";
import projectService from "../../../api/projectService";
import { useToast } from "../../../contexts/ToastContext";

const STATUS_LABELS = {
    planned: "Planned",
    active: "Active",
    on_hold: "On Hold",
    completed: "Completed",
};

export default function ProjectDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { showToast } = useToast();

    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;
        const loadProject = async () => {
            try {
                setLoading(true);
                const res = await projectService.getProjectById(id);
                if (isMounted) setProject(res.data || res);
            } catch (error) {
                console.error("Failed to fetch project:", error);
                showToast("error", "Failed to load project details.");
            } finally {
                if (isMounted) setLoading(false);
            }
        };
        if (id) loadProject();
        return () => {
            isMounted = false;
        };
    }, [id, showToast]);

    const handleDelete = async () => {
        if (!project) return;
        const confirmed = window.confirm(`Are you sure you want to delete project "${project.name}"?`);
        if (!confirmed) return;

        try {
            await projectService.deleteProject(project.id);
            showToast("success", "Project deleted successfully.");
            navigate("/projects");
        } catch (error) {
            console.error("Delete error:", error);
            showToast("error", "Unable to delete project.");
        }
    };

    if (loading) {
        return (
            <div className="um-content-card" style={{ padding: 48, textAlign: "center" }}>
                <FaSpinner className="spin" size={24} />
                <p style={{ marginTop: 10 }}>Loading project details...</p>
            </div>
        );
    }

    if (!project) {
        return (
            <div className="um-content-card" style={{ padding: 48, textAlign: "center" }}>
                <h3>Project Not Found</h3>
                <Link to="/projects" className="btn-primary-action" style={{ marginTop: 12 }}>
                    <FaArrowLeft /> Back to Projects
                </Link>
            </div>
        );
    }

    const employees = Array.isArray(project.employees) ? project.employees : [];
    const tasks = Array.isArray(project.tasks) ? project.tasks : [];
    const tokens = Array.isArray(project.tokens) ? project.tokens : [];

    return (
        <div className="task-management-page">
            <div className="um-header-section">
                <div className="task-header-title-row">
                    <div className="task-header-icon-box">
                        <FaProjectDiagram />
                    </div>
                    <div className="um-title-group">
                        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                            <h1>{project.name}</h1>
                            {project.code && <span className="task-project-tag">{project.code}</span>}
                            <span className={`project-status-badge status-${project.status || "active"}`}>
                                {STATUS_LABELS[project.status] || project.status}
                            </span>
                        </div>
                        <p>{project.description || "No project description provided."}</p>
                    </div>
                </div>

                <div className="um-header-actions">
                    <Link to="/projects" className="btn-export-outline">
                        <FaArrowLeft /> Back
                    </Link>
                    <Link to={`/task/create?project_id=${project.id}`} className="btn-primary-action">
                        <FaPlus /> Assign Task to Project
                    </Link>
                    <Link to={`/tokens/create?project_id=${project.id}`} className="btn-export-outline">
                        <FaTicketAlt /> Raise Token
                    </Link>
                    <Link to={`/projects/${project.id}/edit`} className="btn-export-outline">
                        <FaEdit /> Edit
                    </Link>
                    <button type="button" className="btn-export-outline" onClick={handleDelete}>
                        <FaTrash /> Delete
                    </button>
                </div>
            </div>

            <div className="project-detail-grid">
                {/* Summary + Assigned Employees */}
                <div className="um-content-card" style={{ padding: 24 }}>
                    <h3 className="project-picker-title" style={{ marginBottom: 16 }}>
                        <FaUserTie /> Overview &amp; Timeline
                    </h3>
                    <div className="project-meta-list">
                        <div className="project-meta-row">
                            <span>Project Manager</span>
                            <strong>{project.manager?.name || "Not assigned"}</strong>
                        </div>
                        <div className="project-meta-row">
                            <span><FaCalendarAlt /> Start Date</span>
                            <strong>
                                {project.start_date ? String(project.start_date).substring(0, 10) : "—"}
                            </strong>
                        </div>
                        <div className="project-meta-row">
                            <span><FaCalendarAlt /> End Date</span>
                            <strong>
                                {project.end_date ? String(project.end_date).substring(0, 10) : "—"}
                            </strong>
                        </div>
                        <div className="project-meta-row">
                            <span>Total Tasks</span>
                            <strong>{tasks.length}</strong>
                        </div>
                        <div className="project-meta-row">
                            <span>Project Tokens</span>
                            <strong>{tokens.length}</strong>
                        </div>
                    </div>

                    <h3 className="project-picker-title" style={{ marginTop: 24, marginBottom: 12 }}>
                        <FaUsers /> Assigned Employees ({employees.length})
                    </h3>
                    {employees.length === 0 ? (
                        <p className="text-muted">
                            No employees assigned to this project yet.{" "}
                            <Link to={`/projects/${project.id}/edit`}>Assign team members</Link>.
                        </p>
                    ) : (
                        <div className="project-member-list">
                            {employees.map((emp) => (
                                <div key={emp.id} className="project-member-card">
                                    <div className="project-emp-avatar">
                                        {emp.name?.charAt(0).toUpperCase() || "U"}
                                    </div>
                                    <div className="project-emp-meta">
                                        <div className="project-emp-name">{emp.name}</div>
                                        <div className="project-emp-sub">
                                            {emp.designation || emp.department || emp.email}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Project Tasks */}
                <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                <div className="um-content-card">
                    <div className="task-table-heading-bar">
                        <div className="task-table-heading-left">
                            <div className="task-table-heading-icon">
                                <FaTasks />
                            </div>
                            <div className="task-table-heading-text">
                                <h2>
                                    Project Tasks
                                    <span className="task-count-pill">{tasks.length}</span>
                                </h2>
                                <p>Tasks assigned under {project.name}</p>
                            </div>
                        </div>
                        <Link to={`/task/create?project_id=${project.id}`} className="btn-primary-action">
                            <FaPlus /> Add Task
                        </Link>
                    </div>

                    {tasks.length === 0 ? (
                        <div className="empty-state-box">
                            <div className="empty-icon">
                                <FaTasks />
                            </div>
                            <h3>No Tasks Yet</h3>
                            <p>Create a task for this project and assign it to a team member.</p>
                            <Link
                                to={`/task/create?project_id=${project.id}`}
                                className="btn-primary-action"
                                style={{ marginTop: 14 }}
                            >
                                <FaPlus /> Create Task
                            </Link>
                        </div>
                    ) : (
                        <div className="table-responsive-wrapper">
                            <table className="hrms-table task-table">
                                <thead>
                                    <tr>
                                        <th>Task</th>
                                        <th>Assigned Employee</th>
                                        <th>Priority</th>
                                        <th>Status</th>
                                        <th>Due Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {tasks.map((t) => (
                                        <tr key={t.id}>
                                            <td>
                                                <Link to={`/task/${t.id}`} className="task-title-link">
                                                    {t.title}
                                                </Link>
                                            </td>
                                            <td>{t.assigned_user?.name || "Unassigned"}</td>
                                            <td>
                                                <span className={`task-priority-badge priority-${t.priority || "medium"}`}>
                                                    <span className="priority-dot" />
                                                    {t.priority || "medium"}
                                                </span>
                                            </td>
                                            <td>
                                                <span className="task-count-pill">
                                                    {(t.status || "pending").replace("_", " ")}
                                                </span>
                                            </td>
                                            <td>{t.due_date ? String(t.due_date).substring(0, 10) : "—"}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Project Tokens */}
                <div className="um-content-card">
                    <div className="task-table-heading-bar">
                        <div className="task-table-heading-left">
                            <div className="task-table-heading-icon">
                                <FaTicketAlt />
                            </div>
                            <div className="task-table-heading-text">
                                <h2>
                                    Project Tokens
                                    <span className="task-count-pill">{tokens.length}</span>
                                </h2>
                                <p>Tokens raised by employees for {project.name}</p>
                            </div>
                        </div>
                        <Link to={`/tokens/create?project_id=${project.id}`} className="btn-primary-action">
                            <FaPlus /> Create Token
                        </Link>
                    </div>

                    {tokens.length === 0 ? (
                        <div className="empty-state-box">
                            <div className="empty-icon">
                                <FaTicketAlt />
                            </div>
                            <h3>No Tokens Yet</h3>
                            <p>No tokens have been raised for this project yet.</p>
                            <Link
                                to={`/tokens/create?project_id=${project.id}`}
                                className="btn-primary-action"
                                style={{ marginTop: 14 }}
                            >
                                <FaPlus /> Create Token
                            </Link>
                        </div>
                    ) : (
                        <div className="table-responsive-wrapper">
                            <table className="hrms-table task-table">
                                <thead>
                                    <tr>
                                        <th>Token</th>
                                        <th>Created By</th>
                                        <th>About Task</th>
                                        <th>Priority</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {tokens.map((tok) => (
                                        <tr key={tok.id}>
                                            <td>
                                                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                                                    <Link to={`/tokens/${tok.id}`} className="token-code-badge">
                                                        {tok.token_number || `TKN-${String(tok.id).padStart(4, "0")}`}
                                                    </Link>
                                                    <Link to={`/tokens/${tok.id}`} className="task-title-link">
                                                        {tok.title}
                                                    </Link>
                                                </div>
                                            </td>
                                            <td>{tok.creator?.name || "Unknown"}</td>
                                            <td>
                                                {tok.task ? (
                                                    <Link to={`/task/${tok.task.id}`} className="task-title-link" style={{ fontSize: 13 }}>
                                                        #{tok.task.id} {tok.task.title}
                                                    </Link>
                                                ) : (
                                                    <span className="text-muted">General</span>
                                                )}
                                            </td>
                                            <td>
                                                <span className={`task-priority-badge priority-${tok.priority || "medium"}`}>
                                                    <span className="priority-dot" />
                                                    {tok.priority || "medium"}
                                                </span>
                                            </td>
                                            <td>
                                                <span className={`token-status-pill status-${tok.status || "open"}`}>
                                                    {(tok.status || "open").replace("_", " ")}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
                </div>
            </div>
        </div>
    );
}
