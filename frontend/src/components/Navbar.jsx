import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav style={styles.nav}>
      <div style={styles.brand}>
        <Link to="/" style={styles.brandLink}>Job & Internship Portal</Link>
      </div>

      <div style={styles.links}>
        <Link to="/jobs" style={styles.link}>Jobs</Link>

        {/* Job Seeker links */}
        {user?.role === 'job_seeker' && (
          <>
            <Link to="/profile" style={styles.link}>My Profile & CV</Link>
            <Link to="/my-applications" style={styles.link}>My Applications</Link>
          </>
        )}

        {/* Recruiter links */}
        {user?.role === 'recruiter' && (
          <>
            <Link to="/company" style={styles.link}>Company</Link>
            <Link to="/post-job" style={styles.link}>Post Job</Link>
            <Link to="/my-jobs" style={styles.link}>My Jobs</Link>
            <Link to="/applicants" style={styles.link}>Applicants</Link>
          </>
        )}
        
        {/* Admin links */}
        {user?.role === 'admin' && (
          <Link to="/admin/companies" style={styles.link}>Approve Companies</Link>
        )}

        {/* Auth buttons */}
        {!user ? (
          <>
            <Link to="/login" style={styles.link}>Login</Link>
            <Link to="/register" style={styles.registerBtn}>Register</Link>
          </>
        ) : (
          <div style={styles.userBox}>
            <span style={styles.userBadge}>
              {user.name} ({user.role})
            </span>
            <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
          </div>
        )}
      </div>
    </nav>
  );
};

const styles = {
  nav: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 24px',
    backgroundColor: '#1e293b',
    color: '#ffffff',
  },
  brand: { fontSize: '18px', fontWeight: 'bold' },
  brandLink: { color: '#ffffff', textDecoration: 'none' },
  links: { display: 'flex', alignItems: 'center', gap: '16px' },
  link: { color: '#e2e8f0', textDecoration: 'none', fontSize: '14px' },
  registerBtn: {
    backgroundColor: '#2563eb',
    color: '#ffffff',
    padding: '6px 12px',
    borderRadius: '6px',
    textDecoration: 'none',
    fontSize: '14px',
  },
  userBox: { display: 'flex', alignItems: 'center', gap: '10px' },
  userBadge: { fontSize: '13px', color: '#93c5fd' },
  logoutBtn: {
    backgroundColor: '#dc2626',
    color: '#ffffff',
    border: 'none',
    padding: '6px 12px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '13px',
  },
};

export default Navbar;
