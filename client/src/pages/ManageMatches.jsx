import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { apiGet, apiPost, apiPut, apiDelete } from "../api/api";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import BackButton from "../components/ui/BackButton";

function ManageMatches() {
  const { id } = useParams();

  const [matches, setMatches] = useState([]);
  const [players, setPlayers] = useState([]);
  const [error, setError] = useState("");

  const [player1Id, setPlayer1Id] = useState("");
  const [player2Id, setPlayer2Id] = useState("");

  async function load() {
    setError("");
    try {
      const dataMatches = await apiGet(`/tournaments/${id}/matches`);
      setMatches(Array.isArray(dataMatches) ? dataMatches : []);

      const dataEnrollments = await apiGet(`/tournaments/${id}/enrollments`);
      const pl = (Array.isArray(dataEnrollments) ? dataEnrollments : [])
        .filter((e) => e.player)
        .map((e) => ({ id: e.player.id, username: e.player.username }));
      setPlayers(pl);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, [id]);

  async function handleAdd(e) {
    e.preventDefault();
    setError("");

    if (
      player1Id !== "" &&
      player2Id !== "" &&
      Number(player1Id) === Number(player2Id)
    ) {
      setError("Player 1 and Player 2 must be different");
      return;
    }

    try {
      await apiPost(`/tournaments/${id}/matches`, {
        player1Id: player1Id === "" ? null : Number(player1Id),
        player2Id: player2Id === "" ? null : Number(player2Id),
      });

      setPlayer1Id("");
      setPlayer2Id("");
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSaveScore(matchId, score1, score2) {
    setError("");
    const s1 = String(score1).trim();
    const s2 = String(score2).trim();
    if (s1 === "" || s2 === "") {
      setError("Both scores must be provided");
      return;
    }

    const n1 = Number(s1);
    const n2 = Number(s2);
    if (!Number.isInteger(n1) || n1 < 0 || !Number.isInteger(n2) || n2 < 0) {
      setError("Scores must be non-negative integers");
      return;
    }
    try {
      const updated = await apiPut(`/matches/${matchId}`, {
        score1: n1,
        score2: n2,
      });
      const msg = updated && updated.id ? `Saved score ${updated.score1} : ${updated.score2} (match #${updated.id}).` : "Result saved.";
      window.alert(msg);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(matchId) {
    setError("");
    const ok = window.confirm("Delete this match?");
    if (!ok) return;
    try {
      await apiDelete(`/matches/${matchId}`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="container page">
      <div className="pageHeader">
        <div className="row" style={{ justifyContent: "flex-start", gap: 12 }}>
          <BackButton to="/my-tournaments" label="Back" />
          <div>
            <h1 className="pageTitle" style={{ marginBottom: 4 }}>
              Manage matches
            </h1>
            <div className="subtle" style={{ fontSize: 13 }}>
              Tournament #{id}
            </div>
          </div>
        </div>

        <div className="subtle">{matches.length} matches</div>
      </div>

      {error && (
        <Card title="Error">
          <div style={{ color: "#ff5b6e", fontWeight: 600 }}>{error}</div>
        </Card>
      )}

      <div className="grid grid-2" style={{ alignItems: "start" }}>
        <Card title="Add match">
          {players.length === 0 ? (
            <div className="subtle">No enrolled players.</div>
          ) : (
            <form className="form" onSubmit={handleAdd}>
              <div>
                <div className="label">Player 1</div>
                <select
                  className="input"
                  value={player1Id}
                  onChange={(e) => setPlayer1Id(e.target.value)}
                >
                  <option value="">-</option>
                  {players.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.username} (id: {p.id})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="label">Player 2</div>
                <select
                  className="input"
                  value={player2Id}
                  onChange={(e) => setPlayer2Id(e.target.value)}
                >
                  <option value="">-</option>
                  {players.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.username} (id: {p.id})
                    </option>
                  ))}
                </select>
              </div>

              <div className="actions">
                <Button type="submit" disabled={players.length === 0}>
                  Add match
                </Button>
              </div>
            </form>
          )}
        </Card>

        <Card title="Existing matches">
          {matches.length === 0 ? (
            <div className="subtle">No matches.</div>
          ) : (
            <div className="list">
              {matches.map((m, i) => (
                <MatchRow
                  key={m.id}
                  match={m}
                  displayIndex={i + 1}
                  players={players}
                  onSave={handleSaveScore}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function MatchRow({ match, displayIndex, players, onSave, onDelete }) {
  const [score1, setScore1] = useState(match.score1 ?? "");
  const [score2, setScore2] = useState(match.score2 ?? "");

  useEffect(() => {
    setScore1(match.score1 ?? "");
    setScore2(match.score2 ?? "");
  }, [match.score1, match.score2]);

  function nameById(id) {
    const p = players.find((x) => Number(x.id) === Number(id));
    return p ? p.username : null;
  }

  const p1Name = match.player1Id ? nameById(match.player1Id) : null;
  const p2Name = match.player2Id ? nameById(match.player2Id) : null;

  return (
    <div className="listItem">
      <div className="row" style={{ alignItems: "flex-start" }}>
        <div className="stack" style={{ gap: 6 }}>
          <div style={{ fontWeight: 900 }}>Match #{displayIndex}</div>
          <div className="subtle" style={{ fontSize: 13 }}>
            P1: {p1Name || match.player1Id || "-"} &nbsp;·&nbsp; P2:{" "}
            {p2Name || match.player2Id || "-"}
          </div>

          <div className="row" style={{ justifyContent: "flex-start", gap: 10 }}>
            <input
              className="input"
              value={score1}
              onChange={(e) => setScore1(e.target.value)}
              placeholder="-"
              style={{ width: 84 }}
            />
            <div style={{ fontWeight: 900, paddingTop: 10 }}>:</div>
            <input
              className="input"
              value={score2}
              onChange={(e) => setScore2(e.target.value)}
              placeholder="-"
              style={{ width: 84 }}
            />
          </div>

          <div className="actions">
            <Button variant="secondary" type="button" onClick={() => onSave(match.id, score1, score2)}>
              Save score
            </Button>
            <Button variant="danger" type="button" onClick={() => onDelete(match.id)}>
              Delete
            </Button>
          </div>
        </div>

        <div className="subtle" style={{ fontSize: 12 }}>
          #{match.id}
        </div>
      </div>
    </div>
  );
}

export default ManageMatches;