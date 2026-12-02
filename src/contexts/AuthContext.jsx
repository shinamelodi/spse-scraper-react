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
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Load user dari localStorage
  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    const savedRole = localStorage.getItem('userRole');
    
    console.log('Loading auth from localStorage:', { token: !!token, savedUser: !!savedUser, savedRole });
    
    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
        setRole(savedRole);
        setIsAuthenticated(true);
        apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      } catch (e) {
        console.error('Error parsing user:', e);
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password, selectedRole) => {
    try {
      setLoading(true);
      
      console.log('🔐 LOGIN ATTEMPT:', { email, selectedRole });
      
      // Cek apakah apiClient tersedia
      if (!apiClient) {
        console.error('apiClient is undefined!');
        return { success: false, error: 'API Client tidak tersedia' };
      }
      
      const response = await apiClient.post('/auth/login', {
        email: email,
        password: password,
        role: selectedRole
      });
      
      console.log('📦 API RESPONSE:', response.data);
      
      if (response.data.success) {
        const { token, user: userData } = response.data;
        
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('userRole', userData.role);
        
        apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        
        setUser(userData);
        setRole(userData.role);
        setIsAuthenticated(true);
        
        console.log('✅ LOGIN SUCCESS! Redirecting to:', `/dashboard/${userData.role}`);
        window.location.href = `/dashboard/${userData.role}`;
        
        return { success: true };
      } else {
        console.log('❌ LOGIN FAILED:', response.data.message);
        return { success: false, error: response.data.message };
      }
    } catch (error) {
      console.error('❌ LOGIN EXCEPTION:', error);
      console.error('Error details:', error.response?.data);
      return { success: false, error: error.response?.data?.message || error.message };
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData, selectedRole) => {
    try {
      setLoading(true);
      
      console.log('📝 REGISTER ATTEMPT:', { email: userData.email, role: selectedRole });
      
      const response = await apiClient.post('/auth/register', {
        name: userData.name,
        email: userData.email,
        password: userData.password,
        role: selectedRole,
        company_name: userData.company_name || ''
      });
      
      console.log('📦 REGISTER RESPONSE:', response.data);
      
      return { success: true, data: response.data };
      
    } catch (error) {
      console.error('❌ REGISTER ERROR:', error);
      return { success: false, error: error.response?.data?.message || 'Registrasi gagal' };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    console.log('🔓 Logging out...');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('userRole');
    delete apiClient.defaults.headers.common['Authorization'];
    setUser(null);
    setRole(null);
    setIsAuthenticated(false);
    window.location.href = '/auth';
  };

  const value = {
    user,
    role,
    loading,
    login,
    register,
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