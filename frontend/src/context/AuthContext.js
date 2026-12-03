import React, { createContext, useContext, useState } from 'react';
import { authAPI } from '../api/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUserState] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(false);

  const login = async (credentials) => {
    setLoading(true);
    try {
      const { data: responseData } = await authAPI.login(credentials);
      const authData = responseData.data; // AuthResponse is wrapped in responseData.data
      localStorage.setItem('token', authData.token);
      localStorage.setItem('user', JSON.stringify(authData));
      setUserState(authData);
      return authData;
    } finally {
      setLoading(false);
    }
  };

  // Handle social login (Google/Facebook callback)
  const handleSocialLogin = (data) => {
    const authData = data.data || data; // Support both wrapped and unwrapped responses
    localStorage.setItem('token', authData.token);
    localStorage.setItem('user', JSON.stringify(authData));
    setUserState(authData);
  };

  const register = async (userData) => {
    setLoading(true);
    try {
      const { data } = await authAPI.register(userData);
      return data;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  // Đồng bộ lại user trong context (dùng sau khi cập nhật hồ sơ)
  const setUser = (next) => {
    if (next) {
      localStorage.setItem('user', JSON.stringify(next));
    }
    setUserState(next);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, login, register, logout, loading, handleSocialLogin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
