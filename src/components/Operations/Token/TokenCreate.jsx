import React, { useState, useEffect, useMemo, useContext } from "react";
import { useNavigate, useParams, useSearchParams, Link } from "react-router-dom";
import {
    FaArrowLeft,
    FaCheck,
    FaUser,
    FaProjectDiagram,
    FaTasks,
    FaTicketAlt,
    FaSpinner,
    FaInfoCircle,
} from "react-icons/fa";
import tokenService from "../../../api/tokenService";
import { AuthContext } from "../../../contexts/AuthContext";
import { useToast } from "../../../contexts/ToastContext";

export default function TokenCreate() {
    const navigate = useNavigate();
    const { id } = useParams();
    const [searchParams] = useSearchParams();
    const initialProjectId = searchParams.get("project_id") || "";
    const initialTaskId = searchParams.get("task_id") || "";
    const isEditMode = Boolean(id);

    const { user } = useContext(AuthContext);
    const { showToast } = useToast();

    const [form, setForm] = useState({
        title: "",
        description: "",
        category: "support",
        priority: "medium",
        status: "open",
        created_by: user?.id ? String(user.id) : "",
        assigned_to: "",
        project_id: initialProjectId,
        task_id: initialTaskId,
    });

    const [employees, setEmployees] = useState([]);
    const [projects, setProjects] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [loadingOptions, setLoadingOptions] = useState(true);
    const [loadingToken, setLoadingToken] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState({});

    // Ensure created_by defaults to logged-in user once loaded if creating new token
    useEffect(() => {
        if (!isEditMode && user?.id) {
            setForm((prev) => (prev.created_by ? prev : { ...prev, created_by: String(user.id) }));
        }
    }, [isEditMode, user]);

    // Load employees, projects, and tasks
    useEffect(() => {
        let isMounted = true;
        const loadOptions = async () => {
            try {
                setLoadingOptions(true);
                const [empList, projList, taskList] = await Promise.all([
                    tokenService.getEmployees(),
                    tokenService.getProjects(),
                    tokenService.getTasks(),
                ]);
                if (!isMounted) return;
                setEmployees(Array.isArray(empList) ? empList : []);
                setProjects(Array.isArray(projList) ? projList : []);
                setTasks(Array.isArray(taskList) ? taskList : []);
            } catch (error) {
                console.error("Failed to load token form options:", error);
                showToast("error", "Unable to load employees, projects, or tasks.");
            } finally {
                if (isMounted) setLoadingOptions(false);
            }
        };
        loadOptions();
        return () => {
            isMounted = false;
        };
    }, [showToast]);

    // Load existing token in edit mode
    useEffect(() => {
        if (!isEditMode) return;
        let isMounted = true;

        const fetchToken = async () => {
            try {
                setLoadingToken(true);
                const res = await tokenService.getTokenById(id);
                const token = res.data || res;
                if (isMounted && token) {
                    setForm({
                        title: token.title || "",
                        description: token.description || "",
                        category: token.category || "support",
                        priority: token.priority || "medium",
                        status: token.status || "open",
                        created_by: token.created_by ? String(token.created_by) : "",
                        assigned_to: token.assigned_to ? String(token.assigned_to) : "",
                        project_id: token.project_id ? String(token.project_id) : "",
                        task_id: token.task_id ? String(token.task_id) : "",
                    });
                }
            } catch (error) {
                console.error("Failed to load token:", error);
                showToast("error", "Failed to load token details.");
                navigate("/tokens");
            } finally {
                if (isMounted) setLoadingToken(false);
            }
        };

        fetchToken();
        return () => {
            isMounted = false;
        };
    }, [id, isEditMode, navigate, showToast]);

    // Auto-fill project_id if initialTaskId was provided without project_id
      
    useEffect(() => {
        if (!isEditMode && form.task_id && !form.project_id && tasks.length > 0 ) {
            const matched = tasks.find((t) => String(t.id) === String(form.task_id));
            if (matched?.project_id) {
                setForm(prev => ({ ...prev, project_id: String(matched.project_id)}));
            }
        }
         
    }, [isEditMode, from.task_id, form.project_id, tasks]);


    const selectedProject = useMemo(
        () => projects.find((p) => String(p.id) === String(form.project_id)) || null,
        [projects, form.project_id]
    );

    const availableTasks = useMemo(() => {
        if (!form.project_id) return tasks;
        return tasks.filter((t) => String(t.project_id) === String(form.project_id));
    }, [tasks, form.project_id]);

    const selectedTask = useMemo(
        () => tasks.find((t) => String(t.id) === String(form.task_id)) || null,
        [tasks, form.task_id]
    );

    const selectedCreator = useMemo(
        () => employees.find((e) => String(e.id) === String(form.created_by)) || null,
        [employees, form.created_by]
    );

    const projectHasMembers = Boolean(
        selectedProject && Array.isArray(selectedProject.employees) && selectedProject.employees.length > 0
    );

    const availableHandlers = useMemo(() => {
        if (projectHasMembers) return selectedProject.employees;
        return employees;
    }, [projectHasMembers, selectedProject, employees]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === "project_id") {
            setForm((prev) => {
                const currentTask = tasks.find((t) => String(t.id) === String(prev.task_id));
                const keepTask =
                    !value ||
                    !currentTask ||
                    String(currentTask.project_id) === String(value);

                const nextProject = projects.find((p) => String(p.id) === String(value));
                const nextHasMembers = Boolean(
                    nextProject && Array.isArray(nextProject.employees) && nextProject.employees.length > 0
                );
                const keepHandler =
                    !nextHasMembers ||
                    !prev.assigned_to ||
                    nextProject.employees.some((emp) => String(emp.id) === String(prev.assigned_to));

                return {
                    ...prev,
                    project_id: value,
                    task_id: keepTask ? prev.task_id : "",
                    assigned_to: keepHandler ? prev.assigned_to : "",
                };
            });
        } else if (name === "task_id") {
            const nextTask = tasks.find((t) => String(t.id) === String(value));
            setForm((prev) => ({
                ...prev,
                task_id: value,
                project_id:
                    nextTask?.project_id && !prev.project_id
                        ? String(nextTask.project_id)
                        : prev.project_id,
            }));
        } else {
            setForm((prev) => ({ ...prev, [name]: value }));
        }

        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: null }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrors({});
        setSubmitting(true);

        const payload = {
            title: form.title.trim(),
            description: form.description ? form.description.trim() : null,
            category: form.category,
            priority: form.priority,
            status: form.status,
            created_by: form.created_by ? Number(form.created_by) : null,
            assigned_to: form.assigned_to ? Number(form.assigned_to) : null,
            project_id: form.project_id ? Number(form.project_id) : null,
            task_id: form.task_id ? Number(form.task_id) : null,
        };

        try {
            if (isEditMode) {
                await tokenService.updateToken(id, payload);
                showToast("success", "Token updated successfully.");
            } else {
                const res = await tokenService.createToken(payload);
                const created = res.data || res;
                showToast(
                    "success",
                    `Token ${created?.token_number || ""} created and linked successfully.`
                );
            }
            navigate("/tokens");
        } catch (error) {
            console.error("Token submission error:", error);
            if (error.response?.status === 422 && error.response?.data?.errors) {
                setErrors(error.response.data.errors);
                showToast("error", "Please fix the validation errors below.");
            } else {
                const message =
                    error.response?.data?.message || "Something went wrong while saving the token.";
                showToast("error", message);
            }
        } finally {
            setSubmitting(false);
        }
    };

    if (loadingToken) {
        return (
            <div className="um-content-card" style={{ padding: 48, textAlign: "center" }}>
                <FaSpinner className="spin" size={24} />
                <p style={{ marginTop: 10 }}>Loading token details...</p>
            </div>
        );
    }

    return (
        <div className="task-management-page">
            <div className="um-header-section">
                <div className="task-header-title-row">
                    <div className="task-header-icon-box">
                        <FaTicketAlt />
                    </div>
                    <div className="um-title-group">
                        <h1>{isEditMode ? "Edit Token" : "Create New Token"}</h1>
                        <p>
                            {isEditMode
                                ? "Update token assignment, project, task, and status"
                                : "Raise a token for an employee, assign it to a project, and specify which task it is about"}
                        </p>
                    </div>
                </div>

                <div className="um-header-actions">
                    <Link to="/tokens" className="btn-export-outline">
                        <FaArrowLeft /> Back to Tokens
                    </Link>
                </div>
            </div>

            <div className="um-content-card">
                <div className="task-table-heading-bar">
                    <div className="task-table-heading-left">
                        <div className="task-table-heading-icon">
                            <FaTicketAlt />
                        </div>
                        <div className="task-table-heading-text">
                            <h2>{isEditMode ? "Token Information" : "Token Assignment Form"}</h2>
                            <p>Link employee creator, project, and task for clear tracking</p>
                        </div>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="project-form-body">
                    <div className="form-grid-2">
                        {/* Token Title */}
                        <div className="form-group">
                            <label className="form-label">
                                Token Subject / Title <span className="text-danger">*</span>
                            </label>
                            <input
                                type="text"
                                name="title"
                                className={`hrms-input ${errors.title ? "input-error" : ""}`}
                                placeholder="e.g. API timeout while testing payroll export"
                                value={form.title}
                                onChange={handleChange}
                                required
                            />
                            {errors.title && <span className="error-text">{errors.title[0]}</span>}
                        </div>

                        {/* Created By Employee */}
                        <div className="form-group">
                            <label className="form-label">
                                <FaUser style={{ marginRight: 6, color: "var(--primary)" }} />
                                Created By (Employee) <span className="text-danger">*</span>
                            </label>
                            <select
                                name="created_by"
                                className={`hrms-select ${errors.created_by ? "input-error" : ""}`}
                                value={form.created_by}
                                onChange={handleChange}
                                disabled={loadingOptions}
                                required
                            >
                                <option value="">-- Select Employee Creating Token --</option>
                                {employees.map((emp) => (
                                    <option key={emp.id} value={emp.id}>
                                        {emp.name} {emp.department ? `(${emp.department})` : ""} - #{emp.id}
                                    </option>
                                ))}
                            </select>
                            {errors.created_by && (
                                <span className="error-text">{errors.created_by[0]}</span>
                            )}
                        </div>

                        {/* Assign Project */}
                        <div className="form-group">
                            <label className="form-label">
                                <FaProjectDiagram style={{ marginRight: 6, color: "var(--primary)" }} />
                                Assign Project <span className="text-danger">*</span>
                            </label>
                            <select
                                name="project_id"
                                className={`hrms-select ${errors.project_id ? "input-error" : ""}`}
                                value={form.project_id}
                                onChange={handleChange}
                                disabled={loadingOptions}
                                required={projects.length > 0}
                            >
                                <option value="">-- Select Project --</option>
                                {projects.map((proj) => (
                                    <option key={proj.id} value={proj.id}>
                                        {proj.name}{proj.code ? ` (${proj.code})` : ""}
                                    </option>
                                ))}
                            </select>
                            {errors.project_id && (
                                <span className="error-text">{errors.project_id[0]}</span>
                            )}
                            {selectedProject && (
                                <small style={{ color: "var(--text-muted)", marginTop: 4, display: "block" }}>
                                    Status: {selectedProject.status} &bull; {availableTasks.length} task(s) in this project
                                </small>
                            )}
                        </div>

                        {/* About Which Task */}
                        <div className="form-group">
                            <label className="form-label">
                                <FaTasks style={{ marginRight: 6, color: "var(--primary)" }} />
                                About Which Task
                            </label>
                            <select
                                name="task_id"
                                className={`hrms-select ${errors.task_id ? "input-error" : ""}`}
                                value={form.task_id}
                                onChange={handleChange}
                                disabled={loadingOptions}
                            >
                                <option value="">
                                    {form.project_id && availableTasks.length === 0
                                        ? "-- No tasks in selected project --"
                                        : "-- Select Task (Optional) --"}
                                </option>
                                {availableTasks.map((t) => (
                                    <option key={t.id} value={t.id}>
                                        #{t.id} - {t.title} ({(t.status || "pending").replace("_", " ")})
                                    </option>
                                ))}
                            </select>
                            {errors.task_id && <span className="error-text">{errors.task_id[0]}</span>}
                            {selectedTask && (
                                <small style={{ color: "var(--text-muted)", marginTop: 4, display: "block" }}>
                                    Task Assignee: {selectedTask.assigned_user?.name || "Unassigned"} &bull; Priority:{" "}
                                    {selectedTask.priority}
                                </small>
                            )}
                        </div>

                        {/* Category */}
                        <div className="form-group">
                            <label className="form-label">Token Category</label>
                            <select
                                name="category"
                                className={`hrms-select ${errors.category ? "input-error" : ""}`}
                                value={form.category}
                                onChange={handleChange}
                            >
                                <option value="support">Support / Help</option>
                                <option value="bug">Bug / Issue</option>
                                <option value="feature">Feature / Change Request</option>
                                <option value="access">Access / Permissions</option>
                                <option value="other">Other</option>
                            </select>
                            {errors.category && <span className="error-text">{errors.category[0]}</span>}
                        </div>

                        {/* Priority */}
                        <div className="form-group">
                            <label className="form-label">Priority</label>
                            <select
                                name="priority"
                                className={`hrms-select ${errors.priority ? "input-error" : ""}`}
                                value={form.priority}
                                onChange={handleChange}
                            >
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                                <option value="critical">Critical</option>
                            </select>
                            {errors.priority && <span className="error-text">{errors.priority[0]}</span>}
                        </div>

                        {/* Assign Handler (Optional) */}
                        <div className="form-group">
                            <label className="form-label">Assign Handler (Optional)</label>
                            <select
                                name="assigned_to"
                                className={`hrms-select ${errors.assigned_to ? "input-error" : ""}`}
                                value={form.assigned_to}
                                onChange={handleChange}
                                disabled={loadingOptions}
                            >
                                <option value="">-- Unassigned (Optional) --</option>
                                {availableHandlers.map((emp) => (
                                    <option key={emp.id} value={emp.id}>
                                        {emp.name} {emp.designation ? `(${emp.designation})` : ""}
                                    </option>
                                ))}
                            </select>
                            {errors.assigned_to && (
                                <span className="error-text">{errors.assigned_to[0]}</span>
                            )}
                            {selectedProject && (
                                <small style={{ color: "var(--text-muted)", marginTop: 4, display: "block" }}>
                                    {projectHasMembers
                                        ? `Showing ${availableHandlers.length} project team member(s)`
                                        : "Showing all employees"}
                                </small>
                            )}
                        </div>

                        {/* Status */}
                        <div className="form-group">
                            <label className="form-label">Status</label>
                            <select
                                name="status"
                                className={`hrms-select ${errors.status ? "input-error" : ""}`}
                                value={form.status}
                                onChange={handleChange}
                            >
                                <option value="open">Open</option>
                                <option value="in_progress">In Progress</option>
                                <option value="resolved">Resolved</option>
                                <option value="closed">Closed</option>
                            </select>
                            {errors.status && <span className="error-text">{errors.status[0]}</span>}
                        </div>
                    </div>

                    {/* Description */}
                    <div className="form-group" style={{ marginTop: 18 }}>
                        <label className="form-label">Token Description / Issue Details</label>
                        <textarea
                            name="description"
                            rows="4"
                            className={`hrms-textarea ${errors.description ? "input-error" : ""}`}
                            placeholder="Explain what this token is about, blockers on the task, or steps needed..."
                            value={form.description}
                            onChange={handleChange}
                        />
                        {errors.description && (
                            <span className="error-text">{errors.description[0]}</span>
                        )}
                    </div>

                    {/* Live Linkage Summary Banner */}
                    <div className="token-linkage-preview">
                        <div className="token-linkage-title">
                            <FaInfoCircle /> Token Assignment Summary
                        </div>
                        <div className="token-linkage-items">
                            <div>
                                <span>Employee:</span>{" "}
                                <strong>{selectedCreator ? selectedCreator.name : "Not selected"}</strong>
                            </div>
                            <div>
                                <span>Project:</span>{" "}
                                <strong>
                                    {selectedProject
                                        ? `${selectedProject.name}${selectedProject.code ? ` (${selectedProject.code})` : ""}`
                                        : "Not selected"}
                                </strong>
                            </div>
                            <div>
                                <span>Task:</span>{" "}
                                <strong>
                                    {selectedTask ? `#${selectedTask.id} ${selectedTask.title}` : "General project token"}
                                </strong>
                            </div>
                        </div>
                    </div>

                    <div className="project-form-actions">
                        <button type="submit" className="btn-primary-action" disabled={submitting}>
                            {submitting ? (
                                <>
                                    <FaSpinner className="spin" />
                                    {isEditMode ? "Updating Token..." : "Creating Token..."}
                                </>
                            ) : (
                                <>
                                    <FaCheck />
                                    {isEditMode ? "Update Token" : "Create Token"}
                                </>
                            )}
                        </button>
                        <button
                            type="button"
                            className="btn-export-outline"
                            onClick={() => navigate("/tokens")}
                            disabled={submitting}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
