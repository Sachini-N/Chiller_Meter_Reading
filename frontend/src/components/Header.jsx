import React from 'react';

function Header({ user, activeTab, setActiveTab, setProfileError, setProfileSuccess, handleLogout }) {
  return (
    <header className="app-header">
      <div 
        className="header-brand" 
        style={{ cursor: "pointer" }} 
        onClick={() => { setActiveTab("dashboard"); setProfileError(""); setProfileSuccess(""); }}
        title="Return to Dashboard"
      >
        <div className="logo-badge-small">⚡</div>
        <div>
          <h1>Chiller Meter Portal</h1>
          <span className="badge-role">{user.role} workspace</span>
        </div>
      </div>
      <div className="header-user">
        <div 
          className="user-profile" 
          style={{ cursor: "pointer" }} 
          onClick={() => { 
            if (activeTab === "profile") {
              setActiveTab("dashboard");
            } else {
              setActiveTab("profile");
              setProfileError("");
              setProfileSuccess("");
            }
          }}
          title="View Profile Details"
        >
          <div className="avatar">{(user.name || user.username || "").substring(0, 2).toUpperCase()}</div>
          <div className="user-details">
            <span className="user-name">{user.name || user.username}</span>
            <span className="user-role-label">{user.role}</span>
          </div>
        </div>
        <button className="btn-secondary" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </header>
  );
}

export default Header;
