import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import NavBar from './components/NavBar';
import Sidebar from './components/Sidebar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LanguageProvider } from './contexts/LanguageContext';
import Dashboard from './pages/Dashboard';
import PredictionPage from './pages/PredictionPage';
import PredictionPagePremium from './pages/PredictionPagePremium';
import PatientsList from './pages/PatientsList';
import UsersList from './pages/UsersList';
import PredictionsHistory from './pages/PredictionsHistory';
import Login from './pages/Login';
import Register from './pages/Register';

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const user = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    const sidebarState = localStorage.getItem('sidebarOpen');
    if (user && token) {
      setIsLoggedIn(true);
    } else {
      setIsLoggedIn(false);
    }
    if (sidebarState !== null) {
      setSidebarOpen(JSON.parse(sidebarState));
    }
  }, []);

  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  const toggleSidebar = () => {
    const newState = !sidebarOpen;
    setSidebarOpen(newState);
    localStorage.setItem('sidebarOpen', JSON.stringify(newState));
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
  };

  return (
    <LanguageProvider>
      <div className="App">
        {isLoggedIn && <NavBar onMenuClick={toggleSidebar} onLogout={handleLogout} />}
        {isLoggedIn && <Sidebar open={sidebarOpen} />}
        <div className="main-content" style={{ marginLeft: isLoggedIn && sidebarOpen ? 240 : 0 }}>
          <div className="page-content">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<ProtectedRoute isLoggedIn={isLoggedIn}><Dashboard /></ProtectedRoute>} />
              <Route path="/prediction" element={<ProtectedRoute isLoggedIn={isLoggedIn}><PredictionPagePremium /></ProtectedRoute>} />
              <Route path="/predictions-history" element={<ProtectedRoute isLoggedIn={isLoggedIn}><PredictionsHistory /></ProtectedRoute>} />
              <Route path="/patients" element={<ProtectedRoute isLoggedIn={isLoggedIn}><PatientsList /></ProtectedRoute>} />
              <Route path="/users" element={<ProtectedRoute isLoggedIn={isLoggedIn}><UsersList /></ProtectedRoute>} />
              <Route path="/login" element={isLoggedIn ? <Navigate to="/dashboard" replace /> : <Login onLogin={handleLogin} />} />
              <Route path="/register" element={<Register />} />
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </div>
        </div>
      </div>
    </LanguageProvider>
  );
}

export default App;
