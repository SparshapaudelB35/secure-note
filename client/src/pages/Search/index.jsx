import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { EmptyState } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { noteService } from "../../services/note.service";
import { presentNote } from "../../utils/presentNote";
import { NoteCard, PageHeading } from "../PagePrimitives";

const emptyResults = {
  myNotes: [],
  sharedNotes: [],
  publicNotes: [],
};

function ResultSection({ title, text, notes, user }) {
  if (!notes.length) return null;
  return (
    <section className="global-result-section">
      <div className="panel__head">
        <div>
          <h3>{title}</h3>
          <p>{text}</p>
        </div>
        <strong>{notes.length}</strong>
      </div>
      <div className="notes-grid">
        {notes.map((note) => (
          <NoteCard key={note.id} note={presentNote(note, user)} />
        ))}
      </div>
    </section>
  );
}

export function SearchPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q")?.trim() || "";
  const [results, setResults] = useState(emptyResults);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!query) return;
    const timeout = window.setTimeout(() => {
      setLoading(true);
      setError("");
      noteService
        .globalSearch(query)
        .then((response) => setResults(response.data))
        .catch((requestError) => setError(requestError.message))
        .finally(() => setLoading(false));
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [query]);

  const total = results.myNotes.length + results.sharedNotes.length + results.publicNotes.length;

  return (
    <>
      <PageHeading
        eyebrow="Global search"
        title={query ? `Results for “${query}”` : "Search your learning workspace"}
        text={
          query
            ? `${total} accessible note${total === 1 ? "" : "s"} found across SecureNote.`
            : "Use the navbar search to find notes by title, subject, or description."
        }
      />
      {error && <p className="field__error">{error}</p>}
      {loading ? (
        <p>Searching your workspace…</p>
      ) : total ? (
        <div className="global-search-results">
          <ResultSection
            title="My notes"
            text="Notes you created"
            notes={results.myNotes}
            user={user}
          />
          <ResultSection
            title="Shared with me"
            text="Notes shared directly with your account"
            notes={results.sharedNotes}
            user={user}
          />
          <ResultSection
            title="Public notes"
            text="Notes published by the SecureNote community"
            notes={results.publicNotes}
            user={user}
          />
        </div>
      ) : query ? (
        <EmptyState title="No matching notes" text="Try a different title, subject, or keyword." />
      ) : null}
    </>
  );
}
