import React, { useState, useEffect, useMemo } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import {
    FaArrowLeft,
    FaCheck,
    FaProjectDiagram,
    FaUsers,
    FaSearch,
    FaSpinner,
} from "react-icons/fa";
import projectService from "../../../api/projectService";
import taskService from "../../../api/taskService";
import { useToast } from "../../../contexts/ToastContext";

export default function ProjectCreate() {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEditMode = Boolean(id);
    const { showToast } = useToast();

    const [form, setForm] = useState({
        name: "", code: "",
        description: "", status: "active", start_date: "",
        end_date: "", manager_id: "", employee_ids: [],
    });

    const [employees, setEmployees] = useState([]);
    const [employeeSearch, setEmployeeSearch] = useState("");
    const [loadingEmployees, setLoadingEmployees] = useState(true);
    const [loadingProject, setLoadingProject] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        let isMounted = true;
        const loadEmployees = async () => {
            try {
                setLoadingEmployees(true);
                const list = await taskService.getEmployees();
                if (isMounted) setEmployees(Array.isArray(list) ? list : []);
            } catch (error) {
                console.error("Failed to load employees:", error);
                showToast("error", "Unable to load employees.");
            } finally {
                if (isMounted) setLoadingEmployees(false);
            }
        };
        loadEmployees();
        return () => {
            isMounted = false;
        };
    }, [showToast]);

    useEffect(() => {
        if (!isEditMode) return;
        let isMounted = true;

        const loadProject = async () => {
            try {
                setLoadingProject(true);
                const res = await projectService.getProjectById(id);
                const project = res.data || res;
                if (isMounted && project) {
                    setForm({
                        name: project.name || "",
                        code: project.code || "",
                        description: project.description || "",
                        status: project.status || "active",
                        start_date: project.start_date ? String(project.start_date).substring(0, 10) : "",
                        end_date: project.end_date ? String(project.end_date).substring(0, 10) : "",
                        manager_id: project.manager_id ? String(project.manager_id) : "",
                        employee_ids: Array.isArray(project.employees)
                            ? project.employees.map((emp) => Number(emp.id))
                            : [],
                    });
                }
            } catch (error) {
                console.error("Failed to load project:", error);
                showToast("error", "Failed to load project details.");
                navigate("/projects");
            } finally {
                if (isMounted) setLoadingProject(false);
            }
        };

        loadProject();
        return () => {
            isMounted = false;
        };
    }, [id, isEditMode, navigate, showToast]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: null }));
        }
    };

    const toggleEmployee = (employeeId) => {
        const numericId = Number(employeeId);
        setForm((prev) => {
            const exists = prev.employee_ids.includes(numericId);
            return {
                ...prev,
                employee_ids: exists
                    ? prev.employee_ids.filter((item) => item !== numericId)
                    : [...prev.employee_ids, numericId],
            };
        });
    };

    const filteredEmployees = useMemo(() => {
        const q = employeeSearch.trim().toLowerCase();
        if (!q) return employees;
        return employees.filter(
            (emp) =>
                (emp.name || "").toLowerCase().includes(q) ||
                (emp.email || "").toLowerCase().includes(q) ||
                (emp.department || "").toLowerCase().includes(q)
        );
    }, [employees, employeeSearch]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrors({});
        setSubmitting(true);

        const payload = {
            name: form.name.trim(),
            code: form.code.trim() || null,
            description: form.description ? form.description.trim() : null,
            status: form.status,
            start_date: form.start_date || null,
            end_date: form.end_date || null,
            manager_id: form.manager_id ? Number(form.manager_id) : null,
            employee_ids: form.employee_ids,
        };

        try {
            if (isEditMode) {
                await projectService.updateProject(id, payload);
                showToast("success", "Project updated successfully.");
            } else {
                await projectService.createProject(payload);
                showToast("success", "Project created and employees assigned.");
            }
            navigate("/projects");
        } catch (error) {
            console.error("Project submission error:", error);
            if (error.response?.status === 422 && error.response?.data?.errors) {
                setErrors(error.response.data.errors);
                showToast("error", "Please fix validation errors below.");
            } else {
                const message =
                    error.response?.data?.message || "Something went wrong while saving the project.";
                showToast("error", message);
            }
        } finally {
            setSubmitting(false);
        }
    };

    if (loadingProject) {
        return (
            <div className="um-content-card" style={{ padding: 48, textAlign: "center" }}>
                <FaSpinner className="spin" size={24} />
                <p style={{ marginTop: 10 }}>Loading project details...</p>
            </div>
        );
    }

    return (
        <div className="task-management-page">
            <div className="um-header-section">
                <div className="task-header-title-row">
                    <div className="task-header-icon-box">
                        <FaProjectDiagram />
                    </div>
                    <div className="um-title-group">
                        <h1>{isEditMode ? "Edit Project" : "Create New Project"}</h1>
                        <p>
                            {isEditMode
                                ? "Update project details and assigned team employees"
                                : "Set up a project and assign employees who can work on its tasks"}
                        </p>
                    </div>
                </div>

                <div className="um-header-actions">
                    <Link to="/projects" className="btn-export-outline">
                        <FaArrowLeft /> Back to Projects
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
                            <h2>{isEditMode ? "Project Information" : "Project Details & Team Assignment"}</h2>
                            <p>Fields marked with * are required</p>
                        </div>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="project-form-body">
                    <div className="form-grid-2">
                        <div className="form-group">
                            <label className="form-label">
                                Project Name <span className="text-danger">*</span>
                            </label>
                            <input type="text" name="name" className={`hrms-input ${errors.name ? "input-error" : ""}`}
                                placeholder="e.g. HRMS Payroll Redesign" value={form.name}
                                onChange={handleChange} required />
                            {errors.name && <span className="error-text">{errors.name[0]}</span>}
                        </div>

                        <div className="form-group">
                            <label className="form-label">Project Code</label>
                            <input type="text" name="code" className={`hrms-input ${errors.code ? "input-error" : ""}`}
                                placeholder="e.g. PRJ-001" value={form.code} onChange={handleChange}
                            />
                            {errors.code && <span className="error-text">{errors.code[0]}</span>}
                        </div>

                        <div className="form-group">
                            <label className="form-label">Status</label>
                            <select name="status"  className={`hrms-select ${errors.status ? "input-error" : ""}`}
                                value={form.status} onChange={handleChange} >
                                <option value="planned">Planned</option>
                                <option value="active">Active</option>
                                <option value="on_hold">On Hold</option>
                                <option value="completed">Completed</option>
                            </select>
                            {errors.status && <span className="error-text">{errors.status[0]}</span>}
                        </div>

                        <div className="form-group">
                            <label className="form-label">Project Manager</label>
                            <select name="manager_id" className={`hrms-select ${errors.manager_id ? "input-error" : ""}`}
                                value={form.manager_id} onChange={handleChange} disabled={loadingEmployees} >
                                <option value="">-- Select Manager (Optional) --</option>
                                {employees.map((emp) => (
                                    <option key={emp.id} value={emp.id}>
                                        {emp.name} {emp.designation ? `(${emp.designation})` : ""}
                                    </option>
                                ))}
                            </select>
                            {errors.manager_id && (
                                <span className="error-text">{errors.manager_id[0]}</span>
                            )}
                        </div>

                        <div className="form-group">
                            <label className="form-label">Start Date</label>
                            <input type="date"  name="start_date" className={`hrms-input ${errors.start_date ? "input-error" : ""}`}
                                value={form.start_date} onChange={handleChange} />
                            {errors.start_date && (
                                <span className="error-text">{errors.start_date[0]}</span>
                            )}
                        </div>

                        <div className="form-group">
                            <label className="form-label">End Date</label>
                            <input  type="date" name="end_date" className={`hrms-input ${errors.end_date ? "input-error" : ""}`}
                                value={form.end_date} onChange={handleChange} />
                            {errors.end_date && (
                                <span className="error-text">{errors.end_date[0]}</span>
                            )}
                        </div>
                    </div>

                    <div className="form-group" style={{ marginTop: 18 }}>
                        <label className="form-label">Description</label>
                        <textarea name="description" rows="3"
                            className={`hrms-textarea ${errors.description ? "input-error" : ""}`}
                            placeholder="Project goals, deliverables, or scope..." value={form.description}
                            onChange={handleChange}
                        />
                        {errors.description && (
                            <span className="error-text">{errors.description[0]}</span>
                        )}
                    </div>

                    {/* Assign Employees to Project */}
                    <div className="project-employee-picker-section">
                        <div className="project-picker-header" >
                            <div>
                                <h3 className="project-picker-title"> <FaUsers /> Assign Employee to Project
                                    <span className="task-count-pill"> {form.employee_ids.length} selected </span>
                                </h3>
                                <p className="project-picker-subtitle"> Selected employee as the project team </p>
                            </div>
                            <div className="search-box-wrapper" style={{ maxWidth: 280 }} >
                                <FaSearch className="search-icon" />
                                <input type="text" className="search-input" placeholder="Filter employee"
                                    value={employeeSearch} onChange={(e) => setEmployeeSearch(e.target.value)} />
                            </div>
                        </div>
                        {loadingEmployees ? (
                            <div style={{ padding: 20, color: "var(--text-muted" }}>
                                <FaSpinner className="spin" /> Loading employee
                            </div>
                        ) : filteredEmployees.length === 0 ? (
                            <div style={{ padding: 20, color: "var(--text-muted)" }}>
                                No employees matched "{employeeSearch}".
                            </div>
                        ) : (
                            <div className="project-employee-grid">
                                {filteredEmployees.map((emp) => {
                                    const checked = form.employee_ids.includes(Number(emp.id));
                                    return (<label key={emp.id} className={`project-employee-option ${checked ? "selected" : ""}  `} >
                                        <input type="checkbox" checked={checked} onChange={() => toggleEmployee(emp.id)} />
                                        <div className="project-emp-avatar">
                                            {emp.name?.charAt(0).toUpperCase() || "U"}
                                        </div>
                                        <div className="project-emp-meta">
                                            <div className="project-emp-name">{emp.name}</div>
                                            {/* <div className="project-emp-sub">
                                                {emp.designation || emp.department || emp.email}
                                            </div> */}
                                        </div>
                                    </label>)
                                })
                                }
                            </div>
                        )}
                    </div>


                    <div className="project-form-actions">
                        <button type="submit" className="btn-primary-action" disabled={submitting}>
                            {submitting ? (
                                <>
                                    <FaSpinner className="spin" />
                                    {isEditMode ? "Updating Project..." : "Creating Project..."}
                                </>
                            ) : (
                                <>
                                    <FaCheck />
                                    {isEditMode ? "Update Project" : "Create Project"}
                                </>
                            )}
                        </button>
                        <button type="button" className="btn-export-outline" onClick={() => navigate("/projects")}
                            disabled={submitting} >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
