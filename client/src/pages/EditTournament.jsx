import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiGet, apiPut } from "../api/api";
import GamePicker from "../components/GamePicker";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import BackButton from "../components/ui/BackButton";

function EditTournament() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [gamePick, setGamePick] = useState({
    igdbGameId: null,
    game: "",
    coverUrl: null,
  });
  const [manualGame, setManualGame] = useState("");
  const [startDate, setStartDate] = useState("");
  const [status, setStatus] = useState("DRAFT");
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      setError("");
      try {
        const t = await apiGet("/tournaments/" + id);
        setName(t.name);
        setGamePick({
          igdbGameId: t.igdbGameId || null,
          game: t.game || "",
          coverUrl: t.coverUrl || null,
        });
        setManualGame("");
        setStartDate(t.startDate);
        setStatus(t.status);
      } catch (err) {
        setError(err.message);
      }
    }
    load();
  }, [id]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      const gameName = (gamePick.game || manualGame).trim();
      const nm = name.trim();
      const sd = startDate.trim();
      if (!nm || !gameName || !sd) {
        setError("Missing required fields");
        return;
      }
      await apiPut("/tournaments/" + id, {
        name: nm,
        game: gameName,
        igdbGameId: gamePick.igdbGameId,
        coverUrl: gamePick.coverUrl,
        startDate: sd,
        status,
      });
      window.alert("Successfully saved");
      navigate("/my-tournaments");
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
              Edit tournament
            </h1>
            <div className="subtle" style={{ fontSize: 13 }}>
              Tournament #{id}
            </div>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 720 }}>
        <Card title="Tournament details">
          <form className="form" onSubmit={handleSubmit}>
            <div>
              <div className="label">Name</div>
              <input
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div>
              <div className="label">Game (IGDB)</div>
              <div style={{ marginTop: 6 }}>
                <GamePicker value={gamePick} onChange={setGamePick} />
              </div>
            </div>

            <div>
              <div className="label">Game (manual entry)</div>
              <input
                className="input"
                value={manualGame}
                onChange={(e) => setManualGame(e.target.value)}
                placeholder="Only if IGDB is unavailable"
              />
            </div>

            <div className="grid grid-2">
              <div>
                <div className="label">Start date</div>
                <input
                  className="input"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  placeholder="YYYY-MM-DD"
                />
              </div>

              <div>
                <div className="label">Status</div>
                <select
                  className="input"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="DRAFT">DRAFT</option>
                  <option value="OPEN">OPEN</option>
                  <option value="CLOSED">CLOSED</option>
                </select>
              </div>
            </div>

            {error && (
              <div style={{ color: "#ff5b6e", fontWeight: 600 }}>{error}</div>
            )}

            <div className="actions">
              <Button type="submit">Save</Button>
              <Button
                variant="secondary"
                type="button"
                onClick={() => navigate("/my-tournaments")}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}

export default EditTournament;