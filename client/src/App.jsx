import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthPage from './components/AuthPage';
import Dashboard from './components/Dashboard';

const AppContent = () => {
  const { isAuthenticated, loading } = useAuth();
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((current) => (current?.message === message ? null : current));
    }, 3500);
  };

  if (loading) {
    return (
      <div className="splash-screen">
        <div className="spinner" />
        <p>Checking session...</p>
      </div>
    );
  }

  return (
    <>
      {isAuthenticated ? (
        <Dashboard showToast={showToast} />
      ) : (
        <AuthPage showToast={showToast} />
      )}

      {toast && (
        <div className={`toast toast-${toast.type}`} role="status">
          {toast.message}
        </div>
      )}
    </>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
