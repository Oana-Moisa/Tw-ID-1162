import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { apiGet, apiDelete } from "../api/api";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import BackButton from "../components/ui/BackButton";

function ManageEnrollments() {
  const { id } = useParams();
  const [enrollments, setEnrollments] = useState([]);
  const [error, setError] = useState("");

  async function load() {
    setError("");
    try {
      const data = await apiGet(`/tournaments/${id}/enrollments`);
      setEnrollments(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, [id]);

  async function handleRemove(enrollmentId) {
    setError("");
    const ok = window.confirm("Remove this enrollment?");
    if (!ok) return;
    try {
      await apiDelete(`/tournaments/${id}/enrollments/${enrollmentId}`);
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
              Enrollments
            </h1>
            <div className="subtle" style={{ fontSize: 13 }}>
              Tournament #{id}
            </div>
          </div>
        </div>

        <div className="subtle">{enrollments.length} total</div>
      </div>

      {error && (
        <Card title="Error">
          <div style={{ color: "#ff5b6e", fontWeight: 600 }}>{error}</div>
        </Card>
      )}

      {!error && enrollments.length === 0 && (
        <Card title="No enrollments">
          <div className="subtle">No enrollments.</div>
        </Card>
      )}

      {!error && enrollments.length > 0 && (
        <Card title="Players">
          <div className="list">
            {enrollments.map((e) => {
              const username = e.player ? e.player.username : "Unknown";
              const playerId = e.player ? e.player.id : null;

              return (
                <div key={e.id} className="listItem">
                  <div className="row">
                    <div className="stack" style={{ gap: 4 }}>
                      <div style={{ fontWeight: 800 }}>{username}</div>
                      <div className="subtle" style={{ fontSize: 13 }}>
                        Enrollment #{e.id}
                        {playerId ? ` · Player id: ${playerId}` : ""}
                      </div>
                    </div>

                    <Button
                      variant="danger"
                      onClick={() => handleRemove(e.id)}
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}

export default ManageEnrollments;