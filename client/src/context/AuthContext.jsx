import { createContext, useContext, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import {
  fetchCurrentUser,
  loginRequest,
  logoutRequest,
  signupRequest,
} from '../api/authApi.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadUser() {
      try {
        const data = await fetchCurrentUser();
        setUser(data.user);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, []);

  async function signup(formData) {
    try {
      const data = await signupRequest(formData);
      setUser(data.user);
      return data.user;
    } catch (err) {
      throw err;
    }
  }

  async function login(formData) {
    try {
      const data = await loginRequest(formData);
      setUser(data.user);
      return data.user;
    } catch (err) {
      throw err;
    }
  }

  async function logout() {
    try {
      await logoutRequest();
    } catch {
      // Clear local user state even if the network request fails
    } finally {
      setUser(null);
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, signup, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}
