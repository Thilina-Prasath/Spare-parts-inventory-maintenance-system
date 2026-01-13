import { useState, useEffect } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';

const PartsManagement = () => {
  const [parts, setParts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingPart, setEditingPart] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    quantity: 0,
    location: '',
    image_url: ''
  });

  useEffect(() => {
    fetchParts();
  }, []);

  const fetchParts = async () => {
    try {
      const response = await api.get('/parts');
      setParts(response.data);
    } catch (error) {
      toast.error('Failed to fetch parts');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingPart) {
        await api.put(`/parts/${editingPart.part_id}`, formData);
        toast.success('Part updated successfully');
      } else {
        await api.post('/parts', formData);
        toast.success('Part created successfully');
      }
      setShowForm(false);
      setEditingPart(null);
      setFormData({ name: '', description: '', quantity: 0, location: '', image_url: '' });
      fetchParts();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Operation failed');
    }
  };

  const handleEdit = (part) => {
    setEditingPart(part);
    setFormData({
      name: part.name,
      description: part.description || '',
      quantity: part.quantity,
      location: part.location || '',
      image_url: part.image_url || ''
    });
    setShowForm(true);
  };

  const handleDelete = async (partId) => {
    if (!window.confirm('Are you sure you want to delete this part?')) return;

    try {
      await api.delete(`/parts/${partId}`);
      toast.success('Part deleted successfully');
      fetchParts();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Delete failed');
    }
  };

  const getStockBadgeClass = (quantity) => {
    if (quantity === 0) return 'badge-danger';
    if (quantity <= 10) return 'badge-warning';
    return 'badge-success';
  };

  const defaultImage = 'https://via.placeholder.com/300x200?text=No+Image';

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <div style={{ fontSize: '48px', marginBottom: '20px' }}>⏳</div>
        <div className="loading">Loading parts...</div>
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
            📦 Parts Management
          </h2>
          <p style={{ margin: '5px 0 0 0', color: '#718096', fontSize: '14px' }}>
            Manage your inventory of spare parts
          </p>
        </div>
        <button 
          className="btn btn-primary" 
          onClick={() => {
            setShowForm(true);
            setEditingPart(null);
            setFormData({ name: '', description: '', quantity: 0, location: '', image_url: '' });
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
          ➕ Add New Part
        </button>
      </div>

      {/* Form Section */}
      {showForm && (
        <div className="card" style={{ 
          marginBottom: '30px',
          background: 'linear-gradient(135deg, #fff3cd 0%, #ffeaa7 100%)',
          border: '2px solid #fdcb6e',
          borderRadius: '12px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
        }}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            marginBottom: '20px',
            paddingBottom: '15px',
            borderBottom: '2px solid #fdcb6e'
          }}>
            <h3 style={{ margin: 0, color: '#856404', fontSize: '22px' }}>
              {editingPart ? '✏️ Edit Part' : '➕ Add New Part'}
            </h3>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditingPart(null);
              }}
              style={{
                background: 'transparent',
                border: 'none',
                fontSize: '24px',
                cursor: 'pointer',
                color: '#856404'
              }}
            >
              ✕
            </button>
          </div>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }}>
              <div className="form-group">
                <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block' }}>
                  Part Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '8px',
                    border: '2px solid #fdcb6e',
                    fontSize: '14px'
                  }}
                />
              </div>
              <div className="form-group">
                <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block' }}>
                  Quantity *
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 0 })}
                  required
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '8px',
                    border: '2px solid #fdcb6e',
                    fontSize: '14px'
                  }}
                />
              </div>
              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block' }}>
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows="3"
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '8px',
                    border: '2px solid #fdcb6e',
                    fontSize: '14px',
                    resize: 'vertical'
                  }}
                />
              </div>
              <div className="form-group">
                <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block' }}>
                  Location
                </label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="e.g., Warehouse A, Shelf 3"
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '8px',
                    border: '2px solid #fdcb6e',
                    fontSize: '14px'
                  }}
                />
              </div>
              <div className="form-group">
                <label style={{ fontWeight: '600', marginBottom: '8px', display: 'block' }}>
                  Image URL
                </label>
                <input
                  type="url"
                  value={formData.image_url}
                  onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                  placeholder="https://example.com/image.jpg"
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '8px',
                    border: '2px solid #fdcb6e',
                    fontSize: '14px'
                  }}
                />
                {formData.image_url && (
                  <div style={{ marginTop: '10px' }}>
                    <img 
                      src={formData.image_url} 
                      alt="Preview" 
                      style={{ 
                        maxWidth: '200px', 
                        maxHeight: '150px', 
                        borderRadius: '8px',
                        border: '2px solid #fdcb6e',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                      }}
                      onError={(e) => {
                        e.target.src = defaultImage;
                      }}
                    />
                  </div>
                )}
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
                {editingPart ? '💾 Update Part' : '✨ Create Part'}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setShowForm(false);
                  setEditingPart(null);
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
          <div style={{ fontSize: '32px', marginBottom: '10px' }}>📦</div>
          <div style={{ fontSize: '24px', fontWeight: '600' }}>{parts.length}</div>
          <div style={{ fontSize: '14px', opacity: 0.9 }}>Total Parts</div>
        </div>
        <div className="card" style={{
          background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
          color: 'white',
          padding: '20px',
          borderRadius: '10px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
        }}>
          <div style={{ fontSize: '32px', marginBottom: '10px' }}>✅</div>
          <div style={{ fontSize: '24px', fontWeight: '600' }}>
            {parts.filter(p => p.quantity > 10).length}
          </div>
          <div style={{ fontSize: '14px', opacity: 0.9 }}>In Stock</div>
        </div>
        <div className="card" style={{
          background: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
          color: '#856404',
          padding: '20px',
          borderRadius: '10px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
        }}>
          <div style={{ fontSize: '32px', marginBottom: '10px' }}>⚠️</div>
          <div style={{ fontSize: '24px', fontWeight: '600' }}>
            {parts.filter(p => p.quantity > 0 && p.quantity <= 10).length}
          </div>
          <div style={{ fontSize: '14px', opacity: 0.9 }}>Low Stock</div>
        </div>
        <div className="card" style={{
          background: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',
          color: '#721c24',
          padding: '20px',
          borderRadius: '10px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
        }}>
          <div style={{ fontSize: '32px', marginBottom: '10px' }}>❌</div>
          <div style={{ fontSize: '24px', fontWeight: '600' }}>
            {parts.filter(p => p.quantity === 0).length}
          </div>
          <div style={{ fontSize: '14px', opacity: 0.9 }}>Out of Stock</div>
        </div>
      </div>

      {/* Parts Table */}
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
            📋 All Parts ({parts.length})
          </h3>
        </div>
        {parts.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#666' }}>
            <div style={{ fontSize: '64px', marginBottom: '20px' }}>📦</div>
            <h3>No parts found</h3>
            <p>Click "Add New Part" to get started</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="table" style={{ margin: 0 }}>
              <thead>
                <tr style={{ background: '#f8f9fa' }}>
                  <th style={{ padding: '15px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>ID</th>
                  <th style={{ padding: '15px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>Image</th>
                  <th style={{ padding: '15px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>Name</th>
                  <th style={{ padding: '15px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>Description</th>
                  <th style={{ padding: '15px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>Quantity</th>
                  <th style={{ padding: '15px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>Location</th>
                  <th style={{ padding: '15px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {parts.map((part, index) => (
                  <tr 
                    key={part.part_id}
                    style={{
                      background: index % 2 === 0 ? '#ffffff' : '#f8f9fa',
                      transition: 'background 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = '#e9ecef'}
                    onMouseLeave={(e) => e.currentTarget.style.background = index % 2 === 0 ? '#ffffff' : '#f8f9fa'}
                  >
                    <td style={{ padding: '15px', fontWeight: '600', color: '#667eea' }}>
                      #{part.part_id}
                    </td>
                    <td style={{ padding: '15px' }}>
                      {part.image_url ? (
                        <img
                          src={part.image_url}
                          alt={part.name}
                          style={{
                            width: '50px',
                            height: '50px',
                            objectFit: 'cover',
                            borderRadius: '8px',
                            border: '2px solid #e9ecef'
                          }}
                          onError={(e) => {
                            e.target.src = defaultImage;
                            e.target.style.width = '50px';
                            e.target.style.height = '50px';
                          }}
                        />
                      ) : (
                        <div style={{
                          width: '50px',
                          height: '50px',
                          background: '#e9ecef',
                          borderRadius: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '20px'
                        }}>
                          📦
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '15px', fontWeight: '600' }}>{part.name}</td>
                    <td style={{ padding: '15px', color: '#666', maxWidth: '300px' }}>
                      <div style={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {part.description || '-'}
                      </div>
                    </td>
                    <td style={{ padding: '15px' }}>
                      <span className={`badge ${getStockBadgeClass(part.quantity)}`} style={{
                        padding: '6px 12px',
                        fontSize: '14px',
                        fontWeight: '600',
                        borderRadius: '20px'
                      }}>
                        {part.quantity} units
                      </span>
                    </td>
                    <td style={{ padding: '15px', color: '#667eea', fontWeight: '500' }}>
                      {part.location || '-'}
                    </td>
                    <td style={{ padding: '15px' }}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          className="btn btn-secondary"
                          onClick={() => handleEdit(part)}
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
                          onClick={() => handleDelete(part.part_id)}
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

export default PartsManagement;
