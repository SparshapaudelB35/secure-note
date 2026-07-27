export function Icon({ name, size = 18 }) {
  const icons = {
    grid: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
    note: "M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7",
    share:
      "M8 12l8-5M8 12l8 5M18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM6 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM18 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
    user: "M20 21a8 8 0 0 0-16 0M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z",
    activity: "M3 12h4l2-6 4 12 2-6h6",
    search: "M21 21l-4.4-4.4M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z",
    plus: "M12 5v14M5 12h14",
    bell: "M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4",
    moon: "M21 12.7A9 9 0 1 1 11.3 3 7 7 0 0 0 21 12.7Z",
    logout: "M10 17l5-5-5-5M15 12H3M21 19V5a2 2 0 0 0-2-2h-6",
    menu: "M4 7h16M4 12h16M4 17h16",
    lock: "M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z",
    arrow: "M5 12h14M14 7l5 5-5 5",
    upload: "M12 16V4M7 9l5-5 5 5M5 20h14",
    download: "M12 4v12M7 11l5 5 5-5M5 20h14",
    edit: "M4 20h4L19 9l-4-4L4 16v4ZM13.5 6.5l4 4",
    trash: "M4 7h16M9 7V4h6v3M7 7l1 14h8l1-14",
  };
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d={icons[name] || icons.note} />
    </svg>
  );
}

export function Button({ children, variant = "primary", icon, ...props }) {
  return (
    <button className={`button button--${variant}`} {...props}>
      {icon && <Icon name={icon} />}
      {children}
    </button>
  );
}

export function Badge({ children, tone = "neutral" }) {
  return <span className={`badge badge--${tone}`}>{children}</span>;
}

export function Avatar({ name = "Maya Chen", size = "md", src }) {
  return (
    <span className={`avatar avatar--${size}`} aria-label={name}>
      {src ? (
        <img src={src} alt="" />
      ) : (
        name
          .split(" ")
          .map((v) => v[0])
          .join("")
          .slice(0, 2)
      )}
    </span>
  );
}

export function Spinner() {
  return <span className="spinner" role="status" aria-label="Loading" />;
}

export function EmptyState({
  title = "No notes found",
  text = "Try adjusting your search or create a new note.",
}) {
  return (
    <div className="empty">
      <span className="empty__icon">⌑</span>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}
