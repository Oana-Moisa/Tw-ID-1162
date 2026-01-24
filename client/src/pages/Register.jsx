import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiPost } from "../api/api";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import BackButton from "../components/ui/BackButton";

function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("PLAYER");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      await apiPost("/auth/register", { username, email, password, role });
      navigate("/login");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="container page">
      <div className="pageHeader">
        <div className="row" style={{ justifyContent: "flex-start", gap: 12 }}>
          <BackButton to="/" label="Back" />
          <div>
            <h1 className="pageTitle" style={{ marginBottom: 4 }}>
              Register
            </h1>
            <div className="subtle" style={{ fontSize: 13 }}>
              Create a new account
            </div>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 420, margin: "0 auto" }}>
        <Card title="Account details">
          <form className="form" onSubmit={handleSubmit}>
            <div>
              <div className="label">Username</div>
              <input
                className="input"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>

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

            <div>
              <div className="label">Role</div>
              <select
                className="input"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="PLAYER">PLAYER</option>
                <option value="ORGANIZER">ORGANIZER</option>
              </select>
            </div>

            {error && (
              <div style={{ color: "#ff5b6e", fontWeight: 600 }}>{error}</div>
            )}

            <div className="actions">
              <Button type="submit">Register</Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate("/login")}
              >
                Login
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}

export default Register;