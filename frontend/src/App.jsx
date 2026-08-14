import { useState, useEffect } from 'react';
import './App.css';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

const API_BASE = "http://localhost:5000/api";

const formatDate = (dateStr) => {
  if (!dateStr) return "";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toISOString().split('T')[0];
  } catch (e) {
    return dateStr;
  }
};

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
  const [daikinPanel1, setDaikinPanel1] = useState("");
  const [dunhamBushPanel1, setDunhamBushPanel1] = useState("");
  const [daikinPanel2, setDaikinPanel2] = useState("");
  const [dunhamBushPanel2, setDunhamBushPanel2] = useState("");
  const [coolingTower, setCoolingTower] = useState("");
  const [readingDate, setReadingDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });
  const [readingTime, setReadingTime] = useState(() => {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  });
  const [readingError, setReadingError] = useState("");
  const [readingSuccess, setReadingSuccess] = useState("");
  const [submittingReading, setSubmittingReading] = useState(false);

  // Selected Company for logging a reading
  const [selectedCompanyForReading, setSelectedCompanyForReading] = useState(null);

  // Edit/Delete Readings States
  const [editingReading, setEditingReading] = useState(null);
  const [editingDaikinPanel1, setEditingDaikinPanel1] = useState("");
  const [editingDunhamBushPanel1, setEditingDunhamBushPanel1] = useState("");
  const [editingDaikinPanel2, setEditingDaikinPanel2] = useState("");
  const [editingDunhamBushPanel2, setEditingDunhamBushPanel2] = useState("");
  const [editingCoolingTower, setEditingCoolingTower] = useState("");
  const [editingReadingDate, setEditingReadingDate] = useState("");
  const [editingReadingTime, setEditingReadingTime] = useState("");
  const [deleteReadingTarget, setDeleteReadingTarget] = useState(null);

  // Admin Reports Filters
  const [reportCompanyId, setReportCompanyId] = useState("");
  const [reportMonth, setReportMonth] = useState("");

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

    if (
      daikinPanel1 === "" || isNaN(daikinPanel1) ||
      dunhamBushPanel1 === "" || isNaN(dunhamBushPanel1) ||
      daikinPanel2 === "" || isNaN(daikinPanel2) ||
      dunhamBushPanel2 === "" || isNaN(dunhamBushPanel2) ||
      coolingTower === "" || isNaN(coolingTower)
    ) {
      setReadingError("Please enter valid numeric readings for all panels.");
      return;
    }

    if (!readingDate || !readingTime) {
      setReadingError("Please specify both Date and Time.");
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
          daikinPanel1: Number(daikinPanel1),
          dunhamBushPanel1: Number(dunhamBushPanel1),
          daikinPanel2: Number(daikinPanel2),
          dunhamBushPanel2: Number(dunhamBushPanel2),
          coolingTower: Number(coolingTower),
          readingDate,
          readingTime
        })
      });

      const data = await res.json();

      if (res.ok) {
        setReadingSuccess("Meter readings submitted successfully.");
        setDaikinPanel1("");
        setDunhamBushPanel1("");
        setDaikinPanel2("");
        setDunhamBushPanel2("");
        setCoolingTower("");
        setSelectedCompanyForReading(null);
        setSelectedCompanyId("");
        fetchReadings();
      } else {
        setReadingError(data.message || "Failed to submit readings");
      }
    } catch (err) {
      setReadingError("Connection error while submitting readings");
    } finally {
      setSubmittingReading(false);
    }
  };

  const handleUpdateReading = async (e) => {
    e.preventDefault();
    if (!editingReading) return;
    setReadingError("");
    setReadingSuccess("");

    if (
      editingDaikinPanel1 === "" || isNaN(editingDaikinPanel1) ||
      editingDunhamBushPanel1 === "" || isNaN(editingDunhamBushPanel1) ||
      editingDaikinPanel2 === "" || isNaN(editingDaikinPanel2) ||
      editingDunhamBushPanel2 === "" || isNaN(editingDunhamBushPanel2) ||
      editingCoolingTower === "" || isNaN(editingCoolingTower)
    ) {
      setReadingError("Please enter valid numeric readings for all panels.");
      return;
    }

    if (!editingReadingDate || !editingReadingTime) {
      setReadingError("Please specify both Date and Time.");
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/readings/${editingReading._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.token}`
        },
        body: JSON.stringify({
          daikinPanel1: Number(editingDaikinPanel1),
          dunhamBushPanel1: Number(editingDunhamBushPanel1),
          daikinPanel2: Number(editingDaikinPanel2),
          dunhamBushPanel2: Number(editingDunhamBushPanel2),
          coolingTower: Number(editingCoolingTower),
          readingDate: editingReadingDate,
          readingTime: editingReadingTime
        })
      });

      const data = await res.json();

      if (res.ok) {
        setReadingSuccess("Meter reading updated successfully.");
        setEditingReading(null);
        setEditingDaikinPanel1("");
        setEditingDunhamBushPanel1("");
        setEditingDaikinPanel2("");
        setEditingDunhamBushPanel2("");
        setEditingCoolingTower("");
        setEditingReadingDate("");
        setEditingReadingTime("");
        fetchReadings();
      } else {
        setReadingError(data.message || "Failed to update reading");
      }
    } catch (err) {
      setReadingError("Connection error while updating reading");
    }
  };

  const handleDeleteReading = async () => {
    if (!deleteReadingTarget) return;
    setReadingError("");
    setReadingSuccess("");

    try {
      const res = await fetch(`${API_BASE}/readings/${deleteReadingTarget._id}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${user.token}`
        }
      });

      const data = await res.json();

      if (res.ok) {
        setReadingSuccess("Meter reading deleted successfully.");
        setDeleteReadingTarget(null);
        fetchReadings();
      } else {
        setReadingError(data.message || "Failed to delete reading");
      }
    } catch (err) {
      setReadingError("Connection error while deleting reading");
    }
  };

  const exportReportToPDF = () => {
    const queryParams = new URLSearchParams();
    if (reportCompanyId) queryParams.append("companyId", reportCompanyId);
    if (reportMonth) queryParams.append("month", reportMonth);
    if (user.token) queryParams.append("token", user.token);

    const downloadUrl = `${API_BASE}/readings/export-pdf?${queryParams.toString()}`;
    window.open(downloadUrl, "_blank");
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
          {user.role === 'admin' ? 'Reports Dashboard' : 'Home Workspace'}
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
            {user.role !== "admin" && (
              <div className="card list-card" style={{ marginTop: "24px" }}>
                <div className="list-card-header">
                  <h3>My Recorded Readings History</h3>
                  <span className="user-count-pill">
                    {readingsList.filter(r => r.recordedBy?._id === user._id).length} entries
                  </span>
                </div>
                <div className="user-table-wrapper">
                  <table className="user-table">
                    <thead>
                      <tr>
                        <th>Company</th>
                        <th>Panel Readings</th>
                        <th>Reading Date & Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {readingsList.filter(r => r.recordedBy?._id === user._id).length === 0 ? (
                        <tr>
                          <td colSpan="3" className="text-center text-muted">
                            You have not recorded any meter readings yet.
                          </td>
                        </tr>
                      ) : (
                        readingsList
                          .filter(r => r.recordedBy?._id === user._id)
                          .map((r) => (
                            <tr key={r._id}>
                              <td>
                                <span className="table-username">{r.company?.name || "Unknown Company"}</span>
                              </td>
                              <td>
                                <div className="reading-badge-group">
                                  <div className="reading-badge-row">
                                    <span className="reading-badge">P1 Daikin: {r.daikinPanel1}</span>
                                    <span className="reading-badge">P1 Dunham-Bush: {r.dunhamBushPanel1}</span>
                                  </div>
                                  <div className="reading-badge-row">
                                    <span className="reading-badge">P2 Daikin: {r.daikinPanel2}</span>
                                    <span className="reading-badge">P2 Dunham-Bush: {r.dunhamBushPanel2}</span>
                                  </div>
                                  <div className="reading-badge-row">
                                    <span className="reading-badge" style={{ borderColor: "#1d63d3", color: "#1d63d3" }}>Cooling Tower: {r.coolingTower}</span>
                                  </div>
                                </div>
                              </td>
                              <td className="text-muted">
                                <div style={{ fontWeight: "600", color: "var(--text-heading)" }}>{formatDate(r.readingDate)} at {r.readingTime}</div>
                                <small style={{ fontSize: "11px", display: "block", marginTop: "2px" }}>
                                  Submitted: {new Date(r.createdAt).toLocaleString()}
                                </small>
                              </td>
                            </tr>
                          ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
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
              /* Admin: Reports Dashboard */
              <div style={{ display: "flex", flexDirection: "column", gap: "24px", width: "100%" }}>
                {/* Filters Card */}
                <div className="card">
                  <h3>Reports Generator</h3>
                  <p className="section-desc">Generate monthly summaries and company reports.</p>

                  <div style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "16px",
                    alignItems: "flex-end",
                    marginTop: "16px"
                  }}>
                    <div className="form-group" style={{ margin: 0, flex: 1, minWidth: "200px" }}>
                      <label>Filter by Company</label>
                      <select
                        value={reportCompanyId}
                        onChange={(e) => setReportCompanyId(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "12px 16px",
                          borderRadius: "var(--radius-md)",
                          border: "1px solid var(--border-color)",
                          backgroundColor: "var(--bg-input)",
                          color: "var(--text-heading)",
                          fontSize: "14px",
                          outline: "none"
                        }}
                      >
                        <option value="">All Companies</option>
                        {companiesList.map((c) => (
                          <option key={c._id} value={c._id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group" style={{ margin: 0, flex: 1, minWidth: "200px" }}>
                      <label>Filter by Month</label>
                      <input
                        type="month"
                        value={reportMonth}
                        onChange={(e) => setReportMonth(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "11px 16px",
                          borderRadius: "var(--radius-md)",
                          border: "1px solid var(--border-color)",
                          backgroundColor: "var(--bg-input)",
                          color: "var(--text-heading)",
                          fontSize: "14px",
                          outline: "none"
                        }}
                      />
                    </div>

                    <div style={{ display: "flex", gap: "10px" }}>
                      <button 
                        className="btn-secondary" 
                        onClick={() => {
                          setReportCompanyId("");
                          setReportMonth("");
                        }}
                        style={{ padding: "12px 20px" }}
                      >
                        Reset
                      </button>
                      <button 
                        className="btn-primary" 
                        onClick={exportReportToPDF}
                        style={{ padding: "12px 20px" }}
                      >
                        Export PDF
                      </button>
                      <button 
                        className="btn-secondary" 
                        onClick={() => window.print()}
                        style={{ padding: "12px 20px" }}
                      >
                        Print Report
                      </button>
                    </div>
                  </div>
                </div>

                {/* Report Table Card */}
                <div className="card list-card">
                  <div className="list-card-header">
                    <h3>Report Data Log</h3>
                    <span className="user-count-pill">
                      {
                        readingsList.filter((r) => {
                          const matchCompany = !reportCompanyId || (r.company && r.company._id === reportCompanyId);
                          let matchMonth = true;
                          if (reportMonth) {
                            const dateStr = new Date(r.createdAt).toISOString();
                            matchMonth = dateStr.startsWith(reportMonth);
                          }
                          return matchCompany && matchMonth;
                        }).length
                      } entries found
                    </span>
                  </div>

                  <div className="user-table-wrapper">
                    <table className="user-table">
                      <thead>
                        <tr>
                          <th>Company</th>
                          <th>Panel Readings</th>
                          <th>Recorded By (Operator)</th>
                          <th>Reading Date & Time</th>
                        </tr>
                      </thead>
                      <tbody>
                        {
                          readingsList.filter((r) => {
                            const matchCompany = !reportCompanyId || (r.company && r.company._id === reportCompanyId);
                            let matchMonth = true;
                            if (reportMonth) {
                              const dateStr = new Date(r.createdAt).toISOString();
                              matchMonth = dateStr.startsWith(reportMonth);
                            }
                            return matchCompany && matchMonth;
                          }).length === 0 ? (
                            <tr>
                              <td colSpan="4" className="text-center text-muted">
                                No records match the filter criteria.
                              </td>
                            </tr>
                          ) : (
                            readingsList
                              .filter((r) => {
                                const matchCompany = !reportCompanyId || (r.company && r.company._id === reportCompanyId);
                                let matchMonth = true;
                                if (reportMonth) {
                                  const dateStr = new Date(r.createdAt).toISOString();
                                  matchMonth = dateStr.startsWith(reportMonth);
                                }
                                return matchCompany && matchMonth;
                              })
                              .map((r) => (
                                <tr key={r._id}>
                                  <td>
                                    <span className="table-username">{r.company?.name || "Unknown Company"}</span>
                                  </td>
                                  <td>
                                    <div className="reading-badge-group">
                                      <div className="reading-badge-row">
                                        <span className="reading-badge">P1 Daikin: {r.daikinPanel1}</span>
                                        <span className="reading-badge">P1 Dunham-Bush: {r.dunhamBushPanel1}</span>
                                      </div>
                                      <div className="reading-badge-row">
                                        <span className="reading-badge">P2 Daikin: {r.daikinPanel2}</span>
                                        <span className="reading-badge">P2 Dunham-Bush: {r.dunhamBushPanel2}</span>
                                      </div>
                                      <div className="reading-badge-row">
                                        <span className="reading-badge" style={{ borderColor: "#1d63d3", color: "#1d63d3" }}>Cooling Tower: {r.coolingTower}</span>
                                      </div>
                                    </div>
                                  </td>
                                  <td>
                                    <div className="table-user-info">
                                      <div className="table-avatar">{r.recordedBy?.username.substring(0, 2).toUpperCase() || "??"}</div>
                                      <span className="table-username">{r.recordedBy?.username || "Deleted User"}</span>
                                    </div>
                                  </td>
                                  <td className="text-muted">
                                    <div style={{ fontWeight: "600", color: "var(--text-heading)" }}>{formatDate(r.readingDate)} at {r.readingTime}</div>
                                    <small style={{ fontSize: "11px", display: "block", marginTop: "2px" }}>
                                      Submitted: {new Date(r.createdAt).toLocaleString()}
                                    </small>
                                  </td>
                                </tr>
                              ))
                          )
                        }
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            ) : (
              /* Operator Workspace */
              <div style={{ display: "flex", flexDirection: "column", gap: "24px", width: "100%" }}>
                {/* 1. Companies Display Grid */}
                <div className="card">
                  <div className="list-card-header" style={{ marginBottom: "20px" }}>
                    <h3>Registered Companies</h3>
                    <span className="user-count-pill">{companiesList.length} total</span>
                  </div>
                  <div style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
                    gap: "16px"
                  }}>
                    {companiesList.length === 0 ? (
                      <p className="text-center text-muted" style={{ gridColumn: "1/-1" }}>
                        No companies registered yet.
                      </p>
                    ) : (
                      companiesList.map((c) => {
                        const isSelected = selectedCompanyForReading?._id === c._id;
                        return (
                          <div 
                            key={c._id} 
                            onClick={() => {
                              setSelectedCompanyForReading(c);
                              setSelectedCompanyId(c._id);
                              setReadingError("");
                              setReadingSuccess("");
                            }}
                            style={{
                              padding: "20px",
                              borderRadius: "var(--radius-md)",
                              border: isSelected ? "2px solid var(--primary)" : "1px solid var(--border-color)",
                              backgroundColor: isSelected ? "rgba(100, 108, 255, 0.05)" : "var(--bg-card)",
                              cursor: "pointer",
                              transition: "all 0.2s ease",
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "center",
                              textAlign: "center"
                            }}
                          >
                            <div className="table-avatar" style={{ width: "48px", height: "48px", borderRadius: "50%", fontSize: "18px", marginBottom: "12px", backgroundColor: "var(--primary)", color: "white", display: "flex", alignItems: "center", justifyContent: "center" }}>
                              {c.name.substring(0, 2).toUpperCase()}
                            </div>
                            <h4 style={{ margin: "0 0 12px 0", color: "var(--text-heading)" }}>{c.name}</h4>
                            <button 
                              className={isSelected ? "btn-primary" : "btn-secondary"}
                              style={{ width: "100%", padding: "8px 12px", fontSize: "12px" }}
                            >
                              {isSelected ? "Selected" : "Select Company"}
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* 2. Interactive Log Reading Form (Only shown if a company is selected) */}
                {selectedCompanyForReading && (
                  <div className="meter-reading-form-container">
                    <div className="datetime-row">
                      <div className="datetime-input-group">
                        <label>Date</label>
                        <input 
                          type="date" 
                          value={readingDate}
                          onChange={(e) => setReadingDate(e.target.value)}
                        />
                      </div>
                      <div className="datetime-input-group">
                        <label>Time</label>
                        <input 
                          type="time" 
                          value={readingTime}
                          onChange={(e) => setReadingTime(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="meter-reading-card">
                      <div className="meter-reading-card-header">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4z" />
                        </svg>
                        <h3>Meter Reading</h3>
                      </div>

                      {readingError && (
                        <div className="alert alert-danger" style={{ marginBottom: "16px" }}>
                          <span>{readingError}</span>
                        </div>
                      )}
                      {readingSuccess && (
                        <div className="alert alert-success" style={{ marginBottom: "16px" }}>
                          <span>{readingSuccess}</span>
                        </div>
                      )}

                      <form onSubmit={handleCreateReading}>
                        <div className="panel-section">
                          <div className="panel-title">Panel 1</div>
                          <div className="panel-inputs">
                            <input 
                              type="number" 
                              step="any"
                              placeholder="Daikin Meter Reading" 
                              className="meter-reading-input"
                              value={daikinPanel1}
                              onChange={(e) => setDaikinPanel1(e.target.value)}
                              required
                            />
                            <input 
                              type="number" 
                              step="any"
                              placeholder="Dunham-Bush Meter Reading" 
                              className="meter-reading-input"
                              value={dunhamBushPanel1}
                              onChange={(e) => setDunhamBushPanel1(e.target.value)}
                              required
                            />
                          </div>
                        </div>

                        <div className="panel-section">
                          <div className="panel-title">Panel 2</div>
                          <div className="panel-inputs">
                            <input 
                              type="number" 
                              step="any"
                              placeholder="Daikin Meter Reading" 
                              className="meter-reading-input"
                              value={daikinPanel2}
                              onChange={(e) => setDaikinPanel2(e.target.value)}
                              required
                            />
                            <input 
                              type="number" 
                              step="any"
                              placeholder="Dunham-Bush Meter Reading" 
                              className="meter-reading-input"
                              value={dunhamBushPanel2}
                              onChange={(e) => setDunhamBushPanel2(e.target.value)}
                              required
                            />
                          </div>
                        </div>

                        <div className="panel-section">
                          <div className="panel-title">Cooling Tower</div>
                          <div className="panel-inputs">
                            <input 
                              type="number" 
                              step="any"
                              placeholder="Cooling Tower Meter Reading" 
                              className="meter-reading-input"
                              value={coolingTower}
                              onChange={(e) => setCoolingTower(e.target.value)}
                              required
                            />
                          </div>
                        </div>

                        <button 
                          type="submit" 
                          className="submit-btn-full"
                          disabled={submittingReading}
                        >
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM10 17L5 12L6.41 10.59L10 14.17L17.59 6.58L19 8L10 17Z" />
                          </svg>
                          Submit Reading
                        </button>
                        
                        <button 
                          type="button" 
                          className="btn-secondary" 
                          onClick={() => setSelectedCompanyForReading(null)}
                          style={{ width: "100%", marginTop: "12px", padding: "14px", borderRadius: "9999px" }}
                        >
                          Cancel
                        </button>
                      </form>
                    </div>
                  </div>
                )}

                {/* 3. My Submitted Readings Log */}
                <div className="card list-card">
                  <div className="list-card-header">
                    <h3>My Submitted Readings</h3>
                    <span className="user-count-pill">
                      {readingsList.filter(r => r.recordedBy?._id === user._id).length} recorded
                    </span>
                  </div>

                  {readingSuccess && !selectedCompanyForReading && (
                    <div className="alert alert-success">
                      <span>{readingSuccess}</span>
                    </div>
                  )}

                  <div className="user-table-wrapper">
                    <table className="user-table">
                      <thead>
                        <tr>
                          <th>Company</th>
                          <th>Panel Readings</th>
                          <th>Recorded By</th>
                          <th>Reading Date & Time</th>
                          <th className="text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {readingsList.filter(r => r.recordedBy?._id === user._id).length === 0 ? (
                          <tr>
                            <td colSpan="5" className="text-center text-muted">
                              You haven't recorded any meter readings yet.
                            </td>
                          </tr>
                        ) : (
                          readingsList
                            .filter(r => r.recordedBy?._id === user._id)
                            .map((r) => (
                              <tr key={r._id}>
                                <td>
                                  <span className="table-username">{r.company?.name || "Unknown Company"}</span>
                                </td>
                                <td>
                                  <div className="reading-badge-group">
                                    <div className="reading-badge-row">
                                      <span className="reading-badge">P1 Daikin: {r.daikinPanel1}</span>
                                      <span className="reading-badge">P1 Dunham-Bush: {r.dunhamBushPanel1}</span>
                                    </div>
                                    <div className="reading-badge-row">
                                      <span className="reading-badge">P2 Daikin: {r.daikinPanel2}</span>
                                      <span className="reading-badge">P2 Dunham-Bush: {r.dunhamBushPanel2}</span>
                                    </div>
                                    <div className="reading-badge-row">
                                      <span className="reading-badge" style={{ borderColor: "#1d63d3", color: "#1d63d3" }}>Cooling Tower: {r.coolingTower}</span>
                                    </div>
                                  </div>
                                </td>
                                <td>
                                  <div className="table-user-info">
                                    <div className="table-avatar">{r.recordedBy?.username.substring(0, 2).toUpperCase() || "??"}</div>
                                    <span className="table-username">{r.recordedBy?.username} (You)</span>
                                  </div>
                                </td>
                                <td className="text-muted">
                                  <div style={{ fontWeight: "600", color: "var(--text-heading)" }}>{formatDate(r.readingDate)} at {r.readingTime}</div>
                                  <small style={{ fontSize: "11px", display: "block", marginTop: "2px" }}>
                                    Submitted: {new Date(r.createdAt).toLocaleString()}
                                  </small>
                                </td>
                                <td className="text-right">
                                  <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                                    <button
                                      className="btn-secondary"
                                      onClick={() => {
                                        setEditingReading(r);
                                        setEditingDaikinPanel1(r.daikinPanel1.toString());
                                        setEditingDunhamBushPanel1(r.dunhamBushPanel1.toString());
                                        setEditingDaikinPanel2(r.daikinPanel2.toString());
                                        setEditingDunhamBushPanel2(r.dunhamBushPanel2.toString());
                                        setEditingCoolingTower(r.coolingTower.toString());
                                        setEditingReadingDate(formatDate(r.readingDate));
                                        setEditingReadingTime(r.readingTime || "");
                                      }}
                                      style={{ padding: "6px 8px" }}
                                      title="Edit Reading"
                                    >
                                      ✏️
                                    </button>
                                    <button
                                      className="btn-delete"
                                      onClick={() => setDeleteReadingTarget(r)}
                                      style={{ padding: "6px 8px" }}
                                      title="Delete Reading"
                                    >
                                      🗑️
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))
                        )}
                      </tbody>
                    </table>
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

      {editingReading && (
        <div className="modal-overlay">
          <div className="modal-card" style={{ maxWidth: "500px" }}>
            <div className="modal-header">
              <h3>Edit Meter Reading</h3>
            </div>
            <form onSubmit={handleUpdateReading}>
              <div className="modal-body" style={{ textAlign: "left", maxHeight: "60vh", overflowY: "auto", paddingRight: "8px" }}>
                <p style={{ marginBottom: "16px" }}>Updating meter reading for company: <strong>{editingReading.company?.name}</strong></p>
                
                <div style={{ display: "flex", gap: "12px", marginBottom: "16px" }}>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label>Reading Date</label>
                    <input
                      type="date"
                      value={editingReadingDate}
                      onChange={(e) => setEditingReadingDate(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label>Reading Time</label>
                    <input
                      type="time"
                      value={editingReadingTime}
                      onChange={(e) => setEditingReadingTime(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div style={{ borderTop: "1px solid var(--border-color)", paddingTop: "16px", marginTop: "16px" }}>
                  <h4 style={{ fontSize: "13px", fontWeight: "700", color: "#1d63d3", textTransform: "uppercase", marginBottom: "12px" }}>Panel 1</h4>
                  <div className="form-group" style={{ marginBottom: "12px" }}>
                    <label>Daikin Meter Reading</label>
                    <input
                      type="number"
                      step="any"
                      value={editingDaikinPanel1}
                      onChange={(e) => setEditingDaikinPanel1(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: "16px" }}>
                    <label>Dunham-Bush Meter Reading</label>
                    <input
                      type="number"
                      step="any"
                      value={editingDunhamBushPanel1}
                      onChange={(e) => setEditingDunhamBushPanel1(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div style={{ borderTop: "1px solid var(--border-color)", paddingTop: "16px", marginTop: "16px" }}>
                  <h4 style={{ fontSize: "13px", fontWeight: "700", color: "#1d63d3", textTransform: "uppercase", marginBottom: "12px" }}>Panel 2</h4>
                  <div className="form-group" style={{ marginBottom: "12px" }}>
                    <label>Daikin Meter Reading</label>
                    <input
                      type="number"
                      step="any"
                      value={editingDaikinPanel2}
                      onChange={(e) => setEditingDaikinPanel2(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: "16px" }}>
                    <label>Dunham-Bush Meter Reading</label>
                    <input
                      type="number"
                      step="any"
                      value={editingDunhamBushPanel2}
                      onChange={(e) => setEditingDunhamBushPanel2(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div style={{ borderTop: "1px solid var(--border-color)", paddingTop: "16px", marginTop: "16px" }}>
                  <h4 style={{ fontSize: "13px", fontWeight: "700", color: "#1d63d3", textTransform: "uppercase", marginBottom: "12px" }}>Cooling Tower</h4>
                  <div className="form-group">
                    <label>Cooling Tower Meter Reading</label>
                    <input
                      type="number"
                      step="any"
                      value={editingCoolingTower}
                      onChange={(e) => setEditingCoolingTower(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>
              <div className="modal-actions">
                <button 
                  type="button"
                  className="btn-secondary" 
                  onClick={() => {
                    setEditingReading(null);
                    setEditingDaikinPanel1("");
                    setEditingDunhamBushPanel1("");
                    setEditingDaikinPanel2("");
                    setEditingDunhamBushPanel2("");
                    setEditingCoolingTower("");
                    setEditingReadingDate("");
                    setEditingReadingTime("");
                  }}
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="btn-primary" 
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteReadingTarget && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h3>Confirm Delete</h3>
            </div>
            <div className="modal-body">
              <p>Are you sure you want to delete the meter readings for company <strong>{deleteReadingTarget.company?.name}</strong> recorded on <strong>{deleteReadingTarget.readingDate} at {deleteReadingTarget.readingTime}</strong>?</p>
              <p className="modal-warning-text">This action cannot be undone.</p>
            </div>
            <div className="modal-actions">
              <button 
                className="btn-secondary" 
                onClick={() => setDeleteReadingTarget(null)}
              >
                Cancel
              </button>
              <button 
                className="btn-danger" 
                onClick={handleDeleteReading}
              >
                Delete Reading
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
