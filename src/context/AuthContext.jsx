import React, { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check session storage (requires fresh login per browser session)
    const saved = sessionStorage.getItem('cricket_admin_session');
    if (saved) {
      try {
        setAdmin(JSON.parse(saved));
      } catch (e) {
        sessionStorage.removeItem('cricket_admin_session');
      }
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    const adminData = await authService.adminLogin(username, password);
    setAdmin(adminData);
    sessionStorage.setItem('cricket_admin_session', JSON.stringify(adminData));
    return adminData;
  };

  const logout = () => {
    sessionStorage.removeItem('cricket_admin_session');
    localStorage.removeItem('cricket_admin_session');
    setAdmin(null);
  };

  const value = {
    admin,
    isAdmin: Boolean(admin),
    user: admin,
    role: admin ? 'admin' : 'viewer',
    loading,
    login,
    logout,
    signOut: logout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
