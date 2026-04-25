import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    const token = localStorage.getItem('token');
    const role  = localStorage.getItem('role');
    const mspId = localStorage.getItem('mspId');
    const username = localStorage.getItem('username');
    const farmerID = localStorage.getItem('farmerID');
    return token ? { token, role, mspId, username, farmerID } : null;
  });

  function login(data) {
    localStorage.setItem('token',    data.token);
    localStorage.setItem('role',     data.role);
    localStorage.setItem('mspId',    data.mspId);
    localStorage.setItem('username', data.username);
    if (data.farmerID) localStorage.setItem('farmerID', data.farmerID);
    setAuth(data);
  }

  function logout() {
    localStorage.clear();
    setAuth(null);
  }

  return (
    <AuthContext.Provider value={{ auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
