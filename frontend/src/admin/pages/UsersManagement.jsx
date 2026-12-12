
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search, RefreshCw, Download, Users, UserCheck,
  UserX, ShieldAlert, Eye, X, Mail, Phone,
  CalendarDays, Briefcase, ChevronLeft, ChevronRight,
  Filter, ShieldCheck, AlertCircle, UserRound,
} from "lucide-react";

const API_URL = (
  import.meta.env.VITE_API_URL || ""
).replace(/\/+$/, "").replace(/\/api$/, "");

const formatDate = (date) => {
  if (!date) return "—";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getStatus = (status) =>
  String(status || "active").toLowerCase();

const statusLabel = (status) =>
  getStatus(status).charAt(0).toUpperCase() +
  getStatus(status).slice(1);

export default function UsersManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 1,
  });
  const [selectedUser, setSelectedUser] = useState(null);

  const token = localStorage.getItem("token");

  const fetchUsers = useCallback(async () => {
    if (!token) {
      setError("Your admin session has expired. Please log in again.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "20",
      });

      if (search.trim()) params.set("search", search.trim());
      if (role !== "all") params.set("role", role);
      if (status !== "all") params.set("status", status);

      const response = await fetch(
        `${API_URL}/api/admin/users?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load users.");
      }

      setUsers(Array.isArray(result.data) ? result.data : []);
      setPagination(result.pagination || {
        page,
        limit: 20,
        total: 0,
        totalPages: 1,
      });
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [token, page, search, role, status]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers();
    }, search ? 350 : 0);

    return () => clearTimeout(timer);
  }, [fetchUsers, search]);

  const stats = useMemo(() => ({
    total: pagination.total,
    active: users.filter(
      (u) => getStatus(u.accountStatus) === "active"
    ).length,
    suspended: users.filter(
      (u) => getStatus(u.accountStatus) === "suspended"
    ).length,
    blocked: users.filter(
      (u) => getStatus(u.accountStatus) === "blocked"
    ).length,
  }), [users, pagination.total]);

  const exportCSV = () => {
    const rows = [
      ["Name", "Email", "Mobile", "Role", "Status", "Email Verified", "Joined"],
      ...users.map((u) => [
        u.fullName || "",
        u.email || "",
        u.mobile || "",
        u.role || "user",
        u.accountStatus || "active",
        u.isEmailVerified ? "Yes" : "No",
        formatDate(u.createdAt),
      ]),
    ];

    const csv = rows.map((row) =>
      row.map((value) =>
        `"${String(value ?? "").replace(/"/g, '""')}"`
      ).join(",")
    ).join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `wowmate-users-page-${page}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const changeFilter = (setter, value) => {
    setter(value);
    setPage(1);
  };

  return (
    <div className="um-page">
      <style>{`
        .um-page {
          width: 100%;
          color: #2c2142;
          font-family: "DM Sans", Inter, sans-serif;
        }

        .um-header {
          display:flex;
          justify-content:space-between;
          align-items:center;
          flex-wrap:wrap;
          gap:16px;
          margin-bottom:25px;
        }

        .um-eyebrow {
          color:#8055e9;
          font-size:10px;
          font-weight:800;
          letter-spacing:1.6px;
        }

        .um-title {
          margin:8px 0 5px;
          font:800 28px Manrope, sans-serif;
          color:#30204f;
        }

        .um-subtitle {
          margin:0;
          color:#91899f;
          font-size:12px;
        }

        .um-actions {
          display:flex;
          gap:9px;
          flex-wrap:wrap;
        }

        .um-btn {
          display:inline-flex;
          align-items:center;
          justify-content:center;
          gap:8px;
          padding:10px 14px;
          border:1px solid #eae6f1;
          border-radius:10px;
          background:#fff;
          color:#625773;
          font-size:12px;
          font-weight:700;
          cursor:pointer;
          transition:.2s;
        }

        .um-btn:hover {
          border-color:#cbb9f6;
          color:#7950e8;
          transform:translateY(-1px);
        }

        .um-btn.primary {
          color:white;
          border-color:#7950e8;
          background:linear-gradient(110deg,#7045d8,#9467ee);
          box-shadow:0 6px 15px #7950e82b;
        }

        .um-btn:disabled {
          opacity:.55;
          cursor:not-allowed;
          transform:none;
        }

        .um-stats {
          display:grid;
          grid-template-columns:repeat(4,minmax(0,1fr));
          gap:15px;
          margin-bottom:20px;
        }

        .um-stat {
          padding:19px;
          border:1px solid #eeeaf4;
          border-radius:15px;
          background:white;
          box-shadow:0 5px 20px #27174408;
        }

        .um-stat-top {
          display:flex;
          justify-content:space-between;
          align-items:center;
          color:#8e879c;
          font-size:11px;
          font-weight:600;
        }

        .um-stat-icon {
          display:grid;
          place-items:center;
          width:39px;
          height:39px;
          border-radius:12px;
        }

        .um-stat-icon.purple {color:#8055e9;background:#f0eaff;}
        .um-stat-icon.green {color:#1aab75;background:#e7f8f0;}
        .um-stat-icon.orange {color:#e49536;background:#fff2e2;}
        .um-stat-icon.red {color:#dd5a62;background:#fff0f0;}

        .um-stat-value {
          margin-top:12px;
          color:#34205d;
          font:800 27px Manrope,sans-serif;
        }

        .um-stat-note {
          margin-top:5px;
          color:#a29bac;
          font-size:10px;
        }

        .um-panel {
          overflow:hidden;
          border:1px solid #eeeaf4;
          border-radius:15px;
          background:white;
          box-shadow:0 6px 22px #27174408;
        }

        .um-toolbar {
          display:flex;
          align-items:center;
          flex-wrap:wrap;
          gap:10px;
          padding:17px;
          border-bottom:1px solid #f0edf5;
        }

        .um-search {
          display:flex;
          align-items:center;
          gap:9px;
          flex:1;
          min-width:220px;
          height:41px;
          padding:0 12px;
          border:1px solid #eae6f1;
          border-radius:10px;
          color:#9a91aa;
        }

        .um-search:focus-within {
          border-color:#a98be9;
          box-shadow:0 0 0 3px #7950e812;
        }

        .um-search input {
          width:100%;
          border:0;
          outline:0;
          background:transparent;
          color:#35294a;
          font:12px inherit;
        }

        .um-select {
          height:41px;
          min-width:140px;
          padding:0 12px;
          border:1px solid #eae6f1;
          border-radius:10px;
          outline:none;
          background:white;
          color:#665b78;
          font-size:11px;
        }

        .um-table-wrap {overflow-x:auto;}

        .um-table {
          width:100%;
          min-width:850px;
          border-collapse:collapse;
          text-align:left;
        }

        .um-table th {
          padding:14px 16px;
          background:#faf9fc;
          color:#938ba0;
          font-size:9px;
          font-weight:800;
          letter-spacing:.8px;
          text-transform:uppercase;
        }

        .um-table td {
          padding:14px 16px;
          border-top:1px solid #f1eef5;
          color:#625a70;
          font-size:11px;
        }

        .um-table tbody tr:hover {background:#fcfbff;}

        .um-user {
          display:flex;
          align-items:center;
          gap:10px;
        }

        .um-avatar {
          display:grid;
          place-items:center;
          width:37px;
          height:37px;
          flex-shrink:0;
          border-radius:12px;
          background:#f0eaff;
          color:#7950e8;
          font-weight:800;
          font-size:13px;
        }

        .um-user-name {
          color:#38294e;
          font-size:11px;
          font-weight:800;
        }

        .um-muted {
          margin-top:4px;
          color:#a39cad;
          font-size:10px;
        }

        .um-badge {
          display:inline-flex;
          align-items:center;
          gap:5px;
          padding:5px 9px;
          border-radius:20px;
          font-size:9px;
          font-weight:800;
          text-transform:capitalize;
          white-space:nowrap;
        }

        .um-badge.success {color:#16885b;background:#e7f8ef;}
        .um-badge.warning {color:#a36c12;background:#fff4df;}
        .um-badge.danger {color:#d44950;background:#ffeded;}
        .um-badge.neutral {color:#746b83;background:#f0eef4;}

        .um-icon-btn {
          display:inline-flex;
          align-items:center;
          justify-content:center;
          width:33px;
          height:33px;
          border:1px solid #eae5f2;
          border-radius:9px;
          background:white;
          color:#7950e8;
          cursor:pointer;
        }

        .um-icon-btn:hover {
          background:#f3efff;
          border-color:#cdbcf5;
        }

        .um-empty {
          padding:48px 15px!important;
          text-align:center;
          color:#9991a6!important;
        }

        .um-error {
          display:flex;
          align-items:center;
          gap:9px;
          margin-bottom:15px;
          padding:13px;
          border:1px solid #ffd9d9;
          border-radius:10px;
          background:#fff4f4;
          color:#b83d46;
          font-size:12px;
        }

        .um-pagination {
          display:flex;
          align-items:center;
          justify-content:space-between;
          flex-wrap:wrap;
          gap:12px;
          padding:15px 17px;
          border-top:1px solid #f0edf5;
        }

        .um-pagination-info {
          color:#9991a6;
          font-size:10px;
        }

        .um-page-controls {
          display:flex;
          align-items:center;
          gap:7px;
        }

        .um-page-number {
          display:grid;
          place-items:center;
          min-width:31px;
          height:31px;
          padding:0 8px;
          border:1px solid #eae6f1;
          border-radius:8px;
          background:white;
          color:#776d88;
          font-size:11px;
          cursor:pointer;
        }

        .um-page-number.active {
          border-color:#7950e8;
          background:#7950e8;
          color:white;
        }

        .um-page-number:disabled {
          opacity:.4;
          cursor:not-allowed;
        }

        .um-modal-overlay {
          position:fixed;
          inset:0;
          z-index:1200;
          display:flex;
          align-items:center;
          justify-content:center;
          padding:18px;
          background:#17102788;
          backdrop-filter:blur(5px);
        }

        .um-modal {
          width:100%;
          max-width:540px;
          max-height:90vh;
          overflow:auto;
          padding:23px;
          border:1px solid #eeeaf4;
          border-radius:18px;
          background:white;
          box-shadow:0 25px 80px #17102735;
        }

        .um-modal-head {
          display:flex;
          justify-content:space-between;
          align-items:center;
          margin-bottom:20px;
        }

        .um-modal-head h3 {
          margin:0;
          color:#382653;
          font:800 17px Manrope,sans-serif;
        }

        .um-profile-top {
          display:flex;
          align-items:center;
          gap:13px;
          margin-bottom:20px;
          padding:15px;
          border-radius:13px;
          background:#f8f5ff;
        }

        .um-profile-top .um-avatar {
          width:49px;
          height:49px;
          border-radius:15px;
          font-size:18px;
        }

        .um-profile-top strong {
          display:block;
          color:#392654;
          font-size:13px;
        }

        .um-profile-top span {
          display:block;
          margin-top:5px;
          color:#968ba9;
          font-size:10px;
        }

        .um-detail-grid {
          display:grid;
          grid-template-columns:1fr 1fr;
          gap:11px;
        }

        .um-detail {
          min-width:0;
          padding:13px;
          border:1px solid #f0edf5;
          border-radius:11px;
          overflow-wrap:anywhere;
        }

        .um-detail label {
          display:block;
          margin-bottom:7px;
          color:#9c94a8;
          font-size:9px;
          font-weight:700;
          text-transform:uppercase;
        }

        .um-detail strong {
          color:#433653;
          font-size:11px;
        }

        .um-modal-footer {
          display:flex;
          justify-content:flex-end;
          margin-top:20px;
        }

        @media(max-width:1050px) {
          .um-stats {grid-template-columns:repeat(2,minmax(0,1fr));}
        }

        @media(max-width:600px) {
          .um-header {align-items:flex-start;flex-direction:column;}
          .um-title {font-size:23px;}
          .um-toolbar {align-items:stretch;}
          .um-search {min-width:100%;}
          .um-select {flex:1;min-width:0;}
          .um-detail-grid {grid-template-columns:1fr;}
          .um-pagination {align-items:flex-start;flex-direction:column;}
        }

        @media(max-width:380px) {
          .um-stats {grid-template-columns:1fr;}
        }
      `}</style>

      <header className="um-header">
        <div>
          <span className="um-eyebrow">MEMBER DIRECTORY</span>
          <h1 className="um-title">Users Management</h1>
          <p className="um-subtitle">
            Manage and monitor all registered WowMate accounts.
          </p>
        </div>

        <div className="um-actions">
          <button className="um-btn" onClick={fetchUsers} disabled={loading}>
            <RefreshCw size={14} />
            {loading ? "Refreshing..." : "Refresh"}
          </button>
          <button className="um-btn primary" onClick={exportCSV} disabled={!users.length}>
            <Download size={14} />
            Export CSV
          </button>
        </div>
      </header>

      {error && (
        <div className="um-error">
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      <section className="um-stats">
        <article className="um-stat">
          <div className="um-stat-top">
            Total registered accounts
            <span className="um-stat-icon purple"><Users size={19}/></span>
          </div>
          <div className="um-stat-value">{stats.total.toLocaleString("en-IN")}</div>
          <div className="um-stat-note">All matching database records</div>
        </article>

        <article className="um-stat">
          <div className="um-stat-top">
            Active on this page
            <span className="um-stat-icon green"><UserCheck size={19}/></span>
          </div>
          <div className="um-stat-value">{stats.active}</div>
          <div className="um-stat-note">Current page results</div>
        </article>

        <article className="um-stat">
          <div className="um-stat-top">
            Suspended on this page
            <span className="um-stat-icon orange"><ShieldAlert size={19}/></span>
          </div>
          <div className="um-stat-value">{stats.suspended}</div>
          <div className="um-stat-note">Current page results</div>
        </article>

        <article className="um-stat">
          <div className="um-stat-top">
            Blocked on this page
            <span className="um-stat-icon red"><UserX size={19}/></span>
          </div>
          <div className="um-stat-value">{stats.blocked}</div>
          <div className="um-stat-note">Current page results</div>
        </article>
      </section>

      <section className="um-panel">
        <div className="um-toolbar">
          <div className="um-search">
            <Search size={17}/>
            <input
              value={search}
              onChange={(e) => changeFilter(setSearch, e.target.value)}
              placeholder="Search name, email or mobile..."
            />
          </div>

          <select
            className="um-select"
            value={role}
            onChange={(e) => changeFilter(setRole, e.target.value)}
          >
            <option value="all">All account types</option>
            <option value="user">Members</option>
            <option value="broker">Brokers</option>
          </select>

          <select
            className="um-select"
            value={status}
            onChange={(e) => changeFilter(setStatus, e.target.value)}
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="blocked">Blocked</option>
          </select>
        </div>

        <div className="um-table-wrap">
          <table className="um-table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Mobile</th>
                <th>Account type</th>
                <th>Email verification</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Details</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr><td colSpan="7" className="um-empty">Loading registered accounts...</td></tr>
              ) : users.length === 0 ? (
                <tr><td colSpan="7" className="um-empty">No matching accounts found.</td></tr>
              ) : users.map((user) => (
                <tr key={user._id}>
                  <td>
                    <div className="um-user">
                      <div className="um-avatar">
                        {(user.fullName || "U").charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="um-user-name">{user.fullName || "Unknown member"}</div>
                        <div className="um-muted">{user.email || "No email"}</div>
                      </div>
                    </div>
                  </td>

                  <td>{user.mobile || "—"}</td>

                  <td>
                    <span className="um-badge neutral">
                      {user.role === "broker" ? "Broker" : user.role || "User"}
                    </span>
                  </td>

                  <td>
                    <span className={`um-badge ${user.isEmailVerified ? "success" : "warning"}`}>
                      {user.isEmailVerified ? "Verified" : "Pending"}
                    </span>
                  </td>

                  <td>
                    <span className={`um-badge ${
                      getStatus(user.accountStatus) === "active" ? "success" :
                      getStatus(user.accountStatus) === "suspended" ? "warning" :
                      getStatus(user.accountStatus) === "blocked" ? "danger" : "neutral"
                    }`}>
                      {statusLabel(user.accountStatus)}
                    </span>
                  </td>

                  <td>{formatDate(user.createdAt)}</td>

                  <td>
                    <button
                      className="um-icon-btn"
                      title="View account details"
                      onClick={() => setSelectedUser(user)}
                    >
                      <Eye size={15}/>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="um-pagination">
          <span className="um-pagination-info">
            Showing {users.length ? (page - 1) * pagination.limit + 1 : 0}
            {"–"}{(page - 1) * pagination.limit + users.length}
            {" "}of {pagination.total} accounts
          </span>

          <div className="um-page-controls">
            <button
              className="um-page-number"
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              aria-label="Previous page"
            >
              <ChevronLeft size={15}/>
            </button>

            <span className="um-page-number active">{page}</span>

            <button
              className="um-page-number"
              disabled={page >= pagination.totalPages || loading}
              onClick={() => setPage((p) => p + 1)}
              aria-label="Next page"
            >
              <ChevronRight size={15}/>
            </button>
          </div>
        </div>
      </section>

      {selectedUser && (
        <div className="um-modal-overlay" onClick={() => setSelectedUser(null)}>
          <div className="um-modal" onClick={(e) => e.stopPropagation()}>
            <div className="um-modal-head">
              <h3>Account Details</h3>
              <button className="um-icon-btn" onClick={() => setSelectedUser(null)}>
                <X size={17}/>
              </button>
            </div>

            <div className="um-profile-top">
              <div className="um-avatar">
                {(selectedUser.fullName || "U").charAt(0).toUpperCase()}
              </div>
              <div>
                <strong>{selectedUser.fullName || "Unknown member"}</strong>
                <span>{selectedUser.role === "broker" ? "Broker account" : "Member account"}</span>
              </div>
            </div>

            <div className="um-detail-grid">
              <div className="um-detail">
                <label><Mail size={11}/> Email address</label>
                <strong>{selectedUser.email || "—"}</strong>
              </div>

              <div className="um-detail">
                <label><Phone size={11}/> Mobile number</label>
                <strong>{selectedUser.mobile || "—"}</strong>
              </div>

              <div className="um-detail">
                <label><Briefcase size={11}/> Account type</label>
                <strong>{selectedUser.role || "user"}</strong>
              </div>

              <div className="um-detail">
                <label><ShieldCheck size={11}/> Account status</label>
                <strong>{statusLabel(selectedUser.accountStatus)}</strong>
              </div>

              <div className="um-detail">
                <label><UserRound size={11}/> Email verification</label>
                <strong>{selectedUser.isEmailVerified ? "Verified" : "Not verified"}</strong>
              </div>

              <div className="um-detail">
                <label><CalendarDays size={11}/> Registration date</label>
                <strong>{formatDate(selectedUser.createdAt)}</strong>
              </div>

              <div className="um-detail" style={{gridColumn:"1 / -1"}}>
                <label>Account ID</label>
                <strong>{selectedUser._id || "—"}</strong>
              </div>
            </div>

            <div className="um-modal-footer">
              <button className="um-btn primary" onClick={() => setSelectedUser(null)}>
                Close details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
