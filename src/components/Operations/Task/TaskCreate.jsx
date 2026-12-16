import React, { useState, useEffect, useMemo } from "react";
import { useNavigate, useParams, useSearchParams, Link } from "react-router-dom";
import { FaArrowLeft, FaCheck, FaUser, FaCalendarAlt, FaClipboardList, FaSpinner, FaProjectDiagram } from "react-icons/fa";
import taskService from "../../../api/taskService";
import { useToast } from "../../../contexts/ToastContext";

export default function TaskCreate() {
    const navigate = useNavigate();
    const { id } = useParams();
    const [searchParams] = useSearchParams();
    const initialProjectId = searchParams.get("project_id") || "";
    const isEditMode = Boolean(id);
    const { showToast } = useToast();

    const [form, setForm] = useState({
        project_id: initialProjectId,
        title: "",
        description: "",
        assigned_to: "",
        priority: "medium",
        status: "pending",
        start_date: "",
        due_date: "",
    });

    const [employees, setEmployees] = useState([]);
    const [loadingEmployees, setLoadingEmployees] = useState(true);
    const [loadingTask, setLoadingTask] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState({});
    const [projects, setProjects ] = useState([]);

    // Fetch employees and projects for assignment
    useEffect(() => {
        let isMounted = true;

        const loadData = async () => {
            try {
                setLoadingEmployees(true);
                const [employeeResult, projectResult] = await Promise.allSettled([
                    taskService.getEmployees(),
                    taskService.getProjects(),
                ]);

                if (!isMounted) return;

                if (employeeResult.status === "fulfilled") {
                    setEmployees(Array.isArray(employeeResult.value) ? employeeResult.value : []);
                } else {
                    console.error("Error loading employees:", employeeResult.reason);
                    showToast("error", "Unable to load employees");
                }

                if (projectResult.status === "fulfilled") {
                    setProjects(Array.isArray(projectResult.value) ? projectResult.value : []);
                } else {
                    console.warn("Projects not loaded:", projectResult.reason);
                    setProjects([]);
                }
            } finally {
                if (isMounted) setLoadingEmployees(false);
            }
        };

        loadData();

        return () => {
            isMounted = false;
        };
    }, [showToast]);

    useEffect(() => {
        if (!isEditMode) return;

        let isMounted = true;
        const fetchTaskData = async () => {
            try {
                setLoadingTask(true);
                const res = await taskService.getTaskById(id);
                const task = res.data || res;
                if (isMounted && task) {
                    setForm({
                        project_id: task.project_id ? String(task.project_id) : "",
                        title: task.title || "",
                        description: task.description || "",
                        assigned_to: task.assigned_to ? String(task.assigned_to) : "",
                        priority: task.priority || "medium",
                        status: task.status || "pending",
                        start_date: task.start_date ? task.start_date.substring(0, 10) : "",
                        due_date: task.due_date ? task.due_date.substring(0, 10) : "",
                    });
                }
            } catch (error) {
                console.error("Error loading task:", error);
                showToast("error", "Failed to load task details");
                navigate("/task");
            } finally {
                if (isMounted) setLoadingTask(false);
            }
        };

        fetchTaskData();

        return () => {
            isMounted = false;
        };
    }, [id, isEditMode, navigate, showToast]);
    
   const selectedProject = useMemo(
    () => projects.find((proj) => String(proj.id) === String(form.project_id)) || null,
    [projects, form.project_id ]
   );

    const projectHasMembers = Boolean(
        selectedProject && Array.isArray(selectedProject.employees) && selectedProject.employees.length > 0
    );
    
    const availableEmployees = useMemo(() => {
        if (projectHasMembers) {
            return selectedProject.employees;
        }
        return employees;
    }, [projectHasMembers, selectedProject, employees]);

   const handleChange = (e) => {
    const { name, value } = e.target;

    if(name === "project_id" ) {
        const nextProject = projects.find((proj) => String(proj.id) === String(value));
        const nextHasMembers = Boolean(
            nextProject && Array.isArray(nextProject.employees) && nextProject.employees.length > 0
        );

        setForm((prev) => {
            const keepAssignee = !nextHasMembers || nextProject.employees.some((emp) => String(emp.id) === String(prev.assigned_to));
           
            return {
                ...prev, project_id : value,
                assigned_to : keepAssignee ? prev.assigned_to : "",
            };
        } );
    } else {
        setForm((prev) => ({
            ...prev, [name] : value,
        }));
    } if (errors[name]) {
            setErrors((prev) => ({
                ...prev,
                [name]: null,
            }));
        }
   };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrors({});
        setSubmitting(true);

        const payload = {
            project_id: form.project_id ? Number(form.project_id) : null,
            title: form.title.trim(),
            description: form.description ? form.description.trim() : null,
            assigned_to : form.assigned_to ? Number(form.assigned_to) : null,
            priority: form.priority,
            status:form.status,
            start_date: form.start_date || null,
            due_date: form.due_date || null,
        };

        try {
            if (isEditMode) {
                await taskService.updateTask(id, payload);
                showToast("success", "Task updated successfully");
            } else {
                await taskService.createTask(payload);
                showToast("success", "Task created and assigned sucessfuly")
            }
             navigate("/task");
        } catch (error) {
            console.error("Task submission error: ", error);
            if(error.response?.status === 422 && error.response?.data?.errors) {
                setErrors(error.response.data.errors);
                showToast("error", "Please fix validation error below.");
             } else { 
                const message = error.response?.data.message || "Something went wrong while saving task.";
                showToast("error", message);
             }

        } finally {
            setSubmitting(false);
        }
    }


    if (loadingTask) {
        return (
            <div className="container-fluid p-4 text-center py-5">
                <FaSpinner className="fa-spin me-2" size={24} />
                <span>Loading task details...</span>
            </div>
        );
    }

    return (
        <div className="container-fluid p-4">
            {/* Header */}
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h3 className="mb-1">{isEditMode ? "Edit Task" : "Create New Task"}</h3>
                    <p className="text-muted mb-0">
                        {isEditMode
                            ? "Update task details and employee assignment"
                            : "Create and assign a new task to an employee"}
                    </p>
                </div>
                <Link to="/task" className="btn btn-outline-secondary">
                    <FaArrowLeft className="me-2" />
                    Back to Tasks
                </Link>
            </div>

            <div className="card shadow-sm border-0">
                <div className="card-header bg-white py-3 border-bottom">
                    <div className="d-flex align-items-center gap-2">
                        <FaClipboardList className="text-primary" />
                        <h5 className="mb-0 text-dark fw-bold">
                            {isEditMode ? "Task Information" : "New Task Form"}
                        </h5>
                    </div>
                </div>

                <div className="card-body p-4">
                    <form onSubmit={handleSubmit}>
                        <div className="row g-3">
                            {/* Task Title */}
                            <div className="col-md-8">
                                <label className="form-label fw-semibold">
                                    Task Title <span className="text-danger">*</span>
                                </label>
                                <input type="text" name="title" className={`form-control ${errors.title ? "is-invalid" : ""}`}
                                    value={form.title} onChange={handleChange}
                                    placeholder="e.g. Design Landing Page or Fix Bug in Login" required />
                                {errors.title && (
                                    <div className="invalid-feedback">{errors.title[0]}</div>
                                )}
                            </div>

                            {/* Priority */}
                            <div className="col-md-4">
                                <label className="form-label fw-semibold">Priority</label>
                                <select name="priority" className={`form-select ${errors.priority ? "is-invalid" : ""}`}
                                    value={form.priority} onChange={handleChange} >
                                    <option value="low">🟢 Low</option>
                                    <option value="medium">🟡 Medium</option>
                                    <option value="high">🔴 High</option>
                                </select>
                                {errors.priority && (
                                    <div className="invalid-feedback">{errors.priority[0]}</div>
                                )}
                            </div>

                            {/* Project Selection */}
                            <div className="col-md-6">
                                <label className="form-label fw-semibold">
                                    <FaProjectDiagram className="me-1 text-primary" /> Project
                                </label>
                                <select name="project_id" className={`form-select ${errors.project_id ? "is-invalid" : ""}`}
                                    value={form.project_id} onChange={handleChange} disabled={loadingEmployees} >
                                    <option value="">-- Select Project (Optional) --</option>
                                    {projects.map((proj) => (
                                        <option key={proj.id} value={proj.id}>
                                            {proj.name}{proj.code ? ` (${proj.code})` : ""}
                                        </option>
                                    ))}
                                </select>
                                {errors.project_id && (
                                    <div className="invalid-feedback">{errors.project_id[0]}</div>
                                )}
                                {selectedProject && (
                                    <small className="text-muted d-block mt-1">
                                        {projectHasMembers
                                            ? `Showing ${availableEmployees.length} employee(s) assigned to ${selectedProject.name}`
                                            : "No team members restricted on this project — showing all employees."}
                                    </small>
                                )}
                            </div>

                            {/* Assign Employee */}
                            <div className="col-md-6">
                                <label className="form-label fw-semibold d-flex justify-content-between align-items-center">
                                    <span>
                                        <FaUser className="me-1 text-primary" /> Assign Employee
                                    </span>
                                    {loadingEmployees && (
                                        <small className="text-muted">
                                            <FaSpinner className="fa-spin me-1" /> Loading employees...
                                        </small>
                                    )}
                                </label>

                                <select name="assigned_to" className={`form-select ${errors.assigned_to ? "is-invalid" : ""}`}
                                    value={form.assigned_to} onChange={handleChange}
                                    disabled={loadingEmployees} >
                                    <option value="">-- Select Employee (Unassigned) --</option>
                                    {availableEmployees.map((emp) => (
                                        <option key={emp.id} value={emp.id}>
                                            {emp.name} - ID: #{emp.id}
                                        </option>
                                    ))}
                                </select>
                                {errors.assigned_to && (
                                    <div className="invalid-feedback">{errors.assigned_to[0]}</div>
                                )}

                                {/* Selected employee pill preview */}
                                {/* {selectedEmployee && (
                                    <div className="mt-2 p-2 bg-light rounded d-flex align-items-center gap-2 border">
                                        <div
                                            className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center"
                                            style={{ width: 32, height: 32, fontSize: 13, fontWeight: "bold" }}
                                        >
                                            {selectedEmployee.name.charAt(0).toUpperCase()}
                                        </div>
                                        <div className="small">
                                            <div className="fw-semibold">{selectedEmployee.name}</div>
                                            <div className="text-muted">
                                                {selectedEmployee.email}
                                                {selectedEmployee.department ? ` • ${selectedEmployee.department}` : ""}
                                            </div>
                                        </div>
                                    </div>
                                )} */}
                            </div>

                            {/* Status */}
                            <div className="col-md-6">
                                <label className="form-label fw-semibold">Status</label>
                                <select
                                    name="status"
                                    className={`form-select ${errors.status ? "is-invalid" : ""}`}
                                    value={form.status}
                                    onChange={handleChange}
                                >
                                    <option value="pending">⏳ Pending</option>
                                    <option value="in_progress">🔄 In Progress</option>
                                    <option value="completed">✅ Completed</option>
                                </select>
                                {errors.status && (
                                    <div className="invalid-feedback">{errors.status[0]}</div>
                                )}
                            </div>

                            {/* Start Date */}
                            <div className="col-md-6">
                                <label className="form-label fw-semibold">
                                    <FaCalendarAlt className="me-1 text-muted" /> Start Date
                                </label>
                                <input
                                    type="date"
                                    name="start_date"
                                    className={`form-control ${errors.start_date ? "is-invalid" : ""}`}
                                    value={form.start_date}
                                    onChange={handleChange}
                                />
                                {errors.start_date && (
                                    <div className="invalid-feedback">{errors.start_date[0]}</div>
                                )}
                            </div>

                            {/* Due Date */}
                            <div className="col-md-6">
                                <label className="form-label fw-semibold">
                                    <FaCalendarAlt className="me-1 text-muted" /> Due Date
                                </label>
                                <input
                                    type="date"
                                    name="due_date"
                                    className={`form-control ${errors.due_date ? "is-invalid" : ""}`}
                                    value={form.due_date}
                                    onChange={handleChange}
                                />
                                {errors.due_date && (
                                    <div className="invalid-feedback">{errors.due_date[0]}</div>
                                )}
                            </div>

                            {/* Description */}
                            <div className="col-12">
                                <label className="form-label fw-semibold">Task Description</label>
                                <textarea
                                    name="description"
                                    rows="4"
                                    className={`form-control ${errors.description ? "is-invalid" : ""}`}
                                    value={form.description}
                                    onChange={handleChange}
                                    placeholder="Enter task details, objectives, requirements, or deliverables..."
                                />
                                {errors.description && (
                                    <div className="invalid-feedback">{errors.description[0]}</div>
                                )}
                            </div>
                        </div>

                        {/* Action buttons */}
                        <div className="d-flex align-items-center gap-2 mt-4 pt-3 border-top">
                            <button
                                type="submit"
                                className="btn btn-primary px-4 py-2"
                                disabled={submitting}
                            >
                                {submitting ? (
                                    <>
                                        <FaSpinner className="fa-spin me-2" />
                                        {isEditMode ? "Updating Task..." : "Creating Task..."}
                                    </>
                                ) : (
                                    <>
                                        <FaCheck className="me-2" />
                                        {isEditMode ? "Update Task" : "Create & Assign Task"}
                                    </>
                                )}
                            </button>

                            <button
                                type="button"
                                className="btn btn-outline-secondary px-4 py-2"
                                onClick={() => navigate("/task")}
                                disabled={submitting}
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
