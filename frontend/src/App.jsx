import { useState, useEffect } from 'react';
import './App.css';

import Header from './components/Header';
import TabNavigation from './components/TabNavigation';
import LoginPage from './pages/LoginPage';
import ProfilePage from './pages/ProfilePage';
import CompaniesPage from './pages/CompaniesPage';
import UserManagementPage from './pages/UserManagementPage';
import MeterReadingsPage from './pages/MeterReadingsPage';
import DeleteModal from './components/modals/DeleteModal';
import EditReadingModal from './components/modals/EditReadingModal';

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

  const [email, setEmail] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loading, setLoading] = useState(false);

  // Admin Dashboard State
  const [usersList, setUsersList] = useState([]);
  const [newName, setNewName] = useState("");
  const [newUsername, setNewUsername] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newUserRole, setNewUserRole] = useState("user");
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");
  const [deleteUserTarget, setDeleteUserTarget] = useState(null);

  // Tab & Profile/Security States
  const [activeTab, setActiveTab] = useState("dashboard");
  const [profileName, setProfileName] = useState("");
  const [profileUsername, setProfileUsername] = useState("");
  const [profileEmail, setProfileEmail] = useState("");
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
      setProfileName(user.name || "");
      setProfileUsername(user.username || "");
      setProfileEmail(user.email || "");

      if (user.role === "admin") {
        fetchUsers();
      }
      fetchCompanies();
      fetchReadings();
    }
  }, [user]);

  const resetErrors = () => {
    setProfileError('');
    setProfileSuccess('');
    setCompanyError('');
    setCompanySuccess('');
    setReadingError('');
    setReadingSuccess('');
  };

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
        body: JSON.stringify({ email })
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem("chiller_user", JSON.stringify(data));
        setUser(data);
        setEmail("");
      } else {
        setLoginError(data.message || "Invalid email address");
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

    if (!newName.trim() || !newUsername.trim() || !newEmail.trim()) {
      setActionError("Please provide name, username, and email");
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
          name: newName.trim(),
          username: newUsername.trim(),
          email: newEmail.trim(),
          role: newUserRole
        })
      });

      const data = await res.json();

      if (res.ok) {
        setActionSuccess(`User "${data.name}" created successfully!`);
        setNewName("");
        setNewUsername("");
        setNewEmail("");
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

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileError("");
    setProfileSuccess("");

    if (!profileName.trim() || !profileUsername.trim() || !profileEmail.trim()) {
      setProfileError("Please provide name, username, and email");
      return;
    }

    setUpdatingPassword(true);

    try {
      const res = await fetch(`${API_BASE}/users/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.token}`
        },
        body: JSON.stringify({
          name: profileName.trim(),
          username: profileUsername.trim(),
          email: profileEmail.trim()
        })
      });

      const data = await res.json();

      if (res.ok) {
        setProfileSuccess("Profile updated successfully!");
        const updatedUser = {
          ...user,
          name: data.name,
          username: data.username,
          email: data.email,
          token: data.token || user.token
        };
        localStorage.setItem("chiller_user", JSON.stringify(updatedUser));
        setUser(updatedUser);
      } else {
        setProfileError(data.message || "Failed to update profile");
      }
    } catch (err) {
      setProfileError("Connection error while updating profile");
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
      console.error("Fetch companies error:", err);
    }
  };

  const handleCreateCompany = async (e) => {
    e.preventDefault();
    setCompanyError("");
    setCompanySuccess("");

    if (!newCompanyName.trim()) {
      setCompanyError("Company name is required");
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
        setCompanySuccess(`Company "${data.name}" added successfully!`);
        setNewCompanyName("");
        fetchCompanies();
      } else {
        setCompanyError(data.message || "Failed to create company");
      }
    } catch (err) {
      setCompanyError("Connection error while creating company");
    } finally {
      setCreatingCompany(false);
    }
  };

  const confirmDeleteCompany = async () => {
    if (!deleteCompanyTarget) return;
    const { id } = deleteCompanyTarget;

    setCompanyError("");
    setCompanySuccess("");
    setDeleteCompanyTarget(null);

    try {
      const res = await fetch(`${API_BASE}/companies/${id}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${user.token}`
        }
      });

      const data = await res.json();

      if (res.ok) {
        setCompanySuccess("Company deleted successfully");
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
      console.error("Fetch readings error:", err);
    }
  };

  const handleCreateReading = async (e) => {
    e.preventDefault();
    setReadingError("");
    setReadingSuccess("");

    const cid = selectedCompanyForReading?._id || selectedCompanyId;
    if (!cid) {
      setReadingError("Please select a company first");
      return;
    }

    if (!daikinPanel1 || !dunhamBushPanel1 || !daikinPanel2 || !dunhamBushPanel2 || !coolingTower) {
      setReadingError("All panel and cooling tower reading fields are required");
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
          companyId: cid,
          daikinPanel1: parseFloat(daikinPanel1),
          dunhamBushPanel1: parseFloat(dunhamBushPanel1),
          daikinPanel2: parseFloat(daikinPanel2),
          dunhamBushPanel2: parseFloat(dunhamBushPanel2),
          coolingTower: parseFloat(coolingTower),
          readingDate,
          readingTime
        })
      });

      const data = await res.json();

      if (res.ok) {
        setReadingSuccess("Meter reading recorded successfully!");
        setDaikinPanel1("");
        setDunhamBushPanel1("");
        setDaikinPanel2("");
        setDunhamBushPanel2("");
        setCoolingTower("");
        setSelectedCompanyForReading(null);
        fetchReadings();
      } else {
        setReadingError(data.message || "Failed to record meter reading");
      }
    } catch (err) {
      setReadingError("Connection error while submitting reading");
    } finally {
      setSubmittingReading(false);
    }
  };

  const handleUpdateReading = async (e) => {
    e.preventDefault();
    if (!editingReading) return;

    try {
      const res = await fetch(`${API_BASE}/readings/${editingReading._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.token}`
        },
        body: JSON.stringify({
          daikinPanel1: parseFloat(editingDaikinPanel1),
          dunhamBushPanel1: parseFloat(editingDunhamBushPanel1),
          daikinPanel2: parseFloat(editingDaikinPanel2),
          dunhamBushPanel2: parseFloat(editingDunhamBushPanel2),
          coolingTower: parseFloat(editingCoolingTower),
          readingDate: editingReadingDate,
          readingTime: editingReadingTime
        })
      });

      const data = await res.json();

      if (res.ok) {
        setReadingSuccess("Meter reading updated successfully!");
        setEditingReading(null);
        fetchReadings();
      } else {
        alert(data.message || "Failed to update meter reading");
      }
    } catch (err) {
      alert("Connection error while updating meter reading");
    }
  };

  const handleDeleteReading = async () => {
    if (!deleteReadingTarget) return;

    try {
      const res = await fetch(`${API_BASE}/readings/${deleteReadingTarget._id}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${user.token}`
        }
      });

      const data = await res.json();

      if (res.ok) {
        setReadingSuccess("Meter reading deleted successfully!");
        setDeleteReadingTarget(null);
        fetchReadings();
      } else {
        alert(data.message || "Failed to delete meter reading");
      }
    } catch (err) {
      alert("Connection error while deleting meter reading");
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
      <LoginPage
        email={email}
        setEmail={setEmail}
        loginError={loginError}
        loading={loading}
        handleLogin={handleLogin}
      />
    );
  }

  return (
    <div className="app-container authenticated">
      <Header
        user={user}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        setProfileError={setProfileError}
        setProfileSuccess={setProfileSuccess}
        handleLogout={handleLogout}
      />

      {user.role === "admin" && (
        <TabNavigation
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          resetErrors={resetErrors}
        />
      )}

      <main className="app-main">
        {activeTab === "profile" && (
          <ProfilePage
            user={user}
            profileName={profileName}
            setProfileName={setProfileName}
            profileUsername={profileUsername}
            setProfileUsername={setProfileUsername}
            profileEmail={profileEmail}
            setProfileEmail={setProfileEmail}
            profileError={profileError}
            profileSuccess={profileSuccess}
            updatingPassword={updatingPassword}
            handleUpdateProfile={handleUpdateProfile}
            setActiveTab={setActiveTab}
          />
        )}

        {activeTab === "companies" && (
          <CompaniesPage
            user={user}
            newCompanyName={newCompanyName}
            setNewCompanyName={setNewCompanyName}
            companyError={companyError}
            companySuccess={companySuccess}
            creatingCompany={creatingCompany}
            handleCreateCompany={handleCreateCompany}
            companiesList={companiesList}
            setDeleteCompanyTarget={setDeleteCompanyTarget}
          />
        )}

        {activeTab === "users" && (
          <UserManagementPage
            user={user}
            newName={newName}
            setNewName={setNewName}
            newUsername={newUsername}
            setNewUsername={setNewUsername}
            newEmail={newEmail}
            setNewEmail={setNewEmail}
            newUserRole={newUserRole}
            setNewUserRole={setNewUserRole}
            actionError={actionError}
            actionSuccess={actionSuccess}
            handleCreateUser={handleCreateUser}
            usersList={usersList}
            setDeleteUserTarget={setDeleteUserTarget}
          />
        )}

        {activeTab === "dashboard" && (
          <MeterReadingsPage
            user={user}
            formatDate={formatDate}
            reportCompanyId={reportCompanyId}
            setReportCompanyId={setReportCompanyId}
            reportMonth={reportMonth}
            setReportMonth={setReportMonth}
            exportReportToPDF={exportReportToPDF}
            companiesList={companiesList}
            readingsList={readingsList}
            selectedCompanyForReading={selectedCompanyForReading}
            setSelectedCompanyForReading={setSelectedCompanyForReading}
            setSelectedCompanyId={setSelectedCompanyId}
            setReadingError={setReadingError}
            setReadingSuccess={setReadingSuccess}
            readingDate={readingDate}
            setReadingDate={setReadingDate}
            readingTime={readingTime}
            setReadingTime={setReadingTime}
            readingError={readingError}
            readingSuccess={readingSuccess}
            daikinPanel1={daikinPanel1}
            setDaikinPanel1={setDaikinPanel1}
            dunhamBushPanel1={dunhamBushPanel1}
            setDunhamBushPanel1={setDunhamBushPanel1}
            daikinPanel2={daikinPanel2}
            setDaikinPanel2={setDaikinPanel2}
            dunhamBushPanel2={dunhamBushPanel2}
            setDunhamBushPanel2={setDunhamBushPanel2}
            coolingTower={coolingTower}
            setCoolingTower={setCoolingTower}
            submittingReading={submittingReading}
            handleCreateReading={handleCreateReading}
            setEditingReading={setEditingReading}
            setEditingDaikinPanel1={setEditingDaikinPanel1}
            setEditingDunhamBushPanel1={setEditingDunhamBushPanel1}
            setEditingDaikinPanel2={setEditingDaikinPanel2}
            setEditingDunhamBushPanel2={setEditingDunhamBushPanel2}
            setEditingCoolingTower={setEditingCoolingTower}
            setEditingReadingDate={setEditingReadingDate}
            setEditingReadingTime={setEditingReadingTime}
            setDeleteReadingTarget={setDeleteReadingTarget}
          />
        )}
      </main>

      {/* Delete User Modal */}
      {deleteUserTarget && (
        <DeleteModal
          title="Confirm Delete"
          targetName={`user ${deleteUserTarget.username}`}
          warningText="This action cannot be undone."
          onCancel={() => setDeleteUserTarget(null)}
          onDelete={confirmDeleteUser}
          buttonText="Delete User"
        />
      )}

      {/* Delete Company Modal */}
      {deleteCompanyTarget && (
        <DeleteModal
          title="Confirm Delete"
          targetName={`company ${deleteCompanyTarget.name}`}
          warningText="This action cannot be undone."
          onCancel={() => setDeleteCompanyTarget(null)}
          onDelete={confirmDeleteCompany}
          buttonText="Delete Company"
        />
      )}

      {/* Edit Reading Modal */}
      {editingReading && (
        <EditReadingModal
          editingReading={editingReading}
          editingReadingDate={editingReadingDate}
          setEditingReadingDate={setEditingReadingDate}
          editingReadingTime={editingReadingTime}
          setEditingReadingTime={setEditingReadingTime}
          editingDaikinPanel1={editingDaikinPanel1}
          setEditingDaikinPanel1={setEditingDaikinPanel1}
          editingDunhamBushPanel1={editingDunhamBushPanel1}
          setEditingDunhamBushPanel1={setEditingDunhamBushPanel1}
          editingDaikinPanel2={editingDaikinPanel2}
          setEditingDaikinPanel2={setEditingDaikinPanel2}
          editingDunhamBushPanel2={editingDunhamBushPanel2}
          setEditingDunhamBushPanel2={setEditingDunhamBushPanel2}
          editingCoolingTower={editingCoolingTower}
          setEditingCoolingTower={setEditingCoolingTower}
          handleUpdateReading={handleUpdateReading}
          onClose={() => {
            setEditingReading(null);
            setEditingDaikinPanel1("");
            setEditingDunhamBushPanel1("");
            setEditingDaikinPanel2("");
            setEditingDunhamBushPanel2("");
            setEditingCoolingTower("");
            setEditingReadingDate("");
            setEditingReadingTime("");
          }}
        />
      )}

      {/* Delete Reading Modal */}
      {deleteReadingTarget && (
        <DeleteModal
          title="Confirm Delete"
          targetName={`meter readings for company ${deleteReadingTarget.company?.name} recorded on ${deleteReadingTarget.readingDate} at ${deleteReadingTarget.readingTime}`}
          warningText="This action cannot be undone."
          onCancel={() => setDeleteReadingTarget(null)}
          onDelete={handleDeleteReading}
          buttonText="Delete Reading"
        />
      )}

      <footer className="app-footer">
        <p>© 2026 Chiller Meter Reading System. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default App;
