// src/App.js - Complete Upgrade with Modern Theme & Dark Mode + Role Based Routing
import React, { useEffect, useState, Suspense, lazy, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';
import './styles/modern-theme.css';
import { FavoritesProvider } from './contexts/FavoritesContext';
import { performanceMonitor } from './utils/performance';

// Components
import Navigation from './components/common/Navigation';
import Footer from './components/common/Footer';
import NotificationToast from './components/common/NotificationToast';
import LoadingSpinner from './components/common/LoadingSpinner';
import ErrorBoundary from './components/common/ErrorBoundary';

// Context Providers
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { SearchProvider } from './contexts/SearchContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { AnalyticsProvider } from './contexts/AnalyticsContext';

// Lazy Load Pages - Existing
const HomePage = lazy(() => import('./pages/HomePage'));
const VendorSearchPage = lazy(() => import('./pages/VendorSearchPage'));
const PackageSearchPage = lazy(() => import('./pages/PackageSearchPage'));
const LpsePage = lazy(() => import('./pages/LpsePage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const AuthPage = lazy(() => import('./pages/AuthPage'));
const SBUSearchPage = lazy(() => import('./pages/SBUSearchPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const FavoritesPage = lazy(() => import('./pages/FavoritesPage'));
const SBUBatchSearchPage = lazy(() => import('./pages/SBUBatchSearchPage'));
const AdvancedDashboardPage = lazy(() => import('./pages/AdvancedDashboardPage'));
const HistoryPage = lazy(() => import('./pages/HistoryPage'));

// New Role-Based Dashboards
const PPKDashboard = lazy(() => import('./pages/PPKDashboard'));
const PokjaDashboard = lazy(() => import('./pages/PokjaDashboard'));
const VendorDashboard = lazy(() => import('./pages/VendorDashboard'));

// Checklist Module
const ChecklistPage = lazy(() => import('./modules/checklist/pages/ChecklistPage'));

// Protected Route Component with Role Check
const ProtectedRoute = ({ children, allowedRoles = null }) => {
  const { isAuthenticated, role, loading } = useAuth();
  
  if (loading) {
    return <LoadingSpinner />;
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }
  
  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to={`/dashboard/${role}`} replace />;
  }
  
  return children;
};

// Role-based Dashboard Router
const RoleDashboardRouter = () => {
  const { role, loading } = useAuth();
  
  if (loading) {
    return <LoadingSpinner />;
  }
  
  switch(role) {
    case 'ppk':
      return <PPKDashboard />;
    case 'pokja':
      return <PokjaDashboard />;
    case 'vendor':
      return <VendorDashboard />;
    default:
      return <DashboardPage />;
  }
};

function App() {
  const [backendStatus, setBackendStatus] = useState('checking');
  const [backendInfo, setBackendInfo] = useState(null);
  const [appReady, setAppReady] = useState(false);
  
  // Dark Mode State
  const [darkMode, setDarkMode] = useState(() => {
    const savedMode = localStorage.getItem('darkMode');
    const isDark = savedMode === 'true';
    if (isDark) {
      document.documentElement.classList.add('dark-mode');
      document.body.classList.add('dark-mode');
    } else {
      document.documentElement.classList.remove('dark-mode');
      document.body.classList.remove('dark-mode');
    }
    return isDark;
  });

  const toggleDarkMode = useCallback(() => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    localStorage.setItem('darkMode', newDarkMode.toString());
    
    if (newDarkMode) {
      document.documentElement.classList.add('dark-mode');
      document.body.classList.add('dark-mode');
      document.body.style.backgroundColor = '#0f172a';
      document.body.style.color = '#f1f5f9';
    } else {
      document.documentElement.classList.remove('dark-mode');
      document.body.classList.remove('dark-mode');
      document.body.style.backgroundColor = '';
      document.body.style.color = '';
    }
  }, [darkMode]);

  const checkBackend = useCallback(async (attempt = 0) => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const response = await fetch('http://localhost:5000/health', {
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        setBackendStatus('connected');
        setBackendInfo(data);
        console.log('✅ Backend connected:', data.version);
      } else {
        setBackendStatus('error');
      }
    } catch (error) {
      console.error(`❌ Backend connection attempt ${attempt + 1} failed:`, error.message);
      if (attempt < 2) {
        setTimeout(() => checkBackend(attempt + 1), 2000);
      } else {
        setBackendStatus('error');
      }
    }
  }, []);

  useEffect(() => {
    const hideLoadingScreen = () => {
      const loadingScreen = document.getElementById('loading-screen');
      if (loadingScreen) {
        loadingScreen.style.opacity = '0';
        setTimeout(() => {
          loadingScreen.style.display = 'none';
          setAppReady(true);
        }, 500);
      }
    };
    
    const measure = performanceMonitor.startMeasure('AppInitialization');
    const timer = setTimeout(hideLoadingScreen, 1500);
    checkBackend();
    const interval = setInterval(checkBackend, 60000);
    
    if (darkMode) {
      document.body.style.backgroundColor = '#0f172a';
      document.body.style.color = '#f1f5f9';
    }
    
    return () => {
      clearTimeout(timer);
      clearInterval(interval);
      performanceMonitor.endMeasure(measure);
    };
  }, [checkBackend, darkMode]);

  return (
    <ErrorBoundary>
      <Router>
        <AuthProvider>
          <NotificationProvider>
            <AnalyticsProvider>
              <SearchProvider>
                <FavoritesProvider>
                  <div className={`app-container ${darkMode ? 'dark-mode' : 'light-mode'}`}>
                    <Navigation 
                      backendStatus={backendStatus} 
                      darkMode={darkMode}
                      onToggleDarkMode={toggleDarkMode}
                    />
                    
                    <main className="main-content">
                      <NotificationToast />
                      
                      {backendStatus === 'error' && (
                        <div className="backend-warning alert alert-danger text-center m-3 fade-in-up">
                          <div className="container">
                            <i className="fas fa-exclamation-triangle me-2"></i>
                            <strong>Backend Python tidak terhubung!</strong>
                            <div className="small mt-2">
                              <p className="mb-1">Jalankan backend di terminal: <code className="bg-dark text-light p-1 rounded">python app.py</code></p>
                              <button 
                                className="btn btn-sm btn-outline-danger mt-2"
                                onClick={() => window.location.reload()}
                              >
                                <i className="fas fa-sync-alt me-1"></i>Coba Lagi
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                      
                      <Suspense fallback={
                        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
                          <LoadingSpinner />
                        </div>
                      }>
                        <Routes>
                          {/* Public Routes */}
                          <Route path="/" element={<HomePage />} />
                          <Route path="/vendor" element={<VendorSearchPage />} />
                          <Route path="/package" element={<PackageSearchPage />} />
                          <Route path="/lpse" element={<LpsePage />} />
                          <Route path="/auth" element={<AuthPage />} />
                          <Route path="/sbu" element={<SBUSearchPage />} />
                          <Route path="/sbu-batch" element={<SBUBatchSearchPage />} />
                          <Route path="/advanced-dashboard" element={<AdvancedDashboardPage />} />
                          
                          {/* Role-Based Dashboard Routes */}
                          <Route path="/dashboard" element={
                            <ProtectedRoute>
                              <RoleDashboardRouter />
                            </ProtectedRoute>
                          } />
                          <Route path="/dashboard/ppk" element={
                            <ProtectedRoute allowedRoles={['ppk']}>
                              <PPKDashboard />
                            </ProtectedRoute>
                          } />
                          <Route path="/dashboard/pokja" element={
                            <ProtectedRoute allowedRoles={['pokja']}>
                              <PokjaDashboard />
                            </ProtectedRoute>
                          } />
                          <Route path="/dashboard/vendor" element={
                            <ProtectedRoute allowedRoles={['vendor']}>
                              <VendorDashboard />
                            </ProtectedRoute>
                          } />
                          
                          {/* Checklist Routes - Role Based */}
                          <Route path="/checklist/ppk/:module" element={
                            <ProtectedRoute allowedRoles={['ppk']}>
                              <ChecklistPage />
                            </ProtectedRoute>
                          } />
                          <Route path="/checklist/pokja/:module" element={
                            <ProtectedRoute allowedRoles={['pokja']}>
                              <ChecklistPage />
                            </ProtectedRoute>
                          } />
                          <Route path="/checklist/vendor/:module" element={
                            <ProtectedRoute allowedRoles={['vendor']}>
                              <ChecklistPage />
                            </ProtectedRoute>
                          } />
                          
                          {/* Protected Routes */}
                          <Route path="/profile" element={
                            <ProtectedRoute>
                              <ProfilePage />
                            </ProtectedRoute>
                          } />
                          <Route path="/favorites" element={
                            <ProtectedRoute>
                              <FavoritesPage />
                            </ProtectedRoute>
                          } />
                          <Route path="/history" element={
                            <ProtectedRoute>
                              <HistoryPage />
                            </ProtectedRoute>
                          } />
                          
                          {/* 404 Not Found */}
                          <Route path="*" element={<NotFoundPage />} />
                        </Routes>
                      </Suspense>
                    </main>
                    
                    <Footer backendInfo={backendInfo} />
                    
                    {/* Loading Screen */}
                    {!appReady && (
                      <div id="loading-screen" className="loading-screen">
                        <div className="loading-content">
                          <div className="loading-spinner-container">
                            <div className="loading-spinner"></div>
                          </div>
                          <h4 className="text-white mb-2 fw-bold">
                            <i className="fas fa-search me-2"></i>
                            Procurement Insight
                          </h4>
                          <p className="text-white opacity-75 mb-3">
                            Pencarian Paket & Pemenang Tender Indonesia
                          </p>
                          <div className="loading-progress">
                            <div className="progress-bar"></div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Floating Action Buttons */}
                    <div className="floating-buttons">
                      <button 
                        className="btn btn-primary btn-floating"
                        onClick={toggleDarkMode}
                        title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
                      >
                        <i className={`fas fa-${darkMode ? 'sun' : 'moon'}`}></i>
                      </button>
                      
                      <button 
                        className="btn btn-success btn-floating"
                        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                        title="Scroll to Top"
                      >
                        <i className="fas fa-arrow-up"></i>
                      </button>
                    </div>
                  </div>
                </FavoritesProvider>
              </SearchProvider>
            </AnalyticsProvider>
          </NotificationProvider>
        </AuthProvider>
      </Router>
    </ErrorBoundary>
  );
}

export default App;