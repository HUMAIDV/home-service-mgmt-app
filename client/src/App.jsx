import { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';

import useAuthStore from './store/authStore';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ProtectedRoute from './routes/ProtectedRoute';
import PublicRoute from './routes/PublicRoute';
import Home from './pages/Home';
import Services from './pages/Services';
import ServiceDetails from './pages/ServiceDetails';
import './App.css'
import CreateService from './components/common/CreateService';
import EditService from './components/common/EditService';
import CreateBooking from './components/common/CreateBooking';
import EditBooking from './components/common/EditBooking';
import EditSchedule from './components/common/EditSchedule';
import Bookings from './pages/Customer/Bookings';
import Schedules from './pages/Customer/Schedules';
import AcceptedRequests from './pages/Partner/AcceptedRequests';
import PendingRequests from './pages/Partner/PendingRequests';
import Profile from './pages/Profile';
import Dashboard from './pages/Dashboard/Dashboard';
import SocketConnection from './components/common/SocketConnection';
import AdminLayout from './components/layout/AdminLayout';
import AllServices from './pages/Dashboard/AllServices';
import AllBookings from './pages/Dashboard/AllBookings';
import AllSchedules from './pages/Dashboard/AllSchedules';
import AllPartners from './pages/Dashboard/AllPartners';
import AllCustomers from './pages/Dashboard/AllCustomers';
import CreateFeedback from './components/common/CreateFeedback';
import EditFeedback from './components/common/EditFeedback';
import AllFeedbacks from './pages/Dashboard/AllFeedbacks';
import MainLayout from './components/layout/MainLayout';
import Loader from './components/common/Loader';
import SuccessPage from './components/common/SuccessPage';

function App() {
  const checkAuth = useAuthStore((state) => state.checkAuth);
  const loading = useAuthStore((state) => state.loading);
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
      checkAuth();
  }, []);

  if (loading) {
    return (<Loader />);
  }

  return (
    <>
      <SocketConnection />
      <Routes>
        {/* Add verify partner & Add completed at on mark as complete */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}
        {/* Fix form error display */}

        {/* Public routes */}
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        <Route element={<MainLayout />}>
          {/* Default routes */}
          <Route path="*" element={<Navigate to="/" replace />} />
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Services user={user} />} />
          <Route path="/services/:id" element={<ServiceDetails user={user} />} />

          <Route element={<ProtectedRoute allowedRoles={['customer', 'partner', 'admin']} />}>
            <Route path="/profile" element={<Profile />} />
          </Route>

          {/* Customer routes */}
          <Route element={<ProtectedRoute allowedRoles={['customer']} />}>
            <Route
              path="/bookings"
              element={<Bookings />}
            />
            <Route
              path="/schedules"
              element={<Schedules />}
            />
            <Route
              path="/services/:id/book"
              element={<CreateBooking />}
            />
            <Route
              path="/bookings/:id/edit"
              element={<EditBooking />}
            />
            <Route
              path="/schedules/:id/edit"
              element={<EditSchedule />}
            />
            <Route
              path="/bookings/:id/create-feedback"
              element={<CreateFeedback />}
            />
            <Route
              path="/bookings/edit-feedback/:id"
              element={<EditFeedback />}
            />
            <Route
              path="/bookings/success"
              element={<SuccessPage />}
            />
          </Route>

          {/* Partner routes */}
          <Route element={<ProtectedRoute allowedRoles={['partner']} />}>
            <Route
              path="/pending-requests"
              element={<PendingRequests />}
            />
            <Route
              path="/accepted-requests"
              element={<AcceptedRequests />}
            />
          </Route>
        </Route>

        {/* Admin routes */}
        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route element={<AdminLayout />}>
            <Route
              path="/dashboard"
              element={<Dashboard />}
            />
            <Route
              path="/dashboard/services"
              element={<AllServices />}
            />
            <Route
              path="/dashboard/services/create"
              element={<CreateService />}
            />
            <Route
              path="/dashboard/services/:id/edit"
              element={<EditService />}
            />
            <Route
              path="/dashboard/bookings"
              element={<AllBookings />}
            />
            <Route
              path="/dashboard/schedules"
              element={<AllSchedules />}
            />
            <Route
              path="/dashboard/customers"
              element={<AllCustomers />}
            />
            <Route
              path="/dashboard/partners"
              element={<AllPartners />}
            />
            <Route
              path="/dashboard/feedbacks"
              element={<AllFeedbacks />}
            />
          </Route>
        </Route>

      </Routes>
    </>
  );
}

export default App;