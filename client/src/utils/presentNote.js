import { formatDate } from "./formatDate";

export const presentNote = (note, currentUser) => ({
  ...note,
  description: note.content || "No description added.",
  visibility: note.visibility
    ? `${note.visibility.charAt(0)}${note.visibility.slice(1).toLowerCase()}`
    : "Private",
  owner: note.owner?.fullName || (note.ownerId === currentUser?.id ? "You" : "Shared"),
  updated: formatDate(note.updatedAt),
  progress: note.content ? Math.min(100, Math.max(20, note.content.length / 5)) : 10,
  color: "blue",
  icon: "N",
});
