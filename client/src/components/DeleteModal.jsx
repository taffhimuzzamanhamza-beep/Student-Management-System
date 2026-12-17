import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

const DeleteModal = ({ student, onClose, onConfirm, deleting }) => {
  if (!student) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card delete-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-wrap">
            <div className="modal-icon danger">
              <AlertTriangle size={18} />
            </div>
            <div>
              <h3>Delete Student Record</h3>
              <p>This action cannot be undone.</p>
            </div>
          </div>
          <button
            type="button"
            className="btn-icon-close"
            onClick={onClose}
            aria-label="Close delete modal"
          >
            <X size={20} />
          </button>
        </div>

        <p className="delete-message">
          Are you sure you want to permanently remove{' '}
          <strong>{student.name}</strong> ({student.department} • {student.email})
          from the student directory?
        </p>

        <div className="modal-footer">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn-danger"
            onClick={onConfirm}
            disabled={deleting}
          >
            {deleting ? 'Deleting...' : 'Delete Student'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteModal;
