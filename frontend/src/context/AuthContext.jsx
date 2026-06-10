import { createContext, useContext, useState, useEffect } from "react";
import axiosInstance from "../api/axiosInstance";

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // On mount: check for existing token and fetch user
  useEffect(() => {
    const initAuth = async () => {
      const storedToken =
        localStorage.getItem("token") || sessionStorage.getItem("token");

      if (storedToken) {
        try {
          setToken(storedToken);
          const { data } = await axiosInstance.get("/api/users/me");
          setUser(data);
        } catch {
          // Token is invalid — clean up
          localStorage.removeItem("token");
          sessionStorage.removeItem("token");
          setToken(null);
          setUser(null);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = (userData, jwtToken, remember = false) => {
    if (remember) {
      localStorage.setItem("token", jwtToken);
    } else {
      sessionStorage.setItem("token", jwtToken);
    }
    setToken(jwtToken);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem("token");
    sessionStorage.removeItem("token");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
