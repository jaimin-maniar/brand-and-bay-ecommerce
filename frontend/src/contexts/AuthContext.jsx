import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";
import API from "../api/axios";
// ✅ Always include cookies in requests
axios.defaults.withCredentials = true;

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null); // Stores logged-in user object
  const [loading, setLoading] = useState(true); // Prevents flicker on reload

  // ✅ Fetch user on initial load (if token cookie exists)
  useEffect(() => {
    const fetchUser = async () => {
      try {
        console.log("Fetching user...");
        const res = await API.get("/auth/me");
        console.log(res.data, "Auth Use");
        setUser(res.data.user);
      } catch (err) {
        setUser(null); // not logged in
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  // ✅ Called after /verify-login or /verify-signup
  const handleVerifiedLogin = (userData) => {
    setUser(userData);
  };

  // ✅ Logout function
  const logout = async () => {
    await axios.post("/api/auth/logout");
    setUser(null);
  };

  // Utility checks
  const isAuthenticated = !!user;
  const isAdmin = user?.isAdmin === true;
  const isVerified = user?.isVerified === true;

  return (
    <AuthContext.Provider
      value={{
        user,
        handleVerifiedLogin, // to set user after OTP verify
        logout,
        isAuthenticated,
        isAdmin,
        isVerified,
        loading,
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};
