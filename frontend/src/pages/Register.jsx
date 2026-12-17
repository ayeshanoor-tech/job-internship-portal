import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('job_seeker');
  const [companyName, setCompanyName] = useState('');
  const [country, setCountry] = useState('Pakistan');
  const [countries, setCountries] = useState(['Pakistan', 'United States', 'United Kingdom', 'UAE']);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // Fetch countries from REST Countries third-party API
  useEffect(() => {
    axios
      .get('https://restcountries.com/v3.1/all?fields=name')
      .then((res) => {
        const list = res.data
          .map((c) => c.name.common)
          .sort((a, b) => a.localeCompare(b));
        setCountries(list);
      })
      .catch(() => {
        // Keep fallback list if offline
      });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (role === 'recruiter' && !companyName.trim()) {
      setError('Company name is required for recruiters.');
      return;
    }

    try {
      setLoading(true);
      await axios.post('http://localhost:5000/api/auth/register', {
        name,
        email,
        password,
        role,
        companyName: role === 'recruiter' ? companyName : undefined,
        country: role === 'recruiter' ? country : undefined,
      });

      setSuccess('Account created! Redirecting to login...');
      setTimeout(() => navigate('/login'), 1200);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <form onSubmit={handleSubmit} style={styles.card}>
        <h2 style={styles.title}>Create Account</h2>

        {error && <p style={styles.error}>{error}</p>}
        {success && <p style={styles.success}>{success}</p>}

        <label style={styles.label}>Full Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ayesha Noor"
          style={styles.input}
          required
        />

        <label style={styles.label}>Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          style={styles.input}
          required
        />

        <label style={styles.label}>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Minimum 6 characters"
          style={styles.input}
          required
        />

        <label style={styles.label}>Register As</label>
        <select value={role} onChange={(e) => setRole(e.target.value)} style={styles.input}>
          <option value="job_seeker">Job Seeker</option>
          <option value="recruiter">Recruiter</option>
        </select>

        {role === 'recruiter' && (
          <>
            <label style={styles.label}>Company Name</label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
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
          </>
        )}

        <button type="submit" disabled={loading} style={styles.button}>
          {loading ? 'Creating Account...' : 'Register'}
        </button>

        <p style={styles.footerText}>
          Already have an account? <Link to="/login">Login here</Link>
        </p>
      </form>
    </div>
  );
};

const styles = {
  container: { display: 'flex', justifyContent: 'center', marginTop: '40px' },
  card: {
    width: '380px',
    padding: '28px',
    border: '1px solid #cbd5e1',
    borderRadius: '10px',
    backgroundColor: '#ffffff',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
  },
  title: { marginBottom: '16px', textAlign: 'center', color: '#1e293b' },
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
  error: {
    backgroundColor: '#fee2e2',
    color: '#b91c1c',
    padding: '8px 12px',
    borderRadius: '6px',
    marginBottom: '14px',
    fontSize: '13px',
  },
  success: {
    backgroundColor: '#dcfce7',
    color: '#166534',
    padding: '8px 12px',
    borderRadius: '6px',
    marginBottom: '14px',
    fontSize: '13px',
  },
  footerText: { marginTop: '14px', textAlign: 'center', fontSize: '13px' },
};

export default Register;