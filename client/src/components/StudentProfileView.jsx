import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  Building2,
  Mail,
  MapPin,
  User,
  Lock,
  GraduationCap,
  RefreshCw,
} from 'lucide-react';
import { studentAPI } from '../api/api';
import { useAuth } from '../context/AuthContext';

const StudentProfileView = () => {
  const { user, logout } = useAuth();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');

  const loadMyRecord = useCallback(async () => {
    setLoading(true);
    setError('');
    setNotFound(false);

    try {
      const res = await studentAPI.getMyProfile();
      setStudent(res.data.data);
    } catch (err) {
      const status = err.response?.status;

      if (status === 401) {
        logout();
        return;
      }

      // Fallback to /api/students if backend process hasn't been restarted for /me yet
      if (status === 400 || status === 404) {
        try {
          const listRes = await studentAPI.getAll();
          const list = listRes.data.data || [];
          const matched = list.find(
            (s) =>
              s.email?.toLowerCase().trim() ===
              user?.email?.toLowerCase().trim()
          );
          if (matched) {
            setStudent(matched);
          } else {
            setStudent(null);
            setNotFound(true);
          }
        } catch (fallbackErr) {
          if (fallbackErr.response?.status === 401) {
            logout();
            return;
          }
          setError(
            fallbackErr.response?.data?.message ||
              'Could not load your student record.'
          );
        }
      } else {
        setError(
          err.response?.data?.message || 'Could not load your student record.'
        );
      }
    } finally {
      setLoading(false);
    }
  }, [logout, user?.email]);

  useEffect(() => {
    loadMyRecord();
  }, [loadMyRecord]);

  const getInitials = (name = '') =>
    name
      .split(' ')
      .filter(Boolean)
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'ST';

  const getGradeInfo = (marks) => {
    if (marks >= 90) return { label: 'O • Outstanding', tone: 'emerald' };
    if (marks >= 80) return { label: 'A+ • Excellent', tone: 'blue' };
    if (marks >= 70) return { label: 'A • Very Good', tone: 'indigo' };
    if (marks >= 60) return { label: 'B • Good', tone: 'amber' };
    return { label: 'C • Pass', tone: 'rose' };
  };

  if (loading) {
    return (
      <div className="panel-card table-state">
        Loading your academic profile...
      </div>
    );
  }

  if (error) {
    return (
      <div className="panel-card">
        <div className="alert-error">{error}</div>
        <button type="button" className="btn-secondary" onClick={loadMyRecord}>
          <RefreshCw size={15} />
          Try Again
        </button>
      </div>
    );
  }

  if (notFound || !student) {
    return (
      <div className="student-profile-wrap">
        <div className="panel-card profile-hero-card">
          <div className="profile-hero-left">
            <div className="avatar-lg">
              {getInitials(user?.name || user?.email)}
            </div>
            <div>
              <div className="profile-title-row">
                <h2>{user?.name || 'Student'}</h2>
                <span className="dept-pill">Student Account</span>
              </div>
              <p className="detail-email">
                <Mail size={14} /> {user?.email}
              </p>
              <div className="detail-badges">
                <span className="readonly-chip">
                  <Lock size={12} /> View-Only Access
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="panel-card profile-empty-card">
          <div className="profile-empty-icon">
            <GraduationCap size={32} />
          </div>
          <h3>Academic Record Pending Admin Entry</h3>
          <p>
            Your Student account is active, and your view is restricted to your
            own record. Ask an Admin to add a student record using your email (
            <strong>{user?.email}</strong>) so your marks, department, age, and
            city appear here.
          </p>
          <button
            type="button"
            className="btn-secondary"
            onClick={loadMyRecord}
          >
            <RefreshCw size={15} />
            Refresh Profile
          </button>
        </div>
      </div>
    );
  }

  const grade = getGradeInfo(student.marks);

  return (
    <div className="student-profile-wrap">
      <div className="panel-card profile-hero-card">
        <div className="profile-hero-left">
          <div className="avatar-lg">{getInitials(student.name)}</div>
          <div>
            <div className="profile-title-row">
              <h2>{student.name}</h2>
              <span className="dept-pill">{student.department}</span>
            </div>
            <p className="detail-email">
              <Mail size={14} /> {student.email}
            </p>
            <div className="detail-badges">
              <span className={`grade-pill tone-${grade.tone}`}>
                {grade.label}
              </span>
              <span className="readonly-chip">
                <Lock size={12} /> View-Only Access
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon emerald">
            <Award size={20} />
          </div>
          <div>
            <span className="stat-label">Academic Marks</span>
            <strong className="stat-value">{student.marks} / 100</strong>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon indigo">
            <Building2 size={20} />
          </div>
          <div>
            <span className="stat-label">Department</span>
            <strong className="stat-value">{student.department}</strong>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon blue">
            <User size={20} />
          </div>
          <div>
            <span className="stat-label">Age</span>
            <strong className="stat-value">{student.age} yrs</strong>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon amber">
            <MapPin size={20} />
          </div>
          <div>
            <span className="stat-label">City</span>
            <strong className="stat-value">{student.city}</strong>
          </div>
        </div>
      </div>

      <div className="panel-card">
        <div className="panel-header">
          <div>
            <h3>Performance Summary</h3>
            <p>
              Only administrators can create, update, or delete student records.
            </p>
          </div>
          <button
            type="button"
            className="btn-secondary"
            onClick={loadMyRecord}
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        <div className="profile-progress-box">
          <div className="dept-bar-meta">
            <span>Overall Score</span>
            <strong>{student.marks}%</strong>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${Math.min(100, student.marks)}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentProfileView;
