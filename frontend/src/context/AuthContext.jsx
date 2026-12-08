import { createContext, useContext, useState } from 'react';

const AUTH_STORAGE_KEY = 'swiftparcel_auth';

const getInitialAuth = () => {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return { customer: null, token: null, role: null };
    const parsed = JSON.parse(raw);
    return {
      customer: parsed.customer ?? null,
      token: parsed.token ?? null,
      role: parsed.role ?? null,
    };
  } catch {
    return { customer: null, token: null, role: null };
  }
};

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(getInitialAuth);

  const login = (customerOrPayload, tokenArg, roleArg) => {
    let nextAuth;
    if (
      customerOrPayload &&
      typeof customerOrPayload === 'object' &&
      'token' in customerOrPayload
    ) {
      nextAuth = {
        customer: customerOrPayload.customer ?? null,
        token: customerOrPayload.token ?? null,
        role:
          customerOrPayload.role ??
          customerOrPayload.customer?.role ??
          null,
      };
    } else {
      nextAuth = {
        customer: customerOrPayload ?? null,
        token: tokenArg ?? null,
        role: roleArg ?? customerOrPayload?.role ?? null,
      };
    }

    setAuth(nextAuth);
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextAuth));
    } catch {
      // Ignore storage quota errors
    }
  };

  const logout = () => {
    const emptyAuth = { customer: null, token: null, role: null };
    setAuth(emptyAuth);
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <AuthContext.Provider
      value={{
        customer: auth.customer,
        token: auth.token,
        role: auth.role,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
