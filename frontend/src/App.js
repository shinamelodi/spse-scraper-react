// App.js - Perbaikan dengan tema yang lebih baik
import React, { useEffect, useState, Suspense, lazy, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'; // Remove unused Navigate
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';
import { FavoritesProvider } from './contexts/FavoritesContext';
import { performanceMonitor } from './utils/performance';

// Components
import Navigation from './components/common/Navigation';
import Footer from './components/common/Footer';
import NotificationToast from './components/common/NotificationToast';
import LoadingSpinner from './components/common/LoadingSpinner';
import ErrorBoundary from './components/common/ErrorBoundary';

// Context Providers
import { AuthProvider } from './contexts/AuthContext';
import { SearchProvider } from './contexts/SearchContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { AnalyticsProvider } from './contexts/AnalyticsContext';

// Lazy Load Pages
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

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  return children;
};

function App() {
  const [backendStatus, setBackendStatus] = useState('checking');
  const [backendInfo, setBackendInfo] = useState(null);
  const [appReady, setAppReady] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    const isDarkMode = localStorage.getItem('darkMode') === 'true';
    if (isDarkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
    return isDarkMode;
  });

  // Apply dark mode
  const applyDarkMode = useCallback((isDark) => {
    if (isDark) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
    localStorage.setItem('darkMode', isDark.toString());
    setDarkMode(isDark);
  }, []);

  // Toggle dark mode
  const toggleDarkMode = useCallback(() => {
    const newDarkMode = !darkMode;
    applyDarkMode(newDarkMode);
  }, [darkMode, applyDarkMode]);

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
      } else {
        setBackendStatus('error');
      }
    } catch (error) {
      if (attempt < 2) {
        setTimeout(() => checkBackend(attempt + 1), 2000);
      } else {
        setBackendStatus('error');
      }
    }
  }, []);

  useEffect(() => {
    // Start app
    const hideLoadingScreen = () => {
      const loadingScreen = document.getElementById('loading-screen');
      if (loadingScreen) {
        loadingScreen.style.opacity = '0';
        setTimeout(() => {
          loadingScreen.style.display = 'none';
          setAppReady(true);
        }, 300);
      }
    };
    
    const measure = performanceMonitor.startMeasure('AppInitialization');
    const timer = setTimeout(hideLoadingScreen, 1000);
    
    checkBackend();
    
    // Check backend every 60 seconds
    const interval = setInterval(checkBackend, 60000);
    
    // Cleanup
    return () => {
      clearTimeout(timer);
      clearInterval(interval);
      performanceMonitor.endMeasure(measure);
    };
  }, [checkBackend]);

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
                        <div className="backend-warning alert alert-danger text-center m-3 fade-in">
                          <i className="fas fa-exclamation-triangle me-2"></i>
                          <strong>Backend Python tidak terhubung!</strong>
                          <div className="small mt-1">
                            <p>Jalankan backend di terminal: <code>python app.py</code></p>
                            <p>Backend harus berjalan di <a href="http://localhost:5000" target="_blank" rel="noreferrer">http://localhost:5000</a></p>
                            <p className="mt-2">
                              <button 
                                className="btn btn-sm btn-outline-light"
                                onClick={() => window.location.reload()}
                              >
                                <i className="fas fa-sync-alt me-1"></i>Coba Lagi
                              </button>
                            </p>
                          </div>
                        </div>
                      )}
                      
                      <Suspense fallback={<LoadingSpinner />}>
                        <Routes>
                          <Route path="/" element={<HomePage />} />
                          <Route path="/vendor" element={<VendorSearchPage />} />
                          <Route path="/package" element={<PackageSearchPage />} />
                          <Route path="/lpse" element={<LpsePage />} />
                          <Route path="/auth" element={<AuthPage />} />
                          <Route path="/sbu" element={<SBUSearchPage />} />
                          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
                          <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
                          <Route path="*" element={<NotFoundPage />} />
                          <Route path="/favorites" element={<ProtectedRoute><FavoritesPage /></ProtectedRoute>} />
                          <Route path="/sbu-batch" element={<ProtectedRoute><SBUBatchSearchPage /></ProtectedRoute>} />
                          <Route path="/advanced-dashboard" element={<ProtectedRoute><AdvancedDashboardPage /></ProtectedRoute>} />
                        </Routes>
                      </Suspense>
                    </main>
                    
                    <Footer 
                      backendInfo={backendInfo} 
                      darkMode={darkMode}
                    />
                    
                    {/* Enhanced Loading Screen */}
                    {!appReady && (
                      <div id="loading-screen" className="loading-screen">
                        <div className="loading-content">
                          <div className="loading-spinner mb-3"></div>
                          <h4 className="text-white mb-2">
                            <i className="fas fa-search me-2"></i>
                            Procurement Insight
                          </h4>
                          <p className="text-white opacity-75 mb-3">
                            Pencarian Paket & Pemenang Tender Indonesia
                          </p>
                          <div className="loading-progress">
                            <div className="progress-bar"></div>
                          </div>
                          <p className="text-white opacity-75 mt-3">
                            {darkMode ? '🌙 Mode Gelap' : '☀️ Mode Terang'}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Floating Action Button */}
                    <div className="floating-buttons">
                      <button 
                        className="btn btn-primary btn-floating"
                        onClick={toggleDarkMode}
                        title="Toggle Dark Mode"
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