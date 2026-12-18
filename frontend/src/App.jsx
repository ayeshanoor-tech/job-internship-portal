import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminCompanies from './pages/AdminCompanies';
import CompanyForm from './pages/CompanyForm';
import PostJob from './pages/PostJob';
import MyJobs from './pages/MyJobs';
import Unauthorized from './pages/Unauthorized';
import NotFound from './pages/NotFound';

const Placeholder = ({ title }) => (
  <div style={{ textAlign: 'center', marginTop: '60px' }}>
    <h2>{title}</h2>
    <p style={{ color: '#64748b' }}>Next module will be connected here.</p>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Navigate to="/jobs" replace />} />
          <Route path="/jobs" element={<Placeholder title="Jobs Listing Page" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* Job Seeker protected routes */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute allowedRoles={['job_seeker']}>
                <Placeholder title="Job Seeker: My Profile & CV" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-applications"
            element={
              <ProtectedRoute allowedRoles={['job_seeker']}>
                <Placeholder title="Job Seeker: My Applications & Saved Jobs" />
              </ProtectedRoute>
            }
          />

          {/* Recruiter protected routes */}
          <Route
            path="/company"
            element={
              <ProtectedRoute allowedRoles={['recruiter']}>
                <CompanyForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/post-job"
            element={
              <ProtectedRoute allowedRoles={['recruiter']}>
                <PostJob />
              </ProtectedRoute>
            }
          />
          <Route
            path="/edit-job/:id"
            element={
              <ProtectedRoute allowedRoles={['recruiter']}>
                <PostJob />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-jobs"
            element={
              <ProtectedRoute allowedRoles={['recruiter']}>
                <MyJobs />
              </ProtectedRoute>
            }
          />
          <Route
            path="/applicants"
            element={
              <ProtectedRoute allowedRoles={['recruiter']}>
                <Placeholder title="Recruiter: Applicants" />
              </ProtectedRoute>
            }
          />

          {/* Admin protected route */}
          <Route
            path="/admin/companies"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminCompanies />
              </ProtectedRoute>
            }
          />

          {/* 404 Not Found */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
