import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiGet, apiPost, apiDelete } from "../api/api";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import BackButton from "../components/ui/BackButton";

function normalizeStatus(s) {
  return String(s || "").trim().toUpperCase();
}

function badgeClass(statusRaw) {
  const s = normalizeStatus(statusRaw);
  if (s === "OPEN") return "badge badge--open";
  return "badge badge--draft";
}

function TournamentDetails({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [tournament, setTournament] = useState(null);
  const [matches, setMatches] = useState([]);
  const [enrolled, setEnrolled] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isOwner, setIsOwner] = useState(false);

  const isOrganizer = user && user.role === "ORGANIZER";
  const isPlayer = user && user.role === "PLAYER";

  async function loadAll() {
    setError("");
    setNotice("");
    try {
      const t = await apiGet("/tournaments/" + id);
      setTournament(t);

      const m = await apiGet(`/tournaments/${id}/matches`);
      setMatches(Array.isArray(m) ? m : []);

      if (isPlayer) {
        try {
          const me = await apiGet(`/tournaments/${id}/enrollments/me`);
          setEnrolled(Boolean(me && me.enrolled));
        } catch {
          setEnrolled(false);
        }
      } else {
        setEnrolled(false);
      }

      if (isOrganizer) {
        try {
          const mine = await apiGet("/tournaments/mine");
          const list = Array.isArray(mine) ? mine : [];
          setIsOwner(list.some((x) => Number(x.id) === Number(id)));
        } catch {
          setIsOwner(false);
        }
      } else {
        setIsOwner(false);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadAll();
  }, [id, user?.role, user?.id]);

  async function handleEnroll() {
    setError("");
    setNotice("");
    try {
      await apiPost(`/tournaments/${id}/enrollments`, {});
      setEnrolled(true);
      setNotice("Successfully enrolled");
    } catch (err) {
      const msg = String(err.message || "");
      if (msg.toLowerCase().includes("already") && msg.toLowerCase().includes("enrolled")) {
        setEnrolled(true);
        setNotice("Already enrolled");
        return;
      }
      setError(msg);
    }
  }

  async function handleUnenroll() {
    setError("");
    setNotice("");
    try {
      await apiDelete(`/tournaments/${id}/enrollments`);
      setEnrolled(false);
      setNotice("Successfully unenrolled");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteTournament() {
    setError("");
    try {
      const ok = window.confirm("Are you sure?");
      if (!ok) return;
      await apiDelete(`/tournaments/${id}`);
      navigate("/tournaments");
    } catch (err) {
      setError(err.message);
    }
  }

  if (!tournament) {
    return (
      <div className="container page">
        <div className="pageHeader">
          <h1 className="pageTitle">Tournament</h1>
          <BackButton />
        </div>

        {error ? (
          <Card title="Error">
            <div style={{ color: "#ff5b6e" }}>{error}</div>
          </Card>
        ) : (
          <Card title="Loading">
            <div className="subtle">Loading tournament…</div>
          </Card>
        )}
      </div>
    );
  }

  const status = normalizeStatus(tournament.status);
  const isOpen = status === "OPEN";
  const isClosed = status === "CLOSED";
  const isDraft = status === "DRAFT";

  return (
    <div className="container page">
      <div className="pageHeader">
        <div className="row" style={{ justifyContent: "flex-start", gap: 12 }}>
          <BackButton />
          <div>
            <h1 className="pageTitle" style={{ marginBottom: 4 }}>
              {tournament.name}
            </h1>
            <div className="subtle" style={{ fontSize: 13 }}>
              Tournament #{id}
            </div>
          </div>
        </div>

        <span className={badgeClass(tournament.status)}>{status || "—"}</span>
      </div>

      <div className="grid grid-2">
        <Card
          title="Overview"
          right={
            <Link to={`/tournaments/${id}/standings`} style={{ textDecoration: "none" }}>
              <Button variant="secondary">View standings</Button>
            </Link>
          }
        >
          <div className="row" style={{ alignItems: "flex-start" }}>
            <div className="row" style={{ justifyContent: "flex-start", gap: 14 }}>
              {tournament.coverUrl && (
                <img
                  src={tournament.coverUrl}
                  alt=""
                  style={{
                    width: 110,
                    height: 110,
                    borderRadius: 14,
                    objectFit: "cover",
                    border: "1px solid rgba(255,255,255,0.10)",
                  }}
                />
              )}

              <div className="stack" style={{ gap: 8 }}>
                <div>
                  <div className="label">Game</div>
                  <div style={{ fontWeight: 700 }}>{tournament.game || "—"}</div>
                </div>

                {tournament.igdbGameId && (
                  <div>
                    <div className="label">IGDB ID</div>
                    <div className="subtle">{tournament.igdbGameId}</div>
                  </div>
                )}

                <div>
                  <div className="label">Start</div>
                  <div style={{ fontWeight: 700 }}>{tournament.startDate || "—"}</div>
                </div>

                <div>
                  <div className="label">Status</div>
                  <div style={{ fontWeight: 700 }}>{status || "—"}</div>
                </div>
              </div>
            </div>
          </div>

          {error && (
            <div style={{ marginTop: 12, color: "#ff5b6e", fontWeight: 600 }}>
              {error}
            </div>
          )}

          {notice && !error && (
            <div style={{ marginTop: 12, fontWeight: 700 }}>{notice}</div>
          )}
        </Card>

        <Card title="Actions">
          {isOrganizer && isOwner && (
            <>
              <div
                className="row"
                style={{ justifyContent: "flex-start", gap: 10, flexWrap: "wrap" }}
              >
                <Link to={`/tournaments/${id}/edit`} style={{ textDecoration: "none" }}>
                  <Button variant="secondary">Edit</Button>
                </Link>

                <Link to={`/tournaments/${id}/enrollments/manage`} style={{ textDecoration: "none" }}>
                  <Button variant="secondary">Enrollments</Button>
                </Link>

                <Link to={`/tournaments/${id}/matches/manage`} style={{ textDecoration: "none" }}>
                  <Button variant="secondary">Matches</Button>
                </Link>

                <Button variant="danger" onClick={handleDeleteTournament}>
                  Delete
                </Button>
              </div>

              {isDraft && (
                <div className="subtle" style={{ marginTop: 10 }}>
                  This match is DRAFT. Set the tournament status to OPEN to edit details.
                </div>
              )}
            </>
          )}

          {isOrganizer && !isOwner && (
            <div className="subtle">
              This tournament belongs to another organizer. You can view details, but you cannot edit it.
            </div>
          )}

          {isPlayer && isOpen && (
            <div className="actions">
              {enrolled ? (
                <Button variant="danger" onClick={handleUnenroll}>
                  Unenroll
                </Button>
              ) : (
                <Button onClick={handleEnroll}>Enroll</Button>
              )}
            </div>
          )}

          {isPlayer && !isOpen && !isClosed && (
            <div className="subtle">
              Enrollments are not open for this tournament.
            </div>
          )}

          {!user && (
            <div className="stack" style={{ gap: 10 }}>
              <div className="subtle">Login to enroll or manage tournaments.</div>
              <div className="actions">
                <Link to="/login" style={{ textDecoration: "none" }}>
                  <Button variant="secondary">Register | Login</Button>
                </Link>
              </div>
            </div>
          )}

          {isClosed && (
            <div className="subtle" style={{ marginTop: 10 }}>
              This tournament is closed for enrollments.
            </div>
          )}
        </Card>
      </div>

      <div style={{ marginTop: 14 }}>
        <Card title="Matches">
          {matches.length === 0 ? (
            <div className="subtle">No matches.</div>
          ) : (
            <div className="list">
              {matches.map((m, i) => (
                <details key={m.id} className="listItem">
                  <summary
                    style={{
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 12,
                      fontWeight: 800,
                      listStyle: "none",
                    }}
                  >
                    <span>Match #{i + 1}</span>
                    <span style={{ fontWeight: 900 }}>
                      {m.score1 ?? "-"} : {m.score2 ?? "-"}
                    </span>
                  </summary>

                  <div style={{ marginTop: 10 }} className="subtle">
                    P1: {m.player1?.username || m.player1Id || "-"} &nbsp;·&nbsp; P2: {m.player2?.username || m.player2Id || "-"}
                    {m.status ? ` \u00b7 Status: ${m.status}` : ""}
                  </div>
                </details>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

export default TournamentDetails;