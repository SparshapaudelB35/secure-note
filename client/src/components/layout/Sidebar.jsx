import { NavLink } from "react-router-dom";
import { Icon } from "../ui";

const items = [
  ["dashboard", "Dashboard", "grid"],
  ["notes", "My Notes", "note"],
  ["shared", "Shared with me", "share"],
  ["activity", "Activity", "activity"],
  ["profile", "Profile", "user"],
];

export default function Sidebar({ onNavigate }) {
  return (
    <nav aria-label="Workspace navigation">
      {items.map(([path, label, icon]) => (
        <NavLink key={path} to={`/${path}`} onClick={onNavigate}>
          <Icon name={icon} />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
