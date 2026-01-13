import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import PartSearch from '../components/PartSearch';
import MyTransactions from '../components/MyTransactions';
import MyReports from '../components/MyReports';

const StaffDashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('search');

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  const tabs = [
    { id: 'search', label: '🔍 Search Parts', icon: '🔍' },
    { id: 'transactions', label: '📋 My Transactions', icon: '📋' },
    { id: 'reports', label: '📊 My Reports', icon: '📊' }
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#f5f7fa' }}>
      {/* Enhanced Header */}
      <nav style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        padding: '20px 30px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
        position: 'sticky',
        top: 0,
        zIndex: 100
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div style={{
            background: 'rgba(255,255,255,0.2)',
            padding: '10px 15px',
            borderRadius: '10px',
            fontSize: '24px'
          }}>
            🏭
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: '24px', fontWeight: '600' }}>
              SPIMS - Staff Dashboard
            </h1>
            <p style={{ margin: '5px 0 0 0', fontSize: '14px', opacity: 0.9 }}>
              Spare Parts Inventory Management System
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{
            background: 'rgba(255,255,255,0.2)',
            padding: '8px 15px',
            borderRadius: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <span style={{ fontSize: '20px' }}>👤</span>
            <span style={{ fontWeight: '500' }}>{user?.username}</span>
          </div>
          <button 
            className="btn btn-secondary" 
            onClick={handleLogout}
            style={{
              background: 'rgba(255,255,255,0.2)',
              border: '1px solid rgba(255,255,255,0.3)',
              color: 'white',
              padding: '10px 20px',
              borderRadius: '8px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = 'rgba(255,255,255,0.3)';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'rgba(255,255,255,0.2)';
            }}
          >
            🚪 Logout
          </button>
        </div>
      </nav>

      {/* Welcome Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
        padding: '30px',
        margin: '20px',
        borderRadius: '15px',
        color: 'white',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div>
          <h2 style={{ margin: '0 0 10px 0', fontSize: '28px' }}>
            👋 Welcome back, {user?.username}!
          </h2>
          <p style={{ margin: 0, fontSize: '16px', opacity: 0.95 }}>
            Find and request spare parts quickly. Track your transactions and generate reports.
          </p>
        </div>
        <div style={{
          background: 'rgba(255,255,255,0.2)',
          padding: '20px',
          borderRadius: '12px',
          textAlign: 'center',
          minWidth: '120px'
        }}>
          <div style={{ fontSize: '36px', marginBottom: '10px' }}>⚡</div>
          <div style={{ fontSize: '14px', opacity: 0.9 }}>Quick Access</div>
        </div>
      </div>

      {/* Enhanced Tab Navigation */}
      <div style={{ padding: '0 20px 20px 20px' }}>
        <div style={{
          display: 'flex',
          gap: '10px',
          marginBottom: '20px',
          background: 'white',
          padding: '10px',
          borderRadius: '12px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
          overflowX: 'auto'
        }}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '15px 25px',
                borderRadius: '10px',
                border: 'none',
                background: activeTab === tab.id 
                  ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' 
                  : '#f8f9fa',
                color: activeTab === tab.id ? 'white' : '#666',
                fontWeight: '600',
                fontSize: '15px',
                cursor: 'pointer',
                transition: 'all 0.3s',
                whiteSpace: 'nowrap',
                boxShadow: activeTab === tab.id 
                  ? '0 4px 6px rgba(102, 126, 234, 0.3)' 
                  : 'none',
                transform: activeTab === tab.id ? 'translateY(-2px)' : 'none'
              }}
              onMouseEnter={(e) => {
                if (activeTab !== tab.id) {
                  e.target.style.background = '#e9ecef';
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== tab.id) {
                  e.target.style.background = '#f8f9fa';
                }
              }}
            >
              <span style={{ marginRight: '8px', fontSize: '18px' }}>{tab.icon}</span>
              {tab.label.replace(tab.icon + ' ', '')}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="container" style={{
          background: 'white',
          borderRadius: '12px',
          padding: '30px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
          minHeight: '500px'
        }}>
          {activeTab === 'search' && <PartSearch />}
          {activeTab === 'transactions' && <MyTransactions />}
          {activeTab === 'reports' && <MyReports />}
        </div>
      </div>

      {/* Footer */}
      <div style={{
        background: '#2c3e50',
        color: 'white',
        padding: '20px',
        textAlign: 'center',
        marginTop: '40px'
      }}>
        <p style={{ margin: 0, opacity: 0.8 }}>
          © 2024 SPIMS - Spare Parts Inventory Management System | Staff Portal
        </p>
      </div>
    </div>
  );
};

export default StaffDashboard;
