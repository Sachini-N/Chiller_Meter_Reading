import React from 'react';

function TabNavigation({ activeTab, setActiveTab, resetErrors }) {
  return (
    <div className="tab-navigation">
      <button 
        className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
        onClick={() => { setActiveTab('dashboard'); resetErrors(); }}
      >
        Meter Readings
      </button>
      <button 
        className={`tab-btn ${activeTab === 'companies' ? 'active' : ''}`}
        onClick={() => { setActiveTab('companies'); resetErrors(); }}
      >
        Companies
      </button>
      <button 
        className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
        onClick={() => { setActiveTab('users'); resetErrors(); }}
      >
        User Management
      </button>
    </div>
  );
}

export default TabNavigation;
