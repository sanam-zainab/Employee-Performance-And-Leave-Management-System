import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

// In dev, /api is proxied to http://localhost:5000 (see package.json "proxy")
const API = axios.create({
  baseURL: process.env.REACT_APP_BASE_URL || '/api',
});

// Attach token to every request automatically
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('eplms_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  // On app load, restore user from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('eplms_user');
    if (saved) setUser(JSON.parse(saved));
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const { data } = await API.post('/auth/login', { email, password });
    localStorage.setItem('eplms_token', data.token);
    localStorage.setItem('eplms_user',  JSON.stringify(data));
    setUser(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('eplms_token');
    localStorage.removeItem('eplms_user');
    setUser(null);
  };

  const register = async (userData) => {
    const { data } = await API.post('/auth/register', userData);
    return data;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, register, API }}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook for easy access
export const useAuth = () => useContext(AuthContext);
export default AuthContext;
