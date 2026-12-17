import { Link } from 'react-router-dom';

const Unauthorized = () => {
  return (
    <div style={{ textAlign: 'center', marginTop: '80px' }}>
      <h1 style={{ fontSize: '42px', color: '#dc2626' }}>403 - Unauthorized</h1>
      <p style={{ margin: '12px 0', color: '#475569' }}>
        You do not have permission to access this page.
      </p>
      <Link to="/jobs" style={{ color: '#2563eb', fontWeight: '600' }}>
        Go back to Jobs
      </Link>
    </div>
  );
};

export default Unauthorized;