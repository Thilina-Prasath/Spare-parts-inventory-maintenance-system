import { useState, useEffect } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';

const AuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    action_type: '',
    entity_type: '',
    start_date: '',
    end_date: ''
  });
  const [pagination, setPagination] = useState({ page: 1, limit: 50, total: 0, totalPages: 0 });

  useEffect(() => {
    fetchLogs();
  }, [pagination.page, filters]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
        ...Object.fromEntries(Object.entries(filters).filter(([_, v]) => v))
      });
      const response = await api.get(`/audit-logs?${params}`);
      setLogs(response.data.logs);
      setPagination(response.data.pagination);
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.response?.data?.error || error.message || 'Failed to fetch audit logs';
      console.error('Audit logs error:', error.response?.data || error);
      toast.error(`Failed to fetch audit logs: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters({ ...filters, [key]: value });
    setPagination({ ...pagination, page: 1 });
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <div style={{ fontSize: '48px', marginBottom: '20px' }}>⏳</div>
        <div className="loading">Loading audit logs...</div>
      </div>
    );
  }

  return (
    <div>
      {/* Header Section */}
      <div style={{ 
        marginBottom: '30px',
        paddingBottom: '20px',
        borderBottom: '2px solid #e9ecef'
      }}>
        <h2 style={{ 
          margin: 0, 
          fontSize: '28px',
          color: '#2d3748',
          fontWeight: '600'
        }}>
          📋 Audit Logs
        </h2>
        <p style={{ margin: '5px 0 0 0', color: '#718096', fontSize: '14px' }}>
          Monitor system activity and user actions
        </p>
      </div>
      
      <div className="card" style={{ 
        marginBottom: '20px',
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        border: '1px solid #e9ecef'
      }}>
        <div style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          padding: '15px 20px',
          borderRadius: '12px 12px 0 0',
          margin: '-1px -1px 20px -1px'
        }}>
          <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600' }}>🔍 Filters</h3>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '15px' }}>
          <div className="form-group">
            <label>Action Type</label>
            <select
              value={filters.action_type}
              onChange={(e) => handleFilterChange('action_type', e.target.value)}
            >
              <option value="">All</option>
              <option value="login_success">Login Success</option>
              <option value="login_failed">Login Failed</option>
              <option value="part_created">Part Created</option>
              <option value="part_updated">Part Updated</option>
              <option value="part_deleted">Part Deleted</option>
              <option value="part_issued">Part Issued</option>
              <option value="user_created">User Created</option>
              <option value="user_updated">User Updated</option>
              <option value="user_deleted">User Deleted</option>
            </select>
          </div>
          <div className="form-group">
            <label>Entity Type</label>
            <select
              value={filters.entity_type}
              onChange={(e) => handleFilterChange('entity_type', e.target.value)}
            >
              <option value="">All</option>
              <option value="auth">Auth</option>
              <option value="part">Part</option>
              <option value="user">User</option>
              <option value="transaction">Transaction</option>
            </select>
          </div>
          <div className="form-group">
            <label>Start Date</label>
            <input
              type="date"
              value={filters.start_date}
              onChange={(e) => handleFilterChange('start_date', e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>End Date</label>
            <input
              type="date"
              value={filters.end_date}
              onChange={(e) => handleFilterChange('end_date', e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="card" style={{
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        border: '1px solid #e9ecef',
        overflow: 'hidden'
      }}>
        <div style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          padding: '20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <h3 style={{ margin: 0, fontSize: '20px', fontWeight: '600' }}>
            📋 Audit Logs ({pagination.total})
          </h3>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <button
              className="btn btn-secondary"
              onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
              disabled={pagination.page <= 1}
            >
              Previous
            </button>
            <span>Page {pagination.page} of {pagination.totalPages}</span>
            <button
              className="btn btn-secondary"
              onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
              disabled={pagination.page >= pagination.totalPages}
            >
              Next
            </button>
          </div>
        </div>

          {logs.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#666' }}>
              <div style={{ fontSize: '64px', marginBottom: '20px' }}>📋</div>
              <h3>No audit logs found</h3>
              <p>No logs match your current filters</p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="table" style={{ 
                width: '100%',
                borderCollapse: 'collapse'
              }}>
                <thead>
                  <tr style={{ background: '#f8f9fa' }}>
                    <th style={{ padding: '15px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>Log ID</th>
                    <th style={{ padding: '15px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>Timestamp</th>
                    <th style={{ padding: '15px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>User</th>
                    <th style={{ padding: '15px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>Action</th>
                    <th style={{ padding: '15px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>Entity Type</th>
                    <th style={{ padding: '15px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>Entity ID</th>
                    <th style={{ padding: '15px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log, index) => (
                    <tr 
                      key={log.log_id}
                      style={{
                        background: index % 2 === 0 ? '#ffffff' : '#f8f9fa',
                        transition: 'background 0.2s'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = '#e9ecef'}
                      onMouseLeave={(e) => e.currentTarget.style.background = index % 2 === 0 ? '#ffffff' : '#f8f9fa'}
                    >
                      <td style={{ padding: '15px', fontWeight: '600', color: '#667eea' }}>#{log.log_id}</td>
                      <td style={{ padding: '15px', color: '#666', fontSize: '13px' }}>
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td style={{ padding: '15px', fontWeight: '500' }}>{log.username || 'System'}</td>
                      <td style={{ padding: '15px' }}>
                        <span className={`badge ${
                          log.action_type.includes('failed') ? 'badge-danger' :
                          log.action_type.includes('success') || log.action_type.includes('created') ? 'badge-success' :
                          log.action_type.includes('deleted') ? 'badge-danger' :
                          'badge-info'
                        }`} style={{
                          padding: '6px 12px',
                          fontSize: '13px',
                          fontWeight: '600',
                          borderRadius: '20px'
                        }}>
                          {log.action_type}
                        </span>
                      </td>
                      <td style={{ padding: '15px', color: '#666' }}>{log.entity_type}</td>
                      <td style={{ padding: '15px', color: '#667eea', fontWeight: '500' }}>{log.entity_id || '-'}</td>
                      <td style={{ padding: '15px' }}>
                        <details>
                          <summary style={{ 
                            cursor: 'pointer', 
                            color: '#667eea',
                            fontWeight: '500',
                            fontSize: '14px'
                          }}>
                            👁️ View Details
                          </summary>
                          <pre style={{ 
                            marginTop: '10px', 
                            padding: '15px', 
                            background: '#f8f9fa', 
                            borderRadius: '8px',
                            fontSize: '12px',
                            maxHeight: '200px',
                            overflow: 'auto',
                            border: '1px solid #e9ecef'
                          }}>
                            {JSON.stringify(log.details, null, 2)}
                          </pre>
                        </details>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </div>
    </div>
  );
};

export default AuditLogs;

