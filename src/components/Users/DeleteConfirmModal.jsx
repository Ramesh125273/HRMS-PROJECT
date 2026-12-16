import React from "react";
import { FaExclamationTriangle, FaTrash, FaSpinner } from "react-icons/fa";

function DeleteConfirmModal({ isOpen, onClose, onConfirm, user = null,
    isDeleting = false,
    isBulk = false,
    count = 0,
}) {
    if (!isOpen) return null;

    return (
        <div className="modal-backdrop-overlay">
            <div className="hrms-modal-container delete-confirm-modal">
                <div className="delete-modal-content">
                    <div className="delete-icon-circle">
                        <FaExclamationTriangle />
                    </div>

                    <h3>{isBulk ? `Delete ${count} Users?` : "Delete User Account?"}</h3>

                    <p className="delete-warning-text">
                        {isBulk ? (
                            <>
                                Are you sure you want to permanently delete <strong>{count} selected users</strong>?
                                This action cannot be undone and will remove all their records.
                            </>
                        ) : (
                            <>
                                Are you sure you want to permanently delete user account{" "}
                                <strong>"{user?.name}"</strong> ({user?.email})?
                                This action cannot be reversed.
                            </>
                        )}
                    </p>

                    <div className="delete-modal-actions">
                        <button type="button" className="btn-secondary" onClick={onClose} disabled={isDeleting} >
                            Cancel
                        </button>
                        <button type="button" className="btn-danger" onClick={onConfirm} disabled={isDeleting} >
                            {isDeleting ? (
                                <>
                                    <FaSpinner className="spinner-icon" /> Deleting...
                                </>
                            ) : (
                                <>
                                    <FaTrash /> Confirm Delete
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default DeleteConfirmModal;
