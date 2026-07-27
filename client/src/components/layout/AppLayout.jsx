import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { getAssetUrl } from "../../services/api";
import { notificationService } from "../../services/notification.service";
import { Avatar, Button, Icon } from "../ui";

const studentLinks = [
  ["dashboard", "Dashboard", "grid"],
  ["notes", "My Notes", "note"],
  ["shared", "Shared with me", "share"],
  ["public", "Public Notes", "note"],
  ["activity", "Activity", "activity"],
  ["profile", "Profile", "user"],
];

const adminLinks = [["admin", "System Overview", "lock"]];

export function Logo() {
  return (
    <NavLink to="/" className="logo">
      <span className="logo__mark">
        <Icon name="lock" size={20} />
      </span>
      <span>
        Secure<span>Note</span>
      </span>
    </NavLink>
  );
}

export default function AppLayout({ children }) {
  const [open, setOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState(
    () => new URLSearchParams(window.location.search).get("q") || "",
  );
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const notificationRef = useRef(null);
  const { user, logout } = useAuth();
  const { toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const isAdmin = user.role === "ADMIN";
  const links = isAdmin ? adminLinks : studentLinks;
  const current =
    (location.pathname === "/search" ? "Search Results" : null) ||
    links.find(([path]) => location.pathname.includes(path))?.[1] ||
    (isAdmin ? "System Overview" : "Dashboard");

  useEffect(() => {
    if (isAdmin) return undefined;
    let active = true;
    const loadNotifications = async () => {
      try {
        const response = await notificationService.list();
        if (active) {
          setNotifications(response.data.items);
          setUnreadCount(response.data.unreadCount);
        }
      } catch {
        // A temporary notification failure should not interrupt the workspace.
      }
    };
    loadNotifications();
    const interval = window.setInterval(loadNotifications, 60000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [isAdmin]);

  useEffect(() => {
    const closeOnOutsideClick = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, []);

  const openNotification = async (notification) => {
    if (!notification.readAt) {
      await notificationService.markRead(notification.id);
      setNotifications((items) =>
        items.map((item) =>
          item.id === notification.id ? { ...item, readAt: new Date().toISOString() } : item,
        ),
      );
      setUnreadCount((count) => Math.max(0, count - 1));
    }
    setNotificationsOpen(false);
    if (notification.link) navigate(notification.link);
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? "is-open" : ""}`}>
        <Logo />
        <nav aria-label="Main navigation">
          <p className="sidebar__label">{isAdmin ? "Administration" : "Workspace"}</p>
          {links.map(([path, label, icon]) => (
            <NavLink key={path} to={`/${path}`} onClick={() => setOpen(false)}>
              <Icon name={icon} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar__help">
          <span>?</span>
          <div>
            <strong>Need help?</strong>
            <small>Visit our help center</small>
          </div>
        </div>
        <button className="user-chip" onClick={() => navigate(isAdmin ? "/admin" : "/profile")}>
          <Avatar name={user.fullName} src={getAssetUrl(user.avatarPath)} />
          <span>
            <strong>{user.fullName}</strong>
            <small>{isAdmin ? "Administrator" : user.email}</small>
          </span>
          <b>•••</b>
        </button>
      </aside>
      {open && <button className="scrim" aria-label="Close menu" onClick={() => setOpen(false)} />}
      <div className="app-main">
        <header className="topbar">
          <button
            className="icon-button mobile-menu"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <Icon name="menu" />
          </button>
          <div>
            <p>{isAdmin ? "Administration" : "Workspace"}</p>
            <h1>{current}</h1>
          </div>
          <div className="topbar__actions">
            {!isAdmin && (
              <form
                className="global-search"
                onSubmit={(event) => {
                  event.preventDefault();
                  const query = globalQuery.trim();
                  if (query) navigate(`/search?q=${encodeURIComponent(query)}`);
                }}
              >
                <Icon name="search" />
                <input
                  value={globalQuery}
                  onChange={(event) => setGlobalQuery(event.target.value)}
                  placeholder="Search notes and subjects..."
                  aria-label="Search notes and subjects"
                />
                <kbd>⌘ K</kbd>
              </form>
            )}
            <button className="icon-button" onClick={toggleTheme} aria-label="Toggle color theme">
              <Icon name="moon" />
            </button>
            {!isAdmin && (
              <>
                <div className="notification-center" ref={notificationRef}>
                  <button
                    className={`icon-button ${unreadCount ? "has-dot" : ""}`}
                    aria-label={`${unreadCount} unread notifications`}
                    aria-expanded={notificationsOpen}
                    onClick={() => setNotificationsOpen((value) => !value)}
                  >
                    <Icon name="bell" />
                    {unreadCount > 0 && (
                      <span className="notification-count">
                        {unreadCount > 9 ? "9+" : unreadCount}
                      </span>
                    )}
                  </button>
                  {notificationsOpen && (
                    <section className="notification-menu" aria-label="Notifications">
                      <header>
                        <div>
                          <strong>Notifications</strong>
                          <small>{unreadCount} unread</small>
                        </div>
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={async () => {
                              await notificationService.markAllRead();
                              setNotifications((items) =>
                                items.map((item) => ({
                                  ...item,
                                  readAt: item.readAt || new Date().toISOString(),
                                })),
                              );
                              setUnreadCount(0);
                            }}
                          >
                            Mark all read
                          </button>
                        )}
                      </header>
                      <div className="notification-list">
                        {notifications.length ? (
                          notifications.map((notification) => (
                            <button
                              type="button"
                              className={notification.readAt ? "" : "is-unread"}
                              key={notification.id}
                              onClick={() => openNotification(notification)}
                            >
                              <span className="notification-symbol">
                                <Icon
                                  name={notification.type === "SECURITY_ALERT" ? "lock" : "share"}
                                  size={16}
                                />
                              </span>
                              <span>
                                <strong>{notification.title}</strong>
                                <small>{notification.message}</small>
                                <time>
                                  {new Intl.DateTimeFormat(undefined, {
                                    dateStyle: "medium",
                                    timeStyle: "short",
                                  }).format(new Date(notification.createdAt))}
                                </time>
                              </span>
                            </button>
                          ))
                        ) : (
                          <div className="notification-empty">
                            <Icon name="bell" />
                            <strong>You’re all caught up</strong>
                            <small>New shares and security alerts will appear here.</small>
                          </div>
                        )}
                      </div>
                    </section>
                  )}
                </div>
                <Button icon="plus" onClick={() => navigate("/notes/new")}>
                  New note
                </Button>
              </>
            )}
            <button
              className="icon-button logout-button"
              aria-label="Log out"
              onClick={async () => {
                await logout();
                navigate("/");
              }}
            >
              <Icon name="logout" />
            </button>
          </div>
        </header>
        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}
