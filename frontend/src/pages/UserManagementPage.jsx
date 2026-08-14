import React from 'react';

function UserManagementPage({
  user,
  newName,
  setNewName,
  newUsername,
  setNewUsername,
  newEmail,
  setNewEmail,
  newUserRole,
  setNewUserRole,
  actionError,
  actionSuccess,
  handleCreateUser,
  usersList,
  setDeleteUserTarget
}) {
  const occupiedSlots = usersList.length;

  if (user.role !== "admin") {
    return (
      <div className="limited-access-view">
        <div className="card limited-card">
          <div className="limited-icon">🛡️</div>
          <h2>Welcome, {user.name || user.username}!</h2>
          <p className="limited-role-badge">Standard User Account</p>

          <div className="limited-message">
            <p><strong>Access Restrictions:</strong> Only administrators can add, modify, or remove users from the Chiller Meter Reading system.</p>
            <p>Please contact your system administrator if you require account updates or credential adjustments.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-grid">
      {/* Left Column: Add User Form */}
      <div className="dashboard-sidebar">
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
              <label>Name</label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. John Doe"
                required
              />
            </div>

            <div className="form-group">
              <label>Username</label>
              <input
                type="text"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                placeholder="e.g. john_doe"
                required
              />
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="e.g. john@company.com"
                required
              />
            </div>

            <div className="form-group">
              <label>System Role</label>
              <select
                value={newUserRole}
                onChange={(e) => setNewUserRole(e.target.value)}
              >
                <option value="user">User (Standard Access)</option>
                <option value="admin">Admin (Full Access)</option>
              </select>
            </div>

            <button
              type="submit"
              className="btn-primary"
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
                        <div className="table-avatar">{(u.name || u.username).substring(0, 2).toUpperCase()}</div>
                        <div>
                          <div className="table-username" style={{ fontWeight: 600 }}>
                            {u.name || "No Name"} {u._id === user._id && <span className="self-tag">(You)</span>}
                          </div>
                          <div style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "2px" }}>
                            @{u.username} • {u.email}
                          </div>
                        </div>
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
  );
}

export default UserManagementPage;
