import { useCallback, useEffect, useState } from "react";
import { Avatar, Badge, Button } from "../../components/ui";
import { adminService } from "../../services/admin.service";
import { formatDate } from "../../utils/formatDate";
import { PageHeading, StatCard } from "../PagePrimitives";

const sections = ["Overview", "Users", "Activity", "Security", "Storage", "Reports"];
const emptyStatistics = {
  users: 0,
  notes: 0,
  sharedNotes: 0,
  todayLogins: 0,
  activeUsers: 0,
  suspendedUsers: 0,
  lockedAccounts: 0,
  storageUsed: 0,
  alerts: 0,
  mostActiveUsers: [],
  mostSharedSubjects: [],
};

const formatBytes = (bytes = 0) => {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** index).toFixed(index ? 1 : 0)} ${units[index]}`;
};

export function AdminPage() {
  const [section, setSection] = useState("Overview");
  const [statistics, setStatistics] = useState(emptyStatistics);
  const [users, setUsers] = useState([]);
  const [activities, setActivities] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [blockedIps, setBlockedIps] = useState([]);
  const [storage, setStorage] = useState({
    totalPdfs: 0,
    totalStorage: 0,
    largestFiles: [],
    unusedUploads: [],
  });
  const [search, setSearch] = useState("");
  const [ipForm, setIpForm] = useState({ ipAddress: "", reason: "" });
  const [error, setError] = useState("");

  const loadAdminData = useCallback(async () => {
    try {
      setError("");
      const [stats, userList, activityList, alertList, ipList, storageDetails] = await Promise.all([
        adminService.stats(),
        adminService.users(),
        adminService.activities({ limit: 100 }),
        adminService.alerts(),
        adminService.blockedIps(),
        adminService.storage(),
      ]);
      setStatistics(stats.data);
      setUsers(userList.data.users.filter((account) => account.role !== "ADMIN"));
      setActivities(activityList.data.items);
      setAlerts(alertList.data.alerts);
      setBlockedIps(ipList.data.blockedIps);
      setStorage(storageDetails.data);
    } catch (requestError) {
      setError(requestError.message);
    }
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(loadAdminData, 0);
    return () => window.clearTimeout(timeout);
  }, [loadAdminData]);

  const replaceUser = (updatedUser) => {
    setUsers((current) =>
      current.map((account) => (account.id === updatedUser.id ? updatedUser : account)),
    );
  };

  const changeStatus = async (account, status) => {
    try {
      const response = await adminService.updateUserStatus(account.id, status);
      replaceUser(response.data.user);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const recover = async (account, action) => {
    if (!action) return;
    const identityVerified =
      action === "DISABLE_MFA"
        ? window.confirm(
            "Confirm that this user's identity was verified according to your organization's policy.",
          )
        : false;
    if (action === "DISABLE_MFA" && !identityVerified) return;
    try {
      const response = await adminService.recoverUser(account.id, action, identityVerified);
      replaceUser(response.data.user);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const searchUsers = async (event) => {
    event.preventDefault();
    try {
      const response = await adminService.users(search);
      setUsers(response.data.users.filter((account) => account.role !== "ADMIN"));
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const deleteUser = async (account) => {
    const confirmed = window.confirm(
      `Permanently delete ${account.fullName} (${account.email}) and all associated data? This cannot be undone.`,
    );
    if (!confirmed) return;

    try {
      await adminService.deleteUser(account.id);
      setUsers((current) => current.filter((item) => item.id !== account.id));
      setStatistics((current) => ({
        ...current,
        users: Math.max(0, current.users - 1),
        activeUsers:
          account.status === "ACTIVE" ? Math.max(0, current.activeUsers - 1) : current.activeUsers,
        suspendedUsers:
          account.status === "SUSPENDED"
            ? Math.max(0, current.suspendedUsers - 1)
            : current.suspendedUsers,
        lockedAccounts:
          account.status === "LOCKED"
            ? Math.max(0, current.lockedAccounts - 1)
            : current.lockedAccounts,
      }));
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const updateAlert = async (alert, status) => {
    const comment = window.prompt("Optional administrator comment:") || undefined;
    try {
      const response = await adminService.updateAlert(alert.id, { status, comment });
      setAlerts((current) =>
        current.map((item) => (item.id === alert.id ? response.data.alert : item)),
      );
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const blockIp = async (event) => {
    event.preventDefault();
    try {
      const response = await adminService.blockIp({
        ...ipForm,
        isPermanent: true,
      });
      setBlockedIps((current) => [
        response.data.blockedIp,
        ...current.filter((item) => item.id !== response.data.blockedIp.id),
      ]);
      setIpForm({ ipAddress: "", reason: "" });
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const unblockIp = async (id) => {
    try {
      await adminService.unblockIp(id);
      setBlockedIps((current) => current.filter((item) => item.id !== id));
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const downloadReport = async (type) => {
    try {
      const blob = await adminService.report(type);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `securenote-${type}-report.csv`;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <>
      <PageHeading
        eyebrow="Administration"
        title="System management"
        text="Manage accounts and system security without accessing private academic content."
      />
      <nav className="admin-tabs" aria-label="Admin sections">
        {sections.map((item) => (
          <button
            key={item}
            className={section === item ? "active" : ""}
            onClick={() => setSection(item)}
          >
            {item}
          </button>
        ))}
      </nav>
      {error && <p className="field__error">{error}</p>}

      {section === "Overview" && (
        <>
          <section className="stats-grid admin-stats-grid">
            <StatCard
              label="Total Users"
              value={statistics.users}
              change="Live"
              icon="user"
              tone="blue"
            />
            <StatCard
              label="Total Notes"
              value={statistics.notes}
              change="Private"
              icon="note"
              tone="violet"
            />
            <StatCard
              label="Shared Notes"
              value={statistics.sharedNotes}
              change="Live"
              icon="share"
              tone="mint"
            />
            <StatCard
              label="Today's Logins"
              value={statistics.todayLogins}
              change="Today"
              icon="activity"
              tone="blue"
            />
            <StatCard
              label="Active Users"
              value={statistics.activeUsers}
              change="Live"
              icon="user"
              tone="mint"
            />
            <StatCard
              label="Suspended"
              value={statistics.suspendedUsers}
              change="Live"
              icon="lock"
              tone="amber"
            />
            <StatCard
              label="Locked"
              value={statistics.lockedAccounts}
              change="Live"
              icon="lock"
              tone="amber"
            />
            <StatCard
              label="Storage Used"
              value={formatBytes(statistics.storageUsed)}
              change="PDFs"
              icon="upload"
              tone="violet"
            />
          </section>
          <div className="admin-summary-grid">
            <section className="panel">
              <div className="panel__head">
                <div>
                  <h3>Most active users</h3>
                  <p>Based on recorded system actions</p>
                </div>
              </div>
              {statistics.mostActiveUsers.map((item) => (
                <div className="admin-ranking" key={item.id}>
                  <span>{item.fullName || "Deleted user"}</span>
                  <strong>{item.activityCount} actions</strong>
                </div>
              ))}
              {!statistics.mostActiveUsers.length && <p>No activity data yet.</p>}
            </section>
            <section className="panel">
              <div className="panel__head">
                <div>
                  <h3>Most shared subjects</h3>
                  <p>Aggregate sharing only—no note content</p>
                </div>
              </div>
              {statistics.mostSharedSubjects.map((item) => (
                <div className="admin-ranking" key={item.subject || "General"}>
                  <span>{item.subject || "General"}</span>
                  <strong>{item.shareCount} shares</strong>
                </div>
              ))}
              {!statistics.mostSharedSubjects.length && <p>No shared subjects yet.</p>}
            </section>
          </div>
        </>
      )}

      {section === "Users" && (
        <section className="panel users-panel">
          <div className="panel__head">
            <div>
              <h3>User management</h3>
              <p>Suspend, lock, reactivate, or recover accounts</p>
            </div>
            <form className="admin-search" onSubmit={searchUsers}>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name or email"
              />
              <Button type="submit" variant="secondary">
                Search
              </Button>
            </form>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Status</th>
                  <th>Failed</th>
                  <th>Account action</th>
                  <th>Recovery</th>
                  <th>Delete</th>
                </tr>
              </thead>
              <tbody>
                {users.map((account) => (
                  <tr key={account.id}>
                    <td>
                      <Avatar name={account.fullName} />
                      <span>
                        <strong>{account.fullName}</strong>
                        <small>{account.email}</small>
                      </span>
                    </td>
                    <td>
                      <Badge tone={account.status === "ACTIVE" ? "mint" : "amber"}>
                        {account.status}
                      </Badge>
                    </td>
                    <td>{account.failedLoginCount}</td>
                    <td>
                      <select
                        value={account.status}
                        onChange={(event) => changeStatus(account, event.target.value)}
                      >
                        <option value="ACTIVE">Active</option>
                        <option value="SUSPENDED">Suspended</option>
                        <option value="LOCKED">Locked</option>
                      </select>
                    </td>
                    <td>
                      <select
                        defaultValue=""
                        onChange={(event) => recover(account, event.target.value)}
                      >
                        <option value="" disabled>
                          Choose action
                        </option>
                        <option value="RESET_FAILED_LOGINS">Reset failed logins</option>
                        <option value="UNLOCK_ACCOUNT">Unlock account</option>
                        <option value="DISABLE_MFA">Disable MFA</option>
                        <option value="FORCE_PASSWORD_RESET">Force password reset</option>
                      </select>
                    </td>
                    <td>
                      {account.role !== "ADMIN" && (
                        <Button variant="danger" onClick={() => deleteUser(account)}>
                          Delete
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {section === "Activity" && (
        <section className="panel">
          <div className="panel__head">
            <div>
              <h3>System activity</h3>
              <p>Metadata only; private note content is never included</p>
            </div>
          </div>
          <div className="activity-list timeline admin-activity-list">
            {activities.map((activity) => (
              <div key={activity.id}>
                <span className="blue">•</span>
                <p>
                  <strong>{activity.action.replaceAll("_", " ")}</strong>
                  <small>
                    {activity.user?.email || "System"} · {activity.description}
                  </small>
                </p>
                <time>{formatDate(activity.createdAt)}</time>
              </div>
            ))}
            {!activities.length && <p>No system activity recorded.</p>}
          </div>
        </section>
      )}

      {section === "Security" && (
        <div className="admin-summary-grid">
          <section className="panel">
            <div className="panel__head">
              <div>
                <h3>Security alerts</h3>
                <p>Review and resolve detected risks</p>
              </div>
            </div>
            {alerts.map((alert) => (
              <div className="admin-security-row" key={alert.id}>
                <div>
                  <Badge tone={alert.severity === "CRITICAL" ? "amber" : "neutral"}>
                    {alert.severity}
                  </Badge>
                  <strong>{alert.type.replaceAll("_", " ")}</strong>
                  <small>{alert.description}</small>
                </div>
                <div>
                  <Button variant="secondary" onClick={() => updateAlert(alert, "REVIEWED")}>
                    Review
                  </Button>
                  <Button variant="secondary" onClick={() => updateAlert(alert, "RESOLVED")}>
                    Resolve
                  </Button>
                </div>
              </div>
            ))}
            {!alerts.length && <p>No security alerts.</p>}
          </section>
          <section className="panel">
            <div className="panel__head">
              <div>
                <h3>Blocked IP addresses</h3>
                <p>Block or restore network access</p>
              </div>
            </div>
            <form className="admin-ip-form" onSubmit={blockIp}>
              <input
                required
                value={ipForm.ipAddress}
                onChange={(event) =>
                  setIpForm((value) => ({ ...value, ipAddress: event.target.value }))
                }
                placeholder="IP address"
              />
              <input
                required
                value={ipForm.reason}
                onChange={(event) =>
                  setIpForm((value) => ({ ...value, reason: event.target.value }))
                }
                placeholder="Reason for blocking"
              />
              <Button type="submit">Block IP</Button>
            </form>
            {blockedIps.map((item) => (
              <div className="admin-ranking" key={item.id}>
                <span>
                  <strong>{item.ipAddress}</strong>
                  <small>{item.reason}</small>
                </span>
                <Button variant="secondary" onClick={() => unblockIp(item.id)}>
                  Unblock
                </Button>
              </div>
            ))}
          </section>
        </div>
      )}

      {section === "Storage" && (
        <>
          <section className="stats-grid">
            <StatCard
              label="Total PDFs"
              value={storage.totalPdfs}
              change="Stored"
              icon="note"
              tone="blue"
            />
            <StatCard
              label="Total Storage"
              value={formatBytes(storage.totalStorage)}
              change="PDFs"
              icon="upload"
              tone="violet"
            />
            <StatCard
              label="Unused Uploads"
              value={storage.unusedUploads.length}
              change="Orphaned"
              icon="lock"
              tone="amber"
            />
          </section>
          <section className="panel">
            <div className="panel__head">
              <div>
                <h3>Largest files</h3>
                <p>File metadata only</p>
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>File</th>
                    <th>Size</th>
                    <th>Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {storage.largestFiles.map((file) => (
                    <tr key={file.id}>
                      <td>{file.fileOriginalName}</td>
                      <td>{formatBytes(file.fileSize)}</td>
                      <td>{formatDate(file.updatedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {section === "Reports" && (
        <section className="panel">
          <div className="panel__head">
            <div>
              <h3>System reports</h3>
              <p>Download privacy-safe CSV audit reports</p>
            </div>
          </div>
          <div className="admin-report-grid">
            {["daily", "weekly", "monthly", "user-activity", "security"].map((type) => (
              <button key={type} onClick={() => downloadReport(type)}>
                <strong>{type.replaceAll("-", " ")}</strong>
                <small>Download CSV report</small>
              </button>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
