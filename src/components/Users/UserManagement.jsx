import React, { useState, useEffect, useCallback, useContext } from "react";
import {FaUserPlus, FaSearch, FaFilter, FaFileExport, FaThLarge,FaList, FaRedo, FaTrash, FaCheck,
    FaTimes, FaChevronLeft, FaChevronRight, FaTimesCircle} from "react-icons/fa";
import userService from "../../api/userService";
import { AuthContext } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";
import UserStatsCards from "./UserStatsCards";
import UserTable from "./UserTable";
import UserCardGrid from "./UserCardGrid";
import UserFormModal from "./UserFormModal";
import UserDetailsModal from "./UserDetailsModal";
import DeleteConfirmModal from "./DeleteConfirmModal";

const DEPARTMENTS = [ "Engineering", "Human Resources", "Finance",
    "Marketing", "Sales", "Operations", "Executive", "Legal", "Customer Support",];

function UserManagement() {
    const { user: currentUser } = useContext(AuthContext);
    const { showToast } = useToast();

    // Data states
    const [users, setUsers] = useState([]);
    const [stats, setStats] = useState({});
    const [isLoading, setIsLoading] = useState(true);
    const [statsLoading, setStatsLoading] = useState(true);

    // Filters & Pagination
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("all");
    const [departmentFilter, setDepartmentFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");
    const [sortBy, setSortBy] = useState("created_at");
    const [sortOrder, setSortOrder] = useState("desc");
    const [currentPage, setCurrentPage] = useState(1);
    const [perPage, setPerPage] = useState(10);
    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        total: 0,
        from: 0,
        to: 0,
    });

    // View mode: table or grid
    const [viewMode, setViewMode] = useState("table");

    // Selection for bulk actions
    const [selectedIds, setSelectedIds] = useState([]);

    // Modals
    const [formModalOpen, setFormModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [detailsModalOpen, setDetailsModalOpen] = useState(false);
    const [viewingUser, setViewingUser] = useState(null);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [userToDelete, setUserToDelete] = useState(null);
    const [isBulkDelete, setIsBulkDelete] = useState(false);

    // Submitting states
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [serverErrors, setServerErrors] = useState({});

    // Fetch Stats
    const loadStats = useCallback(async () => {
        try {
            setStatsLoading(true);
            const res = await userService.getUserStats();
            if (res.status && res.stats) {
                setStats(res.stats);
            }
        } catch (error) {
            console.error("Failed to load user stats", error);
        } finally {
            setStatsLoading(false);
        }
    }, []);

    // Fetch Users
    const loadUsers = useCallback(async () => {
        try {
            setIsLoading(true);
            const params = {
                search: search.trim() || undefined,
                role: roleFilter !== "all" ? roleFilter : undefined,
                department: departmentFilter !== "all" ? departmentFilter : undefined,
                status: statusFilter !== "all" ? statusFilter : undefined,
                sort_by: sortBy,
                sort_order: sortOrder,
                page: currentPage,
                per_page: perPage,
            };

            const res = await userService.getUsers(params);
            if (res.status && res.data) {
                setUsers(res.data);
                if (res.pagination) {
                    setPagination(res.pagination);
                }
            }
        } catch (error) {
            console.error("Failed to load users", error);
            showToast("error", "Could not fetch user directory from server.");
        } finally {
            setIsLoading(false);
        }
    }, [search, roleFilter, departmentFilter, statusFilter, sortBy, sortOrder, currentPage, perPage, showToast]);

    // Initial Load & triggers
    useEffect(() => {
        loadStats();
    }, [loadStats]);

    useEffect(() => {
        const debounceTimer = setTimeout(() => {
            loadUsers();
        }, 300);
        return () => clearTimeout(debounceTimer);
    }, [loadUsers]);

    // Reset selection on filter/page change
    useEffect(() => {
        setSelectedIds([]);
    }, [currentPage, roleFilter, departmentFilter, statusFilter, search]);

    // Sorting handler
    const handleSort = (column) => {
        if (sortBy === column) {
            setSortOrder(sortOrder === "asc" ? "desc" : "asc");
        } else {
            setSortBy(column);
            setSortOrder("asc");
        }
        setCurrentPage(1);
    };

    // Selection handlers
    const handleSelectAll = (checked) => {
        if (checked) {
            const allIds = users.map((u) => u.id);
            setSelectedIds(allIds);
        } else {
            setSelectedIds([]);
        }
    };

    const handleSelectOne = (id, checked) => {
        if (checked) {
            setSelectedIds((prev) => [...prev, id]);
        } else {
            setSelectedIds((prev) => prev.filter((item) => item !== id));
        }
    };

    // Open Create Modal
    const handleOpenCreateModal = () => {
        setEditingUser(null);
        setServerErrors({});
        setFormModalOpen(true);
    };

    // Open Edit Modal
    const handleOpenEditModal = (userToEdit) => {
        setEditingUser(userToEdit);
        setServerErrors({});
        setFormModalOpen(true);
    };

    // Open View Modal
    const handleOpenViewModal = (userToView) => {
        setViewingUser(userToView);
        setDetailsModalOpen(true);
    };

    // Open Delete Modal for Single User
    const handleOpenDeleteModal = (targetUser) => {
        if (currentUser && currentUser.id === targetUser.id) {
            showToast("warning", "You cannot delete your own account while logged in.");
            return;
        }
        setUserToDelete(targetUser);
        setIsBulkDelete(false);
        setDeleteModalOpen(true);
    };

    // Open Delete Modal for Bulk Users
    const handleOpenBulkDeleteModal = () => {
        if (selectedIds.length === 0) return;
        setIsBulkDelete(true);
        setDeleteModalOpen(true);
    };

    // Form Submit (Create or Update)
    const handleFormSubmit = async (formData) => {
        try {
            setIsSubmitting(true);
            setServerErrors({});

            if (editingUser) {
                const res = await userService.updateUser(editingUser.id, formData);
                showToast("success", res.message || "User updated successfully.");
            } else {
                const res = await userService.createUser(formData);
                showToast("success", res.message || "User created successfully.");
            }

            setFormModalOpen(false);
            setEditingUser(null);
            loadUsers();
            loadStats();
        } catch (error) {
            if (error.response && error.response.status === 422 && error.response.data.errors) {
                setServerErrors(error.response.data.errors);
                showToast("error", "Please fix the highlighted validation errors.");
            } else {
                showToast("error", error.response?.data?.message || "An error occurred saving the user.");
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    // Confirm Delete (Single or Bulk)
    const handleConfirmDelete = async () => {
        try {
            setIsDeleting(true);

            if (isBulkDelete) {
                const res = await userService.bulkDeleteUsers(selectedIds);
                showToast("success", res.message || `Deleted ${selectedIds.length} users successfully.`);
                setSelectedIds([]);
            } else if (userToDelete) {
                const res = await userService.deleteUser(userToDelete.id);
                showToast("success", res.message || "User deleted successfully.");
            }

            setDeleteModalOpen(false);
            setUserToDelete(null);
            loadUsers();
            loadStats();
        } catch (error) {
            showToast("error", error.response?.data?.message || "Failed to delete user account.");
        } finally {
            setIsDeleting(false);
        }
    };

    // Toggle Status
    const handleToggleStatus = async (user) => {
        try {
            const newStatus = user.status === "active" ? "inactive" : "active";
            const res = await userService.toggleUserStatus(user.id, newStatus);
            showToast("success", `User "${user.name}" is now marked as ${newStatus}.`);

            // Optimistic in-place update
            setUsers((prev) =>
                prev.map((u) => (u.id === user.id ? { ...u, status: newStatus } : u))
            );
            loadStats();
        } catch (error) {
            showToast("error", "Could not change status.");
            loadUsers();
        }
    };

    // Bulk Status Change
    const handleBulkStatusChange = async (newStatus) => {
        if (selectedIds.length === 0) return;
        try {
            const res = await userService.bulkUpdateStatus(selectedIds, newStatus);
            showToast("success", res.message || `Updated ${selectedIds.length} users to ${newStatus}.`);
            setSelectedIds([]);
            loadUsers();
            loadStats();
        } catch (error) {
            showToast("error", "Failed to update selected users.");
        }
    };

    // Export Users to CSV
    const handleExportCSV = () => {
        if (users.length === 0) {
            showToast("warning", "No user records to export.");
            return;
        }

        const headers = ["ID", "Name", "Email", "Role", "Department", "Designation", "Status", "Phone", "Employment Type", "Joining Date", "Salary"];
        const rows = users.map((u) => [
            u.id,
            `"${(u.name || "").replace(/"/g, '""')}"`,
            `"${u.email || ""}"`,
            u.role || "user",
            `"${u.department || ""}"`,
            `"${u.designation || ""}"`,
            u.status || "active",
            `"${u.phone || ""}"`,
            u.employment_type || "full-time",
            u.joining_date || "",
            u.salary || "",
        ]);

        const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `hrms_users_export_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        showToast("info", "User directory exported to CSV successfully.");
    };

    return (
        <div className="user-management-page">
            {/* Page Header */}
            <div className="um-header-section">
                <div className="um-title-group">
                    <h1>Employee & User Directory</h1>
                    <p>Manage enterprise personnel, roles, permissions, department assignments, and account statuses.</p>
                </div>
                <div className="um-header-actions">
                    <button
                        type="button"
                        className="btn-export-outline"
                        onClick={handleExportCSV}
                        title="Download CSV report"
                    >
                        <FaFileExport /> Export CSV
                    </button>
                    <button
                        type="button"
                        className="btn-primary-action"
                        onClick={handleOpenCreateModal}
                    >
                        <FaUserPlus /> Add New User
                    </button>
                </div>
            </div>

            {/* KPI Statistics */}
            <UserStatsCards stats={stats} isLoading={statsLoading} />

            {/* Main Content Area Card */}
            <div className="um-content-card">
                {/* Search & Filter Bar */}
                <div className="um-toolbar">
                    <div className="search-box-wrapper">
                        <FaSearch className="search-icon" />
                        <input
                            type="text"
                            placeholder="Search by name, email, phone, designation..."
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="search-input"
                        />
                        {search && (
                            <button
                                type="button"
                                className="search-clear-btn"
                                onClick={() => setSearch("")}
                            >
                                <FaTimesCircle />
                            </button>
                        )}
                    </div>

                    <div className="filter-controls-group">
                        {/* Role Filter */}
                        <div className="filter-select-wrapper">
                            <select
                                value={roleFilter}
                                onChange={(e) => {
                                    setRoleFilter(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="filter-select"
                                aria-label="Filter by role"
                            >
                                <option value="all">All Roles</option>
                                <option value="admin">Administrator</option>
                                <option value="employee">Employee</option>
                                <option value="user">Standard User</option>
                            </select>
                        </div>

                        {/* Department Filter */}
                        <div className="filter-select-wrapper">
                            <select
                                value={departmentFilter}
                                onChange={(e) => {
                                    setDepartmentFilter(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="filter-select"
                                aria-label="Filter by department"
                            >
                                <option value="all">All Departments</option>
                                {DEPARTMENTS.map((dept) => (
                                    <option key={dept} value={dept}>{dept}</option>
                                ))}
                            </select>
                        </div>

                        {/* Status Filter */}
                        <div className="filter-select-wrapper">
                            <select
                                value={statusFilter}
                                onChange={(e) => {
                                    setStatusFilter(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="filter-select"
                                aria-label="Filter by status"
                            >
                                <option value="all">All Statuses</option>
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                                <option value="suspended">Suspended</option>
                            </select>
                        </div>

                        {/* View Switcher */}
                        <div className="view-mode-toggle">
                            <button
                                type="button"
                                className={`view-btn ${viewMode === "table" ? "active" : ""}`}
                                onClick={() => setViewMode("table")}
                                title="Table View"
                            >
                                <FaList />
                            </button>
                            <button
                                type="button"
                                className={`view-btn ${viewMode === "grid" ? "active" : ""}`}
                                onClick={() => setViewMode("grid")}
                                title="Card Grid View"
                            >
                                <FaThLarge />
                            </button>
                        </div>

                        {/* Refresh Button */}
                        <button
                            type="button"
                            className="btn-icon-refresh"
                            onClick={() => {
                                loadUsers();
                                loadStats();
                            }}
                            title="Refresh data"
                        >
                            <FaRedo className={isLoading ? "spin" : ""} />
                        </button>
                    </div>
                </div>

                {/* Bulk Actions Banner (appears when items are selected) */}
                {selectedIds.length > 0 && (
                    <div className="bulk-actions-banner animate-slide-down">
                        <div className="bulk-count">
                            <span><strong>{selectedIds.length}</strong> users selected</span>
                        </div>
                        <div className="bulk-buttons">
                            <button
                                type="button"
                                className="bulk-btn activate"
                                onClick={() => handleBulkStatusChange("active")}
                            >
                                <FaCheck /> Set Active
                            </button>
                            <button
                                type="button"
                                className="bulk-btn deactivate"
                                onClick={() => handleBulkStatusChange("inactive")}
                            >
                                <FaTimes /> Set Inactive
                            </button>
                            <button
                                type="button"
                                className="bulk-btn delete"
                                onClick={handleOpenBulkDeleteModal}
                            >
                                <FaTrash /> Delete Selected
                            </button>
                            <button
                                type="button"
                                className="bulk-btn cancel"
                                onClick={() => setSelectedIds([])}
                            >
                                Clear
                            </button>
                        </div>
                    </div>
                )}

                {/* Main View: Table or Grid */}
                {viewMode === "table" ? (
                    <UserTable
                        users={users}
                        isLoading={isLoading}
                        selectedIds={selectedIds}
                        onSelectAll={handleSelectAll}
                        onSelectOne={handleSelectOne}
                        sortBy={sortBy}
                        sortOrder={sortOrder}
                        onSort={handleSort}
                        onViewUser={handleOpenViewModal}
                        onEditUser={handleOpenEditModal}
                        onDeleteUser={handleOpenDeleteModal}
                        onToggleStatus={handleToggleStatus}
                        currentUserId={currentUser?.id}
                    />
                ) : (
                    <UserCardGrid
                        users={users}
                        isLoading={isLoading}
                        onViewUser={handleOpenViewModal}
                        onEditUser={handleOpenEditModal}
                        onDeleteUser={handleOpenDeleteModal}
                        onToggleStatus={handleToggleStatus}
                        currentUserId={currentUser?.id}
                    />
                )}

                {/* Pagination Controls */}
                <div className="um-pagination-footer">
                    <div className="pagination-info">
                        Showing <strong>{pagination.from || 0}</strong> to <strong>{pagination.to || 0}</strong> of <strong>{pagination.total || 0}</strong> entries
                    </div>

                    <div className="pagination-controls-group">
                        <div className="per-page-select-wrapper">
                            <span>Show</span>
                            <select
                                value={perPage}
                                onChange={(e) => {
                                    setPerPage(Number(e.target.value));
                                    setCurrentPage(1);
                                }}
                                className="per-page-select"
                            >
                                <option value={5}>5</option>
                                <option value={10}>10</option>
                                <option value={25}>25</option>
                                <option value={50}>50</option>
                            </select>
                            <span>per page</span>
                        </div>

                        <div className="pagination-buttons">
                            <button
                                type="button"
                                className="page-btn nav-btn"
                                disabled={currentPage <= 1 || isLoading}
                                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                            >
                                <FaChevronLeft /> Prev
                            </button>

                            {[...Array(pagination.last_page || 1)].map((_, idx) => {
                                const pageNum = idx + 1;
                                // Display nearby pages if many pages
                                if (
                                    pageNum === 1 ||
                                    pageNum === pagination.last_page ||
                                    (pageNum >= currentPage - 2 && pageNum <= currentPage + 2)
                                ) {
                                    return (
                                        <button
                                            key={pageNum}
                                            type="button"
                                            className={`page-btn ${currentPage === pageNum ? "active" : ""}`}
                                            onClick={() => setCurrentPage(pageNum)}
                                        >
                                            {pageNum}
                                        </button>
                                    );
                                }
                                if (
                                    (pageNum === currentPage - 3 && pageNum > 1) ||
                                    (pageNum === currentPage + 3 && pageNum < pagination.last_page)
                                ) {
                                    return <span key={pageNum} className="page-ellipsis">&hellip;</span>;
                                }
                                return null;
                            })}

                            <button
                                type="button"
                                className="page-btn nav-btn"
                                disabled={currentPage >= (pagination.last_page || 1) || isLoading}
                                onClick={() => setCurrentPage((p) => Math.min(p + 1, pagination.last_page || 1))}
                            >
                                Next <FaChevronRight />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Form Modal (Create / Edit) */}
            <UserFormModal
                isOpen={formModalOpen}
                onClose={() => {
                    setFormModalOpen(false);
                    setEditingUser(null);
                }}
                onSubmit={handleFormSubmit}
                user={editingUser}
                isSubmitting={isSubmitting}
                serverErrors={serverErrors}
            />

            {/* Details Modal */}
            <UserDetailsModal
                isOpen={detailsModalOpen}
                onClose={() => {
                    setDetailsModalOpen(false);
                    setViewingUser(null);
                }}
                user={viewingUser}
                onEdit={handleOpenEditModal}
            />

            {/* Delete Confirmation Modal */}
            <DeleteConfirmModal
                isOpen={deleteModalOpen}
                onClose={() => {
                    setDeleteModalOpen(false);
                    setUserToDelete(null);
                }}
                onConfirm={handleConfirmDelete}
                user={userToDelete}
                isDeleting={isDeleting}
                isBulk={isBulkDelete}
                count={selectedIds.length}
            />
        </div>
    );
}

export default UserManagement;
