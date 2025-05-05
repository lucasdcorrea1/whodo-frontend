import { createBrowserRouter, createRoutesFromElements, Route } from 'react-router-dom';
import PrivateRoute from './PrivateRoute';
import LoginPage from 'pages/authentication/login';
import IndexDefault from 'pages/index';
import { ProtectedRoutes } from './ProtectedRoutes';
import CalendarDefault from 'pages/calendar';

const router = createBrowserRouter(
  createRoutesFromElements(
    <>
      <Route path="/" element={<IndexDefault />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/console" element={<PrivateRoute />}>
        <Route index element={<CalendarDefault />} />
        <Route path="*" element={<ProtectedRoutes />} />
      </Route>
    </>
  ),
  { 
    basename: import.meta.env.VITE_APP_BASE_NAME 
  }
);

export default router;
