import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const MyJobs = () => {
  const { token } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadJobs = async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://127.0.0.1:5000/api/jobs/my', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setJobs(res.data.jobs);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load your jobs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, [token]);

  const handleDelete = async (jobId) => {
    if (!window.confirm('Are you sure you want to delete this job?')) return;
    try {
      await axios.delete(`http://127.0.0.1:5000/api/jobs/${jobId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setJobs((prev) => prev.filter((j) => j.id !== jobId));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete job.');
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={{ color: '#1e293b' }}>My Posted Jobs & Internships</h2>
        <Link to="/post-job" style={styles.newBtn}>+ Post New Job</Link>
      </div>

      {error && <p style={styles.error}>{error}</p>}

      {loading ? (
        <p>Loading your jobs...</p>
      ) : jobs.length === 0 ? (
        <p>You have not posted any jobs yet.</p>
      ) : (
        <table style={styles.table}>
          <thead>
            <tr style={styles.theadRow}>
              <th style={styles.th}>Title</th>
              <th style={styles.th}>Type</th>
              <th style={styles.th}>City</th>
              <th style={styles.th}>Deadline</th>
              <th style={styles.th}>Applicants</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id} style={styles.tr}>
                <td style={styles.td}>
                  <strong>{job.title}</strong>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>{job.skills || 'No skills listed'}</div>
                </td>
                <td style={styles.td}>{job.type}</td>
                <td style={styles.td}>{job.city}</td>
                <td style={styles.td}>{job.deadline?.slice(0, 10)}</td>
                <td style={styles.td}>
                  <Link to={`/applicants?jobId=${job.id}`} style={styles.link}>
                    {job.applicant_count} applicant(s)
                  </Link>
                </td>
                <td style={styles.td}>
                  <Link to={`/edit-job/${job.id}`} style={styles.editBtn}>Edit</Link>
                  <button onClick={() => handleDelete(job.id)} style={styles.deleteBtn}>Delete</button>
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
  container: { maxWidth: '980px', margin: '32px auto', padding: '0 16px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' },
  newBtn: {
    backgroundColor: '#2563eb',
    color: '#ffffff',
    padding: '8px 14px',
    borderRadius: '6px',
    textDecoration: 'none',
    fontSize: '14px',
  },
  table: { width: '100%', borderCollapse: 'collapse', backgroundColor: '#ffffff' },
  theadRow: { backgroundColor: '#f1f5f9', textAlign: 'left' },
  th: { padding: '12px', borderBottom: '2px solid #cbd5e1', fontSize: '14px' },
  tr: { borderBottom: '1px solid #e2e8f0' },
  td: { padding: '12px', fontSize: '14px' },
  link: { color: '#2563eb', textDecoration: 'none', fontWeight: '600' },
  editBtn: {
    marginRight: '8px',
    padding: '5px 10px',
    backgroundColor: '#0284c7',
    color: '#ffffff',
    borderRadius: '5px',
    textDecoration: 'none',
    fontSize: '13px',
  },
  deleteBtn: {
    padding: '5px 10px',
    backgroundColor: '#dc2626',
    color: '#ffffff',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
    fontSize: '13px',
  },
  error: { color: '#b91c1c', marginBottom: '12px' },
};

export default MyJobs;