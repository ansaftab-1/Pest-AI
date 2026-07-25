import { createContext, useContext, useState, useEffect } from "react";
import { auth } from "../firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";

const AuthContext = createContext();

const API_BASE_URL = "http://localhost:5000/api/auth";
const ADMIN_EMAIL = "admin-peastai@gmail.com";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null); // 'Admin' | 'Viewer'
  const [loading, setLoading] = useState(true);

  // Monitor Firebase Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        const userEmail = firebaseUser.email?.toLowerCase();
        const userRole = userEmail === ADMIN_EMAIL.toLowerCase() ? "Admin" : "Viewer";
        // Prefer Firebase displayName, fallback to stored fullName, then email prefix
        const storedName = localStorage.getItem("pestai_display_name");
        const displayName =
          firebaseUser.displayName ||
          storedName ||
          userEmail?.split("@")[0] ||
          "PestAI User";
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName,
        });
        setRole(userRole);
      } else {
        // Check if hardcoded admin session is stored in localStorage
        const storedAdmin = localStorage.getItem("pestai_admin_session");
        if (storedAdmin) {
          const adminData = JSON.parse(storedAdmin);
          setUser(adminData);
          setRole("Admin");
        } else {
          setUser(null);
          setRole(null);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Login Handler (Calls Backend API)
  const login = async (email, password) => {
    try {
      const response = await fetch(`${API_BASE_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Authentication failed");
      }

      setUser(data.user);
      setRole(data.user.role);

      // Persist for apiService auth headers
      localStorage.setItem("pestai_user_session", JSON.stringify(data.user));
      if (data.user.role === "Admin") {
        localStorage.setItem("pestai_admin_session", JSON.stringify(data.user));
      }

      return data;
    } catch (err) {
      throw err;
    }
  };

  // Signup Handler (Calls Backend API)
  const signup = async (email, password, fullName) => {
    try {
      const response = await fetch(`${API_BASE_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, fullName }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Registration failed");
      }

      // Persist fullName so onAuthStateChanged can use it
      if (fullName) localStorage.setItem("pestai_display_name", fullName);

      const enrichedUser = {
        ...data.user,
        displayName: fullName || data.user.displayName || email.split("@")[0],
      };
      setUser(enrichedUser);
      setRole(data.user.role);
      return { ...data, user: enrichedUser };
    } catch (err) {
      throw err;
    }
  };

  // Logout Handler
  const logout = async () => {
    try {
      await fetch(`${API_BASE_URL}/logout`, { method: "POST" });
      await signOut(auth);
    } catch (err) {
      console.warn("Backend logout warning:", err);
    } finally {
      localStorage.removeItem("pestai_admin_session");
      localStorage.removeItem("pestai_user_session");
      localStorage.removeItem("pestai_display_name");
      setUser(null);
      setRole(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, role, loading, login, signup, logout }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
