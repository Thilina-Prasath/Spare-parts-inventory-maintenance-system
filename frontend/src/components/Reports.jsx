import { useState } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';

const Reports = () => {
  const [reportType, setReportType] = useState('daily');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);

  const generateReport = async (format = 'json') => {
    setLoading(true);
    try {
      let url = '';
      if (reportType === 'daily') {
        url = `/reports/daily?date=${date}&format=${format}`;
      } else {
        url = `/reports/monthly?month=${month}&year=${year}&format=${format}`;
      }

      if (format === 'json') {
        const response = await api.get(url);
        setReportData(response.data);
      } else if (format === 'pdf') {
        // For PDF, open in new tab instead of downloading
        const token = localStorage.getItem('token');
        const fullUrl = `${import.meta.env.VITE_API_URL || '/api'}${url}`;
        // Create a form to submit with token for authentication
        const form = document.createElement('form');
        form.method = 'GET';
        form.action = fullUrl;
        form.target = '_blank';
        form.style.display = 'none';
        
        // Add token as a query parameter or use fetch with headers
        // Since we can't easily add headers to window.open, we'll use fetch to get the PDF blob
        fetch(fullUrl, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
        .then(response => response.blob())
        .then(blob => {
          const pdfUrl = window.URL.createObjectURL(blob);
          window.open(pdfUrl, '_blank');
          toast.success('PDF opened in new tab');
        })
        .catch(error => {
          console.error('Error opening PDF:', error);
          toast.error('Failed to open PDF');
        });
      } else {
        // For CSV, fetch with authentication and trigger download
        const token = localStorage.getItem('token');
        const fullUrl = `${import.meta.env.VITE_API_URL || '/api'}${url}`;
        fetch(fullUrl, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
        .then(response => {
          if (!response.ok) {
            throw new Error('Failed to download CSV');
          }
          return response.blob();
        })
        .then(blob => {
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.setAttribute('download', `report-${Date.now()}.csv`);
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(url);
          toast.success('CSV downloaded successfully');
        })
        .catch(error => {
          console.error('Error downloading CSV:', error);
          toast.error('Failed to download CSV');
        });
      }
    } catch (error) {
      toast.error('Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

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
          📊 Reports
        </h2>
        <p style={{ margin: '5px 0 0 0', color: '#718096', fontSize: '14px' }}>
          Generate and view system reports
        </p>
      </div>
      
      <div className="card" style={{ 
        marginBottom: '20px',
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        border: '1px solid #e9ecef'
      }}>
        <div className="form-group">
          <label>Report Type</label>
          <select
            value={reportType}
            onChange={(e) => {
              setReportType(e.target.value);
              setReportData(null);
            }}
          >
            <option value="daily">Daily Report</option>
            <option value="monthly">Monthly Report</option>
          </select>
        </div>

        {reportType === 'daily' ? (
          <div className="form-group">
            <label>Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
        ) : (
          <>
            <div className="form-group">
              <label>Month</label>
              <input
                type="number"
                min="1"
                max="12"
                value={month}
                onChange={(e) => setMonth(parseInt(e.target.value))}
              />
            </div>
            <div className="form-group">
              <label>Year</label>
              <input
                type="number"
                min="2020"
                max="2030"
                value={year}
                onChange={(e) => setYear(parseInt(e.target.value))}
              />
            </div>
          </>
        )}

        <div style={{ 
          display: 'flex', 
          gap: '10px', 
          marginTop: '20px',
          flexWrap: 'wrap'
        }}>
          <button
            className="btn btn-primary"
            onClick={() => generateReport('json')}
            disabled={loading}
            style={{
              padding: '12px 25px',
              fontSize: '16px',
              fontWeight: '600',
              borderRadius: '8px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
              transition: 'transform 0.2s'
            }}
            onMouseEnter={(e) => !loading && (e.target.style.transform = 'scale(1.05)')}
            onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
          >
            👁️ View Report
          </button>
          <button
            className="btn btn-success"
            onClick={() => generateReport('csv')}
            disabled={loading}
            style={{
              padding: '12px 25px',
              fontSize: '16px',
              fontWeight: '600',
              borderRadius: '8px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
              transition: 'transform 0.2s'
            }}
            onMouseEnter={(e) => !loading && (e.target.style.transform = 'scale(1.05)')}
            onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
          >
            📥 Download CSV
          </button>
          <button
            className="btn btn-danger"
            onClick={() => generateReport('pdf')}
            disabled={loading}
            style={{
              padding: '12px 25px',
              fontSize: '16px',
              fontWeight: '600',
              borderRadius: '8px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
              transition: 'transform 0.2s'
            }}
            onMouseEnter={(e) => !loading && (e.target.style.transform = 'scale(1.05)')}
            onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
          >
            📄 View PDF
          </button>
        </div>
      </div>

      {reportData && (
        <div className="card" style={{
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          border: '1px solid #e9ecef',
          marginTop: '20px'
        }}>
          <div style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            padding: '20px',
            borderRadius: '12px 12px 0 0',
            margin: '-1px -1px 20px -1px'
          }}>
            <h3 style={{ margin: 0, fontSize: '22px', fontWeight: '600' }}>
              {reportType === 'daily' 
                ? `📅 Daily Report - ${date}` 
                : `📊 Monthly Report - ${month}/${year}`}
            </h3>
          </div>
          
          {reportType === 'daily' ? (
            <>
              <p><strong>Total Transactions:</strong> {reportData.count}</p>
              {reportData.transactions && reportData.transactions.length > 0 ? (
                <div style={{ overflowX: 'auto' }}>
                  <table className="table" style={{ 
                    marginTop: '20px',
                    width: '100%',
                    borderCollapse: 'collapse'
                  }}>
                    <thead>
                      <tr style={{ background: '#f8f9fa' }}>
                        <th style={{ padding: '15px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>ID</th>
                        <th style={{ padding: '15px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>Part Name</th>
                        <th style={{ padding: '15px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>User</th>
                        <th style={{ padding: '15px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>Type</th>
                        <th style={{ padding: '15px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>Quantity</th>
                        <th style={{ padding: '15px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>Date</th>
                        <th style={{ padding: '15px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>Notes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reportData.transactions.map((t, index) => (
                        <tr 
                          key={t.transaction_id}
                          style={{
                            background: index % 2 === 0 ? '#ffffff' : '#f8f9fa',
                            transition: 'background 0.2s'
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.background = '#e9ecef'}
                          onMouseLeave={(e) => e.currentTarget.style.background = index % 2 === 0 ? '#ffffff' : '#f8f9fa'}
                        >
                          <td style={{ padding: '15px', fontWeight: '600', color: '#667eea' }}>#{t.transaction_id}</td>
                          <td style={{ padding: '15px', fontWeight: '500' }}>{t.part_name}</td>
                          <td style={{ padding: '15px' }}>{t.username}</td>
                          <td style={{ padding: '15px' }}>
                            <span className={`badge ${
                              t.transaction_type === 'issued' ? 'badge-warning' : 'badge-success'
                            }`} style={{
                              padding: '6px 12px',
                              fontSize: '13px',
                              fontWeight: '600',
                              borderRadius: '20px'
                            }}>
                              {t.transaction_type === 'issued' ? '📤 ' : '📥 '}
                              {t.transaction_type}
                            </span>
                          </td>
                          <td style={{ padding: '15px', fontWeight: '600' }}>{t.quantity}</td>
                          <td style={{ padding: '15px', color: '#666', fontSize: '13px' }}>
                            {new Date(t.transaction_date).toLocaleString()}
                          </td>
                          <td style={{ padding: '15px', color: '#666' }}>{t.notes || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div style={{ padding: '40px', textAlign: 'center', color: '#666' }}>
                  <div style={{ fontSize: '64px', marginBottom: '20px' }}>📋</div>
                  <h3>No transactions found</h3>
                  <p>No transactions were recorded for this date</p>
                </div>
              )}
            </>
          ) : (
            <>
              <div style={{ marginBottom: '20px' }}>
                <p><strong>Total Parts:</strong> {reportData.total_parts}</p>
                <p><strong>Low Stock Items:</strong> {reportData.low_stock_count}</p>
              </div>

              {reportData.low_stock_alerts && reportData.low_stock_alerts.length > 0 && (
                <div style={{ marginBottom: '30px' }}>
                  <h4 style={{ 
                    color: '#dc3545', 
                    marginBottom: '15px',
                    fontSize: '18px',
                    fontWeight: '600'
                  }}>
                    ⚠️ Low Stock Alerts
                  </h4>
                  <div style={{ overflowX: 'auto' }}>
                    <table className="table" style={{ borderCollapse: 'collapse' }}>
                      <thead>
                        <tr style={{ background: '#f8f9fa' }}>
                          <th style={{ padding: '12px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>Part ID</th>
                          <th style={{ padding: '12px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>Name</th>
                          <th style={{ padding: '12px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>Quantity</th>
                          <th style={{ padding: '12px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>Location</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reportData.low_stock_alerts.map((part, index) => (
                          <tr 
                            key={part.part_id}
                            style={{
                              background: index % 2 === 0 ? '#ffffff' : '#f8f9fa'
                            }}
                          >
                            <td style={{ padding: '12px', fontWeight: '600', color: '#667eea' }}>#{part.part_id}</td>
                            <td style={{ padding: '12px' }}>{part.name}</td>
                            <td style={{ padding: '12px' }}>
                              <span className="badge badge-danger" style={{
                                padding: '6px 12px',
                                fontSize: '13px',
                                fontWeight: '600',
                                borderRadius: '20px'
                              }}>
                                {part.quantity}
                              </span>
                            </td>
                            <td style={{ padding: '12px', color: '#666' }}>{part.location || '-'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {reportData.most_used_parts && reportData.most_used_parts.length > 0 && (
                <div style={{ marginBottom: '30px' }}>
                  <h4 style={{ 
                    color: '#28a745', 
                    marginBottom: '15px',
                    fontSize: '18px',
                    fontWeight: '600'
                  }}>
                    🔥 Most Used Parts
                  </h4>
                  <div style={{ overflowX: 'auto' }}>
                    <table className="table" style={{ borderCollapse: 'collapse' }}>
                      <thead>
                        <tr style={{ background: '#f8f9fa' }}>
                          <th style={{ padding: '12px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>Part Name</th>
                          <th style={{ padding: '12px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>Total Issued</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reportData.most_used_parts.map((part, index) => (
                          <tr 
                            key={part.part_name}
                            style={{
                              background: index % 2 === 0 ? '#ffffff' : '#f8f9fa'
                            }}
                          >
                            <td style={{ padding: '12px', fontWeight: '500' }}>{part.part_name}</td>
                            <td style={{ padding: '12px', fontWeight: '600', color: '#28a745' }}>{part.total_issued}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {reportData.summary && reportData.summary.length > 0 && (
                <div>
                  <h4 style={{ 
                    color: '#2d3748', 
                    marginBottom: '15px',
                    fontSize: '18px',
                    fontWeight: '600'
                  }}>
                    📊 Inventory Summary
                  </h4>
                  <div style={{ overflowX: 'auto' }}>
                    <table className="table" style={{ borderCollapse: 'collapse' }}>
                      <thead>
                        <tr style={{ background: '#f8f9fa' }}>
                          <th style={{ padding: '12px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>Part ID</th>
                          <th style={{ padding: '12px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>Part Name</th>
                          <th style={{ padding: '12px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>Total Issued</th>
                          <th style={{ padding: '12px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>Total Returned</th>
                          <th style={{ padding: '12px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>Transactions</th>
                          <th style={{ padding: '12px', fontWeight: '600', borderBottom: '2px solid #dee2e6' }}>Current Stock</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reportData.summary.map((item, index) => (
                          <tr 
                            key={item.part_id}
                            style={{
                              background: index % 2 === 0 ? '#ffffff' : '#f8f9fa',
                              transition: 'background 0.2s'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.background = '#e9ecef'}
                            onMouseLeave={(e) => e.currentTarget.style.background = index % 2 === 0 ? '#ffffff' : '#f8f9fa'}
                          >
                            <td style={{ padding: '12px', fontWeight: '600', color: '#667eea' }}>#{item.part_id}</td>
                            <td style={{ padding: '12px', fontWeight: '500' }}>{item.part_name}</td>
                            <td style={{ padding: '12px', color: '#dc3545', fontWeight: '600' }}>{item.total_issued || 0}</td>
                            <td style={{ padding: '12px', color: '#28a745', fontWeight: '600' }}>{item.total_returned || 0}</td>
                            <td style={{ padding: '12px', color: '#666' }}>{item.transaction_count || 0}</td>
                            <td style={{ padding: '12px' }}>
                              <span className={`badge ${
                                item.current_stock === 0 ? 'badge-danger' :
                                item.current_stock <= 10 ? 'badge-warning' :
                                'badge-success'
                              }`} style={{
                                padding: '6px 12px',
                                fontSize: '13px',
                                fontWeight: '600',
                                borderRadius: '20px'
                              }}>
                                {item.current_stock}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default Reports;

