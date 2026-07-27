/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { authService } from "../services/auth.service";

const AuthContext = createContext(null);
const sessionKey = "secure-note-session";
let restoreSessionRequest;

function hasStoredSession() {
  return window.localStorage.getItem(sessionKey) === "authenticated";
}

function restoreSession() {
  if (!restoreSessionRequest) {
    restoreSessionRequest = authService
      .currentUser()
      .then((response) => response.data.user)
      .catch(() => {
        window.localStorage.removeItem(sessionKey);
        return null;
      });
  }
  return restoreSessionRequest;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(hasStoredSession);

  useEffect(() => {
    if (!hasStoredSession()) return;

    restoreSession().then((restoredUser) => {
      setUser(restoredUser);
      setLoading(false);
    });
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      login: async (credentials) => {
        const response = await authService.login({
          email: credentials.email,
          password: credentials.password,
        });
        window.localStorage.setItem(sessionKey, "authenticated");
        setUser(response.data.user);
        return response.data.user;
      },
      requestPasswordless: (email) => authService.requestPasswordless(email),
      verifyPasswordless: async (credentials) => {
        const response = await authService.verifyPasswordless(credentials);
        window.localStorage.setItem(sessionKey, "authenticated");
        setUser(response.data.user);
        return response.data.user;
      },
      register: async (account) => {
        const response = await authService.register({
          fullName: account.name,
          email: account.email,
          password: account.password,
          confirmPassword: account.confirmPassword,
          acceptedTerms: account.terms,
        });
        return response.data;
      },
      logout: async () => {
        try {
          await authService.logout();
        } finally {
          window.localStorage.removeItem(sessionKey);
          restoreSessionRequest = undefined;
          setUser(null);
        }
      },
      setUser,
    }),
    [loading, user],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
