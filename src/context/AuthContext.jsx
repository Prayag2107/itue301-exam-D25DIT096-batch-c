import { createContext, useCallback, useContext, useMemo, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState({
    customer: null,
    token: null,
    role: null,
  });

  const login = useCallback((customer, token, role) => {
    setSession({ customer, token, role });
  }, []);

  const logout = useCallback(() => {
    setSession({ customer: null, token: null, role: null });
  }, []);

  const value = useMemo(
    () => ({ ...session, login, logout }),
    [session],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return context;
}
