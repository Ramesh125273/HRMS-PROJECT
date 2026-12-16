import React, { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
    FaArrowLeft,
    FaEdit,
    FaTrash,
    FaUser,
    FaCalendarAlt,
    FaClock,
    FaClipboardCheck,
    FaClipboardList,
    FaSpinner,
    FaInfoCircle,
    FaCheckCircle,
    FaHourglassHalf,
    FaSyncAlt,
    FaExclamationTriangle,
    FaEnvelope,
    FaTicketAlt,
    FaPlus,
} from "react-icons/fa";
import taskService from "../../../api/taskService";
import { useToast } from "../../../contexts/ToastContext";

export default function TaskDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { showToast } = useToast();

    const [task, setTask] = useState(null);
    const [loading, setLoading] = useState(true);
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        let isMounted = true;

        const getTask = async () => {
            try {
                setLoading(true);
                const response = await taskService.getTaskById(id);
                const data = response.data || response;
                if (isMounted) {
                    setTask(data);
                }
            } catch (error) {
                console.error("Fetch Task Error:", error);
                showToast("error", "Failed to load task details");
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        if (id) {
            getTask();
        }

        return () => {
            isMounted = false;
        };
    }, [id, showToast]);

    // Handle Quick Status Change
    const handleQuickStatusChange = async (newStatus) => {
        if (!task || task.status === newStatus || updatingStatus) return;

        try {
            setUpdatingStatus(true);
            const payload = {
                project_id: task.project_id || null,
                title: task.title,
                description: task.description || "",
                assigned_to: task.assigned_to || null,
                priority: task.priority || "medium",
                status: newStatus,
                start_date: task.start_date ? task.start_date.substring(0, 10) : null,
                due_date: task.due_date ? task.due_date.substring(0, 10) : null,
            };

            const response = await taskService.updateTask(task.id, payload);
            const updated = response.data || response;

            setTask((prev) => ({
                ...prev,
                ...updated,
                status: newStatus,
                assigned_user: updated.assigned_user || prev.assigned_user,
                project: updated.project || prev.project,
            }));

            const statusLabels = {
                pending: "Pending",
                in_progress: "In Progress",
                completed: "Completed",
            };
            showToast("success", `Task marked as ${statusLabels[newStatus] || newStatus}`);
        } catch (error) {
            console.error("Status update error:", error);
            showToast("error", "Failed to update task status");
        } finally {
            setUpdatingStatus(false);
        }
    };

    // Handle Delete
    const handleDelete = async () => {
        const confirmed = window.confirm(`Are you sure you want to delete task "${task.title}"?`);
        if (!confirmed) return;

        try {
            setDeleting(true);
            await taskService.deleteTask(task.id);
            showToast("success", "Task deleted successfully");
            navigate("/task");
        } catch (error) {
            console.error("Delete Task Error:", error);
            showToast("error", "Failed to delete task");
            setDeleting(false);
        }
    };

    // Calculate urgency / due badge
    const getDueInfo = () => {
        if (!task || !task.due_date) return null;
        if (task.status === "completed") {
            return { label: "Completed on schedule", bg: "bg-success-subtle text-success border-success" };
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const due = new Date(task.due_date);
        due.setHours(0, 0, 0, 0);

        const diffTime = due.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays < 0) {
            const overdueDays = Math.abs(diffDays);
            return {
                label: `Overdue by ${overdueDays} day${overdueDays > 1 ? "s" : ""}`,
                bg: "bg-danger text-white",
                isOverdue: true,
            };
        } else if (diffDays === 0) {
            return { label: "Due Today", bg: "bg-warning text-dark fw-bold", isOverdue: false };
        } else if (diffDays === 1) {
            return { label: "Due Tomorrow", bg: "bg-info-subtle text-info border", isOverdue: false };
        } else {
            return { label: `Due in ${diffDays} days`, bg: "bg-light text-dark border", isOverdue: false };
        }
    };

    if (loading) {
        return (
            <div className="container-fluid p-5 text-center">
                <FaSpinner className="fa-spin text-primary me-2" size={28} />
                <span className="text-muted fs-5">Loading task details...</span>
            </div>
        );
    }

    if (!task) {
        return (
            <div className="container-fluid p-5 text-center">
                <FaInfoCircle className="text-muted mb-3" size={48} />
                <h4 className="fw-bold">Task Not Found</h4>
                <p className="text-muted">
                    The requested task could not be located or may have been deleted.
                </p>
                <Link to="/task" className="btn btn-primary mt-2">
                    <FaArrowLeft className="me-2" />
                    Back to Tasks
                </Link>
            </div>
        );
    }

    const assignedUser = task.assigned_user;
    const taskTokens = Array.isArray(task.tokens) ? task.tokens : [];
    const dueInfo = getDueInfo();

    // Stepper config
    const steps = [
        { key: "pending", label: "Pending", icon: FaHourglassHalf, color: "secondary" },
        { key: "in_progress", label: "In Progress", icon: FaSyncAlt, color: "primary" },
        { key: "completed", label: "Completed", icon: FaCheckCircle, color: "success" },
    ];
    const currentStepIndex = steps.findIndex((s) => s.key === task.status);

    return (
        <div className="container-fluid p-4">
            {/* Header */}
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                        <Link to="/task" className="btn btn-sm btn-outline-secondary p-1 px-2 me-1" title="Back">
                            <FaArrowLeft />
                        </Link>
                        <h2 className="fw-bold mb-0 d-flex align-items-center gap-2">
                            <FaClipboardCheck className="text-primary" /> Task #{task.id}
                        </h2>
                        {/* Priority Badge */}
                        <span
                            className={`badge ms-2 ${
                                task.priority === "high"
                                    ? "bg-danger"
                                    : task.priority === "medium"
                                    ? "bg-warning text-dark"
                                    : "bg-success"
                            }`}
                        >
                            {task.priority === "high" && "🔴 "}
                            {task.priority === "medium" && "🟡 "}
                            {task.priority === "low" && "🟢 "}
                            {task.priority?.toUpperCase()} PRIORITY
                        </span>
                        {/* Status Badge */}
                        <span
                            className={`badge ${
                                task.status === "completed"
                                    ? "bg-success"
                                    : task.status === "in_progress"
                                    ? "bg-primary"
                                    : "bg-secondary"
                            }`}
                        >
                            {task.status === "completed" && "✅ "}
                            {task.status === "in_progress" && "🔄 "}
                            {task.status === "pending" && "⏳ "}
                            {task.status ? task.status.replace("_", " ").toUpperCase() : "PENDING"}
                        </span>
                    </div>
                    <p className="text-muted mb-0 small ps-4 ms-3">
                        Created on {task.created_at ? new Date(task.created_at).toLocaleDateString() : "N/A"}
                    </p>
                </div>

                <div className="d-flex gap-2">
                    <Link to="/task" className="btn btn-outline-secondary">
                        <FaArrowLeft className="me-2" />
                        Back to Tasks
                    </Link>
                    <Link
                        to={`/tokens/create?${task.project_id ? `project_id=${task.project_id}&` : ""}task_id=${task.id}`}
                        className="btn btn-primary"
                    >
                        <FaTicketAlt className="me-2" />
                        Raise Token
                    </Link>
                    <Link to={`/task/${task.id}/edit`} className="btn btn-warning text-dark">
                        <FaEdit className="me-2" />
                        Edit Task
                    </Link>
                    <button
                        type="button"
                        className="btn btn-outline-danger"
                        onClick={handleDelete}
                        disabled={deleting}
                    >
                        {deleting ? (
                            <FaSpinner className="fa-spin" />
                        ) : (
                            <>
                                <FaTrash className="me-2" />
                                Delete
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Status Progress & Quick Actions Card */}
            <div className="card shadow-sm border-0 mb-4">
                <div className="card-body p-4">
                    <div className="row align-items-center g-3">
                        <div className="col-lg-7">
                            <label className="text-muted small fw-bold mb-3 d-block text-uppercase">
                                Workflow Status Progress
                            </label>
                            <div className="d-flex align-items-center position-relative">
                                {steps.map((step, idx) => {
                                    const IconComponent = step.icon;
                                    const isActive = idx <= currentStepIndex;
                                    const isCurrent = step.key === task.status;

                                    return (
                                        <React.Fragment key={step.key}>
                                            <div className="d-flex flex-column align-items-center text-center position-relative z-1">
                                                <div
                                                    className={`rounded-circle d-flex align-items-center justify-content-center text-white shadow-sm transition-all ${
                                                        isActive ? `bg-${step.color}` : "bg-light text-muted border"
                                                    }`}
                                                    style={{
                                                        width: 42,
                                                        height: 42,
                                                        fontSize: 18,
                                                        color: isActive ? "#fff" : "#6c757d",
                                                    }}
                                                >
                                                    <IconComponent />
                                                </div>
                                                <span
                                                    className={`small mt-2 ${
                                                        isCurrent ? "fw-bold text-dark" : isActive ? "text-secondary" : "text-muted"
                                                    }`}
                                                >
                                                    {step.label}
                                                </span>
                                            </div>

                                            {idx < steps.length - 1 && (
                                                <div
                                                    className={`flex-grow-1 mx-2 ${
                                                        idx < currentStepIndex ? "bg-primary" : "bg-secondary-subtle"
                                                    }`}
                                                    style={{ height: 4, marginTop: -20 }}
                                                />
                                            )}
                                        </React.Fragment>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Quick Status Buttons */}
                        <div className="col-lg-5 text-lg-end border-start-lg pt-3 pt-lg-0">
                            <label className="text-muted small fw-bold mb-2 d-block text-uppercase text-lg-end">
                                Quick Status Action
                            </label>
                            <div className="btn-group btn-group-sm flex-wrap">
                                <button
                                    type="button"
                                    className={`btn ${
                                        task.status === "pending"
                                            ? "btn-secondary text-white"
                                            : "btn-outline-secondary"
                                    }`}
                                    onClick={() => handleQuickStatusChange("pending")}
                                    disabled={updatingStatus || task.status === "pending"}
                                >
                                    ⏳ Pending
                                </button>
                                <button
                                    type="button"
                                    className={`btn ${
                                        task.status === "in_progress"
                                            ? "btn-primary text-white"
                                            : "btn-outline-primary"
                                    }`}
                                    onClick={() => handleQuickStatusChange("in_progress")}
                                    disabled={updatingStatus || task.status === "in_progress"}
                                >
                                    🔄 In Progress
                                </button>
                                <button
                                    type="button"
                                    className={`btn ${
                                        task.status === "completed"
                                            ? "btn-success text-white"
                                            : "btn-outline-success"
                                    }`}
                                    onClick={() => handleQuickStatusChange("completed")}
                                    disabled={updatingStatus || task.status === "completed"}
                                >
                                    ✅ Completed
                                </button>
                            </div>
                            {updatingStatus && (
                                <div className="small text-muted mt-2">
                                    <FaSpinner className="fa-spin me-1" /> Updating status...
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="row g-4">
                {/* Main Task Information */}
                <div className="col-lg-8">
                    {/* Task Title & Details */}
                    <div className="card shadow-sm border-0 mb-4">
                        <div className="card-header bg-white py-3 border-bottom d-flex align-items-center justify-content-between">
                            <div className="d-flex align-items-center gap-2">
                                <FaClipboardList className="text-primary" />
                                <h5 className="mb-0 fw-bold text-dark">{task.title}</h5>
                            </div>
                            {dueInfo && (
                                <span className={`badge px-2 py-1 ${dueInfo.bg}`}>
                                    {dueInfo.isOverdue && <FaExclamationTriangle className="me-1" />}
                                    {dueInfo.label}
                                </span>
                            )}
                        </div>

                        <div className="card-body p-4">
                            <h6 className="fw-bold text-secondary mb-2">Description</h6>
                            <div
                                className="p-3 bg-light rounded text-dark"
                                style={{
                                    whiteSpace: "pre-wrap",
                                    minHeight: 130,
                                    lineHeight: 1.6,
                                    border: "1px solid #e9ecef",
                                }}
                            >
                                {task.description || (
                                    <span className="text-muted fst-italic">
                                        No description provided for this task.
                                    </span>
                                )}
                            </div>

                            {/* Timeline Cards */}
                            <div className="row mt-4 g-3">
                                <div className="col-sm-6">
                                    <div className="border rounded p-3 h-100 bg-white">
                                        <div className="text-muted small mb-1 d-flex align-items-center gap-1">
                                            <FaCalendarAlt className="text-primary" /> Start Date
                                        </div>
                                        <div className="fw-bold fs-6">
                                            {task.start_date ? task.start_date.substring(0, 10) : "Not specified"}
                                        </div>
                                    </div>
                                </div>
                                <div className="col-sm-6">
                                    <div className="border rounded p-3 h-100 bg-white">
                                        <div className="text-muted small mb-1 d-flex align-items-center gap-1">
                                            <FaClock className="text-danger" /> Due Date
                                        </div>
                                        <div className="fw-bold fs-6 text-danger">
                                            {task.due_date ? task.due_date.substring(0, 10) : "Not specified"}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Related Tokens Card */}
                    <div className="card shadow-sm border-0 mb-4">
                        <div className="card-header bg-white py-3 border-bottom d-flex align-items-center justify-content-between">
                            <div className="d-flex align-items-center gap-2">
                                <FaTicketAlt className="text-primary" />
                                <h5 className="mb-0 fw-bold text-dark">
                                    Task Tokens ({taskTokens.length})
                                </h5>
                            </div>
                            <Link
                                to={`/tokens/create?${task.project_id ? `project_id=${task.project_id}&` : ""}task_id=${task.id}`}
                                className="btn btn-sm btn-outline-primary"
                            >
                                <FaPlus className="me-1" /> Create Token
                            </Link>
                        </div>
                        <div className="card-body p-3">
                            {taskTokens.length === 0 ? (
                                <div className="text-center py-4 text-muted">
                                    <FaTicketAlt size={28} className="opacity-50 mb-2" />
                                    <div>No tokens raised for this task yet.</div>
                                </div>
                            ) : (
                                <div className="table-responsive">
                                    <table className="table table-hover align-middle mb-0">
                                        <thead className="table-light">
                                            <tr>
                                                <th>Token</th>
                                                <th>Created By</th>
                                                <th>Priority</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {taskTokens.map((tok) => (
                                                <tr key={tok.id}>
                                                    <td>
                                                        <Link to={`/tokens/${tok.id}`} className="fw-semibold text-decoration-none">
                                                            {tok.token_number || `TKN-${String(tok.id).padStart(4, "0")}`}
                                                        </Link>
                                                        <div className="small text-muted">{tok.title}</div>
                                                    </td>
                                                    <td>{tok.creator?.name || "Unknown"}</td>
                                                    <td className="text-capitalize">{tok.priority}</td>
                                                    <td>
                                                        <span className="badge bg-light text-dark border text-capitalize">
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

                {/* Sidebar: Assigned Employee & Properties */}
                <div className="col-lg-4">
                    {/* Assigned Employee Card */}
                    <div className="card shadow-sm border-0 mb-4">
                        <div className="card-header bg-white py-3 border-bottom">
                            <h6 className="mb-0 fw-bold d-flex align-items-center gap-2">
                                <FaUser className="text-primary" /> Assigned Employee
                            </h6>
                        </div>
                        <div className="card-body p-3">
                            {assignedUser ? (
                                <div className="d-flex align-items-center gap-3">
                                    <div
                                        className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center fw-bold shadow-sm"
                                        style={{ width: 50, height: 50, fontSize: 18, flexShrink: 0 }}
                                    >
                                        {assignedUser.name?.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="overflow-hidden">
                                        <h6 className="mb-1 fw-bold text-truncate">{assignedUser.name}</h6>
                                        <div className="text-muted small mb-2 d-flex align-items-center gap-1 text-truncate">
                                            <FaEnvelope size={12} />
                                            <a
                                                href={`mailto:${assignedUser.email}`}
                                                className="text-decoration-none text-muted"
                                            >
                                                {assignedUser.email}
                                            </a>
                                        </div>
                                        <div className="d-flex flex-wrap gap-1">
                                            {assignedUser.designation && (
                                                <span className="badge bg-light text-dark border">
                                                    {assignedUser.designation}
                                                </span>
                                            )}
                                            {assignedUser.department && (
                                                <span className="badge bg-secondary-subtle text-secondary border">
                                                    {assignedUser.department}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center py-4 text-muted">
                                    <FaUser size={32} className="text-black-50 mb-2 opacity-50" />
                                    <div className="fw-semibold">No Employee Assigned</div>
                                    <small className="text-muted d-block mb-3">
                                        This task is currently unassigned.
                                    </small>
                                    <Link
                                        to={`/task/${task.id}/edit`}
                                        className="btn btn-sm btn-outline-primary"
                                    >
                                        Assign Now
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Task Properties Card */}
                    <div className="card shadow-sm border-0">
                        <div className="card-header bg-white py-3 border-bottom">
                            <h6 className="mb-0 fw-bold">Task Properties</h6>
                        </div>
                        <div className="card-body p-3">
                            <div className="d-flex justify-content-between align-items-center py-2 border-bottom">
                                <span className="text-muted small">Status</span>
                                <span
                                    className={`badge ${
                                        task.status === "completed"
                                            ? "bg-success"
                                            : task.status === "in_progress"
                                            ? "bg-primary"
                                            : "bg-secondary"
                                    }`}
                                >
                                    {task.status === "completed" && "✅ "}
                                    {task.status === "in_progress" && "🔄 "}
                                    {task.status === "pending" && "⏳ "}
                                    {task.status ? task.status.replace("_", " ").toUpperCase() : "PENDING"}
                                </span>
                            </div>

                            <div className="d-flex justify-content-between align-items-center py-2 border-bottom">
                                <span className="text-muted small">Priority</span>
                                <span
                                    className={`badge ${
                                        task.priority === "high"
                                            ? "bg-danger"
                                            : task.priority === "medium"
                                            ? "bg-warning text-dark"
                                            : "bg-success"
                                    }`}
                                >
                                    {task.priority === "high" && "🔴 "}
                                    {task.priority === "medium" && "🟡 "}
                                    {task.priority === "low" && "🟢 "}
                                    {task.priority?.toUpperCase()}
                                </span>
                            </div>

                            <div className="d-flex justify-content-between align-items-center py-2 border-bottom">
                                <span className="text-muted small">Task ID</span>
                                <span className="fw-semibold">#{task.id}</span>
                            </div>

                            {(task.project?.name || task.project_name) && (
                                <div className="d-flex justify-content-between align-items-center py-2 border-bottom">
                                    <span className="text-muted small">Project</span>
                                    {task.project?.id ? (
                                        <Link to={`/projects/${task.project.id}`} className="fw-semibold text-decoration-none">
                                            {task.project.name}
                                        </Link>
                                    ) : (
                                        <span className="fw-semibold">{task.project?.name || task.project_name}</span>
                                    )}
                                </div>
                            )}

                            {task.created_at && (
                                <div className="d-flex justify-content-between align-items-center py-2 border-bottom">
                                    <span className="text-muted small">Created</span>
                                    <span className="small text-muted">
                                        {new Date(task.created_at).toLocaleString()}
                                    </span>
                                </div>
                            )}

                            {task.updated_at && (
                                <div className="d-flex justify-content-between align-items-center py-2">
                                    <span className="text-muted small">Last Updated</span>
                                    <span className="small text-muted">
                                        {new Date(task.updated_at).toLocaleString()}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
