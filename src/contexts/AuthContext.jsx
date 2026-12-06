// src/contexts/AuthContext.jsx
import React, { createContext, useState, useContext, useEffect } from 'react';
import apiClient from '../services/api/apiClient';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Load user dari localStorage
  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    const savedRole = localStorage.getItem('userRole');

    if (savedToken && savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setToken(savedToken);
        setUser(parsedUser);
        setRole(savedRole || parsedUser.role || 'vendor');
        setIsAuthenticated(true);
        apiClient.defaults.headers.common['Authorization'] = `Bearer ${savedToken}`;
      } catch (e) {
        console.error('Error parsing user:', e);
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password, selectedRole) => {
    try {
      setLoading(true);

      const response = await apiClient.post('/auth/login', {
        email,
        password,
        role: selectedRole
      });

      if (response.data.success) {
        const { token: newToken, user: userData } = response.data;

        localStorage.setItem('token', newToken);
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('userRole', userData.role);

        apiClient.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;

        setToken(newToken);
        setUser(userData);
        setRole(userData.role);
        setIsAuthenticated(true);

        window.location.href = `/dashboard/${userData.role}`;

        return { success: true };
      }
      return { success: false, error: response.data.message };
    } catch (error) {
      return { success: false, error: error.response?.data?.message || error.message };
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData, selectedRole) => {
    try {
      setLoading(true);

      const response = await apiClient.post('/auth/register', {
        name: userData.name,
        email: userData.email,
        password: userData.password,
        role: selectedRole,
        company_name: userData.company_name || ''
      });

      return { success: true, data: response.data };
    } catch (error) {
      return { success: false, error: error.response?.data?.message || 'Registrasi gagal' };
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (name, companyName = user?.company_name || '') => {
    const response = await apiClient.put('/auth/profile', {
      name,
      company_name: companyName
    });

    if (!response.data.success) {
      throw new Error(response.data.message || 'Gagal memperbarui profil');
    }

    const updatedUser = response.data.user;
    localStorage.setItem('user', JSON.stringify(updatedUser));
    setUser(updatedUser);
    return updatedUser;
  };

  const changePassword = async (currentPassword, newPassword) => {
    const response = await apiClient.post('/auth/change-password', {
      currentPassword,
      newPassword
    });

    if (!response.data.success) {
      throw new Error(response.data.message || 'Gagal mengubah password');
    }
    return true;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('userRole');
    delete apiClient.defaults.headers.common['Authorization'];
    setToken(null);
    setUser(null);
    setRole(null);
    setIsAuthenticated(false);
    window.location.href = '/auth';
  };

  const value = {
    user,
    token,
    role,
    loading,
    login,
    register,
    updateProfile,
    changePassword,
    logout,
    isAuthenticated,
    isPPK: role === 'ppk',
    isPokja: role === 'pokja',
    isVendor: role === 'vendor'
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
