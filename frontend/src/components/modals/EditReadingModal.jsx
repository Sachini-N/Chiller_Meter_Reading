import React from 'react';

function EditReadingModal({
  editingReading,
  editingReadingDate,
  setEditingReadingDate,
  editingReadingTime,
  setEditingReadingTime,
  editingDaikinPanel1,
  setEditingDaikinPanel1,
  editingDunhamBushPanel1,
  setEditingDunhamBushPanel1,
  editingDaikinPanel2,
  setEditingDaikinPanel2,
  editingDunhamBushPanel2,
  setEditingDunhamBushPanel2,
  editingCoolingTower,
  setEditingCoolingTower,
  handleUpdateReading,
  onClose
}) {
  return (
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
              onClick={onClose}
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
  );
}

export default EditReadingModal;
