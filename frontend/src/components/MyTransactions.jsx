import { useState, useEffect } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';

const MyTransactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const response = await api.get('/transactions');
      setTransactions(response.data);
    } catch (error) {
      toast.error('Failed to fetch transactions');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading transactions...</div>;

  return (
    <div>
      <h2>My Transactions</h2>
      <div className="card">
        {transactions.length === 0 ? (
          <p style={{ textAlign: 'center', padding: '20px', color: '#666' }}>
            No transactions found
          </p>
        ) : (
          <table className="table">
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
              {transactions.map(transaction => (
                <tr key={transaction.transaction_id}>
                  <td>{transaction.transaction_id}</td>
                  <td>{transaction.part_name}</td>
                  <td>
                    <span className={`badge ${
                      transaction.transaction_type === 'issued' ? 'badge-warning' : 'badge-success'
                    }`}>
                      {transaction.transaction_type}
                    </span>
                  </td>
                  <td>{transaction.quantity}</td>
                  <td>{new Date(transaction.transaction_date).toLocaleString()}</td>
                  <td>{transaction.notes || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default MyTransactions;

