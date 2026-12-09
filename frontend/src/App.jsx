import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import Layout from './components/Layout.jsx';
import Auth from './pages/Auth.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Questions from './pages/Questions.jsx';
import Exams from './pages/Exams.jsx';
import Materials from './pages/Materials.jsx';
import Users from './pages/Users.jsx';
import TakeExam from './pages/TakeExam.jsx';

function Guard({ admin, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (admin && user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
}
export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Auth mode="login" />} />
      <Route path="/signup" element={<Auth mode="signup" />} />
      <Route element={<Guard><Layout /></Guard>}>
        <Route index element={<Dashboard />} />
        <Route path="exams" element={<Exams />} />
        <Route path="materials" element={<Materials />} />
        <Route path="questions" element={<Guard admin><Questions /></Guard>} />
        <Route path="users" element={<Guard admin><Users /></Guard>} />
      </Route>
      <Route path="/exam/:id" element={<Guard><TakeExam /></Guard>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
