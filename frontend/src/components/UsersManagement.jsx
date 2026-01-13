import { useState, useEffect } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';

const UsersManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    role: 'Staff'
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await api.get('/users');
      setUsers(response.data);
    } catch (error) {
      toast.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingUser) {
        const updateData = { ...formData };
        if (!updateData.password) delete updateData.password;
        await api.put(`/users/${editingUser.user_id}`, updateData);
        toast.success('User updated successfully');
      } else {
        await api.post('/auth/register', formData);
        toast.success('User created successfully');
      }
      setShowForm(false);
      setEditingUser(null);
      setFormData({ username: '', password: '', role: 'Staff' });
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Operation failed');
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setFormData({
      username: user.username,
      password: '',
      role: user.role
    });
    setShowForm(true);
  };

  const handleDelete = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;

    try {
      await api.delete(`/users/${userId}`);
      toast.success('User deleted successfully');
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Delete failed');
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <div style={{ fontSize: '48px', marginBottom: '20px' }}>⏳</div>
        <div className="loading">Loading users...</div>
      </div>
    );
  }

  return (
    <div>
      {/* Header Section */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '30px',
        paddingBottom: '20px',
        borderBottom: '2px solid #e9ecef'
      }}>
        <div>
          <h2 style={{ 
            margin: 0, 
            fontSize: '28px',
            color: '#2d3748',
            fontWeight: '600'
          }}>
            👥 Users Management
          </h2>
          <p style={{ margin: '5px 0 0 0', color: '#718096', fontSize: '14px' }}>
            Manage system users and their roles
          </p>
        </div>
        <button 
          className="btn btn-primary" 
          onClick={() => {
            setShowForm(true);
            setEditingUser(null);
            setFormData({ username: '', password: '', role: 'Staff' });
          }}
          style={{
            padding: '12px 25px',
            fontSize: '16px',
            fontWeight: '600',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            transition: 'transform 0.2s'
          }}
          onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
          onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
        >
          ➕ Add New User
        </button>
      </div>

      {/* Form Section */}
      {showForm && (
        <div className="card" style={{ 
          marginBottom: '30px',
          background: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)',
          border: '2px solid #64b5f6',
          borderRadius: '12px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
        }}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            marginBottom: '20px',
            paddingBottom: '15px',
            borderBottom: '2px solid #64b5f6'
          }}>
            <h3 style={{ margin: 0, color: '#1565c0', fontSize: '22px' }}>
              {editingUser ? '✏️ Edit User' : '➕ Add New User'}
            </h3>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditingUser(null);
              }}
              style={{
                background: 'transparent',
                border: 'none',
                fontSize: '24px',
                cursor: 'pointer',
                color: '#1565c0'
              }}
            >
              ✕
            </button>
          </div>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }}>
              <div className="form-group">
                <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block' }}>
                  Username *
                </label>
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  required
                  disabled={!!editingUser}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '8px',
                    border: '2px solid #64b5f6',
                    fontSize: '14px',
                    background: editingUser ? '#f5f5f5' : 'white'
                  }}
                />
              </div>
              <div className="form-group">
                <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block' }}>
                  Password {editingUser ? '(leave blank to keep current)' : '*'}
                </label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required={!editingUser}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '8px',
                    border: '2px solid #64b5f6',
                    fontSize: '14px'
                  }}
                />
              </div>
              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block' }}>
                  Role *
                </label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  required
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '8px',
                    border: '2px solid #64b5f6',
                    fontSize: '14px',
                    background: 'white'
                  }}
                >
                  <option value="Staff">Staff</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button 
                type="submit" 
                className="btn btn-primary"
                style={{
                  padding: '12px 30px',
                  fontSize: '16px',
                  fontWeight: '600',
                  borderRadius: '8px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}
              >
                {editingUser ? '💾 Update User' : '✨ Create User'}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setShowForm(false);
                  setEditingUser(null);
                }}
                style={{
                  padding: '12px 30px',
                  fontSize: '16px',
                  borderRadius: '8px'
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Stats Section */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '15px',
        marginBottom: '30px'
      }}>
        <div className="card" style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          padding: '20px',
          borderRadius: '10px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
        }}>
          <div style={{ fontSize: '32px', marginBottom: '10px' }}>👥</div>
          <div style={{ fontSize: '24px', fontWeight: '600' }}>{users.length}</div>
          <div style={{ fontSize: '14px', opacity: 0.9 }}>Total Users</div>
        </div>
        <div className="card" style={{
          background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
          color: 'white',
          padding: '20px',
          borderRadius: '10px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
        }}>
          <div style={{ fontSize: '32px', marginBottom: '10px' }}>👑</div>
          <div style={{ fontSize: '24px', fontWeight: '600' }}>
            {users.filter(u => u.role === 'Admin').length}
          </div>
          <div style={{ fontSize: '14px', opacity: 0.9 }}>Admins</div>
        </div>
        <div className="card" style={{
          background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
          color: 'white',
          padding: '20px',
          borderRadius: '10px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
        }}>
          <div style={{ fontSize: '32px', marginBottom: '10px' }}>👤</div>
          <div style={{ fontSize: '24px', fontWeight: '600' }}>
            {users.filter(u => u.role === 'Staff').length}
          </div>
          <div style={{ fontSize: '14px', opacity: 0.9 }}>Staff Members</div>
        </div>
      </div>

      {/* Users Table */}
      <div className="card" style={{
        borderRadius: '12px',
        overflow: 'hidden',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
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
            📋 All Users ({users.length})
          </h3>
        </div>
        {users.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#666' }}>
            <div style={{ fontSize: '64px', marginBottom: '20px' }}>👥</div>
            <h3>No users found</h3>
            <p>Click "Add New User" to get started</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="table" style={{ margin: 0 }}>
              <thead>
                <tr style={{ background: '#f8f9fa' }}>
                  <th style={{ padding: '15px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>ID</th>
                  <th style={{ padding: '15px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>Username</th>
                  <th style={{ padding: '15px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>Role</th>
                  <th style={{ padding: '15px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>Created At</th>
                  <th style={{ padding: '15px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user, index) => (
                  <tr 
                    key={user.user_id}
                    style={{
                      background: index % 2 === 0 ? '#ffffff' : '#f8f9fa',
                      transition: 'background 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = '#e9ecef'}
                    onMouseLeave={(e) => e.currentTarget.style.background = index % 2 === 0 ? '#ffffff' : '#f8f9fa'}
                  >
                    <td style={{ padding: '15px', fontWeight: '600', color: '#667eea' }}>
                      #{user.user_id}
                    </td>
                    <td style={{ padding: '15px', fontWeight: '600' }}>{user.username}</td>
                    <td style={{ padding: '15px' }}>
                      <span className={`badge ${
                        user.role === 'Admin' ? 'badge-info' : 'badge-success'
                      }`} style={{
                        padding: '6px 12px',
                        fontSize: '14px',
                        fontWeight: '600',
                        borderRadius: '20px'
                      }}>
                        {user.role === 'Admin' ? '👑 ' : '👤 '}
                        {user.role}
                      </span>
                    </td>
                    <td style={{ padding: '15px', color: '#666' }}>
                      {new Date(user.created_at).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </td>
                    <td style={{ padding: '15px' }}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          className="btn btn-secondary"
                          onClick={() => handleEdit(user)}
                          style={{
                            padding: '8px 15px',
                            fontSize: '13px',
                            borderRadius: '6px',
                            border: 'none',
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.transform = 'scale(1.05)';
                            e.target.style.boxShadow = '0 2px 4px rgba(0,0,0,0.2)';
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.transform = 'scale(1)';
                            e.target.style.boxShadow = 'none';
                          }}
                        >
                          ✏️ Edit
                        </button>
                        <button
                          className="btn btn-danger"
                          onClick={() => handleDelete(user.user_id)}
                          style={{
                            padding: '8px 15px',
                            fontSize: '13px',
                            borderRadius: '6px',
                            border: 'none',
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.transform = 'scale(1.05)';
                            e.target.style.boxShadow = '0 2px 4px rgba(0,0,0,0.2)';
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.transform = 'scale(1)';
                            e.target.style.boxShadow = 'none';
                          }}
                        >
                          🗑️ Delete
                        </button>
                      </div>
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

export default UsersManagement;
