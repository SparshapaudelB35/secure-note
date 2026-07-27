import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router-dom";
import ShareNoteModal from "../../components/notes/ShareNoteModal";
import ConfirmationDialog from "../../components/ui/ConfirmationDialog";
import { Avatar, Badge, Button, EmptyState, Icon } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { useNotification } from "../../context/NotificationContext";
import { noteService } from "../../services/note.service";
import { shareService } from "../../services/share.service";
import { presentNote } from "../../utils/presentNote";
import { noteSchema } from "../../validations/schemas";
import { zodFormResolver } from "../../validations/zodFormResolver";
import { Field, NoteCard, PageHeading } from "../PagePrimitives";

const visibilityLabel = (value) =>
  value ? `${value.charAt(0)}${value.slice(1).toLowerCase()}` : "Private";

export function NotesPage({ shared = false, publicNotes = false }) {
  const { user } = useAuth();
  const [query, setQuery] = useState("");
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    (publicNotes ? noteService.public() : shared ? noteService.shared() : noteService.list())
      .then((response) => setNotes(response.data.items))
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, [publicNotes, shared]);

  const filtered = useMemo(
    () =>
      notes
        .map((note) => presentNote(note, user))
        .filter((note) =>
          `${note.title} ${note.subject || ""}`.toLowerCase().includes(query.toLowerCase()),
        ),
    [notes, query, user],
  );

  return (
    <>
      <PageHeading
        eyebrow="Your library"
        title={publicNotes ? "Public notes" : shared ? "Shared with me" : "My notes"}
        text={
          publicNotes
            ? "Explore educational notes published by the SecureNote community."
            : shared
              ? "Notes classmates and collaborators have shared with you."
              : `${notes.length} note${notes.length === 1 ? "" : "s"} in your workspace`
        }
        actions={
          !shared &&
          !publicNotes && (
            <Button icon="plus" onClick={() => navigate("/notes/new")}>
              Create note
            </Button>
          )
        }
      />
      <div className="toolbar">
        <label className="search-box">
          <Icon name="search" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search notes..."
            aria-label="Search notes"
          />
        </label>
      </div>
      {error && <p className="field__error">{error}</p>}
      {loading ? (
        <p>Loading notes…</p>
      ) : filtered.length ? (
        <section className="notes-grid">
          {filtered.map((note) => (
            <NoteCard key={note.id} note={note} />
          ))}
        </section>
      ) : (
        <EmptyState />
      )}
    </>
  );
}

export function NoteViewPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { notify } = useNotification();
  const navigate = useNavigate();
  const [note, setNote] = useState(null);
  const [error, setError] = useState("");
  const [shareOpen, setShareOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  useEffect(() => {
    noteService
      .get(id)
      .then((response) => setNote(presentNote(response.data.note, user)))
      .catch((requestError) => setError(requestError.message));
  }, [id, user]);

  const deleteNote = async () => {
    try {
      await noteService.remove(id);
      notify("Note deleted");
      navigate("/notes");
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const shareNote = async ({ query, permission }) => {
    try {
      await shareService.share(id, {
        email: query,
        permission: permission.toUpperCase(),
      });
      setShareOpen(false);
      notify("Note shared successfully");
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const downloadPdf = async () => {
    try {
      const blob = await noteService.downloadPdf(id);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = note.fileOriginalName || "note.pdf";
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  if (error && !note) return <p className="field__error">{error}</p>;
  if (!note) return <p>Loading note…</p>;

  const isOwner = note.ownerId === user?.id;
  return (
    <>
      <div className="breadcrumb">
        <Link to="/notes">My notes</Link>
        <span>›</span>
        <span>{note.title}</span>
      </div>
      <PageHeading
        eyebrow={note.subject || "General"}
        title={note.title}
        text={`Updated ${note.updated}`}
        actions={
          <>
            {isOwner && (
              <Button variant="secondary" icon="share" onClick={() => setShareOpen(true)}>
                Share
              </Button>
            )}
            <Button variant="secondary" icon="edit" onClick={() => navigate(`/notes/${id}/edit`)}>
              Edit
            </Button>
          </>
        }
      />
      {error && <p className="field__error">{error}</p>}
      <div className="note-detail">
        <article className="document-preview">
          {note.fileOriginalName && (
            <div className="document-toolbar">
              <span>
                <i className="pdf">PDF</i> {note.fileOriginalName}
              </span>
              <Button variant="ghost" icon="download" onClick={downloadPdf}>
                Download
              </Button>
            </div>
          )}
          <div className="paper">
            <p className="paper__eyebrow">{note.subject || "SECURENOTE"}</p>
            <h2>{note.title}</h2>
            <p className="paper__lead">{note.description}</p>
          </div>
        </article>
        <aside className="detail-aside">
          <div className="panel">
            <h3>Note details</h3>
            <dl>
              <div>
                <dt>Subject</dt>
                <dd>{note.subject || "General"}</dd>
              </div>
              <div>
                <dt>Visibility</dt>
                <dd>
                  <Badge tone="neutral">{note.visibility}</Badge>
                </dd>
              </div>
              <div>
                <dt>Owner</dt>
                <dd>
                  <Avatar size="xs" name={note.owner} /> {note.owner}
                </dd>
              </div>
            </dl>
          </div>
          {isOwner && (
            <div className="panel danger-zone">
              <h3>Danger zone</h3>
              <p>Deleting a note cannot be undone.</p>
              <Button variant="danger" icon="trash" onClick={() => setDeleteOpen(true)}>
                Delete note
              </Button>
            </div>
          )}
        </aside>
      </div>
      <ShareNoteModal
        open={shareOpen}
        noteTitle={note.title}
        onClose={() => setShareOpen(false)}
        onShare={shareNote}
      />
      <ConfirmationDialog
        open={deleteOpen}
        title="Delete this note?"
        message="This action is permanent and the uploaded PDF will also be removed."
        confirmLabel="Delete note"
        onClose={() => setDeleteOpen(false)}
        onConfirm={deleteNote}
      />
    </>
  );
}

export function NoteEditorPage({ edit = false }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { notify } = useNotification();
  const [file, setFile] = useState(null);
  const [requestError, setRequestError] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodFormResolver(noteSchema),
    defaultValues: { title: "", subject: "", description: "", visibility: "Private" },
  });

  useEffect(() => {
    if (!edit) return;
    noteService
      .get(id)
      .then((response) => {
        const note = response.data.note;
        reset({
          title: note.title,
          subject: note.subject || "",
          description: note.content || "",
          visibility: visibilityLabel(note.visibility),
        });
      })
      .catch((error) => setRequestError(error.message));
  }, [edit, id, reset]);

  const submit = async (values) => {
    try {
      setRequestError("");
      const payload = {
        title: values.title,
        subject: values.subject,
        content: values.description,
        visibility: values.visibility.toUpperCase(),
      };
      const response = edit
        ? await noteService.update(id, payload)
        : await noteService.create(payload);
      const noteId = edit ? id : response.data.note.id;
      if (file) await noteService.uploadPdf(noteId, file);
      notify(edit ? "Note updated" : "Note created");
      navigate(`/notes/${noteId}`);
    } catch (error) {
      setRequestError(error.message);
    }
  };

  return (
    <>
      <div className="breadcrumb">
        <Link to="/notes">My notes</Link>
        <span>›</span>
        <span>{edit ? "Edit note" : "New note"}</span>
      </div>
      <PageHeading
        eyebrow="Note editor"
        title={edit ? "Edit your note" : "Create a new note"}
        text="Keep it clear, searchable, and easy to revisit."
      />
      <form className="editor-layout" onSubmit={handleSubmit(submit)}>
        <div className="panel form-panel">
          {requestError && <p className="field__error">{requestError}</p>}
          <Field label="Note title" error={errors.title}>
            <input {...register("title")} placeholder="e.g. Organic Chemistry — Chapter 4" />
          </Field>
          <div className="field-grid">
            <Field label="Subject" error={errors.subject}>
              <input {...register("subject")} placeholder="Mathematics" />
            </Field>
            <Field label="Visibility" error={errors.visibility}>
              <select {...register("visibility")}>
                <option>Private</option>
                <option>Shared</option>
                <option>Public</option>
              </select>
            </Field>
          </div>
          <Field label="Description" error={errors.description}>
            <textarea
              {...register("description")}
              rows="8"
              placeholder="What does this note cover?"
            />
          </Field>
          <label className="upload-zone">
            <Icon name="upload" size={24} />
            <h3>{file ? file.name : "Upload a PDF"}</h3>
            <p>Select a PDF up to 25 MB</p>
            <input
              type="file"
              accept="application/pdf"
              onChange={(event) => setFile(event.target.files?.[0] || null)}
            />
          </label>
        </div>
        <aside className="editor-aside">
          <div className="editor-actions">
            <Button type="submit" disabled={isSubmitting}>
              {edit ? "Save changes" : "Create note"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate(-1)}>
              Cancel
            </Button>
          </div>
        </aside>
      </form>
    </>
  );
}
