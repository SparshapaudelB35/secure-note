import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Badge, Button, Icon } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { activityService } from "../../services/activity.service";
import { noteService } from "../../services/note.service";
import { formatDate } from "../../utils/formatDate";
import { PageHeading, StatCard } from "../PagePrimitives";

export function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [notes, setNotes] = useState([]);
  const [shared, setShared] = useState([]);
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    Promise.allSettled([
      noteService.list(),
      noteService.shared(),
      activityService.list({ limit: 5 }),
    ]).then(([notesResult, sharedResult, activityResult]) => {
      if (notesResult.status === "fulfilled") setNotes(notesResult.value.data.items);
      if (sharedResult.status === "fulfilled") setShared(sharedResult.value.data.items);
      if (activityResult.status === "fulfilled") setActivities(activityResult.value.data.items);
    });
  }, []);

  return (
    <>
      <PageHeading
        eyebrow={new Intl.DateTimeFormat("en-US", { dateStyle: "full" }).format(new Date())}
        title={`Welcome, ${user.fullName}.`}
        text="Here’s what’s happening with your study workspace."
        actions={
          <Button icon="plus" onClick={() => navigate("/notes/new")}>
            Create note
          </Button>
        }
      />
      <section className="stats-grid">
        <StatCard label="Total notes" value={notes.length} change="Live" icon="note" tone="blue" />
        <StatCard
          label="Shared with me"
          value={shared.length}
          change="Live"
          icon="share"
          tone="violet"
        />
        <StatCard
          label="PDF files"
          value={notes.filter((note) => note.filePath).length}
          change="Live"
          icon="upload"
          tone="amber"
        />
        <StatCard
          label="Recent actions"
          value={activities.length}
          change="Live"
          icon="activity"
          tone="mint"
        />
      </section>
      <section className="dashboard-grid">
        <div className="panel panel--wide">
          <div className="panel__head">
            <div>
              <h3>Recent notes</h3>
              <p>Pick up where you left off</p>
            </div>
            <Link to="/notes">View all</Link>
          </div>
          <div className="recent-list">
            {notes.slice(0, 4).map((note) => (
              <Link to={`/notes/${note.id}`} key={note.id} className="recent-item">
                <span className="note-symbol blue">N</span>
                <span>
                  <strong>{note.title}</strong>
                  <small>
                    {note.subject || "General"} · Updated {formatDate(note.updatedAt)}
                  </small>
                </span>
                <Badge tone={note.visibility === "SHARED" ? "blue" : "neutral"}>
                  {note.visibility}
                </Badge>
                <b>›</b>
              </Link>
            ))}
            {!notes.length && <p>Create your first note to see it here.</p>}
          </div>
        </div>
        <div className="panel">
          <div className="panel__head">
            <div>
              <h3>Quick actions</h3>
              <p>Common tasks</p>
            </div>
          </div>
          <div className="quick-actions">
            <button onClick={() => navigate("/notes/new")}>
              <span>
                <Icon name="plus" />
              </span>
              <b>Create a note</b>
              <small>Start from a blank page</small>
            </button>
            <button onClick={() => navigate("/shared")}>
              <span>
                <Icon name="share" />
              </span>
              <b>Shared notes</b>
              <small>Open collaborative notes</small>
            </button>
          </div>
        </div>
        <div className="panel panel--wide">
          <div className="panel__head">
            <div>
              <h3>Recent activity</h3>
              <p>Your latest workspace events</p>
            </div>
            <Link to="/activity">View all</Link>
          </div>
          <div className="activity-list compact">
            {activities.slice(0, 3).map((activity) => (
              <div key={activity.id}>
                <span className="blue">
                  <Icon name="activity" />
                </span>
                <p>
                  <strong>{activity.action}</strong>
                  <small>{activity.description || "Workspace activity"}</small>
                </p>
                <time>{formatDate(activity.createdAt)}</time>
              </div>
            ))}
            {!activities.length && <p>No activity recorded yet.</p>}
          </div>
        </div>
      </section>
    </>
  );
}
