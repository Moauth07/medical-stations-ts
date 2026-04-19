import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { EventProvider } from './contexts/EventContext';
import { Login } from './pages/Login';
import { MainLayout } from './layouts/MainLayout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { PublicRegister } from './pages/PublicRegister';
import { Stage } from './pages/Stage';
import { Admin } from './pages/Admin';
import { Dashboard } from './pages/Dashboard';

function App() {
  return (
    <AuthProvider>
      <EventProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<PublicRegister />} />

            <Route path="/" element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }>
              <Route index element={<Dashboard />} />
              <Route path="admin" element={<Admin />} />
              <Route path="stage/:id" element={<Stage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          
          <div className="fixed bottom-2 left-0 right-0 text-center pointer-events-none z-50">
            <p className="text-gray-500 text-xs font-medium opacity-70">
              صنع بواسطة Moauth Alhayni
            </p>
          </div>
        </Router>
      </EventProvider>
    </AuthProvider>
  );
}

export default App;
