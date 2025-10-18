import React, { createContext, useState, useEffect, useCallback, useMemo } from 'react';
import { User } from '../types';
import { mockLogin, mockRegister, mockLogout, mockEnrollCourse } from '../services/mockApi';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string, role: 'student' | 'teacher') => Promise<User>;
  logout: () => void;
  enrollInCourse: (courseId: string) => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('lms_user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Failed to parse user from localStorage", error);
      localStorage.removeItem('lms_user');
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<User> => {
    const loggedInUser = await mockLogin(email, password);
    setUser(loggedInUser);
    localStorage.setItem('lms_user', JSON.stringify(loggedInUser));
    return loggedInUser;
  }, []);

  const register = useCallback(async (name: string, email: string, password: string, role: 'student' | 'teacher'): Promise<User> => {
    // This now only creates the user account but does NOT log them in.
    const newUser = await mockRegister(name, email, password, role);
    return newUser;
  }, []);

  const logout = useCallback(() => {
    mockLogout();
    setUser(null);
    localStorage.removeItem('lms_user');
  }, []);

  const enrollInCourse = useCallback(async (courseId: string) => {
    if (user) {
        const updatedUser = await mockEnrollCourse(user.id, courseId);
        setUser(updatedUser);
        localStorage.setItem('lms_user', JSON.stringify(updatedUser));
    } else {
        throw new Error("User not logged in");
    }
  }, [user]);

  const value = useMemo(() => ({ user, loading, login, register, logout, enrollInCourse }), [user, loading, login, register, logout, enrollInCourse]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
