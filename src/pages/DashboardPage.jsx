// src/pages/DashboardPage.jsx
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/common/LoadingSpinner';

const DashboardPage = () => {
  const { role, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated) {
        navigate('/auth');
      } else if (role) {
        // Redirect ke dashboard sesuai role
        navigate(`/dashboard/${role}`);
      }
    }
  }, [role, isAuthenticated, loading, navigate]);

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
      <LoadingSpinner />
    </div>
  );
};

export default DashboardPage;