import { useEffect, useState } from "react";
import "@/App.css";
import axios from "axios";
import useDesktopStore from "@/store/desktopStore";
import LoginScreen from "@/components/desktop/LoginScreen";
import Desktop from "@/components/desktop/Desktop";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  const { isAuthenticated, login, logout } = useDesktopStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyAuth = async () => {
      const token = localStorage.getItem("auth_token");
      const userStr = localStorage.getItem("auth_user");
      if (token && userStr) {
        try {
          await axios.get(`${API}/auth/me`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          login(JSON.parse(userStr), token);
        } catch {
          localStorage.removeItem("auth_token");
          localStorage.removeItem("auth_user");
        }
      }
      setLoading(false);
    };
    verifyAuth();
  }, []);

  if (loading) {
    return (
      <div className="loading-screen" data-testid="loading-screen">
        Loading...
      </div>
    );
  }

  return isAuthenticated ? <Desktop /> : <LoginScreen />;
}

export default App;
