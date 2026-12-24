import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifySession = async () => {
      const token = localStorage.getItem("visatrack_token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get("/auth/profile");
        saveUser(response.data.user);
      } catch (error) {
        localStorage.removeItem("visatrack_token");
        localStorage.removeItem("visatrack_user");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    verifySession();
  }, []);

  const saveUser = (userData) => {
    localStorage.setItem(
      "visatrack_user",
      JSON.stringify(userData)
    );

    setUser(userData);
  };

  const saveSession = (data) => {
    localStorage.setItem("visatrack_token", data.token);
    saveUser(data.user);
  };

  const updateUser = (userData) => {
    setUser((previous) => ({
      ...previous,
      ...userData,
    }));

    const existingUser = JSON.parse(
      localStorage.getItem("visatrack_user") || "{}"
    );

    localStorage.setItem(
      "visatrack_user",
      JSON.stringify({
        ...existingUser,
        ...userData,
      })
    );
  };

  const register = async (formData) => {
    const response = await api.post("/auth/register", formData);
    saveSession(response.data);
    return response.data;
  };

  const login = async (formData) => {
    const response = await api.post("/auth/login", formData);
    saveSession(response.data);
    return response.data;
  };

  const logout = () => {
    localStorage.removeItem("visatrack_token");
    localStorage.removeItem("visatrack_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        register,
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);