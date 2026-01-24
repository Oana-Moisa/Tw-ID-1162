import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiPost } from "../api/api";
import { setToken } from "../api/auth";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const data = await apiPost("/auth/login", { email, password });

      if (!data || !data.token) {
        throw new Error("Login failed (no token received).");
      }

      setToken(data.token);
      await onLogin();
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container page">
      <div style={{ maxWidth: 420, margin: "60px auto" }}>
        <Card title="Login">
          <form className="form" onSubmit={handleSubmit}>
            <div>
              <div className="label">Email</div>
              <input
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <div className="label">Password</div>
              <input
                type="password"
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {error && (
              <div style={{ color: "#ff5b6e", fontWeight: 600 }}>{error}</div>
            )}

            <div className="actions">
              <Button type="submit">Login</Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}

export default Login;