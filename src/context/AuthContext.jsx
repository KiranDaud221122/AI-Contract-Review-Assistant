import { createContext, useState, useContext, useEffect } from 'react';
import { loginUser, registerUser } from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('accessToken'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      // Get user data from localStorage
      const userId = localStorage.getItem('userId');
      const userName = localStorage.getItem('userName');
      const userEmail = localStorage.getItem('userEmail');
      
      if (userId && userName) {
        setUser({ 
          id: userId, 
          name: userName, 
          email: userEmail 
        });
      }
    }
    setLoading(false);
  }, [token]);

  const login = async (email, password) => {
    try {
      const response = await loginUser({ email, password });
      const { token, userId, fullName, email: userEmail } = response.data;
      
      localStorage.setItem('accessToken', token);
      localStorage.setItem('userId', userId);
      localStorage.setItem('userName', fullName);
      localStorage.setItem('userEmail', userEmail || email);
      
      setToken(token);
      setUser({ 
        id: userId, 
        name: fullName, 
        email: userEmail || email 
      });
      
      return response.data;
    } catch (error) {
      console.error('Login error:', error);
      throw error.response?.data?.message || 'Login failed';
    }
  };

  const register = async (userData) => {
  try {
    const response = await registerUser({
      email: userData.email,
      password: userData.password,
      fullName: userData.fullName,
      phoneNumber: userData.phoneNumber || ''
    });
    return response.data;
  } catch (error) {
    console.error('Register error in context:', error);
    throw error;
  }
};

  const logout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    setToken(null);
    setUser(null);
  };

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!token,
    userId: localStorage.getItem('userId'),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};