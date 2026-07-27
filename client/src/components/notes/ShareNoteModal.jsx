import { useState } from "react";
import Button from "../ui/Button";
import Modal from "../ui/Modal";
import styles from "./ShareNoteModal.module.css";

export default function ShareNoteModal({ open, noteTitle, onClose, onShare }) {
  const [query, setQuery] = useState("");
  const [permission, setPermission] = useState("Viewer");
  return (
    <Modal
      open={open}
      title="Share note"
      description={`Invite someone to collaborate on “${noteTitle}”.`}
      onClose={onClose}
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            icon="share"
            disabled={!query.trim()}
            onClick={() => onShare({ query, permission })}
          >
            Share note
          </Button>
        </>
      }
    >
      <div className={styles.form}>
        <label>
          <span>Search user or email</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="name@university.edu"
            autoFocus
          />
        </label>
        <fieldset>
          <legend>Permission</legend>
          {["Viewer", "Editor"].map((item) => (
            <label className={permission === item ? styles.selected : ""} key={item}>
              <input
                type="radio"
                name="permission"
                value={item}
                checked={permission === item}
                onChange={(e) => setPermission(e.target.value)}
              />
              <span>
                <b>{item}</b>
                <small>
                  {item === "Viewer"
                    ? "Can open and download this note"
                    : "Can edit and share this note"}
                </small>
              </span>
            </label>
          ))}
        </fieldset>
      </div>
    </Modal>
  );
}
