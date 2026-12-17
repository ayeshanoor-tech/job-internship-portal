import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div style={{ textAlign: 'center', marginTop: '80px' }}>
      <h1 style={{ fontSize: '42px', color: '#1e293b' }}>404 - Page Not Found</h1>
      <p style={{ margin: '12px 0', color: '#475569' }}>
        The page you are looking for does not exist.
      </p>
      <Link to="/jobs" style={{ color: '#2563eb', fontWeight: '600' }}>
        Go back to Jobs
      </Link>
    </div>
  );
};

export default NotFound;