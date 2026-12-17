import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const AdminCompanies = () => {
  const { token } = useAuth();
  const [companies, setCompanies] = useState([]);
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchCompanies = async (statusFilter) => {
    try {
      setLoading(true);
      setError('');
      const url =
        statusFilter === 'all'
          ? 'http://localhost:5000/api/admin/companies'
          : `http://localhost:5000/api/admin/companies?status=${statusFilter}`;

      const res = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCompanies(res.data.companies);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load companies.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies(filter);
  }, [filter]);

  const handleStatusChange = async (companyId, newStatus) => {
    try {
      await axios.patch(
        `http://localhost:5000/api/admin/companies/${companyId}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Update list in state without reloading the page
      setCompanies((prev) =>
        prev.map((c) => (c.id === companyId ? { ...c, status: newStatus } : c))
      );
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status.');
    }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>Admin Panel — Company Approvals</h2>

      {/* Filter buttons */}
      <div style={styles.tabs}>
        {['all', 'pending', 'approved', 'rejected'].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            style={filter === tab ? styles.activeTab : styles.tab}
          >
            {tab.toUpperCase()}
          </button>
        ))}
      </div>

      {error && <p style={styles.error}>{error}</p>}

      {loading ? (
        <p>Loading companies...</p>
      ) : companies.length === 0 ? (
        <p>No companies found for this filter.</p>
      ) : (
        <table style={styles.table}>
          <thead>
            <tr style={styles.theadRow}>
              <th style={styles.th}>Company</th>
              <th style={styles.th}>Country</th>
              <th style={styles.th}>Recruiter</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {companies.map((company) => (
              <tr key={company.id} style={styles.tr}>
                <td style={styles.td}>{company.name}</td>
                <td style={styles.td}>{company.country}</td>
                <td style={styles.td}>
                  {company.recruiter_name} ({company.recruiter_email})
                </td>
                <td style={styles.td}>
                  <span style={styles.badge(company.status)}>
                    {company.status}
                  </span>
                </td>
                <td style={styles.td}>
                  <button
                    onClick={() => handleStatusChange(company.id, 'approved')}
                    disabled={company.status === 'approved'}
                    style={styles.approveBtn}
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleStatusChange(company.id, 'rejected')}
                    disabled={company.status === 'rejected'}
                    style={styles.rejectBtn}
                  >
                    Reject
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

const styles = {
  container: { maxWidth: '960px', margin: '32px auto', padding: '0 16px' },
  heading: { marginBottom: '16px', color: '#1e293b' },
  tabs: { display: 'flex', gap: '8px', marginBottom: '18px' },
  tab: {
    padding: '8px 14px',
    border: '1px solid #cbd5e1',
    backgroundColor: '#f8fafc',
    borderRadius: '6px',
    cursor: 'pointer',
  },
  activeTab: {
    padding: '8px 14px',
    border: '1px solid #2563eb',
    backgroundColor: '#2563eb',
    color: '#ffffff',
    borderRadius: '6px',
    cursor: 'pointer',
  },
  table: { width: '100%', borderCollapse: 'collapse', backgroundColor: '#ffffff' },
  theadRow: { backgroundColor: '#f1f5f9', textAlign: 'left' },
  th: { padding: '12px', borderBottom: '2px solid #cbd5e1', fontSize: '14px' },
  tr: { borderBottom: '1px solid #e2e8f0' },
  td: { padding: '12px', fontSize: '14px' },
  badge: (status) => ({
    padding: '4px 10px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: '600',
    backgroundColor:
      status === 'approved' ? '#dcfce7' : status === 'rejected' ? '#fee2e2' : '#fef9c3',
    color:
      status === 'approved' ? '#166534' : status === 'rejected' ? '#b91c1c' : '#854d0e',
  }),
  approveBtn: {
    marginRight: '8px',
    padding: '6px 12px',
    backgroundColor: '#16a34a',
    color: '#ffffff',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
  },
  rejectBtn: {
    padding: '6px 12px',
    backgroundColor: '#dc2626',
    color: '#ffffff',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
  },
  error: { color: '#b91c1c', marginBottom: '12px' },
};

export default AdminCompanies;