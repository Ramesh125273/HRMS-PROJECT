import React, { useEffect, useState, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import {
    FaPlus,
    FaEye,
    FaEdit,
    FaTrash,
    FaSearch,
    FaUser,
    FaTicketAlt,
    FaProjectDiagram,
    FaTasks,
    FaClock,
    FaSyncAlt,
    FaCheckCircle,
    FaLock,
    FaRedo,
    FaFileExport,
    FaTimesCircle,
    FaTimes,
    FaChevronLeft,
    FaChevronRight,
} from "react-icons/fa";
import { useToast } from "../../contexts/ToastContext";
import tokenService from "../../api/tokenService";

const STATUS_OPTIONS = [
    { value: "all", label: "All Tokens" },
    { value: "open", label: "Open" },
    { value: "in_progress", label: "In Progress" },
    { value: "resolved", label: "Resolved" },
    { value: "closed", label: "Closed" },
];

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

const STATUS_LABELS = {
    open: "Open",
    in_progress: "In Progress",
    resolved: "Resolved",
    closed: "Closed",
};

function formatShortDate(dateValue) {
    if (!dateValue) return "—";
    const parsed = new Date(dateValue);
    if (Number.isNaN(parsed.getTime())) return String(dateValue).substring(0, 10);
    return parsed.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

export default function Tokens() {
    const { showToast } = useToast();

    const [tokens, setTokens] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [projects, setProjects] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updatingTokenId, setUpdatingTokenId] = useState(null);

    const [summary, setSummary] = useState({
        total: 0,
        open: 0,
        in_progress: 0,
        resolved: 0,
        closed: 0,
    });

    // Search, Filters & Pagination
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [priorityFilter, setPriorityFilter] = useState("all");
    const [creatorFilter, setCreatorFilter] = useState("all");
    const [projectFilter, setProjectFilter] = useState("all");
    const [taskFilter, setTaskFilter] = useState("all");
    const [currentPage, setCurrentPage] = useState(1);
    const [perPage, setPerPage] = useState(10);
    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        total: 0,
        from: 0,
        to: 0,
    });

    // Load employees, projects, and tasks for dropdown filters
    useEffect(() => {
        let isMounted = true;
        const loadFilterOptions = async () => {
            try {
                const [empList, projList, taskList] = await Promise.all([
                    tokenService.getEmployees(),
                    tokenService.getProjects(),
                    tokenService.getTasks(),
                ]);
                if (isMounted) {
                    setEmployees(Array.isArray(empList) ? empList : []);
                    setProjects(Array.isArray(projList) ? projList : []);
                    setTasks(Array.isArray(taskList) ? taskList : []);
                }
            } catch (error) {
                console.error("Failed to load token filter options:", error);
            }
        };
        loadFilterOptions();
        return () => {
            isMounted = false;
        };
    }, []);

    // Tasks filtered by selected project for the Task filter dropdown
    const filteredTaskOptions = useMemo(() => {
        if (projectFilter === "all") return tasks;
        return tasks.filter((t) => String(t.project_id) === String(projectFilter));
    }, [tasks, projectFilter]);

    // Fetch paginated tokens
    const fetchTokens = useCallback(
        async (page = currentPage) => {
            try {
                setLoading(true);
                const params = {
                    page,
                    per_page: perPage,
                    search: search.trim() || undefined,
                    status: statusFilter !== "all" ? statusFilter : undefined,
                    priority: priorityFilter !== "all" ? priorityFilter : undefined,
                    created_by: creatorFilter !== "all" ? creatorFilter : undefined,
                    project_id: projectFilter !== "all" ? projectFilter : undefined,
                    task_id: taskFilter !== "all" ? taskFilter : undefined,
                };

                const response = await tokenService.getTokens(params);
                const paginator =
                    response.data && !Array.isArray(response.data) ? response.data : null;
                const list = paginator?.data || (Array.isArray(response.data) ? response.data : []);
                setTokens(Array.isArray(list) ? list : []);

                if (response.summary) {
                    setSummary(response.summary);
                }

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
                console.error("Token API Error:", error);
                showToast("error", "Unable to load tokens.");
            } finally {
                setLoading(false);
            }
        },
        [currentPage, perPage, search, statusFilter, priorityFilter, creatorFilter, projectFilter, taskFilter, showToast]
    );

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchTokens(currentPage);
        }, 250);
        return () => clearTimeout(timer);
    }, [fetchTokens, currentPage]);

    const handleResetFilters = () => {
        setSearch("");
        setStatusFilter("all");
        setPriorityFilter("all");
        setCreatorFilter("all");
        setProjectFilter("all");
        setTaskFilter("all");
        setCurrentPage(1);
    };

    const handleStatusFilterSelect = (value) => {
        setStatusFilter((prev) => (prev === value && value !== "all" ? "all" : value));
        setCurrentPage(1);
    };

    const handleQuickStatusChange = async (token, newStatus) => {
        if (!token || token.status === newStatus || updatingTokenId === token.id) return;

        try {
            setUpdatingTokenId(token.id);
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

            setTokens((prev) =>
                prev.map((item) => (item.id === token.id ? { ...item, ...updated, status: newStatus } : item))
            );
            showToast(
                "success",
                `Token ${token.token_number || "#" + token.id} moved to ${STATUS_LABELS[newStatus] || newStatus}.`
            );
            fetchTokens(currentPage);
        } catch (error) {
            console.error("Quick status update error:", error);
            showToast("error", "Failed to update token status.");
        } finally {
            setUpdatingTokenId(null);
        }
    };

    const handleDeleteToken = async (id, label) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete token "${label || "#" + id}"?`
        );
        if (!confirmed) return;

        try {
            await tokenService.deleteToken(id);
            showToast("success", "Token deleted successfully.");
            fetchTokens(pagination.current_page);
        } catch (error) {
            console.error("Delete Token Error:", error);
            showToast("error", "Unable to delete token.");
        }
    };

    const handleExportCSV = () => {
        if (tokens.length === 0) {
            showToast("warning", "No token records available to export.");
            return;
        }

        const headers = [
            "Token Number",
            "Title",
            "Category",
            "Created By Employee",
            "Assigned Project",
            "Related Task",
            "Assigned To",
            "Priority",
            "Status",
            "Created Date",
        ];

        const rows = tokens.map((t) => [
            `"${(t.token_number || `#${t.id}`).replace(/"/g, '""')}"`,
            `"${(t.title || "").replace(/"/g, '""')}"`,
            CATEGORY_LABELS[t.category] || t.category || "Support",
            `"${(t.creator?.name || "Unknown").replace(/"/g, '""')}"`,
            `"${(t.project?.name || "No Project").replace(/"/g, '""')}"`,
            `"${(t.task?.title || "No Task").replace(/"/g, '""')}"`,
            `"${(t.assigned_user?.name || "Unassigned").replace(/"/g, '""')}"`,
            t.priority || "",
            t.status || "",
            t.created_at ? String(t.created_at).substring(0, 10) : "",
        ]);

        const csvContent =
            "data:text/csv;charset=utf-8," +
            [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");
        const link = document.createElement("a");
        link.setAttribute("href", encodeURI(csvContent));
        link.setAttribute("download", `hrms_tokens_export_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showToast("info", "Tokens exported to CSV successfully.");
    };

    const hasActiveFilters =
        Boolean(search.trim()) ||
        statusFilter !== "all" ||
        priorityFilter !== "all" ||
        creatorFilter !== "all" ||
        projectFilter !== "all" ||
        taskFilter !== "all";

    const selectedCreatorName = useMemo(() => {
        if (creatorFilter === "all") return "";
        const match = employees.find((emp) => String(emp.id) === String(creatorFilter));
        return match ? match.name : `Employee #${creatorFilter}`;
    }, [creatorFilter, employees]);

    const selectedProjectName = useMemo(() => {
        if (projectFilter === "all") return "";
        const match = projects.find((proj) => String(proj.id) === String(projectFilter));
        return match ? match.name : `Project #${projectFilter}`;
    }, [projectFilter, projects]);

    const selectedTaskTitle = useMemo(() => {
        if (taskFilter === "all") return "";
        const match = tasks.find((t) => String(t.id) === String(taskFilter));
        return match ? match.title : `Task #${taskFilter}`;
    }, [taskFilter, tasks]);

    const statCards = [
        {
            key: "all",
            title: "Total Tokens",
            value: summary.total ?? pagination.total,
            subtitle: "All raised tokens",
            icon: <FaTicketAlt />,
            colorClass: "stat-blue",
        },
        {
            key: "open",
            title: "Open",
            value: summary.open ?? 0,
            subtitle: "Awaiting action",
            icon: <FaClock />,
            colorClass: "stat-amber",
        },
        {
            key: "in_progress",
            title: "In Progress",
            value: summary.in_progress ?? 0,
            subtitle: "Currently being handled",
            icon: <FaSyncAlt />,
            colorClass: "stat-indigo",
        },
        {
            key: "resolved",
            title: "Resolved",
            value: (summary.resolved ?? 0) + (summary.closed ?? 0),
            subtitle: `${summary.resolved ?? 0} resolved, ${summary.closed ?? 0} closed`,
            icon: <FaCheckCircle />,
            colorClass: "stat-green",
        },
    ];

    return (
        <div className="task-management-page">
            <div className="um-header-section">
                <div className="task-header-title-row">
                    <div className="task-header-icon-box">
                        <FaTicketAlt />
                    </div>
                    <div className="um-title-group">
                        <h1>Tokens</h1>
                        <p>Track which employee created each token, its assigned project, and the related task</p>
                    </div>
                </div>

                <div className="um-header-actions">
                    <button
                        type="button"
                        className="btn-export-outline"
                        onClick={handleExportCSV}
                        title="Export visible tokens to CSV"
                    >
                        <FaFileExport /> Export CSV
                    </button>
                    <Link to="/tokens/create" className="btn-primary-action">
                        <FaPlus /> Create Token
                    </Link>
                </div>
            </div>

            {/* Summary KPI Cards */}
            <div className="stats-grid" style={{ marginBottom: 22 }}>
                {statCards.map((card) => {
                    const isActive = statusFilter === card.key && card.key !== "all";
                    return (
                        <div
                            key={card.key}
                            role="button"
                            tabIndex={0}
                            className={`stat-card stat-clickable ${card.colorClass} ${isActive ? "stat-card-active" : ""}`}
                            onClick={() => handleStatusFilterSelect(card.key)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                    e.preventDefault();
                                    handleStatusFilterSelect(card.key);
                                }
                            }}
                            title={card.key === "all" ? "Show all tokens" : `Filter by ${card.title}`}
                        >
                            <div className="stat-card-top">
                                <div className="stat-icon-container">{card.icon}</div>
                                <span className="stat-subtitle">{card.subtitle}</span>
                            </div>
                            <div className="stat-card-body">
                                <div className="stat-value">
                                    {loading ? <span className="stat-skeleton" /> : card.value}
                                </div>
                                <h4 className="stat-title">{card.title}</h4>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="um-content-card">
                {/* Table Heading Bar */}
                <div className="task-table-heading-bar">
                    <div className="task-table-heading-left">
                        <div className="task-table-heading-icon">
                            <FaTicketAlt />
                        </div>
                        <div className="task-table-heading-text">
                            <h2>
                                Token Directory
                                <span className="task-count-pill">
                                    {pagination.total} {pagination.total === 1 ? "Token" : "Tokens"}
                                </span>
                            </h2>
                            <p>
                                {hasActiveFilters
                                    ? "Filtered view of employee tokens, projects, and tasks"
                                    : "Complete record of employee-created tokens linked to projects and tasks"}
                            </p>
                        </div>
                    </div>

                    <div className="task-status-tabs" role="tablist" aria-label="Filter tokens by status">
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

                {/* Search & Filters */}
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        setCurrentPage(1);
                        fetchTokens(1);
                    }}
                    className="um-toolbar"
                >
                    <div className="search-box-wrapper">
                        <FaSearch className="search-icon" />
                        <input type="text" className="search-input" placeholder="Search by token #, title, employee, project, or task..."
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setCurrentPage(1);
                            }}
                        />
                        {search && (
                            <button type="button" className="search-clear-btn"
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


                </form>

                {/* Active Filter Chips */}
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
                        {creatorFilter !== "all" && (
                            <span className="task-filter-chip">
                                Created By: {selectedCreatorName}
                                <button
                                    type="button"
                                    onClick={() => {
                                        setCreatorFilter("all");
                                        setCurrentPage(1);
                                    }}
                                    aria-label="Remove creator filter"
                                >
                                    <FaTimes />
                                </button>
                            </span>
                        )}
                        {projectFilter !== "all" && (
                            <span className="task-filter-chip">
                                Project: {selectedProjectName}
                                <button
                                    type="button"
                                    onClick={() => {
                                        setProjectFilter("all");
                                        setCurrentPage(1);
                                    }}
                                    aria-label="Remove project filter"
                                >
                                    <FaTimes />
                                </button>
                            </span>
                        )}
                        {taskFilter !== "all" && (
                            <span className="task-filter-chip">
                                Task: {selectedTaskTitle}
                                <button
                                    type="button"
                                    onClick={() => {
                                        setTaskFilter("all");
                                        setCurrentPage(1);
                                    }}
                                    aria-label="Remove task filter"
                                >
                                    <FaTimes />
                                </button>
                            </span>
                        )}
                        {priorityFilter !== "all" && (
                            <span className="task-filter-chip">
                                Priority: {PRIORITY_LABELS[priorityFilter] || priorityFilter}
                                <button
                                    type="button"
                                    onClick={() => {
                                        setPriorityFilter("all");
                                        setCurrentPage(1);
                                    }}
                                    aria-label="Remove priority filter"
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

                {/* Table Content */}
                {loading ? (
                    <div className="table-responsive-wrapper">
                        <table className="hrms-table task-table">
                            <thead>
                                <tr>
                                    <th style={{ width: 60 }}>#</th>
                                    <th>Token &amp; Details</th>
                                    <th>Created By (Employee)</th>
                                    <th>Assigned Project</th>
                                    <th>About Task</th>
                                    <th>Priority</th>
                                    <th>Status</th>
                                    <th style={{ width: 130, textAlign: "right" }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {[...Array(5)].map((_, idx) => (
                                    <tr key={idx} className="skeleton-row">
                                        <td><div className="skeleton-line half" style={{ width: 28 }} /></td>
                                        <td>
                                            <div className="skeleton-line full" style={{ width: 200 }} />
                                            <div className="skeleton-line three-quarter" style={{ width: 130 }} />
                                        </td>
                                        <td><div className="skeleton-line three-quarter" /></td>
                                        <td><div className="skeleton-line three-quarter" /></td>
                                        <td><div className="skeleton-line three-quarter" /></td>
                                        <td><div className="skeleton-line half" /></td>
                                        <td><div className="skeleton-line half" /></td>
                                        <td><div className="skeleton-line three-quarter" style={{ marginLeft: "auto" }} /></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : tokens.length === 0 ? (
                    <div className="empty-state-box">
                        <div className="empty-icon">
                            <FaTicketAlt />
                        </div>
                        <h3>{hasActiveFilters ? "No Matching Tokens Found" : "No Tokens Yet"}</h3>
                        <p>
                            {hasActiveFilters
                                ? "No tokens matched your current search or filter settings."
                                : "Create a token to track an employee request, assign it to a project, and link it to a specific task."}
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
                                <Link to="/tokens/create" className="btn-primary-action">
                                    <FaPlus /> Create Token
                                </Link>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="table-responsive-wrapper">
                        <table className="hrms-table task-table">
                            <thead>
                                <tr>
                                    <th style={{ width: 60 }}>#</th>
                                    <th>
                                        <span className="task-th-content">
                                            <FaTicketAlt /> Token &amp; Details
                                        </span>
                                    </th>
                                    <th>
                                        <span className="task-th-content">
                                            <FaUser /> Created By
                                        </span>
                                    </th>
                                    <th>
                                        <span className="task-th-content">
                                            <FaProjectDiagram /> Project
                                        </span>
                                    </th>
                                    <th>
                                        <span className="task-th-content">
                                            <FaTasks /> About Task
                                        </span>
                                    </th>
                                    <th>Priority</th>
                                    <th>Status</th>
                                    <th style={{ width: 130, textAlign: "right" }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {tokens.map((token, index) => {
                                    const rowNumber = (pagination.current_page - 1) * perPage + (index + 1);
                                    const creator = token.creator;
                                    const priorityKey = token.priority || "medium";
                                    const statusKey = token.status || "open";
                                    const tokenCode = token.token_number || `TKN-${String(token.id).padStart(4, "0")}`;

                                    return (
                                        <tr key={token.id}>
                                            <td>
                                                <span className="task-row-index">{rowNumber}</span>
                                            </td>

                                            <td>
                                                <div className="task-info-cell">
                                                    <div className="task-title-row">
                                                        <Link to={`/tokens/${token.id}`} className="token-code-badge">
                                                            {tokenCode}
                                                        </Link>
                                                        <Link to={`/tokens/${token.id}`} className="task-title-link">
                                                            {token.title}
                                                        </Link>
                                                    </div>
                                                    <div className="task-title-row" style={{ marginTop: 2 }}>
                                                        <span className="token-category-pill">
                                                            {CATEGORY_LABELS[token.category] || token.category || "Support"}
                                                        </span>
                                                        <span style={{ fontSize: 11.5, color: "var(--text-subtle)" }}>
                                                            {formatShortDate(token.created_at)}
                                                        </span>
                                                        {token.assigned_user && (
                                                            <span style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
                                                                &bull; Handler: <strong>{token.assigned_user.name}</strong>
                                                            </span>
                                                        )}
                                                    </div>
                                                    {token.description && (
                                                        <div className="task-desc-preview" title={token.description}>
                                                            {token.description}
                                                        </div>
                                                    )}
                                                </div>
                                            </td>

                                            <td>
                                                {creator ? (
                                                    <div className="user-profile-cell">
                                                        <div className="user-cell-avatar">
                                                            {creator.avatar_url || creator.avatar ? (
                                                                <img
                                                                    src={creator.avatar_url || creator.avatar}
                                                                    alt={creator.name}
                                                                    className="avatar-img"
                                                                />
                                                            ) : (
                                                                <div className="avatar-placeholder">
                                                                    {creator.name?.charAt(0).toUpperCase() || "U"}
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="user-cell-info">
                                                            <div className="user-cell-name">
                                                                <span>{creator.name}</span>
                                                            </div>
                                                            <div className="user-cell-contact">
                                                                <span>
                                                                    {creator.designation || creator.department || creator.email}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <span className="task-unassigned-pill">
                                                        <FaUser /> Unknown
                                                    </span>
                                                )}
                                            </td>

                                            <td>
                                                {token.project ? (
                                                    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                                                        <Link
                                                            to={`/projects/${token.project.id}`}
                                                            className="task-project-tag"
                                                            style={{ width: "fit-content", textDecoration: "none" }}
                                                        >
                                                            {token.project.name}
                                                        </Link>
                                                        {token.project.code && (
                                                            <span style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
                                                                Code: {token.project.code}
                                                            </span>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <span className="task-unassigned-pill">No Project</span>
                                                )}
                                            </td>

                                            <td>
                                                {token.task ? (
                                                    <div style={{ display: "flex", flexDirection: "column", gap: 3, maxWidth: 220 }}>
                                                        <Link
                                                            to={`/task/${token.task.id}`}
                                                            className="task-title-link"
                                                            style={{ fontSize: 13 }}
                                                        >
                                                            #{token.task.id} {token.task.title}
                                                        </Link>
                                                        <span style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
                                                            Status: {(token.task.status || "pending").replace("_", " ")}
                                                            {token.task.assigned_user?.name
                                                                ? ` • ${token.task.assigned_user.name}`
                                                                : ""}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span className="task-unassigned-pill">General / No Task</span>
                                                )}
                                            </td>

                                            <td>
                                                <span className={`task-priority-badge priority-${priorityKey}`}>
                                                    <span className="priority-dot" />
                                                    {PRIORITY_LABELS[priorityKey] || priorityKey}
                                                </span>
                                            </td>

                                            <td>
                                                <select
                                                    className={`token-status-select status-${statusKey}`}
                                                    value={statusKey}
                                                    disabled={updatingTokenId === token.id}
                                                    onChange={(e) => handleQuickStatusChange(token, e.target.value)}
                                                    aria-label={`Change status for ${tokenCode}`}
                                                >
                                                    <option value="open">Open</option>
                                                    <option value="in_progress">In Progress</option>
                                                    <option value="resolved">Resolved</option>
                                                    <option value="closed">Closed</option>
                                                </select>
                                            </td>

                                            <td>
                                                <div className="action-buttons-group">
                                                    <Link
                                                        to={`/tokens/${token.id}`}
                                                        className="action-btn view-btn"
                                                        title="View Token Details"
                                                        aria-label={`View ${tokenCode}`}
                                                    >
                                                        <FaEye />
                                                    </Link>
                                                    <Link
                                                        to={`/tokens/${token.id}/edit`}
                                                        className="action-btn edit-btn"
                                                        title="Edit Token"
                                                        aria-label={`Edit ${tokenCode}`}
                                                    >
                                                        <FaEdit />
                                                    </Link>
                                                    <button
                                                        type="button"
                                                        className="action-btn delete-btn"
                                                        title="Delete Token"
                                                        aria-label={`Delete ${tokenCode}`}
                                                        onClick={() => handleDeleteToken(token.id, tokenCode)}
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

                {/* Pagination Footer */}
                <div className="um-pagination-footer">
                    <div className="pagination-info">
                        Showing <strong>{pagination.from || 0}</strong> to{" "}
                        <strong>{pagination.to || 0}</strong> of{" "}
                        <strong>{pagination.total || 0}</strong> tokens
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
                                aria-label="Tokens per page"
                            >
                                <option value={5}>5</option>
                                <option value={10}>10</option>
                                <option value={25}>25</option>
                                <option value={50}>50</option>
                            </select>
                            <span>per page</span>
                        </div>

                        {pagination.last_page > 1 && (
                            <div className="pagination-buttons">
                                <button
                                    type="button"
                                    className="page-btn nav-btn"
                                    disabled={pagination.current_page <= 1 || loading}
                                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                >
                                    <FaChevronLeft /> Prev
                                </button>
                                <span className="page-indicator">
                                    Page {pagination.current_page} of {pagination.last_page}
                                </span>
                                <button
                                    type="button"
                                    className="page-btn nav-btn"
                                    disabled={pagination.current_page >= pagination.last_page || loading}
                                    onClick={() =>
                                        setCurrentPage((p) => Math.min(pagination.last_page, p + 1))
                                    }
                                >
                                    Next <FaChevronRight />
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
