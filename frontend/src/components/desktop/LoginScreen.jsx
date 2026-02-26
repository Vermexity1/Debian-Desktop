import { useState } from "react";
import { User } from "lucide-react";
import axios from "axios";
import useDesktopStore from "@/store/desktopStore";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function LoginScreen() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, wallpaper } = useDesktopStore();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) return;
    setLoading(true);
    setError("");
    try {
      const endpoint = isRegistering ? "/auth/register" : "/auth/login";
      const res = await axios.post(`${API}${endpoint}`, { username: username.trim(), password });
      localStorage.setItem("auth_token", res.data.token);
      localStorage.setItem("auth_user", JSON.stringify(res.data.user));
      login(res.data.user, res.data.token);
    } catch (err) {
      setError(err.response?.data?.detail || "Authentication failed");
    }
    setLoading(false);
  };

  return (
    <div
      className="login-screen"
      style={{ backgroundImage: `url(${wallpaper})` }}
      data-testid="login-screen"
    >
      <form className="login-card" onSubmit={handleSubmit}>
        <div className="login-avatar" data-testid="login-avatar">
          <User size={48} color="#9a9996" />
        </div>
        <h2>Debian Desktop</h2>
        <input
          className="login-input"
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoFocus
          data-testid="login-username"
        />
        <input
          className="login-input"
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          data-testid="login-password"
        />
        {error && <div className="login-error" data-testid="login-error">{error}</div>}
        <button className="login-btn" type="submit" disabled={loading} data-testid="login-submit">
          {loading ? "..." : isRegistering ? "Create Account" : "Sign In"}
        </button>
        <button
          type="button"
          className="login-toggle"
          onClick={() => {
            setIsRegistering(!isRegistering);
            setError("");
          }}
          data-testid="login-toggle"
        >
          {isRegistering ? "Already have an account? Sign In" : "Create a new account"}
        </button>
      </form>
    </div>
  );
}
