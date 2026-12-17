import React, { useState, useEffect } from 'react';
import { X, Save, UserPlus } from 'lucide-react';

const DEPARTMENTS = ['CSE', 'ECE', 'IT', 'ME', 'CE', 'EE', 'AI & DS'];

const StudentModal = ({ isOpen, onClose, onSave, student, saving }) => {
  const isEditing = Boolean(student);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    age: '',
    marks: '',
    city: '',
    department: 'CSE',
  });

  useEffect(() => {
    if (student) {
      setFormData({
        name: student.name || '',
        email: student.email || '',
        age: student.age ?? '',
        marks: student.marks ?? '',
        city: student.city || '',
        department: student.department || 'CSE',
      });
    } else {
      setFormData({
        name: '',
        email: '',
        age: '',
        marks: '',
        city: '',
        department: 'CSE',
      });
    }
  }, [student, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...formData,
      age: Number(formData.age),
      marks: Number(formData.marks),
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-wrap">
            <div className="modal-icon">
              {isEditing ? <Save size={18} /> : <UserPlus size={18} />}
            </div>
            <div>
              <h3>{isEditing ? 'Update Student Record' : 'Add New Student'}</h3>
              <p>
                {isEditing
                  ? 'Modify the student details and save changes.'
                  : 'Fill in the student information below.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="btn-icon-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="student-name">Full Name</label>
              <input
                id="student-name"
                name="name"
                type="text"
                placeholder="e.g. Aarav Sharma"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="student-email">Email Address</label>
              <input
                id="student-email"
                name="email"
                type="email"
                placeholder="aarav@btech.edu"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="student-age">Age (15 - 100)</label>
              <input
                id="student-age"
                name="age"
                type="number"
                min={15}
                max={100}
                placeholder="19"
                value={formData.age}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="student-marks">Marks (0 - 100)</label>
              <input
                id="student-marks"
                name="marks"
                type="number"
                min={0}
                max={100}
                step="0.5"
                placeholder="88"
                value={formData.marks}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="student-city">City</label>
              <input
                id="student-city"
                name="city"
                type="text"
                placeholder="e.g. Pune"
                value={formData.city}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="student-department">Department</label>
              <select
                id="student-department"
                name="department"
                value={formData.department}
                onChange={handleChange}
                required
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving
                ? 'Saving...'
                : isEditing
                ? 'Update Student'
                : 'Add Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StudentModal;
