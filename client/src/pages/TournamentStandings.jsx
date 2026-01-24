import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { apiGet } from "../api/api";
import Card from "../components/ui/Card";
import BackButton from "../components/ui/BackButton";

function TournamentStandings() {
  const { id } = useParams();
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      setError("");
      try {
        const data = await apiGet(`/tournaments/${id}/standings`);
        setRows(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message);
      }
    }
    load();
  }, [id]);

  return (
    <div className="container page">
      <div className="pageHeader">
        <div className="row" style={{ justifyContent: "flex-start", gap: 12 }}>
          <BackButton />
          <div>
            <h1 className="pageTitle" style={{ marginBottom: 4 }}>
              Standings
            </h1>
            <div className="subtle" style={{ fontSize: 13 }}>
              Tournament #{id}
            </div>
          </div>
        </div>
      </div>

      {error && (
        <Card title="Error">
          <div style={{ color: "#ff5b6e", fontWeight: 600 }}>{error}</div>
        </Card>
      )}

      {!error && rows.length === 0 && (
        <Card title="No standings">
          <div className="subtle">No standings data.</div>
        </Card>
      )}

      {!error && rows.length > 0 && (
        <Card title="Leaderboard">
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "separate",
                borderSpacing: 0,
                minWidth: 760,
              }}
            >
              <thead>
                <tr>
                  {["#", "Player", "Pts", "P", "W", "D", "L", "GF", "GA", "+/-", "NJ"].map(
                    (h) => (
                      <th
                        key={h}
                        style={{
                          textAlign: "left",
                          fontSize: 12,
                          color: "rgba(255,255,255,0.72)",
                          padding: "10px 10px",
                          borderBottom: "1px solid rgba(255,255,255,0.12)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>

              <tbody>
                {rows.map((r, idx) => {
                  const zebra = idx % 2 === 0;
                  const top3 = idx < 3;

                  return (
                    <tr
                      key={r.playerId}
                      style={{
                        background: zebra ? "rgba(255,255,255,0.03)" : "transparent",
                        outline: "none",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = "rgba(255,255,255,0.06)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = zebra
                          ? "rgba(255,255,255,0.03)"
                          : "transparent";
                      }}
                    >
                      <td
                        style={{
                          padding: "10px 10px",
                          whiteSpace: "nowrap",
                          fontWeight: 900,
                        }}
                      >
                        {idx + 1}
                      </td>

                      <td style={{ padding: "10px 10px", whiteSpace: "nowrap" }}>
                        <span style={{ fontWeight: top3 ? 900 : 700 }}>
                          {r.username}
                        </span>
                        {top3 && (
                          <span className="badge badge--open" style={{ marginLeft: 8 }}>
                            TOP {idx + 1}
                          </span>
                        )}
                      </td>

                      <td
                        style={{
                          padding: "10px 10px",
                          whiteSpace: "nowrap",
                          fontWeight: 900,
                        }}
                      >
                        {r.points}
                      </td>

                      <td style={{ padding: "10px 10px", whiteSpace: "nowrap" }}>
                        {r.played}
                      </td>
                      <td style={{ padding: "10px 10px", whiteSpace: "nowrap" }}>
                        {r.wins}
                      </td>
                      <td style={{ padding: "10px 10px", whiteSpace: "nowrap" }}>
                        {r.draws}
                      </td>
                      <td style={{ padding: "10px 10px", whiteSpace: "nowrap" }}>
                        {r.losses}
                      </td>
                      <td style={{ padding: "10px 10px", whiteSpace: "nowrap" }}>
                        {r.scored}
                      </td>
                      <td style={{ padding: "10px 10px", whiteSpace: "nowrap" }}>
                        {r.conceded}
                      </td>
                      <td
                        style={{
                          padding: "10px 10px",
                          whiteSpace: "nowrap",
                          fontWeight: 800,
                        }}
                      >
                        {r.diff}
                      </td>
                      <td style={{ padding: "10px 10px", whiteSpace: "nowrap" }}>
                        {r.unplayed}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

export default TournamentStandings;