import React from 'react';

function ProfilePage({
  user,
  profileName,
  setProfileName,
  profileUsername,
  setProfileUsername,
  profileEmail,
  setProfileEmail,
  profileError,
  profileSuccess,
  updatingPassword,
  handleUpdateProfile,
  setActiveTab
}) {
  return (
    <div className="profile-container">
      <div className="profile-grid" style={{ display: "block" }}>
        {/* Profile Details Card */}
        <div className="card profile-card" style={{ maxWidth: "600px", margin: "0 auto", width: "100%" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
            <h3 style={{ margin: 0 }}>My Profile</h3>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setActiveTab("dashboard")}
              style={{ padding: "6px 14px", fontSize: "13px" }}
            >
              ← Back to Dashboard
            </button>
          </div>
          <p className="section-desc">View and manage your personal account details.</p>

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

          <form onSubmit={handleUpdateProfile} className="dashboard-form" style={{ marginTop: "20px" }}>
            <div className="form-group">
              <label>Name</label>
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                placeholder="Enter your name"
                required
              />
            </div>

            <div className="form-group">
              <label>Username</label>
              <input
                type="text"
                value={profileUsername}
                onChange={(e) => setProfileUsername(e.target.value)}
                placeholder="Enter your username"
                required
              />
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                value={profileEmail}
                onChange={(e) => setProfileEmail(e.target.value)}
                placeholder="Enter your email"
                required
              />
            </div>

            <div className="form-group">
              <label>System Role</label>
              <input
                type="text"
                value={user.role === "admin" ? "Admin (Full Access)" : "User (Standard Access)"}
                disabled
                style={{ opacity: 0.7, cursor: "not-allowed" }}
              />
            </div>

            <button
              type="submit"
              className="btn-primary"
              disabled={updatingPassword}
              style={{ width: "100%", padding: "14px", marginTop: "10px" }}
            >
              {updatingPassword ? "Saving Changes..." : "Save Profile Details"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;
