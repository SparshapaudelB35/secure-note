import { Link } from "react-router-dom";
import { Avatar, Badge, Icon } from "../components/ui";
export function Field({ label, error, children, hint }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
      {error && <small className="field__error">{error.message}</small>}
    </label>
  );
}

export function PageHeading({ eyebrow, title, text, actions }) {
  return (
    <div className="page-heading">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
        {text && <p>{text}</p>}
      </div>
      {actions && <div className="page-heading__actions">{actions}</div>}
    </div>
  );
}

export function StatCard({ label, value, change, icon, tone }) {
  return (
    <article className="stat-card">
      <span className={`stat-card__icon ${tone}`}>
        <Icon name={icon} />
      </span>
      <div>
        <p>{label}</p>
        <h3>{value}</h3>
        <small>
          <b>{change}</b> from last month
        </small>
      </div>
    </article>
  );
}

export function NoteCard({ note }) {
  return (
    <article className="note-card">
      <div className="note-card__top">
        <span className={`note-symbol ${note.color}`}>{note.icon}</span>
        <button aria-label={`More actions for ${note.title}`}>•••</button>
      </div>
      <Link to={`/notes/${note.id}`}>
        <h3>{note.title}</h3>
      </Link>
      <p>{note.description}</p>
      <div className="note-card__meta">
        <Badge tone={note.visibility === "Shared" ? "blue" : "neutral"}>
          {note.visibility === "Shared" ? "◉" : "●"} {note.visibility}
        </Badge>
        <span>{note.subject}</span>
      </div>
      <div className="progress">
        <i style={{ width: `${note.progress}%` }} />
      </div>
      <footer>
        <span>
          {note.owner === "You" ? (
            <Avatar name="Maya Chen" size="xs" />
          ) : (
            <Avatar name={note.owner} size="xs" />
          )}
          {note.owner}
        </span>
        <time>{note.updated}</time>
      </footer>
    </article>
  );
}
