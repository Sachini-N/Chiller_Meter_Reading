import React from 'react';

function DeleteModal({ title, targetName, warningText, onCancel, onDelete, buttonText }) {
  return (
    <div className="modal-overlay">
      <div className="modal-card">
        <div className="modal-header">
          <h3>{title || "Confirm Delete"}</h3>
        </div>
        <div className="modal-body">
          <p>Are you sure you want to delete <strong>{targetName}</strong>?</p>
          <p className="modal-warning-text">{warningText || "This action cannot be undone."}</p>
        </div>
        <div className="modal-actions">
          <button
            className="btn-secondary"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            className="btn-danger"
            onClick={onDelete}
          >
            {buttonText || "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default DeleteModal;
