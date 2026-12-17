import React, { useState, useEffect, useCallback } from 'react';
import {
  GraduationCap,
  Users,
  BarChart3,
  LogOut,
  Plus,
  Search,
  RotateCcw,
  Eye,
  Pencil,
  Trash2,
  Award,
  Building2,
  SlidersHorizontal,
  ShieldCheck,
  BookOpen,
  Menu,
  X,
  User,
} from 'lucide-react';
import { studentAPI } from '../api/api';
import { useAuth } from '../context/AuthContext';
import StudentModal from './StudentModal';
import StudentDetailModal from './StudentDetailModal';
import DeleteModal from './DeleteModal';
import AnalyticsView from './AnalyticsView';
import StudentProfileView from './StudentProfileView';

const Dashboard = ({ showToast }) => {
  const { user, isAdmin, logout } = useAuth();

  const [activeTab, setActiveTab] = useState('students'); // 'students' | 'analytics'
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');

  // Search, Filter & Sort state
  const [filters, setFilters] = useState({
    search: '',
    city: '',
    department: '',
    marksGt: '',
    minAge: '',
    maxAge: '',
    order: '',
  });

  // Modal states
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [saving, setSaving] = useState(false);

  const [viewingStudentId, setViewingStudentId] = useState(null);

  const [deletingStudent, setDeletingStudent] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchStudents = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setFetchError('');
    try {
      const params = {};
      if (filters.search.trim()) params.search = filters.search.trim();
      if (filters.city.trim()) params.city = filters.city.trim();
      if (filters.department) params.department = filters.department;
      if (filters.marksGt !== '') params.marksGt = filters.marksGt;
      if (filters.minAge !== '') params.minAge = filters.minAge;
      if (filters.maxAge !== '') params.maxAge = filters.maxAge;
      if (filters.order) {
        params.sortBy = 'marks';
        params.order = filters.order;
      }

      const res = await studentAPI.getAll(params);
      setStudents(res.data.data || []);
    } catch (err) {
      const msg =
        err.response?.data?.message || 'Failed to load students from API.';
      setFetchError(msg);
      if (err.response?.status === 401) {
        logout();
      }
    } finally {
      setLoading(false);
    }
  }, [filters, isAdmin, logout]);

  useEffect(() => {
    if (!isAdmin) return;
    const timer = setTimeout(() => {
      fetchStudents();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchStudents, isAdmin]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const resetFilters = () => {
    setFilters({
      search: '',
      city: '',
      department: '',
      marksGt: '',
      minAge: '',
      maxAge: '',
      order: '',
    });
  };

  const hasActiveFilters = Object.values(filters).some((v) => v !== '');

  // CRUD handlers (Admin only)
  const handleOpenAdd = () => {
    setEditingStudent(null);
    setFormModalOpen(true);
  };

  const handleOpenEdit = (student) => {
    setEditingStudent(student);
    setFormModalOpen(true);
  };

  const handleSaveStudent = async (payload) => {
    setSaving(true);
    try {
      if (editingStudent) {
        await studentAPI.update(editingStudent._id, payload);
        showToast('Student record updated successfully!', 'success');
      } else {
        await studentAPI.create(payload);
        showToast('New student added successfully!', 'success');
      }
      setFormModalOpen(false);
      setEditingStudent(null);
      fetchStudents();
    } catch (err) {
      showToast(
        err.response?.data?.message || 'Operation failed. Check permissions.',
        'error'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingStudent) return;
    setDeleting(true);
    try {
      await studentAPI.remove(deletingStudent._id);
      showToast(`${deletingStudent.name} deleted.`, 'success');
      setDeletingStudent(null);
      fetchStudents();
    } catch (err) {
      showToast(
        err.response?.data?.message || 'Failed to delete student.',
        'error'
      );
    } finally {
      setDeleting(false);
    }
  };

  // Summary statistics
  const totalStudents = students.length;
  const averageMarks = totalStudents
    ? (students.reduce((sum, s) => sum + s.marks, 0) / totalStudents).toFixed(1)
    : '0.0';
  const highestMarks = totalStudents
    ? Math.max(...students.map((s) => s.marks))
    : 0;
  const uniqueDepts = new Set(students.map((s) => s.department)).size;

  const getInitials = (name = '') =>
    name
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

  const getMarksTone = (marks) => {
    if (marks >= 85) return 'emerald';
    if (marks >= 70) return 'blue';
    if (marks >= 50) return 'amber';
    return 'rose';
  };

  const availableDepts = Array.from(
    new Set([
      'CSE',
      'ECE',
      'IT',
      'ME',
      'CE',
      'EE',
      'AI & DS',
      ...students.map((s) => s.department),
    ])
  );

  return (
    <div className="app-shell">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-logo">
            <GraduationCap size={22} />
          </div>
          <div>
            <h2>EduManage</h2>
            <span>BTech Portal</span>
          </div>
          <button
            type="button"
            className="mobile-close-btn"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <p className="nav-section-label">Academics</p>
          {isAdmin ? (
            <>
              <button
                type="button"
                className={`nav-link ${activeTab === 'students' ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab('students');
                  setSidebarOpen(false);
                }}
              >
                <Users size={18} />
                <span>Students Directory</span>
              </button>

              <button
                type="button"
                className={`nav-link ${activeTab === 'analytics' ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab('analytics');
                  setSidebarOpen(false);
                }}
              >
                <BarChart3 size={18} />
                <span>Analytics & Insights</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              className="nav-link active"
              onClick={() => setSidebarOpen(false)}
            >
              <User size={18} />
              <span>My Academic Profile</span>
            </button>
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="user-mini-card">
            <div className="avatar-sm">{getInitials(user?.name || user?.email)}</div>
            <div className="user-mini-info">
              <strong>{user?.name || 'User'}</strong>
              <span>{user?.email}</span>
            </div>
          </div>

          <button type="button" className="btn-logout" onClick={logout}>
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>
            <div>
              <h1>
                {!isAdmin
                  ? 'My Academic Profile'
                  : activeTab === 'students'
                  ? 'Students Directory'
                  : 'Academic Analytics'}
              </h1>
              <p className="topbar-sub">
                {!isAdmin
                  ? 'View your personal student record'
                  : 'Manage student profiles, marks, and department insights'}
              </p>
            </div>
          </div>

          <div className="topbar-right">
            <span
              className={`role-badge ${isAdmin ? 'role-admin' : 'role-student'}`}
            >
              {isAdmin ? <ShieldCheck size={15} /> : <BookOpen size={15} />}
              {isAdmin ? 'Admin Access' : 'Student (Own Record)'}
            </span>

            {isAdmin && activeTab === 'students' && (
              <button type="button" className="btn-primary" onClick={handleOpenAdd}>
                <Plus size={18} />
                <span>Add Student</span>
              </button>
            )}
          </div>
        </header>

        <main className="page-content">
          {!isAdmin ? (
            <StudentProfileView />
          ) : (
            <>
              {/* Summary Stats Row */}
          <section className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon indigo">
                <Users size={20} />
              </div>
              <div>
                <span className="stat-label">Visible Students</span>
                <strong className="stat-value">{totalStudents}</strong>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon emerald">
                <Award size={20} />
              </div>
              <div>
                <span className="stat-label">Average Marks</span>
                <strong className="stat-value">{averageMarks}%</strong>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon amber">
                <BarChart3 size={20} />
              </div>
              <div>
                <span className="stat-label">Highest Score</span>
                <strong className="stat-value">{highestMarks}%</strong>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon blue">
                <Building2 size={20} />
              </div>
              <div>
                <span className="stat-label">Departments</span>
                <strong className="stat-value">{uniqueDepts}</strong>
              </div>
            </div>
          </section>

          {activeTab === 'students' && (
            <>
              {/* Search, Filter & Sort Toolbar */}
              <section className="panel-card filter-panel">
                <div className="filter-header">
                  <div className="filter-title">
                    <SlidersHorizontal size={16} />
                    <span>Search, Filter & Sort</span>
                  </div>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      className="btn-link-reset"
                      onClick={resetFilters}
                    >
                      <RotateCcw size={14} />
                      Reset Filters
                    </button>
                  )}
                </div>

                <div className="filters-grid">
                  <div className="filter-field search-field">
                    <label>Quick Search</label>
                    <div className="input-with-icon">
                      <Search size={16} />
                      <input
                        type="text"
                        name="search"
                        placeholder="Search name, email, city..."
                        value={filters.search}
                        onChange={handleFilterChange}
                      />
                    </div>
                  </div>

                  <div className="filter-field">
                    <label>City</label>
                    <input
                      type="text"
                      name="city"
                      placeholder="e.g. Pune"
                      value={filters.city}
                      onChange={handleFilterChange}
                    />
                  </div>

                  <div className="filter-field">
                    <label>Department</label>
                    <select
                      name="department"
                      value={filters.department}
                      onChange={handleFilterChange}
                    >
                      <option value="">All Departments</option>
                      {availableDepts.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="filter-field">
                    <label>Marks Greater Than</label>
                    <input
                      type="number"
                      name="marksGt"
                      min={0}
                      max={100}
                      placeholder="e.g. 80"
                      value={filters.marksGt}
                      onChange={handleFilterChange}
                    />
                  </div>

                  <div className="filter-field">
                    <label>Min Age</label>
                    <input
                      type="number"
                      name="minAge"
                      min={15}
                      max={100}
                      placeholder="18"
                      value={filters.minAge}
                      onChange={handleFilterChange}
                    />
                  </div>

                  <div className="filter-field">
                    <label>Max Age</label>
                    <input
                      type="number"
                      name="maxAge"
                      min={15}
                      max={100}
                      placeholder="24"
                      value={filters.maxAge}
                      onChange={handleFilterChange}
                    />
                  </div>

                  <div className="filter-field">
                    <label>Sort by Marks</label>
                    <select
                      name="order"
                      value={filters.order}
                      onChange={handleFilterChange}
                    >
                      <option value="">Newest First</option>
                      <option value="desc">Marks: High to Low</option>
                      <option value="asc">Marks: Low to High</option>
                    </select>
                  </div>
                </div>
              </section>

              {/* Students Data Table */}
              <section className="panel-card">
                <div className="panel-header">
                  <div>
                    <h3>Student Records</h3>
                    <p>
                      Showing {students.length}{' '}
                      {students.length === 1 ? 'record' : 'records'}
                      {!isAdmin && ' • View-only mode enabled for Student role'}
                    </p>
                  </div>
                </div>

                {fetchError && <div className="alert-error">{fetchError}</div>}

                {loading ? (
                  <div className="table-state">Loading student records...</div>
                ) : students.length === 0 ? (
                  <div className="table-state empty">
                    <Users size={36} />
                    <h4>No matching students found</h4>
                    <p>
                      {hasActiveFilters
                        ? 'Try clearing or adjusting your search filters.'
                        : isAdmin
                        ? 'Click "Add Student" to create your first record.'
                        : 'No student records have been added yet.'}
                    </p>
                  </div>
                ) : (
                  <div className="table-scroll">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Student</th>
                          <th>Age</th>
                          <th>Department</th>
                          <th>City</th>
                          <th>Marks</th>
                          <th className="text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {students.map((st, index) => {
                          const tone = getMarksTone(st.marks);
                          return (
                            <tr key={st._id}>
                              <td className="row-index">{index + 1}</td>
                              <td>
                                <div className="student-cell">
                                  <div className="avatar-table">
                                    {getInitials(st.name)}
                                  </div>
                                  <div>
                                    <div className="student-name">{st.name}</div>
                                    <div className="student-email">{st.email}</div>
                                  </div>
                                </div>
                              </td>
                              <td>{st.age} yrs</td>
                              <td>
                                <span className="dept-pill">{st.department}</span>
                              </td>
                              <td>{st.city}</td>
                              <td>
                                <div className="marks-cell">
                                  <span className={`marks-badge tone-${tone}`}>
                                    {st.marks}%
                                  </span>
                                  <div className="mini-bar">
                                    <div
                                      className={`mini-bar-fill tone-${tone}`}
                                      style={{ width: `${st.marks}%` }}
                                    />
                                  </div>
                                </div>
                              </td>
                              <td>
                                <div className="action-buttons">
                                  <button
                                    type="button"
                                    className="action-btn view"
                                    title="View details"
                                    onClick={() => setViewingStudentId(st._id)}
                                  >
                                    <Eye size={16} />
                                  </button>

                                  {isAdmin && (
                                    <>
                                      <button
                                        type="button"
                                        className="action-btn edit"
                                        title="Edit student"
                                        onClick={() => handleOpenEdit(st)}
                                      >
                                        <Pencil size={16} />
                                      </button>
                                      <button
                                        type="button"
                                        className="action-btn delete"
                                        title="Delete student"
                                        onClick={() => setDeletingStudent(st)}
                                      >
                                        <Trash2 size={16} />
                                      </button>
                                    </>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}

          {activeTab === 'analytics' && <AnalyticsView students={students} />}
            </>
          )}
        </main>
      </div>

      {/* Modals */}
      <StudentModal
        isOpen={formModalOpen}
        onClose={() => {
          setFormModalOpen(false);
          setEditingStudent(null);
        }}
        onSave={handleSaveStudent}
        student={editingStudent}
        saving={saving}
      />

      <StudentDetailModal
        studentId={viewingStudentId}
        onClose={() => setViewingStudentId(null)}
      />

      <DeleteModal
        student={deletingStudent}
        onClose={() => setDeletingStudent(null)}
        onConfirm={handleDeleteConfirm}
        deleting={deleting}
      />
    </div>
  );
};

export default Dashboard;
