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

  // Tab & Profile/Security States
  const [activeTab, setActiveTab] = useState("dashboard");
  const [currentPassword, setCurrentPassword] = useState("");
  const [profileNewPassword, setProfileNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");
  const [updatingPassword, setUpdatingPassword] = useState(false);

  // Company Management States
  const [companiesList, setCompaniesList] = useState([]);
  const [newCompanyName, setNewCompanyName] = useState("");
  const [companyError, setCompanyError] = useState("");
  const [companySuccess, setCompanySuccess] = useState("");
  const [creatingCompany, setCreatingCompany] = useState(false);
  const [deleteCompanyTarget, setDeleteCompanyTarget] = useState(null);

  // Meter Readings States
  const [readingsList, setReadingsList] = useState([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState("");
  const [readingValue, setReadingValue] = useState("");
  const [readingError, setReadingError] = useState("");
  const [readingSuccess, setReadingSuccess] = useState("");
  const [submittingReading, setSubmittingReading] = useState(false);

  useEffect(() => {
    if (user) {
      if (user.role === "admin") {
        fetchUsers();
      }
      fetchCompanies();
      fetchReadings();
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
    setActiveTab("dashboard");
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setProfileError("");
    setProfileSuccess("");

    if (profileNewPassword !== confirmPassword) {
      setProfileError("New passwords do not match.");
      return;
    }

    if (profileNewPassword.length < 4) {
      setProfileError("Password must be at least 4 characters long.");
      return;
    }

    setUpdatingPassword(true);

    try {
      const res = await fetch(`${API_BASE}/users/profile/password`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.token}`
        },
        body: JSON.stringify({ currentPassword, newPassword: profileNewPassword })
      });

      const data = await res.json();

      if (res.ok) {
        setProfileSuccess("Password updated successfully!");
        setCurrentPassword("");
        setProfileNewPassword("");
        setConfirmPassword("");
      } else {
        setProfileError(data.message || "Failed to update password");
      }
    } catch (err) {
      setProfileError("Connection error while updating password");
    } finally {
      setUpdatingPassword(false);
    }
  };

  const fetchCompanies = async () => {
    if (!user) return;
    try {
      const res = await fetch(`${API_BASE}/companies`, {
        headers: {
          "Authorization": `Bearer ${user.token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setCompaniesList(data);
      }
    } catch (err) {
      console.error("Error fetching companies:", err);
    }
  };

  const handleCreateCompany = async (e) => {
    e.preventDefault();
    setCompanyError("");
    setCompanySuccess("");

    if (!newCompanyName.trim()) {
      setCompanyError("Company name is required.");
      return;
    }

    setCreatingCompany(true);

    try {
      const res = await fetch(`${API_BASE}/companies`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.token}`
        },
        body: JSON.stringify({ name: newCompanyName.trim() })
      });

      const data = await res.json();

      if (res.ok) {
        setCompanySuccess(`Company "${newCompanyName.trim()}" added successfully.`);
        setNewCompanyName("");
        fetchCompanies();
      } else {
        setCompanyError(data.message || "Failed to add company");
      }
    } catch (err) {
      setCompanyError("Connection error while adding company");
    } finally {
      setCreatingCompany(false);
    }
  };

  const confirmDeleteCompany = async () => {
    if (!deleteCompanyTarget) return;

    setCompanyError("");
    setCompanySuccess("");

    try {
      const res = await fetch(`${API_BASE}/companies/${deleteCompanyTarget.id}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${user.token}`
        }
      });

      const data = await res.json();

      if (res.ok) {
        setCompanySuccess(`Company "${deleteCompanyTarget.name}" deleted successfully.`);
        setDeleteCompanyTarget(null);
        fetchCompanies();
      } else {
        setCompanyError(data.message || "Failed to delete company");
      }
    } catch (err) {
      setCompanyError("Connection error while deleting company");
    }
  };

  const fetchReadings = async () => {
    if (!user) return;
    try {
      const res = await fetch(`${API_BASE}/readings`, {
        headers: {
          "Authorization": `Bearer ${user.token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setReadingsList(data);
      }
    } catch (err) {
      console.error("Error fetching readings:", err);
    }
  };

  const handleCreateReading = async (e) => {
    e.preventDefault();
    setReadingError("");
    setReadingSuccess("");

    if (!selectedCompanyId) {
      setReadingError("Please select a company.");
      return;
    }

    if (!readingValue || isNaN(readingValue)) {
      setReadingError("Please enter a valid numeric reading value.");
      return;
    }

    setSubmittingReading(true);

    try {
      const res = await fetch(`${API_BASE}/readings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.token}`
        },
        body: JSON.stringify({
          companyId: selectedCompanyId,
          reading: Number(readingValue)
        })
      });

      const data = await res.json();

      if (res.ok) {
        setReadingSuccess("Meter reading submitted successfully.");
        setReadingValue("");
        setSelectedCompanyId("");
        fetchReadings();
      } else {
        setReadingError(data.message || "Failed to submit reading");
      }
    } catch (err) {
      setReadingError("Connection error while submitting reading");
    } finally {
      setSubmittingReading(false);
    }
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

      <div className="tab-navigation">
        <button 
          className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => { setActiveTab('dashboard'); setProfileError(''); setProfileSuccess(''); setCompanyError(''); setCompanySuccess(''); setReadingError(''); setReadingSuccess(''); }}
        >
          Meter Readings
        </button>
        <button 
          className={`tab-btn ${activeTab === 'companies' ? 'active' : ''}`}
          onClick={() => { setActiveTab('companies'); setProfileError(''); setProfileSuccess(''); setCompanyError(''); setCompanySuccess(''); setReadingError(''); setReadingSuccess(''); }}
        >
          Companies
        </button>
        {user.role === 'admin' && (
          <button 
            className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => { setActiveTab('users'); setProfileError(''); setProfileSuccess(''); setCompanyError(''); setCompanySuccess(''); setReadingError(''); setReadingSuccess(''); }}
          >
            User Management
          </button>
        )}
        <button 
          className={`tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => { setActiveTab('profile'); setProfileError(''); setProfileSuccess(''); setCompanyError(''); setCompanySuccess(''); setReadingError(''); setReadingSuccess(''); }}
        >
          Profile & Security
        </button>
      </div>

      <main className="app-main">
        {activeTab === "profile" ? (
          <div className="profile-container">
            <div className="profile-grid">
              {/* Profile Details Card */}
              <div className="card profile-card">
                <h3>My Profile</h3>
                <p className="section-desc">View your account details and credentials.</p>
                <div className="profile-details-list">
                  <div className="profile-detail-item">
                    <span className="detail-label">Username</span>
                    <span className="detail-value">{user.username}</span>
                  </div>
                  <div className="profile-detail-item">
                    <span className="detail-label">System Role</span>
                    <span className="detail-value">
                      <span className={`role-badge ${user.role}`}>{user.role}</span>
                    </span>
                  </div>
                  <div className="profile-detail-item">
                    <span className="detail-label">Account Status</span>
                    <span className="detail-value">
                      <span className="status-badge active">Active</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Change Password Card */}
              <div className="card password-card">
                <h3>Change Password</h3>
                <p className="section-desc">Enter your current password and set a new one.</p>

                {profileError && (
                  <div className="alert alert-danger">
                    <span>{profileError}</span>
                  </div>
                )}
                {profileSuccess && (
                  <div className="alert alert-success">
                    <span>{profileSuccess}</span>
                  </div>
                )}

                <form onSubmit={handleChangePassword} className="dashboard-form">
                  <div className="form-group">
                    <label>Current Password</label>
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>New Password</label>
                    <input
                      type="password"
                      value={profileNewPassword}
                      onChange={(e) => setProfileNewPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Confirm New Password</label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                    />
                  </div>

                  <button 
                    type="submit" 
                    className="btn-primary" 
                    disabled={updatingPassword}
                  >
                    {updatingPassword ? "Updating Password..." : "Update Password"}
                  </button>
                </form>
              </div>
            </div>
          </div>
        ) : activeTab === "companies" ? (
          <div className="profile-container">
            <div className="dashboard-grid">
              {/* Left Column: Add Company Form (Admin only) or Info Card (Standard user) */}
              <div className="dashboard-sidebar">
                {user.role === "admin" ? (
                  <div className="card form-card">
                    <h3>Add Company</h3>
                    <p className="section-desc">Create a new company record in the system.</p>

                    {companyError && (
                      <div className="alert alert-danger">
                        <span>{companyError}</span>
                      </div>
                    )}
                    {companySuccess && (
                      <div className="alert alert-success">
                        <span>{companySuccess}</span>
                      </div>
                    )}

                    <form onSubmit={handleCreateCompany} className="dashboard-form">
                      <div className="form-group">
                        <label>Company Name</label>
                        <input
                          type="text"
                          value={newCompanyName}
                          onChange={(e) => setNewCompanyName(e.target.value)}
                          placeholder="e.g. Acme Corp"
                          required
                        />
                      </div>

                      <button 
                        type="submit" 
                        className="btn-primary" 
                        disabled={creatingCompany}
                      >
                        {creatingCompany ? "Adding..." : "Add Company"}
                      </button>
                    </form>
                  </div>
                ) : (
                  <div className="card info-card">
                    <h3>System Companies</h3>
                    <p className="section-desc">List of all registered client organizations.</p>
                    <div className="limited-message">
                      <p>As a standard user, you can view the registered companies. If you need to register a new company, please contact a system administrator.</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: Company List */}
              <div className="dashboard-content">
                <div className="card list-card">
                  <div className="list-card-header">
                    <h3>Registered Companies</h3>
                    <span className="user-count-pill">{companiesList.length} compan{companiesList.length === 1 ? "y" : "ies"}</span>
                  </div>

                  {companySuccess && user.role !== "admin" && (
                    <div className="alert alert-success">
                      <span>{companySuccess}</span>
                    </div>
                  )}

                  <div className="user-table-wrapper">
                    <table className="user-table">
                      <thead>
                        <tr>
                          <th>Company Name</th>
                          {user.role === "admin" && <th className="text-right">Action</th>}
                        </tr>
                      </thead>
                      <tbody>
                        {companiesList.length === 0 ? (
                          <tr>
                            <td colSpan={user.role === "admin" ? 2 : 1} className="text-center text-muted">
                              No companies registered yet.
                            </td>
                          </tr>
                        ) : (
                          companiesList.map((c) => (
                            <tr key={c._id}>
                              <td>
                                <div className="table-user-info">
                                  <div className="table-avatar">{c.name.substring(0, 2).toUpperCase()}</div>
                                  <span className="table-username">{c.name}</span>
                                </div>
                              </td>
                              {user.role === "admin" && (
                                <td className="text-right">
                                  <button
                                    className="btn-delete"
                                    onClick={() => setDeleteCompanyTarget({ id: c._id, name: c.name })}
                                    title="Delete company"
                                  >
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                      <polyline points="3 6 5 6 21 6"></polyline>
                                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                      <line x1="10" y1="11" x2="10" y2="17"></line>
                                      <line x1="14" y1="11" x2="14" y2="17"></line>
                                    </svg>
                                  </button>
                                </td>
                              )}
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : activeTab === "users" ? (
          user.role === "admin" ? (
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
          )
        ) : (
          <div className="profile-container">
            {user.role === "admin" ? (
              /* Admin: Readings Log only (Full Width) */
              <div className="card list-card" style={{ width: "100%" }}>
                <div className="list-card-header">
                  <h3>Meter Readings Log</h3>
                  <span className="user-count-pill">{readingsList.length} entry{readingsList.length === 1 ? "" : "ies"}</span>
                </div>

                <div className="user-table-wrapper">
                  <table className="user-table">
                    <thead>
                      <tr>
                        <th>Company</th>
                        <th>Reading</th>
                        <th>Recorded By</th>
                        <th>Date & Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {readingsList.length === 0 ? (
                        <tr>
                          <td colSpan="4" className="text-center text-muted">
                            No meter readings recorded yet.
                          </td>
                        </tr>
                      ) : (
                        readingsList.map((r) => (
                          <tr key={r._id}>
                            <td>
                              <span className="table-username">{r.company?.name || "Unknown Company"}</span>
                            </td>
                            <td>
                              <strong style={{ color: "var(--primary)" }}>{r.reading}</strong>
                            </td>
                            <td>
                              <div className="table-user-info">
                                  <div className="table-avatar">{r.recordedBy?.username.substring(0, 2).toUpperCase() || "??"}</div>
                                  <span className="table-username">{r.recordedBy?.username || "Deleted User"}</span>
                              </div>
                            </td>
                            <td className="text-muted">
                              {new Date(r.createdAt).toLocaleString()}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              /* Operator: Form on the left, Log on the right */
              <div className="dashboard-grid">
                {/* Left Column: Add Meter Reading Form */}
                <div className="dashboard-sidebar">
                  <div className="card form-card">
                    <h3>Add Meter Reading</h3>
                    <p className="section-desc">Select a company and submit a new chiller meter reading.</p>

                    {readingError && (
                      <div className="alert alert-danger">
                        <span>{readingError}</span>
                      </div>
                    )}
                    {readingSuccess && (
                      <div className="alert alert-success">
                        <span>{readingSuccess}</span>
                      </div>
                    )}

                    <form onSubmit={handleCreateReading} className="dashboard-form">
                      <div className="form-group">
                        <label>Select Company</label>
                        <select
                          value={selectedCompanyId}
                          onChange={(e) => setSelectedCompanyId(e.target.value)}
                          required
                          style={{
                            width: "100%",
                            padding: "12px 16px",
                            borderRadius: "var(--radius-md)",
                            border: "1px solid var(--border-color)",
                            backgroundColor: "var(--bg-input)",
                            color: "var(--text-heading)",
                            fontSize: "14px",
                            outline: "none",
                            cursor: "pointer"
                          }}
                        >
                          <option value="">-- Choose a Company --</option>
                          {companiesList.map((c) => (
                            <option key={c._id} value={c._id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="form-group">
                        <label>Meter Reading Value</label>
                        <input
                          type="number"
                          step="any"
                          value={readingValue}
                          onChange={(e) => setReadingValue(e.target.value)}
                          placeholder="e.g. 1450.75"
                          required
                        />
                      </div>

                      <button 
                        type="submit" 
                        className="btn-primary" 
                        disabled={submittingReading}
                      >
                        {submittingReading ? "Submitting..." : "Submit Reading"}
                      </button>
                    </form>
                  </div>
                </div>

                {/* Right Column: Readings List */}
                <div className="dashboard-content">
                  <div className="card list-card">
                    <div className="list-card-header">
                      <h3>Meter Readings Log</h3>
                      <span className="user-count-pill">{readingsList.length} entry{readingsList.length === 1 ? "" : "ies"}</span>
                    </div>

                    <div className="user-table-wrapper">
                      <table className="user-table">
                        <thead>
                          <tr>
                            <th>Company</th>
                            <th>Reading</th>
                            <th>Recorded By</th>
                            <th>Date & Time</th>
                          </tr>
                        </thead>
                        <tbody>
                          {readingsList.length === 0 ? (
                            <tr>
                              <td colSpan="4" className="text-center text-muted">
                                No meter readings recorded yet.
                              </td>
                            </tr>
                          ) : (
                            readingsList.map((r) => (
                              <tr key={r._id}>
                                <td>
                                  <span className="table-username">{r.company?.name || "Unknown Company"}</span>
                                </td>
                                <td>
                                  <strong style={{ color: "var(--primary)" }}>{r.reading}</strong>
                                </td>
                                <td>
                                  <div className="table-user-info">
                                    <div className="table-avatar">{r.recordedBy?.username.substring(0, 2).toUpperCase() || "??"}</div>
                                    <span className="table-username">{r.recordedBy?.username || "Deleted User"}</span>
                                  </div>
                                </td>
                                <td className="text-muted">
                                  {new Date(r.createdAt).toLocaleString()}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}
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

      {deleteCompanyTarget && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h3>Confirm Delete</h3>
            </div>
            <div className="modal-body">
              <p>Are you sure you want to delete company <strong>{deleteCompanyTarget.name}</strong>?</p>
              <p className="modal-warning-text">This action cannot be undone.</p>
            </div>
            <div className="modal-actions">
              <button 
                className="btn-secondary" 
                onClick={() => setDeleteCompanyTarget(null)}
              >
                Cancel
              </button>
              <button 
                className="btn-danger" 
                onClick={confirmDeleteCompany}
              >
                Delete Company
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
