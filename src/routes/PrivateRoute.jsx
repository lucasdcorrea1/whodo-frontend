import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from 'contexts/auth-reducer/auth';
import DashboardLayout from 'layout/Dashboard';

const PrivateRoute = ({ children }) => {
  const { state } = useAuth();

  return state.isLoggedIn ? (
    <DashboardLayout>
      {children || <Outlet />}
    </DashboardLayout>
  ) : (
    <Navigate to="/login" replace />
  );
};

export default PrivateRoute;
