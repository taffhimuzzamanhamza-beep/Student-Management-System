import React, { useState } from 'react';
import {
  GraduationCap,
  Award,
  BarChart3,
  Users,
  Eye,
  EyeOff,
  ArrowRight,
  BookOpen,
  ShieldCheck,
} from 'lucide-react';
import { authAPI } from '../api/api';
import { useAuth } from '../context/AuthContext';

const AuthPage = ({ showToast }) => {
  const { saveSession } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student',
  });

  const handleChange = (e) => {
    setError('');
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (mode === 'register') {
        const res = await authAPI.register({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: formData.role,
        });
        saveSession(res.data.token, res.data.user);
        showToast('Account created! Welcome to EduManage.', 'success');
      } else {
        const res = await authAPI.login({
          email: formData.email,
          password: formData.password,
        });
        saveSession(res.data.token, res.data.user);
        showToast(`Welcome back, ${res.data.user.name}!`, 'success');
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        'Could not connect to server. Make sure the backend is running.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-wrapper">
      {/* Left Showcase Panel */}
      <div className="auth-hero">
        <div className="auth-hero-top">
          <div className="brand-badge">
            <GraduationCap size={24} />
            <span>EduManage</span>
          </div>
          <span className="semester-pill">Academic Portal</span>
        </div>

        <div className="auth-hero-content">
          <h1>
            Empowering Campus <br />
            Student Management
          </h1>
          <p>
            Organize student profiles, monitor academic performance across
            departments, and explore cohort insights from one unified workspace.
          </p>

          <div className="hero-preview-card">
            <div className="hero-preview-header">
              <div className="hero-preview-title">
                <BarChart3 size={16} />
                <span>Department Performance Snapshot</span>
              </div>
              <span className="hero-live-pill">Live Portal</span>
            </div>

            <div className="hero-preview-bars">
              <div className="hero-bar-item">
                <div className="hero-bar-label">
                  <span>Computer Science (CSE)</span>
                  <strong>91%</strong>
                </div>
                <div className="hero-bar-track">
                  <div className="hero-bar-fill" style={{ width: '91%' }} />
                </div>
              </div>

              <div className="hero-bar-item">
                <div className="hero-bar-label">
                  <span>AI &amp; Data Science</span>
                  <strong>86%</strong>
                </div>
                <div className="hero-bar-track">
                  <div className="hero-bar-fill" style={{ width: '86%' }} />
                </div>
              </div>

              <div className="hero-bar-item">
                <div className="hero-bar-label">
                  <span>Electronics (ECE)</span>
                  <strong>82%</strong>
                </div>
                <div className="hero-bar-track">
                  <div className="hero-bar-fill" style={{ width: '82%' }} />
                </div>
              </div>
            </div>
          </div>

          <div className="hero-highlights">
            <div className="hero-highlight-chip">
              <Users size={16} />
              <span>Smart Search &amp; Filters</span>
            </div>
            <div className="hero-highlight-chip">
              <Award size={16} />
              <span>Grades &amp; Top Performers</span>
            </div>
          </div>
        </div>

        <div className="auth-hero-footer">
          <span>BTech Student Directory &amp; Performance Suite</span>
        </div>
      </div>

      {/* Right Auth Form Panel */}
      <div className="auth-form-panel">
        <div className="auth-card">
          <div className="auth-tabs">
            <button
              type="button"
              className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
              onClick={() => {
                setMode('login');
                setError('');
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
              onClick={() => {
                setMode('register');
                setError('');
              }}
            >
              Create Account
            </button>
          </div>

          <div className="auth-header">
            <h2>
              {mode === 'login' ? 'Welcome back' : 'Create your account'}
            </h2>
            <p>
              {mode === 'login'
                ? 'Enter your email and password to access the portal.'
                : 'Register as a Student or Admin to explore the system.'}
            </p>
          </div>

          {error && <div className="alert-error">{error}</div>}

          <form onSubmit={handleSubmit} className="auth-form">
            {mode === 'register' && (
              <div className="form-group">
                <label htmlFor="name">Full Name</label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="e.g. Aarav Sharma"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
            )}

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@college.edu"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="password-input-wrap">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Minimum 6 characters"
                  value={formData.password}
                  onChange={handleChange}
                  minLength={6}
                  required
                />
                <button
                  type="button"
                  className="icon-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <div className="form-group">
                <label>Account Role</label>
                <div className="role-selector">
                  <button
                    type="button"
                    className={`role-option ${
                      formData.role === 'student' ? 'selected' : ''
                    }`}
                    onClick={() =>
                      setFormData((prev) => ({ ...prev, role: 'student' }))
                    }
                  >
                    <BookOpen size={16} />
                    <div>
                      <span className="role-name">Student</span>
                      <span className="role-desc">View your own record</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    className={`role-option ${
                      formData.role === 'admin' ? 'selected' : ''
                    }`}
                    onClick={() =>
                      setFormData((prev) => ({ ...prev, role: 'admin' }))
                    }
                  >
                    <ShieldCheck size={16} />
                    <div>
                      <span className="role-name">Admin</span>
                      <span className="role-desc">Create, edit & delete</span>
                    </div>
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              className="btn-primary btn-full"
              disabled={submitting}
            >
              {submitting
                ? 'Please wait...'
                : mode === 'login'
                ? 'Sign In to Dashboard'
                : 'Register & Continue'}
              {!submitting && <ArrowRight size={18} />}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
