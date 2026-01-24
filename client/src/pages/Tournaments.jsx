import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiGet } from "../api/api";
import Card from "../components/ui/Card";

function badgeClass(status) {
  return String(status).toUpperCase() === "OPEN"
    ? "badge badge--open"
    : "badge badge--draft";
}

function Tournaments() {
  const [tournaments, setTournaments] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const data = await apiGet("/tournaments");
        setTournaments(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message);
      }
    }
    load();
  }, []);

  return (
    <div className="container page">
      <div className="pageHeader">
        <h1 className="pageTitle">Tournaments</h1>
        <div className="subtle">{tournaments.length} total</div>
      </div>

      {error && (
        <Card title="Error">
          <div style={{ color: "#ff5b6e", fontWeight: 600 }}>{error}</div>
        </Card>
      )}

      {!error && tournaments.length === 0 && (
        <Card title="No tournaments">
          <div className="subtle">No tournaments yet.</div>
        </Card>
      )}

      {!error && tournaments.length > 0 && (
        <div className="list">
          {tournaments.map((t) => (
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
                      <Link
                        to={`/tournaments/${t.id}`}
                        style={{ textDecoration: "none", fontWeight: 800 }}
                      >
                        {t.name}
                      </Link>
                      <span className={badgeClass(t.status)}>
                        {String(t.status).toUpperCase()}
                      </span>
                    </div>
                    <div className="subtle" style={{ fontSize: 13 }}>
                      {t.game}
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
      )}
    </div>
  );
}

export default Tournaments;
