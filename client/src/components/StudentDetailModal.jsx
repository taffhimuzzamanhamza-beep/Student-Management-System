import React, { useEffect, useState } from 'react';
import { X, Mail, MapPin, Building2, Award, Calendar, User } from 'lucide-react';
import { studentAPI } from '../api/api';

const StudentDetailModal = ({ studentId, onClose }) => {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!studentId) return;
    let active = true;

    const fetchStudent = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await studentAPI.getById(studentId);
        if (active) {
          setStudent(res.data.data);
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || 'Failed to load student details.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchStudent();
    return () => {
      active = false;
    };
  }, [studentId]);

  if (!studentId) return null;

  const getInitials = (name = '') =>
    name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

  const getGradeLabel = (marks) => {
    if (marks >= 90) return { label: 'O (Outstanding)', tone: 'emerald' };
    if (marks >= 80) return { label: 'A+ (Excellent)', tone: 'blue' };
    if (marks >= 70) return { label: 'A (Very Good)', tone: 'indigo' };
    if (marks >= 60) return { label: 'B (Good)', tone: 'amber' };
    return { label: 'C (Pass / Needs Focus)', tone: 'rose' };
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card detail-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Student Profile</h3>
          <button
            type="button"
            className="btn-icon-close"
            onClick={onClose}
            aria-label="Close profile modal"
          >
            <X size={20} />
          </button>
        </div>

        {loading ? (
          <div className="modal-loading">Loading student details...</div>
        ) : error ? (
          <div className="alert-error">{error}</div>
        ) : (
          student && (
            <div className="detail-body">
              <div className="detail-hero">
                <div className="avatar-lg">{getInitials(student.name)}</div>
                <div>
                  <h2>{student.name}</h2>
                  <p className="detail-email">
                    <Mail size={14} /> {student.email}
                  </p>
                  <div className="detail-badges">
                    <span className="dept-pill">{student.department}</span>
                    <span
                      className={`grade-pill tone-${
                        getGradeLabel(student.marks).tone
                      }`}
                    >
                      {getGradeLabel(student.marks).label}
                    </span>
                  </div>
                </div>
              </div>

              <div className="detail-grid">
                <div className="detail-stat">
                  <Award size={18} />
                  <div>
                    <span>Marks</span>
                    <strong>{student.marks} / 100</strong>
                  </div>
                </div>

                <div className="detail-stat">
                  <User size={18} />
                  <div>
                    <span>Age</span>
                    <strong>{student.age} years</strong>
                  </div>
                </div>

                <div className="detail-stat">
                  <MapPin size={18} />
                  <div>
                    <span>City</span>
                    <strong>{student.city}</strong>
                  </div>
                </div>

                <div className="detail-stat">
                  <Building2 size={18} />
                  <div>
                    <span>Department</span>
                    <strong>{student.department}</strong>
                  </div>
                </div>
              </div>

              <div className="detail-meta">
                <Calendar size={14} />
                <span>
                  Record ID: <code>{student._id}</code>
                </span>
              </div>
            </div>
          )
        )}

        <div className="modal-footer">
          <button type="button" className="btn-primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudentDetailModal;
