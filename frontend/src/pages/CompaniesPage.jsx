import React from 'react';

function CompaniesPage({
  user,
  newCompanyName,
  setNewCompanyName,
  companyError,
  companySuccess,
  creatingCompany,
  handleCreateCompany,
  companiesList,
  setDeleteCompanyTarget
}) {
  return (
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
  );
}

export default CompaniesPage;
