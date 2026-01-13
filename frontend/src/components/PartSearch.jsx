import { useState } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';

const PartSearch = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [parts, setParts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [requestForm, setRequestForm] = useState({ partId: null, quantity: 1, notes: '' });
  const [selectedPart, setSelectedPart] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      toast.error('Please enter a search term');
      return;
    }

    setLoading(true);
    try {
      const response = await api.get(`/parts/search?query=${encodeURIComponent(searchQuery)}`);
      setParts(response.data);
      if (response.data.length === 0) {
        toast.info('No parts found');
      }
    } catch (error) {
      toast.error('Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRequest = async (e) => {
    e.preventDefault();
    try {
      await api.post('/transactions/request', {
        part_id: requestForm.partId,
        quantity: requestForm.quantity,
        notes: requestForm.notes
      });
      toast.success('Part requested successfully');
      setRequestForm({ partId: null, quantity: 1, notes: '' });
      setSelectedPart(null);
      handleSearch({ preventDefault: () => {} }); // Refresh search
    } catch (error) {
      toast.error(error.response?.data?.error || 'Request failed');
    }
  };

  const openRequestForm = (part) => {
    setRequestForm({ partId: part.part_id, quantity: 1, notes: '' });
    setSelectedPart(part);
  };

  const getStockBadgeClass = (quantity) => {
    if (quantity === 0) return 'badge-danger';
    if (quantity <= 10) return 'badge-warning';
    return 'badge-success';
  };

  const getStockText = (quantity) => {
    if (quantity === 0) return 'Out of Stock';
    if (quantity <= 10) return 'Low Stock';
    return 'In Stock';
  };

  // Default placeholder image
  const defaultImage = 'https://via.placeholder.com/300x200?text=No+Image';

  return (
    <div>
      <div style={{ 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: '30px',
        borderRadius: '10px',
        marginBottom: '30px',
        color: 'white',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
      }}>
        <h2 style={{ margin: '0 0 10px 0', fontSize: '28px' }}>🔍 Search Spare Parts</h2>
        <p style={{ margin: 0, opacity: 0.9 }}>Find the parts you need quickly and easily</p>
      </div>
      
      <div className="card" style={{ marginBottom: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
        <form onSubmit={handleSearch}>
          <div className="form-group">
            <label style={{ fontSize: '16px', fontWeight: '600', marginBottom: '10px' }}>
              Search by Part Name, ID, or Description
            </label>
            <div style={{ display: 'flex', gap: '10px' }}>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Enter search term (e.g., 'bearing', 'filter', 'bolt')..."
                style={{ 
                  flex: 1, 
                  padding: '12px 15px',
                  fontSize: '16px',
                  border: '2px solid #e0e0e0',
                  borderRadius: '8px',
                  transition: 'border-color 0.3s'
                }}
                onFocus={(e) => e.target.style.borderColor = '#667eea'}
                onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
              />
              <button 
                type="submit" 
                className="btn btn-primary" 
                disabled={loading}
                style={{
                  padding: '12px 30px',
                  fontSize: '16px',
                  fontWeight: '600',
                  borderRadius: '8px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                  transition: 'transform 0.2s'
                }}
                onMouseOver={(e) => e.target.style.transform = 'scale(1.05)'}
                onMouseOut={(e) => e.target.style.transform = 'scale(1)'}
              >
                {loading ? '⏳ Searching...' : '🔍 Search'}
              </button>
            </div>
          </div>
        </form>
      </div>

      {requestForm.partId && selectedPart && (
        <div className="card" style={{ 
          marginBottom: '20px', 
          background: 'linear-gradient(135deg, #fff3cd 0%, #ffeaa7 100%)',
          border: '2px solid #fdcb6e',
          borderRadius: '10px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '15px' }}>
            {selectedPart.image_url && (
              <img 
                src={selectedPart.image_url} 
                alt={selectedPart.name}
                style={{
                  width: '80px',
                  height: '80px',
                  objectFit: 'cover',
                  borderRadius: '8px',
                  border: '2px solid #fdcb6e'
                }}
                onError={(e) => {
                  e.target.src = defaultImage;
                }}
              />
            )}
            <div>
              <h3 style={{ margin: 0, color: '#856404' }}>Request: {selectedPart.name}</h3>
              <p style={{ margin: '5px 0 0 0', color: '#856404', fontSize: '14px' }}>
                Part ID: {selectedPart.part_id} | Location: {selectedPart.location || 'N/A'}
              </p>
            </div>
          </div>
          <form onSubmit={handleRequest}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '15px', marginBottom: '15px' }}>
              <div className="form-group">
                <label style={{ fontWeight: '600' }}>Quantity *</label>
                <input
                  type="number"
                  min="1"
                  max={selectedPart.quantity}
                  value={requestForm.quantity}
                  onChange={(e) => setRequestForm({ ...requestForm, quantity: parseInt(e.target.value) || 1 })}
                  required
                  style={{ padding: '10px', borderRadius: '6px', border: '2px solid #fdcb6e' }}
                />
                <small style={{ color: '#856404' }}>
                  Available: {selectedPart.quantity} units
                </small>
              </div>
              <div className="form-group">
                <label style={{ fontWeight: '600' }}>Notes</label>
                <textarea
                  value={requestForm.notes}
                  onChange={(e) => setRequestForm({ ...requestForm, notes: e.target.value })}
                  placeholder="Optional notes (e.g., Machine #5 repair, urgent request)"
                  style={{ 
                    padding: '10px', 
                    borderRadius: '6px', 
                    border: '2px solid #fdcb6e',
                    minHeight: '60px'
                  }}
                />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button 
                type="submit" 
                className="btn btn-success"
                style={{
                  padding: '12px 25px',
                  fontWeight: '600',
                  borderRadius: '8px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}
              >
                ✅ Submit Request
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setRequestForm({ partId: null, quantity: 1, notes: '' });
                  setSelectedPart(null);
                }}
                style={{
                  padding: '12px 25px',
                  borderRadius: '8px'
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {parts.length > 0 && (
        <div>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            marginBottom: '20px'
          }}>
            <h3 style={{ margin: 0, fontSize: '24px', color: '#333' }}>
              📦 Search Results ({parts.length})
            </h3>
            <div style={{ 
              display: 'flex', 
              gap: '10px',
              fontSize: '14px',
              color: '#666'
            }}>
              <span>💚 In Stock: {parts.filter(p => p.quantity > 10).length}</span>
              <span>⚠️ Low Stock: {parts.filter(p => p.quantity > 0 && p.quantity <= 10).length}</span>
              <span>❌ Out of Stock: {parts.filter(p => p.quantity === 0).length}</span>
            </div>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: '20px',
            marginBottom: '20px'
          }}>
            {parts.map(part => (
              <div
                key={part.part_id}
                className="card"
                style={{
                  borderRadius: '12px',
                  overflow: 'hidden',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                  transition: 'transform 0.3s, box-shadow 0.3s',
                  border: part.quantity === 0 ? '2px solid #dc3545' : '2px solid transparent',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-5px)';
                  e.currentTarget.style.boxShadow = '0 8px 12px rgba(0,0,0,0.15)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
                }}
              >
                {/* Image Section */}
                <div style={{
                  width: '100%',
                  height: '200px',
                  background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  position: 'relative'
                }}>
                  {part.image_url ? (
                    <img
                      src={part.image_url}
                      alt={part.name}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover'
                      }}
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <div style={{
                    display: part.image_url ? 'none' : 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#999',
                    fontSize: '48px'
                  }}>
                    <span>📦</span>
                    <span style={{ fontSize: '14px', marginTop: '10px' }}>No Image</span>
                  </div>
                  
                  {/* Stock Badge Overlay */}
                  <div style={{
                    position: 'absolute',
                    top: '10px',
                    right: '10px',
                    padding: '6px 12px',
                    borderRadius: '20px',
                    background: part.quantity === 0 ? '#dc3545' : 
                                part.quantity <= 10 ? '#ffc107' : '#28a745',
                    color: 'white',
                    fontSize: '12px',
                    fontWeight: '600',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                  }}>
                    {getStockText(part.quantity)}
                  </div>
                </div>

                {/* Content Section */}
                <div style={{ padding: '20px' }}>
                  <div style={{ marginBottom: '10px' }}>
                    <h4 style={{ 
                      margin: '0 0 5px 0', 
                      fontSize: '18px',
                      color: '#333',
                      fontWeight: '600'
                    }}>
                      {part.name}
                    </h4>
                    <span style={{
                      fontSize: '12px',
                      color: '#666',
                      background: '#f0f0f0',
                      padding: '4px 8px',
                      borderRadius: '4px'
                    }}>
                      ID: {part.part_id}
                    </span>
                  </div>

                  {part.description && (
                    <p style={{
                      margin: '10px 0',
                      fontSize: '14px',
                      color: '#666',
                      lineHeight: '1.5',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}>
                      {part.description}
                    </p>
                  )}

                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: '15px',
                    paddingTop: '15px',
                    borderTop: '1px solid #eee'
                  }}>
                    <div>
                      <div style={{ fontSize: '12px', color: '#999', marginBottom: '5px' }}>
                        Quantity Available
                      </div>
                      <span className={`badge ${getStockBadgeClass(part.quantity)}`} style={{
                        fontSize: '16px',
                        padding: '6px 12px'
                      }}>
                        {part.quantity} units
                      </span>
                    </div>
                    {part.location && (
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '12px', color: '#999', marginBottom: '5px' }}>
                          📍 Location
                        </div>
                        <div style={{ fontSize: '14px', fontWeight: '600', color: '#667eea' }}>
                          {part.location}
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    className={`btn ${part.quantity === 0 ? 'btn-secondary' : 'btn-success'}`}
                    onClick={() => openRequestForm(part)}
                    disabled={part.quantity === 0}
                    style={{
                      width: '100%',
                      marginTop: '15px',
                      padding: '12px',
                      fontSize: '16px',
                      fontWeight: '600',
                      borderRadius: '8px',
                      border: 'none',
                      cursor: part.quantity === 0 ? 'not-allowed' : 'pointer',
                      transition: 'background 0.3s',
                      opacity: part.quantity === 0 ? 0.6 : 1
                    }}
                  >
                    {part.quantity === 0 ? '❌ Out of Stock' : '🛒 Request Part'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {parts.length === 0 && !loading && searchQuery && (
        <div className="card" style={{
          textAlign: 'center',
          padding: '40px',
          background: '#f8f9fa',
          borderRadius: '10px'
        }}>
          <div style={{ fontSize: '64px', marginBottom: '20px' }}>🔍</div>
          <h3 style={{ color: '#666' }}>No parts found</h3>
          <p style={{ color: '#999' }}>Try a different search term</p>
        </div>
      )}
    </div>
  );
};

export default PartSearch;
