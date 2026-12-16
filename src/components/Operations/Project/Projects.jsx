import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import {
    FaPlus,
    FaEye,
    FaEdit,
    FaTrash,
    FaSearch,
    FaProjectDiagram,
    FaUsers,
    FaTasks,
    FaCalendarAlt,
    FaRedo,
    FaTimes,
    FaTimesCircle,
    FaChevronLeft,
    FaChevronRight,
    FaUserTie,
} from "react-icons/fa";
import projectService from "../../../api/projectService";
import taskService from "../../../api/taskService";
import { useToast } from "../../../contexts/ToastContext";

const STATUS_OPTIONS = [
    { value: "all", label: "All Projects" },
    { value: "planned", label: "Planned" },
    { value: "active", label: "Active" },
    { value: "on_hold", label: "On Hold" },
    { value: "completed", label: "Completed" },
];

const STATUS_LABELS = {
    planned: "Planned",
    active: "Active",
    on_hold: "On Hold",
    completed: "Completed",
};

function formatShortDate(dateValue) {
    if (!dateValue) return "—";
    const match = String(dateValue).match(/^(\d{4})-(\d{2})-(\d{2})/);
    const parsed = match
        ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
        : new Date(dateValue);
    if (Number.isNaN(parsed.getTime())) return String(dateValue).substring(0, 10);
    return parsed.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

export default function Projects() {
    const { showToast } = useToast();

    const [projects, setProjects] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [employeeFilter, setEmployeeFilter] = useState("all");
    const [currentPage, setCurrentPage] = useState(1);
    const [perPage, setPerPage] = useState(10);
    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        total: 0,
        from: 0,
        to: 0,
    });

    useEffect(() => {
        let isMounted = true;
        const loadEmployees = async () => {
            try {
                const list = await taskService.getEmployees();
                if (isMounted) setEmployees(Array.isArray(list) ? list : []);
            } catch (error) {
                console.error("Failed to load employees for project filter:", error);
            }
        };
        loadEmployees();
        return () => {
            isMounted = false;
        };
    }, []);

    const fetchProjects = useCallback(
        async (page = currentPage) => {
            try {
                setLoading(true);
                const params = {
                    page,
                    per_page: perPage,
                    search: search.trim() || undefined,
                    status: statusFilter !== "all" ? statusFilter : undefined,
                    employee_id: employeeFilter !== "all" ? employeeFilter : undefined,
                };

                const response = await projectService.getProjects(params);
                const paginator =
                    response.data && !Array.isArray(response.data) ? response.data : null;
                const list = paginator?.data || (Array.isArray(response.data) ? response.data : []);
                setProjects(Array.isArray(list) ? list : []);

                if (paginator) {
                    setPagination({
                        current_page: paginator.current_page || 1,
                        last_page: paginator.last_page || 1,
                        total: paginator.total ?? list.length,
                        from: paginator.from ?? (list.length > 0 ? 1 : 0),
                        to: paginator.to ?? list.length,
                    });
                } else {
                    setPagination({
                        current_page: 1,
                        last_page: 1,
                        total: list.length,
                        from: list.length > 0 ? 1 : 0,
                        to: list.length,
                    });
                }
            } catch (error) {
                console.error("Project API Error:", error);
                showToast("error", "Unable to load projects.");
            } finally {
                setLoading(false);
            }
        },
        [currentPage, perPage, search, statusFilter, employeeFilter, showToast]
    );

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchProjects(currentPage);
        }, 250);
        return () => clearTimeout(timer);
    }, [fetchProjects, currentPage]);

    const handleResetFilters = () => {
        setSearch("");
        setStatusFilter("all");
        setEmployeeFilter("all");
        setCurrentPage(1);
    };

    const handleDeleteProject = async (id, name) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete project "${name || "#" + id}"? Linked tasks will remain unassigned to a project.`
        );
        if (!confirmed) return;

        try {
            await projectService.deleteProject(id);
            showToast("success", "Project deleted successfully.");
            fetchProjects(pagination.current_page);
        } catch (error) {
            console.error("Delete Project Error:", error);
            showToast("error", "Unable to delete project.");
        }
    };

    const hasActiveFilters =
        Boolean(search.trim()) || statusFilter !== "all" || employeeFilter !== "all";

    const selectedEmployeeName = useMemo(() => {
        if (employeeFilter === "all") return "";
        const match = employees.find((emp) => String(emp.id) === String(employeeFilter));
        return match ? match.name : `Employee #${employeeFilter}`;
    }, [employeeFilter, employees]);

    return (
        <div className="task-management-page">
            <div className="um-header-section">
                <div className="task-header-title-row">
                    <div className="task-header-icon-box">
                        <FaProjectDiagram />
                    </div>
                    <div className="um-title-group">
                        <h1>Projects</h1>
                        <p>Create projects, assign team employees, and organize tasks</p>
                    </div>
                </div>

                <div className="um-header-actions">
                    <Link to="/task/create" className="btn-export-outline">
                        <FaTasks /> Assign Task
                    </Link>
                    <Link to="/projects/create" className="btn-primary-action">
                        <FaPlus /> Create Project
                    </Link>
                </div>
            </div>

            <div className="um-content-card">
                <div className="task-table-heading-bar">
                    <div className="task-table-heading-left">
                        <div className="task-table-heading-icon">
                            <FaProjectDiagram />
                        </div>
                        <div className="task-table-heading-text">
                            <h2>
                                Project Directory
                                <span className="task-count-pill">
                                    {pagination.total} {pagination.total === 1 ? "Project" : "Projects"}
                                </span>
                            </h2>
                            <p>
                                {hasActiveFilters
                                    ? "Filtered view of workspace projects and assigned members"
                                    : "Manage active, planned, and completed company projects"}
                            </p>
                        </div>
                    </div>

                    <div className="task-status-tabs" role="tablist" aria-label="Filter projects by status">
                        {STATUS_OPTIONS.map((opt) => (
                            <button
                                key={opt.value}
                                type="button"
                                role="tab"
                                aria-selected={statusFilter === opt.value}
                                className={`task-status-tab ${statusFilter === opt.value ? "active" : ""}`}
                                onClick={() => {
                                    setStatusFilter(opt.value);
                                    setCurrentPage(1);
                                }}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>
                </div>

                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        setCurrentPage(1);
                        fetchProjects(1);
                    }}
                    className="um-toolbar"
                >
                    <div className="search-box-wrapper">
                        <FaSearch className="search-icon" />
                        <input
                            type="text"
                            className="search-input"
                            placeholder="Search by project name, code, or description..."
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setCurrentPage(1);
                            }}
                        />
                        {search && (
                            <button
                                type="button"
                                className="search-clear-btn"
                                onClick={() => {
                                    setSearch("");
                                    setCurrentPage(1);
                                }}
                                aria-label="Clear search"
                            >
                                <FaTimesCircle />
                            </button>
                        )}
                    </div>

                    <div className="filter-controls-group">
                        <select
                            className="filter-select"
                            value={employeeFilter}
                            onChange={(e) => {
                                setEmployeeFilter(e.target.value);
                                setCurrentPage(1);
                            }}
                            aria-label="Filter by assigned employee"
                        >
                            <option value="all">All Employees</option>
                            {employees.map((emp) => (
                                <option key={emp.id} value={emp.id}>
                                    {emp.name}
                                </option>
                            ))}
                        </select>

                        {hasActiveFilters && (
                            <button
                                type="button"
                                className="btn-task-reset"
                                onClick={handleResetFilters}
                                title="Reset all filters"
                            >
                                <FaTimes /> Reset
                            </button>
                        )}

                        <button
                            type="button"
                            className="btn-icon-refresh"
                            onClick={() => fetchProjects(currentPage)}
                            title="Refresh projects"
                            aria-label="Refresh projects"
                        >
                            <FaRedo className={loading ? "spin" : ""} />
                        </button>
                    </div>
                </form>

                {hasActiveFilters && (
                    <div className="task-active-filters">
                        <span className="task-active-filters-label">Active Filters:</span>
                        {search.trim() && (
                            <span className="task-filter-chip">
                                Search: "{search.trim()}"
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearch("");
                                        setCurrentPage(1);
                                    }}
                                    aria-label="Remove search filter"
                                >
                                    <FaTimes />
                                </button>
                            </span>
                        )}
                        {statusFilter !== "all" && (
                            <span className="task-filter-chip">
                                Status: {STATUS_LABELS[statusFilter] || statusFilter}
                                <button
                                    type="button"
                                    onClick={() => {
                                        setStatusFilter("all");
                                        setCurrentPage(1);
                                    }}
                                    aria-label="Remove status filter"
                                >
                                    <FaTimes />
                                </button>
                            </span>
                        )}
                        {employeeFilter !== "all" && (
                            <span className="task-filter-chip">
                                Employee: {selectedEmployeeName}
                                <button
                                    type="button"
                                    onClick={() => {
                                        setEmployeeFilter("all");
                                        setCurrentPage(1);
                                    }}
                                    aria-label="Remove employee filter"
                                >
                                    <FaTimes />
                                </button>
                            </span>
                        )}
                        <button
                            type="button"
                            className="task-clear-filters-link"
                            onClick={handleResetFilters}
                        >
                            Clear all
                        </button>
                    </div>
                )}

                {loading ? (
                    <div className="table-responsive-wrapper">
                        <table className="hrms-table task-table">
                            <thead>
                                <tr>
                                    <th style={{ width: 64 }}>#</th>
                                    <th>Project</th>
                                    <th>Manager</th>
                                    <th>Assigned Team</th>
                                    <th>Tasks</th>
                                    <th>Status</th>
                                    <th>Timeline</th>
                                    <th style={{ width: 130, textAlign: "right" }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {[...Array(5)].map((_, idx) => (
                                    <tr key={idx} className="skeleton-row">
                                        <td><div className="skeleton-line half" style={{ width: 28 }} /></td>
                                        <td><div className="skeleton-line full" style={{ width: 190 }} /></td>
                                        <td><div className="skeleton-line three-quarter" /></td>
                                        <td><div className="skeleton-line three-quarter" /></td>
                                        <td><div className="skeleton-line half" /></td>
                                        <td><div className="skeleton-line half" /></td>
                                        <td><div className="skeleton-line three-quarter" /></td>
                                        <td><div className="skeleton-line three-quarter" style={{ marginLeft: "auto" }} /></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : projects.length === 0 ? (
                    <div className="empty-state-box">
                        <div className="empty-icon">
                            <FaProjectDiagram />
                        </div>
                        <h3>{hasActiveFilters ? "No Matching Projects Found" : "No Projects Yet"}</h3>
                        <p>
                            {hasActiveFilters
                                ? "No projects matched your current search or filter settings."
                                : "Create your first project and assign employees so you can organize tasks under it."}
                        </p>
                        <div style={{ marginTop: 18, display: "flex", justifyContent: "center", gap: 10 }}>
                            {hasActiveFilters ? (
                                <button
                                    type="button"
                                    className="btn-export-outline"
                                    onClick={handleResetFilters}
                                >
                                    <FaTimes /> Reset Filters
                                </button>
                            ) : (
                                <Link to="/projects/create" className="btn-primary-action">
                                    <FaPlus /> Create Project
                                </Link>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="table-responsive-wrapper">
                        <table className="hrms-table task-table">
                            <thead>
                                <tr>
                                    <th style={{ width: 64 }}>#</th>
                                    <th>Project &amp; Code</th>
                                    <th>
                                        <span className="task-th-content">
                                            <FaUserTie /> Manager
                                        </span>
                                    </th>
                                    <th>
                                        <span className="task-th-content">
                                            <FaUsers /> Assigned Employees
                                        </span>
                                    </th>
                                    <th>
                                        <span className="task-th-content">
                                            <FaTasks /> Tasks
                                        </span>
                                    </th>
                                    <th>Status</th>
                                    <th>
                                        <span className="task-th-content">
                                            <FaCalendarAlt /> Timeline
                                        </span>
                                    </th>
                                    <th style={{ width: 130, textAlign: "right" }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {projects.map((project, index) => {
                                    const rowNumber = (pagination.current_page - 1) * perPage + (index + 1);
                                    const team = Array.isArray(project.employees) ? project.employees : [];
                                    const visibleTeam = team.slice(0, 3);
                                    const extraCount = team.length - visibleTeam.length;

                                    return (
                                        <tr key={project.id}>
                                            <td>
                                                <span className="task-row-index">{rowNumber}</span>
                                            </td>
                                            <td>
                                                <div className="task-info-cell">
                                                    <div className="task-title-row">
                                                        <Link to={`/projects/${project.id}`} className="task-title-link">
                                                            {project.name}
                                                        </Link>
                                                        {project.code && (
                                                            <span className="task-project-tag">{project.code}</span>
                                                        )}
                                                    </div>
                                                    {project.description && (
                                                        <div className="task-desc-preview" title={project.description}>
                                                            {project.description}
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                            <td>
                                                {project.manager ? (
                                                    <span style={{ fontWeight: 600, color: "var(--text-main)" }}>
                                                        {project.manager.name}
                                                    </span>
                                                ) : (
                                                    <span className="text-muted">Not assigned</span>
                                                )}
                                            </td>
                                            <td>
                                                {team.length > 0 ? (
                                                    <div className="project-team-cell">
                                                        <div className="project-avatar-stack">
                                                            {visibleTeam.map((member) => (
                                                                <span
                                                                    key={member.id}
                                                                    className="project-avatar-chip"
                                                                    title={member.name}
                                                                >
                                                                    {member.name?.charAt(0).toUpperCase() || "U"}
                                                                </span>
                                                            ))}
                                                            {extraCount > 0 && (
                                                                <span className="project-avatar-chip extra">
                                                                    +{extraCount}
                                                                </span>
                                                            )}
                                                        </div>
                                                        <span className="project-team-count">
                                                            {team.length} {team.length === 1 ? "member" : "members"}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span className="task-unassigned-pill">
                                                        <FaUsers /> No team
                                                    </span>
                                                )}
                                            </td>
                                            <td>
                                                <Link
                                                    to={`/projects/${project.id}`}
                                                    className="task-count-pill"
                                                    style={{ textDecoration: "none" }}
                                                >
                                                    {project.tasks_count ?? 0}{" "}
                                                    {(project.tasks_count ?? 0) === 1 ? "Task" : "Tasks"}
                                                </Link>
                                            </td>
                                            <td>
                                                <span className={`project-status-badge status-${project.status || "active"}`}>
                                                    {STATUS_LABELS[project.status] || project.status}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="task-timeline-cell">
                                                    <div className="task-date-row">
                                                        <span className="task-date-label">Start:</span>
                                                        <span className="task-date-value">
                                                            {formatShortDate(project.start_date)}
                                                        </span>
                                                    </div>
                                                    <div className="task-date-row">
                                                        <span className="task-date-label">End:</span>
                                                        <span className="task-date-value">
                                                            {formatShortDate(project.end_date)}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="action-buttons-group">
                                                    <Link
                                                        to={`/projects/${project.id}`}
                                                        className="action-btn view-btn"
                                                        title="View Project Details"
                                                        aria-label={`View ${project.name}`}
                                                    >
                                                        <FaEye />
                                                    </Link>
                                                    <Link
                                                        to={`/projects/${project.id}/edit`}
                                                        className="action-btn edit-btn"
                                                        title="Edit Project"
                                                        aria-label={`Edit ${project.name}`}
                                                    >
                                                        <FaEdit />
                                                    </Link>
                                                    <button
                                                        type="button"
                                                        className="action-btn delete-btn"
                                                        title="Delete Project"
                                                        aria-label={`Delete ${project.name}`}
                                                        onClick={() => handleDeleteProject(project.id, project.name)}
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
                )}

                <div className="um-pagination-footer">
                    <div className="pagination-info">
                        Showing <strong>{pagination.from || 0}</strong> to{" "}
                        <strong>{pagination.to || 0}</strong> of{" "}
                        <strong>{pagination.total || 0}</strong> projects
                    </div>

                    <div className="pagination-controls-group">
                        <div className="per-page-select-wrapper">
                            <span>Show</span>
                            <select
                                className="per-page-select"
                                value={perPage}
                                onChange={(e) => {
                                    setPerPage(Number(e.target.value));
                                    setCurrentPage(1);
                                }}
                                aria-label="Projects per page"
                            >
                                <option value={5}>5</option>
                                <option value={10}>10</option>
                                <option value={25}>25</option>
                                <option value={50}>50</option>
                            </select>
                        </div>

                        <div className="pagination-buttons">
                            <button
                                type="button"
                                className="page-btn"
                                disabled={pagination.current_page <= 1}
                                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                aria-label="Previous page"
                            >
                                <FaChevronLeft />
                            </button>
                            <span className="page-indicator">
                                Page {pagination.current_page} of {pagination.last_page}
                            </span>
                            <button
                                type="button"
                                className="page-btn"
                                disabled={pagination.current_page >= pagination.last_page}
                                onClick={() =>
                                    setCurrentPage((p) => Math.min(pagination.last_page, p + 1))
                                }
                                aria-label="Next page"
                            >
                                <FaChevronRight />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
