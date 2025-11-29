import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 1. Define a function to fetch the latest user data from the server
  const checkUserStatus = useCallback(async () => {
    const storedUser = localStorage.getItem('userInfo');
    
    if (storedUser) {
      try {
        // Parse current local data to get the token
        const parsedUser = JSON.parse(storedUser);
        
        // We trust local storage initially to avoid UI flicker
        setUser(parsedUser); 

        // BUT, we immediately verify with server to get latest isAdmin status
        const { data } = await api.get('/users/profile');
        
        // Merge the token (which isn't returned by profile usually) with new data
        const updatedUser = { ...parsedUser, ...data };
        
        setUser(updatedUser);
        localStorage.setItem('userInfo', JSON.stringify(updatedUser));
      } catch (err) {
        // If token is invalid (expired), log them out
        console.error("Session expired or invalid", err);
        logout();
      }
    }
    setLoading(false);
  }, []);

  // 2. Run this check on mount
  useEffect(() => {
    checkUserStatus();
  }, [checkUserStatus]);

  const login = async (email, password) => {
    try {
      setError(null);
      const { data } = await api.post('/users/login', { email, password });
      setUser(data);
      localStorage.setItem('userInfo', JSON.stringify(data));
      return true;
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
      return false;
    }
  };

  const register = async (name, email, password) => {
    try {
      setError(null);
      const { data } = await api.post('/users', { name, email, password });
      setUser(data);
      localStorage.setItem('userInfo', JSON.stringify(data));
      return true;
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('userInfo');
    setUser(null);
    // Optional: Redirect to login or home
    window.location.href = '/login'; 
  };

  // 3. Expose checkUserStatus as 'refreshUser' so components can manually trigger updates
  return (
    <AuthContext.Provider value={{ 
      user, 
      login, 
      register, 
      logout, 
      loading, 
      error,
      refreshUser: checkUserStatus // <--- New Feature
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);