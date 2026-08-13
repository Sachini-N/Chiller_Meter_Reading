import { useState, useEffect } from 'react';
import './App.css';

const API_BASE = "http://localhost:5000/api";

function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("chiller_user");
    try {
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loading, setLoading] = useState(false);

  // Admin Dashboard State
  const [usersList, setUsersList] = useState([]);
  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newUserRole, setNewUserRole] = useState("user");
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");
  const [deleteUserTarget, setDeleteUserTarget] = useState(null);

  useEffect(() => {
    if (user && user.role === "admin") {
      fetchUsers();
    }
  }, [user]);

  const fetchUsers = async () => {
    if (!user) return;
    try {
      const res = await fetch(`${API_BASE}/users`, {
        headers: {
          "Authorization": `Bearer ${user.token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setUsersList(data);
      } else {
        const errData = await res.json();
        if (res.status === 401) {
          handleLogout();
        } else {
          setActionError(errData.message || "Failed to fetch users");
        }
      }
    } catch (err) {
      setActionError("Connection error while fetching users");
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem("chiller_user", JSON.stringify(data));
        setUser(data);
        setUsername("");
        setPassword("");
      } else {
        setLoginError(data.message || "Invalid username or password");
      }
    } catch (err) {
      setLoginError("Failed to connect to backend server");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setActionError("");
    setActionSuccess("");

    if (!newUsername.trim() || !newPassword.trim()) {
      setActionError("Please provide both username and password");
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.token}`
        },
        body: JSON.stringify({
          username: newUsername.trim(),
          password: newPassword.trim(),
          role: newUserRole
        })
      });

      const data = await res.json();

      if (res.ok) {
        setActionSuccess(`User "${data.username}" created successfully!`);
        setNewUsername("");
        setNewPassword("");
        setNewUserRole("user");
        fetchUsers();
      } else {
        setActionError(data.message || "Failed to create user");
      }
    } catch (err) {
      setActionError("Connection error while creating user");
    }
  };

  const confirmDeleteUser = async () => {
    if (!deleteUserTarget) return;
    const { id } = deleteUserTarget;

    setActionError("");
    setActionSuccess("");
    setDeleteUserTarget(null);

    try {
      const res = await fetch(`${API_BASE}/users/${id}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${user.token}`
        }
      });

      const data = await res.json();

      if (res.ok) {
        setActionSuccess(`User deleted successfully.`);
        fetchUsers();
      } else {
        setActionError(data.message || "Failed to delete user");
      }
    } catch (err) {
      setActionError("Connection error while deleting user");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("chiller_user");
    setUser(null);
    setUsersList([]);
  };

  if (!user) {
    return (
      <div className="app-container guest">
        <div className="login-card">
          <div className="login-header">
            <div className="logo-badge">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM13 17H11V15H13V17ZM13 13H11V7H13V13Z" fill="currentColor" />
              </svg>
            </div>
            <h2>Chiller Meter Reading</h2>
            <p>Access control & user management system</p>
          </div>

          <form onSubmit={handleLogin} className="login-form">
            {loginError && (
              <div className="alert alert-danger">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <span>{loginError}</span>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="username">Username</label>
              <div className="input-wrapper">
                <input
                  type="text"
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter admin or user username"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="input-wrapper">
                <input
                  type="password"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? "Authenticating..." : "Sign In"}
            </button>
          </form>
          <div className="login-footer">
            <p>Default credentials: <strong>admin</strong> / <strong>admin123</strong></p>
          </div>
        </div>
      </div>
    );
  }

  const occupiedSlots = usersList.length;

  return (
    <div className="app-container authenticated">
      <header className="app-header">
        <div className="header-brand">
          <div className="logo-badge-small">⚡</div>
          <div>
            <h1>Chiller Meter Portal</h1>
            <span className="badge-role">{user.role} workspace</span>
          </div>
        </div>
        <div className="header-user">
          <div className="user-profile">
            <div className="avatar">{user.username.substring(0, 2).toUpperCase()}</div>
            <div className="user-details">
              <span className="user-name">{user.username}</span>
              <span className="user-role-label">{user.role}</span>
            </div>
          </div>
          <button className="btn-secondary" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <main className="app-main">
        {user.role === "admin" ? (
          <div className="dashboard-grid">
            {/* Left Column: Stats & Add User Form */}
            <div className="dashboard-sidebar">
              {/* System User Limits Card */}
              <div className="card stats-card">
                <h3>System Capacity</h3>
                <div className="slots-visual">
                  <div className="progress-ring-container">
                    <span className="slots-ratio">{occupiedSlots} / 3</span>
                    <span className="slots-label">Users Registered</span>
                  </div>
                  <div className="progress-bar-bg">
                    <div
                      className={`progress-bar-fill ${
                        occupiedSlots >= 3 ? "danger" : occupiedSlots === 2 ? "warning" : "success"
                      }`}
                      style={{ width: `${(occupiedSlots / 3) * 100}%` }}
                    ></div>
                  </div>
                </div>
                <p className="limit-info">
                  {occupiedSlots >= 3 
                    ? "⚠️ Maximum 3 users reached. Delete a user to add a new one." 
                    : `You can add ${3 - occupiedSlots} more user${3 - occupiedSlots > 1 ? "s" : ""}.`}
                </p>
              </div>

              {/* Add User Card */}
              <div className="card form-card">
                <h3>Add User to System</h3>
                <p className="section-desc">Create operator or admin access credentials.</p>

                {actionError && (
                  <div className="alert alert-danger">
                    <span>{actionError}</span>
                  </div>
                )}
                {actionSuccess && (
                  <div className="alert alert-success">
                    <span>{actionSuccess}</span>
                  </div>
                )}

                <form onSubmit={handleCreateUser} className="dashboard-form">
                  <div className="form-group">
                    <label>Username</label>
                    <input
                      type="text"
                      value={newUsername}
                      onChange={(e) => setNewUsername(e.target.value)}
                      placeholder="e.g. operator_john"
                      disabled={occupiedSlots >= 3}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Password</label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                      disabled={occupiedSlots >= 3}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>System Role</label>
                    <select
                      value={newUserRole}
                      onChange={(e) => setNewUserRole(e.target.value)}
                      disabled={occupiedSlots >= 3}
                    >
                      <option value="user">User (Standard Access)</option>
                      <option value="admin">Admin (Full Access)</option>
                    </select>
                  </div>

                  <button 
                    type="submit" 
                    className="btn-primary" 
                    disabled={occupiedSlots >= 3}
                  >
                    Register User
                  </button>
                </form>
              </div>
            </div>

            {/* Right Column: User list */}
            <div className="dashboard-content">
              <div className="card list-card">
                <div className="list-card-header">
                  <h3>Authorized Users</h3>
                  <span className="user-count-pill">{occupiedSlots} user{occupiedSlots !== 1 && 's'}</span>
                </div>
                
                <div className="user-table-wrapper">
                  <table className="user-table">
                    <thead>
                      <tr>
                        <th>User</th>
                        <th>Role</th>
                        <th>Registered Date</th>
                        <th className="text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {usersList.map((u) => (
                        <tr key={u._id} className={u._id === user._id ? "current-user-row" : ""}>
                          <td>
                            <div className="table-user-info">
                              <div className="table-avatar">{u.username.substring(0, 2).toUpperCase()}</div>
                              <span className="table-username">
                                {u.username} {u._id === user._id && <span className="self-tag">(You)</span>}
                              </span>
                            </div>
                          </td>
                          <td>
                            <span className={`role-badge ${u.role}`}>
                              {u.role}
                            </span>
                          </td>
                          <td>
                            {new Date(u.createdAt).toLocaleDateString(undefined, {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            })}
                          </td>
                          <td className="text-right">
                            {u._id !== user._id ? (
                              <button
                                className="btn-delete"
                                onClick={() => setDeleteUserTarget({ id: u._id, username: u.username })}
                                title="Delete user"
                              >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                  <polyline points="3 6 5 6 21 6"></polyline>
                                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                  <line x1="10" y1="11" x2="10" y2="17"></line>
                                  <line x1="14" y1="11" x2="14" y2="17"></line>
                                </svg>
                              </button>
                            ) : (
                              <span className="action-disabled">-</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* User Dashboard - limited info */
          <div className="limited-access-view">
            <div className="card limited-card">
              <div className="limited-icon">🛡️</div>
              <h2>Welcome, {user.username}!</h2>
              <p className="limited-role-badge">Standard User Account</p>
              
              <div className="limited-message">
                <p><strong>Access Restrictions:</strong> Only administrators can add, modify, or remove users from the Chiller Meter Reading system.</p>
                <p>Please contact your system administrator if you require account updates or credential adjustments.</p>
              </div>
              
              <div className="system-limit-highlight">
                <span>System Configuration Limit:</span>
                <strong>3 Active Users Max</strong>
              </div>
            </div>
          </div>
        )}
      </main>
      
      {deleteUserTarget && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h3>Confirm Delete</h3>
            </div>
            <div className="modal-body">
              <p>Are you sure you want to delete user <strong>{deleteUserTarget.username}</strong>?</p>
              <p className="modal-warning-text">This action cannot be undone.</p>
            </div>
            <div className="modal-actions">
              <button 
                className="btn-secondary" 
                onClick={() => setDeleteUserTarget(null)}
              >
                Cancel
              </button>
              <button 
                className="btn-danger" 
                onClick={confirmDeleteUser}
              >
                Delete User
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="app-footer">
        <p>© 2026 Chiller Meter Reading System. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default App;
