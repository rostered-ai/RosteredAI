import React, { createContext, useState, useEffect } from 'react';
import { getAccessToken } from '../utils/tokenStorage';

export const AuthContext = createContext<any>(null);

export const AuthProvider = ({ children }: any) => {
  const [token, setToken] = useState(getAccessToken());

  useEffect(() => {
    setToken(getAccessToken());
  }, []);

  return (
    <AuthContext.Provider value={{ token, setToken }}>
      {children}
    </AuthContext.Provider>
  );
};
