import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiGet, apiDelete } from "../api/api";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";

function badgeClass(status) {
  return String(status).toUpperCase() === "OPEN"
    ? "badge badge--open"
    : "badge badge--draft";
}

function MyTournaments() {
  const [all, setAll] = useState([]);
  const [error, setError] = useState("");

  async function load() {
    setError("");
    try {
      const data = await apiGet("/tournaments/mine");
      setAll(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleDelete(id) {
    setError("");
    try {
      const ok = window.confirm("Are you sure?");
      if (!ok) return;
      await apiDelete("/tournaments/" + id);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="container page">
      <div className="pageHeader">
        <h1 className="pageTitle">My tournaments</h1>
        <div className="subtle">{all.length} total</div>
      </div>

      {error && (
        <Card title="Error">
          <div style={{ color: "#ff5b6e", fontWeight: 600 }}>{error}</div>
        </Card>
      )}

      {!error && all.length === 0 && (
        <Card title="No tournaments">
          <div className="subtle">No tournaments created yet.</div>
        </Card>
      )}

      <div className="list">
        {all.map((t) => (
          <div key={t.id} className="listItem">
            <div className="row" style={{ alignItems: "flex-start" }}>
              <div className="row" style={{ justifyContent: "flex-start", gap: 12 }}>
                {t.coverUrl && (
                  <img
                    src={t.coverUrl}
                    alt=""
                    style={{
                      width: 54,
                      height: 54,
                      borderRadius: 12,
                      objectFit: "cover",
                      border: "1px solid rgba(255,255,255,0.10)",
                    }}
                  />
                )}

                <div className="stack" style={{ gap: 6 }}>
                  <div className="row" style={{ justifyContent: "flex-start", gap: 10 }}>
                    <div style={{ fontWeight: 800 }}>{t.name}</div>
                    <span className={badgeClass(t.status)}>
                      {String(t.status).toUpperCase()}
                    </span>
                  </div>

                  <div className="subtle" style={{ fontSize: 13 }}>
                    {t.game}
                  </div>

                  <div className="actions" style={{ marginTop: 6 }}>
                    <Link to={`/tournaments/${t.id}/edit`} style={{ textDecoration: "none" }}>
                      <Button variant="secondary">Edit</Button>
                    </Link>

                    <Link
                      to={`/tournaments/${t.id}/enrollments/manage`}
                      style={{ textDecoration: "none" }}
                    >
                      <Button variant="secondary">Enrollments</Button>
                    </Link>

                    <Link
                      to={`/tournaments/${t.id}/matches/manage`}
                      style={{ textDecoration: "none" }}
                    >
                      <Button variant="secondary">Matches</Button>
                    </Link>

                    <Button
                      variant="danger"
                      onClick={() => handleDelete(t.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </div>

              <div className="subtle" style={{ fontSize: 12 }}>
                #{t.id}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default MyTournaments;