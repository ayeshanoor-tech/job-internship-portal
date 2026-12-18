import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const CompanyForm = () => {
  const { token } = useAuth();
  const [name, setName] = useState('');
  const [country, setCountry] = useState('Pakistan');
  const [website, setWebsite] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState(null);
  const [countries, setCountries] = useState(['Pakistan', 'United States', 'United Kingdom', 'UAE']);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    // Load countries from REST Countries API
    axios
      .get('https://restcountries.com/v3.1/all?fields=name')
      .then((res) => {
        const list = res.data.map((c) => c.name.common).sort((a, b) => a.localeCompare(b));
        setCountries(list);
      })
      .catch(() => {});

    // Load logged-in recruiter's company if it exists
    axios
      .get('http://127.0.0.1:5000/api/companies/my', {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        if (res.data.company) {
          const c = res.data.company;
          setName(c.name || '');
          setCountry(c.country || 'Pakistan');
          setWebsite(c.website || '');
          setDescription(c.description || '');
          setStatus(c.status);
        }
      })
      .catch(() => setError('Failed to load company profile.'))
      .finally(() => setLoading(false));
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    if (!name.trim() || !country.trim()) {
      setError('Company name and country are required.');
      return;
    }

    try {
      setSaving(true);
      const res = await axios.post(
        'http://127.0.0.1:5000/api/companies',
        { name, country, website, description },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage(res.data.message);
      if (!status) setStatus('pending');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save company profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p style={{ textAlign: 'center', marginTop: '40px' }}>Loading company profile...</p>;
  }

  return (
    <div style={styles.container}>
      <form onSubmit={handleSubmit} style={styles.card}>
        <h2 style={styles.title}>Company Profile</h2>

        {status && (
          <p style={styles.statusBox(status)}>
            Approval Status: <strong>{status.toUpperCase()}</strong>
          </p>
        )}

        {message && <p style={styles.success}>{message}</p>}
        {error && <p style={styles.error}>{error}</p>}

        <label style={styles.label}>Company Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="TechSoft Pvt Ltd"
          style={styles.input}
          required
        />

        <label style={styles.label}>Country</label>
        <select value={country} onChange={(e) => setCountry(e.target.value)} style={styles.input}>
          {countries.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <label style={styles.label}>Website (optional)</label>
        <input
          type="url"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          placeholder="https://example.com"
          style={styles.input}
        />

        <label style={styles.label}>Description (optional)</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Tell job seekers about your company..."
          rows={4}
          style={styles.input}
        />

        <button type="submit" disabled={saving} style={styles.button}>
          {saving ? 'Saving...' : status ? 'Update Company' : 'Create Company'}
        </button>
      </form>
    </div>
  );
};

const styles = {
  container: { display: 'flex', justifyContent: 'center', margin: '40px 16px' },
  card: {
    width: '100%',
    maxWidth: '480px',
    padding: '28px',
    border: '1px solid #cbd5e1',
    borderRadius: '10px',
    backgroundColor: '#ffffff',
  },
  title: { marginBottom: '14px', color: '#1e293b', textAlign: 'center' },
  statusBox: (status) => ({
    padding: '8px 12px',
    borderRadius: '6px',
    marginBottom: '14px',
    fontSize: '13px',
    backgroundColor: status === 'approved' ? '#dcfce7' : status === 'rejected' ? '#fee2e2' : '#fef9c3',
    color: status === 'approved' ? '#166534' : status === 'rejected' ? '#b91c1c' : '#854d0e',
  }),
  label: { display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '600' },
  input: {
    width: '100%',
    padding: '10px',
    marginBottom: '14px',
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    boxSizing: 'border-box',
  },
  button: {
    width: '100%',
    padding: '10px',
    backgroundColor: '#2563eb',
    color: '#ffffff',
    border: 'none',
    borderRadius: '6px',
    fontSize: '15px',
    cursor: 'pointer',
  },
  success: {
    backgroundColor: '#dcfce7',
    color: '#166534',
    padding: '8px 12px',
    borderRadius: '6px',
    marginBottom: '14px',
    fontSize: '13px',
  },
  error: {
    backgroundColor: '#fee2e2',
    color: '#b91c1c',
    padding: '8px 12px',
    borderRadius: '6px',
    marginBottom: '14px',
    fontSize: '13px',
  },
};

export default CompanyForm;