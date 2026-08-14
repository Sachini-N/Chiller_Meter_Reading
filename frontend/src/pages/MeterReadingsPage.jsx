import React from 'react';

function MeterReadingsPage({
  user,
  formatDate,
  // Admin props
  reportCompanyId,
  setReportCompanyId,
  reportMonth,
  setReportMonth,
  exportReportToPDF,
  companiesList,
  readingsList,
  // Operator props
  selectedCompanyForReading,
  setSelectedCompanyForReading,
  setSelectedCompanyId,
  setReadingError,
  setReadingSuccess,
  readingDate,
  setReadingDate,
  readingTime,
  setReadingTime,
  readingError,
  readingSuccess,
  daikinPanel1,
  setDaikinPanel1,
  dunhamBushPanel1,
  setDunhamBushPanel1,
  daikinPanel2,
  setDaikinPanel2,
  dunhamBushPanel2,
  setDunhamBushPanel2,
  coolingTower,
  setCoolingTower,
  submittingReading,
  handleCreateReading,
  setEditingReading,
  setEditingDaikinPanel1,
  setEditingDunhamBushPanel1,
  setEditingDaikinPanel2,
  setEditingDunhamBushPanel2,
  setEditingCoolingTower,
  setEditingReadingDate,
  setEditingReadingTime,
  setDeleteReadingTarget
}) {
  return (
    <div className="profile-container">
      {user.role === "admin" ? (
        /* Admin: Reports / Meter Readings Dashboard */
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
                                <div className="table-avatar">{(r.recordedBy?.name || r.recordedBy?.username || "??").substring(0, 2).toUpperCase()}</div>
                                <span className="table-username">{r.recordedBy?.name || r.recordedBy?.username || "Deleted User"}</span>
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
                              <div className="table-avatar">{(r.recordedBy?.name || r.recordedBy?.username || "??").substring(0, 2).toUpperCase()}</div>
                              <span className="table-username">{r.recordedBy?.name || r.recordedBy?.username || "Deleted User"} (You)</span>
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
  );
}

export default MeterReadingsPage;
