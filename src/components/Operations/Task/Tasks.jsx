

import React, { useEffect, useState, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";

import {
    FaPlus, FaEye, FaEdit, FaTrash, FaSearch, FaUser, FaCalendarAlt, FaTasks, FaClipboardList,
    FaHourglassHalf, FaSyncAlt, FaCheckCircle, FaRedo, FaFileExport, FaTimesCircle, FaTimes,
    FaChevronLeft, FaChevronRight, FaExclamationTriangle, FaClock,
} from "react-icons/fa";
import { useToast } from "../../../contexts/ToastContext";
import taskService from "../../../api/taskService";

const STATUS_OPTIONS = [
    { value: "all", label: "All Tasks" },
    { value: "pending", label: "Pending" },
    { value: "in_progress", label: "In Progress" },
    { value: "completed", label: "Completed" },
];

const PRIORITY_LABELS = {
    high: "High",
    medium: "Medium",
    low: "Low",
};

function parseLocalDate(dateValue) {
    if (!dateValue) return null;
    const str = String(dateValue);
    const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (isoMatch) {
        return new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]));
    }

    const parsed = new Date(str);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
}


function formatShortDate(dateValue) {
    if (!dateValue) return "—";
    const parsed = parseLocalDate(dateValue);
    if (!parsed) return String(dateValue).substring(0, 10);
    return parsed.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

function getDueBadge(task) {
    if (!task?.due_date) return null;
    if (task.status === "completed" ) {
        return { label: "Completed", className: "due-done", icon: FaCheckCircle };
    }

    const today = new Date();
    today.setHours(0,0,0,0);
    const due = parseLocalDate(task.due_date);
    if (!due) return null;
    due.setHours(0 ,0 ,0 ,0);

    const diffDays = Math.ceil(( due.getTime() - today.getTime()) / ( 1000 * 60 * 60 *24 ));
    
    if (diffDays < 0  ) {
        const days = Math.abs(diffDays);
        return { label: `Overdue ${days}d`,
                 className: "due-overdue",
                 icon: FaExclamationTriangle,   
         };
    }

    if (diffDays === 0) {
        return { label: "Due Today", className: "due-today", icon: FaClock};
    }
    if (diffDays <= 2 ) {
        return {
            label: diffDays === 1 ? "Due Tomorrow" : `Due in ${diffDays}d`,
            className: "due-soon",
            icon: FaClock,
        };
    }
     return null;
}



function Tasks() {

    const { showToast } = useToast();
    
        const [tasks, setTasks] = useState([]);
        const [employees, setEmployees] = useState([]);
        const [projects, setProjects] = useState([]);
        const [loading, setLoading] = useState(true);
        const [updatingTaskId, setUpdatingTaskId] = useState(null);
    
        // Search, Filters & Pagination
        const [search, setSearch] = useState("");
        const [statusFilter, setStatusFilter] = useState("all");
        const [priorityFilter, setPriorityFilter] = useState("all");
        const [assignedFilter, setAssignedFilter] = useState("all");
        const [projectFilter, setProjectFilter] = useState("all");
        const [currentPage, setCurrentPage] = useState(1);
        const [perPage, setPerPage] = useState(10);
        const [pagination, setPagination] = useState({
            current_page: 1,
            last_page: 1,
            total: 0,
            from: 0,
            to: 0,
        });
    
        // Load employees & projects for assignment filters
        useEffect(() => {
            let isMounted = true;
            const loadFilterOptions = async () => {
                try {
                    const [empList, projList] = await Promise.all([
                        taskService.getEmployees(),
                        taskService.getProjects(),
                    ]);
                    if (isMounted) {
                        setEmployees(Array.isArray(empList) ? empList : []);
                        setProjects(Array.isArray(projList) ? projList : []);
                    }
                } catch (error) {
                    console.error("Failed to load filter options:", error);
                }
            };
            loadFilterOptions();
            return () => {
                isMounted = false;
            };
        }, []);
    
        // Fetch paginated tasks
        const getTasks = useCallback(
            async (page = currentPage) => {
                try {
                    setLoading(true);
                    const params = {
                        page,
                        per_page: perPage,
                        search: search.trim() || undefined,
                        status: statusFilter !== "all" ? statusFilter : undefined,
                        priority: priorityFilter !== "all" ? priorityFilter : undefined,
                        assigned_to: assignedFilter !== "all" ? assignedFilter : undefined,
                        project_id: projectFilter !== "all" ? projectFilter : undefined,
                    };
    
                    const response = await taskService.getTasks(params);
                    const paginator = response.data && !Array.isArray(response.data) ? response.data : null;
                    const taskList = paginator?.data || (Array.isArray(response.data) ? response.data : []);
                    setTasks(Array.isArray(taskList) ? taskList : []);
    
                    if (paginator) {
                        setPagination({
                            current_page: paginator.current_page || 1,
                            last_page: paginator.last_page || 1,
                            total: paginator.total ?? taskList.length,
                            from: paginator.from ?? (taskList.length > 0 ? 1 : 0),
                            to: paginator.to ?? taskList.length,
                        });
                    } else {
                        setPagination({
                            current_page: 1,
                            last_page: 1,
                            total: taskList.length,
                            from: taskList.length > 0 ? 1 : 0,
                            to: taskList.length,
                        });
                    }
                } catch (error) {
                    console.error("Task API Error:", error);
                    showToast("error", "Unable to load tasks.");
                } finally {
                    setLoading(false);
                }
            },
            [currentPage, perPage, search, statusFilter, priorityFilter, assignedFilter, projectFilter, showToast]
        );
    
        // Debounced reload on filter/search/page change
        useEffect(() => {
            const timer = setTimeout(() => {
                getTasks(currentPage);
            }, 250);
            return () => clearTimeout(timer);
        }, [getTasks, currentPage]);
    
        const handleSearchSubmit = (e) => {
            e.preventDefault();
            setCurrentPage(1);
            getTasks(1);
        };
    
        const handleResetFilters = () => {
            setSearch("");
            setStatusFilter("all");
            setPriorityFilter("all");
            setAssignedFilter("all");
            setProjectFilter("all");
            setCurrentPage(1);
        };
    
        const handleStatusFilterSelect = (value) => {
            setStatusFilter((prev) => (prev === value && value !== "all" ? "all" : value));
            setCurrentPage(1);
        };
    
        // Quick inline status update
         const handleQuickStatusChange = async (task, newStatus) => {
            if (!task || task.status === newStatus || updatingTaskId === task.id ) return;
            try {
                setUpdatingTaskId(task.id);
                const payload = {
                    project_id: task.project_id || null,
                    title: task.title, description: task.description || "", assigned_to: task.assigned_to || null,
                    priority: task.priority || "medium",  status:newStatus,
                    start_date: task.start_date ? String(task.start_date).substring(0,10) : null,
                    due_date: task.due_date ? String(task.due_date).substring(0,10) : null,
                }
                const res = await taskService.updateTask(task.id, payload);
                const updated = res.data || res;
                setTasks((prev) => prev.map((item) => item.id === task.id ? { ...item, ...updated,
                    status: newStatus, assignedUser : updated.assignedUser ||  item.assignedUser,
                    project: updated.project || item.project,
                 }
                  :item
                )
             );
             
             const statusLabels = {
                pending: "Pending",
                in_progress: "In progress",
                completed: "Completed",

             };

             showToast("success", ` Task "${task.title}" moved to ${statusLabels[newStatus] || newStatus } `);

            } catch(error) {

 console.error("Quick Status Update Error:", error);
                showToast("error", "Failed to update task status.");
            } finally {
                setUpdatingTaskId(null);
            }

         };
    
        // Delete Task
        const deleteTask = async (id, title) => {
            const confirmed = window.confirm(
                `Are you sure you want to delete task "${title || "#" + id}"?`
            );
            if (!confirmed) return;
    
            try {
                await taskService.deleteTask(id);
                showToast("success", "Task deleted successfully.");
                getTasks(pagination.current_page);
            } catch (error) {
                console.error("Delete Task Error:", error);
                showToast("error", "Unable to delete task.");
            }
        };
    
        // Export visible tasks to CSV
        const handleExportCSV = () => {
            if (tasks.length === 0) {
                showToast("warning", "No task records available to export.");
                return;
            }
    
            const headers = ["ID", "Project", "Title", "Description", "Assigned To", "Priority", "Status", "Start Date", "Due Date"];
            const rows = tasks.map((t) => [
                t.id,
                `"${(t.project?.name || t.project_name || "No Project").replace(/"/g, '""')}"`,
                `"${(t.title || "").replace(/"/g, '""')}"`,
                `"${(t.description || "").replace(/"/g, '""')}"`,
                `"${(t.assigned_user?.name || "Unassigned").replace(/"/g, '""')}"`,
                t.priority || "",
                t.status || "",
                t.start_date ? String(t.start_date).substring(0, 10) : "",
                t.due_date ? String(t.due_date).substring(0, 10) : "",
            ]);
    
            const csvContent =
                "data:text/csv;charset=utf-8," +
                [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");
            const link = document.createElement("a");
            link.setAttribute("href", encodeURI(csvContent));
            link.setAttribute("download", `hrms_tasks_export_${new Date().toISOString().slice(0, 10)}.csv`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            showToast("info", "Tasks exported to CSV successfully.");
        };
    
        // Summary counts derived from current loaded page
        const pageSummary = useMemo(() => {
            return tasks.reduce(
                (acc, item) => {
                    if (item.status === "pending") acc.pending += 1;
                    else if (item.status === "in_progress") acc.in_progress += 1;
                    else if (item.status === "completed") acc.completed += 1;
                    return acc;
                },
                { pending: 0, in_progress: 0, completed: 0 }
            );
        }, [tasks]);
    
        const hasActiveFilters =
            Boolean(search.trim()) ||
            statusFilter !== "all" ||
            priorityFilter !== "all" ||
            assignedFilter !== "all" ||
            projectFilter !== "all";
    
        const selectedAssigneeName = useMemo(() => {
            if (assignedFilter === "all") return "";
            const match = employees.find((emp) => String(emp.id) === String(assignedFilter));
            return match ? match.name : `Employee #${assignedFilter}`;
        }, [assignedFilter, employees]);

        const selectedProjectName = useMemo(() => {
            if (projectFilter === "all") return "";
            const match = projects.find((proj) => String(proj.id) === String(projectFilter));
            return match ? match.name : `Project #${projectFilter}`;
        }, [projectFilter, projects]);
    
        const pageSubtitleScope = pagination.last_page > 1 ? "On this page" : "In current view";
    
        const statCards = [
            {
                key: "all",
                title: "Total Tasks",
                value: pagination.total,
                subtitle: hasActiveFilters ? "Matching filters" : "All workspace tasks",
                icon: <FaTasks />,
                colorClass: "stat-blue",
            },
            {
                key: "pending",
                title: "Pending",
                value: pageSummary.pending,
                subtitle: pageSubtitleScope,
                icon: <FaHourglassHalf />,
                colorClass: "stat-amber",
            },
            {
                key: "in_progress",
                title: "In Progress",
                value: pageSummary.in_progress,
                subtitle: pageSubtitleScope,
                icon: <FaSyncAlt />,
                colorClass: "stat-indigo",
            },
            {
                key: "completed",
                title: "Completed",
                value: pageSummary.completed,
                subtitle: pageSubtitleScope,
                icon: <FaCheckCircle />,
                colorClass: "stat-green",
            },
        ];



    return (
        <div className="task-management-page">
            <div className="um-header-section" >
                <div className="task-header-title-row">
                    <div className="task-header-icon-box" >
                        <FaTasks />
                    </div>
                    <div className="um-title-group">
                        <h1>Task</h1>
                        <p> Create and assign track employment monitor</p>
                    </div>
                </div>

                <div className="um-header-actions">
                    <button type="button" className="btn-export-outline" onClick={handleExportCSV}
                        title="Export visible tasks to CSV" >
                        <FaFileExport /> Export CSV
                    </button>
                    <Link to="/task/create" className="btn-primary-action">
                        <FaPlus /> Task Create
                    </Link>
                </div>
            </div>

            <div className="stats-grid">
                {statCards.map((card) => {
                    const isActive = statusFilter === card.key && card.key !== "all";
                    return (
                        <div key={card.key} role="button" tabIndex={0}
                            className={`stat-card stat-clickable ${card.colorClass} ${isActive ? "stat-card-active" : ""} `}
                            onClick={() => handleStatusFilterSelect(card.key)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === "") {
                                    e.preventDefault();
                                    handleStatusFilterSelect(card.key);
                                }
                            }}
                            title={card.key === "all"
                                ? "Show all tasks "
                                : `Filter by ${card.title}`
                            } >
                        </div>
                    )
                })
                }

            </div>

            <div className="um-content-card">
                {/* Table Heading Bar */}
                <div className="task-table-heading-bar">
                    <div className="task-table-heading-left">
                        <div className="task-table-heading-icon">
                            <FaClipboardList />
                        </div>
                        <div className="task-table-heading-text">
                            <h2>Task Directory
                                <span className="task-count-pill">
                                    {pagination.total} {pagination.total === 1 ? "Task" : "Tasks"}
                                </span>
                            </h2>
                            <p>
                                {hasActiveFilters
                                    ? "Filtered view of assigned tasks and deadlines"
                                    : "Overview of all active, pending, and completed assignments"}
                            </p>
                        </div>
                    </div>

                    <div className="task-status-tabs" role="tablist" aria-label="Filter tasks by status">
                        {STATUS_OPTIONS.map((opt) => (
                            <button key={opt.value} type="button" role="tab" aria-selected={statusFilter === opt.value}
                                className={`task-status-tab ${statusFilter === opt.value ? "active" : ""}`}
                                onClick={() => { setStatusFilter(opt.value); setCurrentPage(1); }} >
                                {opt.label}
                            </button>
                        ))}
                    </div>
                </div>

                <form onSubmit={handleSearchSubmit} className="um-toolbar" >
                    <div className="search-box=wrapper">
                        <FaSearch className="search-icon" />
                        <input type="text" className="search-input" placeholder="Search by title or des."
                            value={search} onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }} />
                        {search && (
                            <button type="button" className="search-clear-btn"
                                onClick={() => {
                                    setSearch(""); setCurrentPage(1);
                                }} aria-label="Clear search"><FaTimesCircle /></button>
                        )}
                    </div>
                    <div className="filter-controls-group">
                        <select className="filter-select" value={priorityFilter}
                            onChange={(e) => {
                                setPriorityFilter(e.target.value); setCurrentPage(1);
                            }} aria-label="Filter by priority">
                            <option value="all">All Priorities</option>
                            <option value="high">High Priority</option>
                            <option value="medium">Medium Priority</option>
                            <option value="low">Low Priority</option>
                        </select>

                        <select className="filter-select" value={assignedFilter}
                            onChange={(e) => { setAssignedFilter(e.target.value); setCurrentPage(1); }}
                            aria-label="Filter by assigned employee">

                            <option value="all">All Employee</option>
                            {employees.map((emp) => (
                                <option key={emp.id} value={emp.id} > {emp.name} </option>
                            ))}
                        </select>

                        <select className="filter-select" value={projectFilter}
                            onChange={(e) => { setProjectFilter(e.target.value); setCurrentPage(1); }}
                            aria-label="Filter by project">
                            <option value="all">All Projects</option>
                            {projects.map((proj) => (
                                <option key={proj.id} value={proj.id}>{proj.name}</option>
                            ))}
                        </select>
                        {hasActiveFilters && (
                            <button type="button" className="btn-task-reset"
                                onClick={handleResetFilters} title="Reset all filters" >
                                <FaTimes /> Reset
                            </button>
                        )}
                        <button type="button" className="btn-icon-refresh" onClick={() => getTasks(currentPage)}
                            title="Refresh tasks" aria-label="Refresh tasks" >
                            <FaRedo className={loading ? "spin" : ""} />
                        </button>
                    </div>

                </form>
                {/* Active Filter Chips */}
                {hasActiveFilters && (
                    <div className="task-active-filters">
                        <span className="task-active-filters-label">Active Filters:</span>
                        {search.trim() && (<span className="task-filter-chip">
                            Search: "{search.trim()}"
                            <button type="button" onClick={() => {
                                setSearch("");
                                setCurrentPage(1);
                            }} aria-label="Remove search filter" >
                                <FaTimes />
                            </button>
                        </span>
                        )}
                        {statusFilter !== "all" && (
                            <span className="task-filter-chip">
                                Status: {statusFilter.replace("_", " ")}
                                <button type="button" onClick={() => {
                                    setStatusFilter("all"); setCurrentPage(1);
                                }} aria-label="Remove status filter" >
                                    <FaTimes />
                                </button>
                            </span>
                        )}
                        {priorityFilter !== "all" && (
                            <span className="task-filter-chip">
                                Priority: {PRIORITY_LABELS[priorityFilter] || priorityFilter}
                                <button type="button" onClick={() => {
                                    setPriorityFilter("all");
                                    setCurrentPage(1);
                                }} aria-label="Remove priority filter"
                                >
                                    <FaTimes />
                                </button>
                            </span>
                        )}
                        {assignedFilter !== "all" && (
                            <span className="task-filter-chip">
                                Assignee: {selectedAssigneeName}
                                <button type="button" onClick={() => {
                                    setAssignedFilter("all");
                                    setCurrentPage(1);
                                }}
                                    aria-label="Remove assignee filter" >
                                    <FaTimes />
                                </button>
                            </span>
                        )}
                        {projectFilter !== "all" && (
                            <span className="task-filter-chip">
                                Project: {selectedProjectName}
                                <button type="button" onClick={() => {
                                    setProjectFilter("all");
                                    setCurrentPage(1);
                                }}
                                    aria-label="Remove project filter" >
                                    <FaTimes />
                                </button>
                            </span>
                        )}
                        <button type="button" className="task-clear-filters-link" onClick={handleResetFilters}
                        > Clear all</button>
                    </div>
                )}

                {/* Table Content */}
                {loading ? (
                    <div className="table-responsive-wrapper">
                        <table className="hrms-table task-table">
                            <thead>
                                <tr>
                                    <th style={{ width: 64 }}>#</th>
                                    <th>Task &amp; Details</th>
                                    <th>Assigned Employee</th>
                                    <th>Priority</th>
                                    <th>Status</th>
                                    <th>Timeline &amp; Due</th>
                                    <th style={{ width: 130, textAlign: "right" }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {[...Array(6)].map((_, idx) => (
                                    <tr key={idx} className="skeleton-row">
                                        <td>
                                            <div className="skeleton-line half" style={{ width: 28 }} />
                                        </td>
                                        <td>
                                            <div className="skeleton-line full" style={{ width: 210 }} />
                                            <div className="skeleton-line three-quarter" style={{ width: 140 }} />
                                        </td>
                                        <td>
                                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                                <div className="skeleton-avatar" />
                                                <div>
                                                    <div className="skeleton-line three-quarter" />
                                                    <div className="skeleton-line half" />
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="skeleton-line half" style={{ height: 22, borderRadius: 999 }} />
                                        </td>
                                        <td>
                                            <div className="skeleton-line three-quarter" style={{ height: 26, borderRadius: 999 }} />
                                        </td>
                                        <td>
                                            <div className="skeleton-line three-quarter" />
                                            <div className="skeleton-line half" />
                                        </td>
                                        <td>
                                            <div className="skeleton-line three-quarter" style={{ marginLeft: "auto" }} />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : tasks.length === 0 ? (
                    <div className="empty-state-box">
                        <div className="empty-icon">
                            <FaTasks />
                        </div>
                        <h3>{hasActiveFilters ? "No Matching Tasks Found" : "No Tasks Yet"}</h3>
                        <p>
                            {hasActiveFilters
                                ? "No tasks matched your current search or filter settings. Try adjusting or resetting your filters."
                                : "Get started by creating your first workplace task and assigning it to a team member."}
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
                                <Link to="/task/create" className="btn-primary-action">
                                    <FaPlus /> Create Task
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
                                    <th>
                                        <span className="task-th-content">
                                            <FaClipboardList /> Task &amp; Details
                                        </span>
                                    </th>
                                    <th>
                                        <span className="task-th-content">
                                            <FaUser /> Employee
                                        </span>
                                    </th>
                                    <th>Priority</th>
                                    <th>Status</th>
                                    <th>
                                        <span className="task-th-content">
                                            <FaCalendarAlt /> Timeline &amp; Due
                                        </span>
                                    </th>
                                    <th style={{ width: 130, textAlign: "right" }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {tasks.map((task, index) => {
                                    const assignedUser = task.assigned_user;
                                    const dueBadge = getDueBadge(task);
                                    const DueIcon = dueBadge?.icon;
                                    const rowNumber = (pagination.current_page - 1) * perPage + (index + 1);
                                    const priorityKey = task.priority || "medium";
                                    const statusKey = task.status || "pending";

                                    return (
                                        <tr key={task.id}>
                                            <td>
                                                <span className="task-row-index">{rowNumber}</span>
                                            </td>

                                            <td>
                                                <div className="task-info-cell">
                                                    <div className="task-title-row">
                                                        <Link to={`/task/${task.id}`} className="task-title-link">
                                                            {task.title}
                                                        </Link>
                                                        <span className="task-id-tag">#{task.id}</span>
                                                        {(task.project?.name || task.project_name) && (
                                                            task.project?.id ? (
                                                                <Link
                                                                    to={`/projects/${task.project.id}`}
                                                                    className="task-project-tag"
                                                                    style={{ textDecoration: "none" }}
                                                                >
                                                                    {task.project.name}
                                                                </Link>
                                                            ) : (
                                                                <span className="task-project-tag">
                                                                    {task.project?.name || task.project_name}
                                                                </span>
                                                            )
                                                        )}
                                                    </div>
                                                    {task.description && (
                                                        <div className="task-desc-preview" title={task.description}>
                                                            {task.description}
                                                        </div>
                                                    )}
                                                </div>
                                            </td>

                                            <td>
                                                {assignedUser ? (
                                                    <div className="user-profile-cell">
                                                        <div className="user-cell-avatar">
                                                            {assignedUser.avatar_url || assignedUser.avatar ? (
                                                                <img src={assignedUser.avatar_url || assignedUser.avatar}
                                                                    alt={assignedUser.name}
                                                                    className="avatar-img"
                                                                />
                                                            ) : (
                                                                <div className="avatar-placeholder">
                                                                    {assignedUser.name?.charAt(0).toUpperCase() || "U"}
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="user-cell-info">
                                                            <div className="user-cell-name">
                                                                <span>{assignedUser.name}</span>
                                                            </div>
                                                            {/* <div className="user-cell-contact">
                                                                <span>
                                                                    {assignedUser.designation ||
                                                                        assignedUser.department ||
                                                                        assignedUser.email ||
                                                                        "Team Member"}
                                                                </span>
                                                            </div> */}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <span className="task-unassigned-pill">
                                                        <FaUser /> Unassigned
                                                    </span>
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
                                                    className={`task-status-select status-${statusKey}`}
                                                    value={statusKey}
                                                    disabled={updatingTaskId === task.id}
                                                    onChange={(e) => handleQuickStatusChange(task, e.target.value)}
                                                    aria-label={`Change status for ${task.title}`}
                                                >
                                                    <option value="pending">Pending</option>
                                                    <option value="in_progress">In Progress</option>
                                                    <option value="completed">Completed</option>
                                                </select>
                                            </td>

                                            <td>
                                                <div className="task-timeline-cell">
                                                    <div className="task-date-row">
                                                        <span className="task-date-label">Start:</span>
                                                        <span className="task-date-value">
                                                            {formatShortDate(task.start_date)}
                                                        </span>
                                                    </div>
                                                    <div className="task-date-row">
                                                        <span className="task-date-label">Due:</span>
                                                        <span className="task-date-value">
                                                            {formatShortDate(task.due_date)}
                                                        </span>
                                                    </div>
                                                    {dueBadge && (
                                                        <span className={`task-due-pill ${dueBadge.className}`}>
                                                            {DueIcon && <DueIcon />}
                                                            {dueBadge.label}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>

                                            <td>
                                                <div className="action-buttons-group">
                                                    <Link to={`/task/${task.id}`} className="action-btn view-btn"
                                                        title="View Task Details"  aria-label={`View ${task.title}`}  >
                                                        <FaEye />
                                                    </Link>
                                                    <Link to={`/task/${task.id}/edit`} className="action-btn edit-btn"
                                                        title="Edit Task" aria-label={`Edit ${task.title}`}  >
                                                        <FaEdit />
                                                    </Link>
                                                    <button type="button" className="action-btn delete-btn"
                                                        title="Delete Task" aria-label={`Delete ${task.title}`}
                                                        onClick={() => deleteTask(task.id, task.title)}  >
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
                        <strong>{pagination.total || 0}</strong> tasks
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
                                aria-label="Tasks per page"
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
                                    onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                                >
                                    <FaChevronLeft /> Prev
                                </button>

                                {[...Array(pagination.last_page)].map((_, idx) => {
                                    const pageNum = idx + 1;
                                    if (
                                        pageNum === 1 ||
                                        pageNum === pagination.last_page ||
                                        (pageNum >= pagination.current_page - 2 &&
                                            pageNum <= pagination.current_page + 2)
                                    ) {
                                        return (
                                            <button
                                                key={pageNum}
                                                type="button"
                                                className={`page-btn ${pagination.current_page === pageNum ? "active" : ""
                                                    }`}
                                                onClick={() => setCurrentPage(pageNum)}
                                            >
                                                {pageNum}
                                            </button>
                                        );
                                    }
                                    if (
                                        (pageNum === pagination.current_page - 3 && pageNum > 1) ||
                                        (pageNum === pagination.current_page + 3 &&
                                            pageNum < pagination.last_page)
                                    ) {
                                        return (
                                            <span key={pageNum} className="page-ellipsis">
                                                &hellip;
                                            </span>
                                        );
                                    }
                                    return null;
                                })}

                                <button
                                    type="button"
                                    className="page-btn nav-btn"
                                    disabled={pagination.current_page >= pagination.last_page || loading}
                                    onClick={() =>
                                        setCurrentPage((p) => Math.min(p + 1, pagination.last_page))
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
    )
}

export default Tasks
