import { useState } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';

const MyReports = () => {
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
        // Fetch PDF with authentication and open in new tab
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
      <h2>My Reports</h2>
      
      <div className="card" style={{ marginBottom: '20px' }}>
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

        <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
          <button
            className="btn btn-success"
            onClick={() => generateReport('json')}
            disabled={loading}
          >
            View Report
          </button>
          <button
            className="btn btn-success"
            onClick={() => generateReport('csv')}
            disabled={loading}
          >
            Download CSV
          </button>
          <button
            className="btn btn-success"
            onClick={() => generateReport('pdf')}
            disabled={loading}
          >
            View PDF
          </button>
        </div>
      </div>

      {reportData && (
        <div className="card">
          <h3>
            {reportType === 'daily' 
              ? `My Daily Report - ${date}` 
              : `My Monthly Report - ${month}/${year}`}
          </h3>
          
          {reportType === 'daily' ? (
            <>
              <p><strong>Total Transactions:</strong> {reportData.count}</p>
              {reportData.transactions && reportData.transactions.length > 0 ? (
                <table className="table" style={{ marginTop: '20px' }}>
                  <thead>
                    <tr>
                      <th>Transaction ID</th>
                      <th>Part Name</th>
                      <th>Type</th>
                      <th>Quantity</th>
                      <th>Date</th>
                      <th>Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportData.transactions.map(t => (
                      <tr key={t.transaction_id}>
                        <td>{t.transaction_id}</td>
                        <td>{t.part_name}</td>
                        <td>
                          <span className={`badge ${
                            t.transaction_type === 'issued' ? 'badge-warning' : 'badge-success'
                          }`}>
                            {t.transaction_type}
                          </span>
                        </td>
                        <td>{t.quantity}</td>
                        <td>{new Date(t.transaction_date).toLocaleString()}</td>
                        <td>{t.notes || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p style={{ padding: '20px', textAlign: 'center', color: '#666' }}>
                  No transactions found for this date
                </p>
              )}
            </>
          ) : (
            <>
              {reportData.summary && reportData.summary.length > 0 ? (
                <table className="table" style={{ marginTop: '20px' }}>
                  <thead>
                    <tr>
                      <th>Part ID</th>
                      <th>Part Name</th>
                      <th>Total Issued</th>
                      <th>Total Returned</th>
                      <th>Transaction Count</th>
                      <th>Current Stock</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportData.summary.map(item => (
                      <tr key={item.part_id}>
                        <td>{item.part_id}</td>
                        <td>{item.part_name}</td>
                        <td>{item.total_issued || 0}</td>
                        <td>{item.total_returned || 0}</td>
                        <td>{item.transaction_count || 0}</td>
                        <td>
                          <span className={`badge ${
                            item.current_stock === 0 ? 'badge-danger' :
                            item.current_stock <= 10 ? 'badge-warning' :
                            'badge-success'
                          }`}>
                            {item.current_stock}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p style={{ padding: '20px', textAlign: 'center', color: '#666' }}>
                  No data found for this period
                </p>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default MyReports;

