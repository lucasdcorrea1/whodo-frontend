import { createBrowserRouter, createRoutesFromElements, Route } from 'react-router-dom';
import PrivateRoute from './PrivateRoute';
import LoginPage from 'pages/authentication/login';
import IndexDefault from 'pages/index';
import { ProtectedRoutes } from './ProtectedRoutes';
import CalendarDefault from 'pages/calendar';
import CheckoutPage from 'pages/checkout';
import ProtectedLayout from 'layout/ProtectedLayout';
import PublicLayout from 'layout/PublicLayout';
import RegisterPage from 'pages/authentication/register';
import PlansPage from 'pages/planos';
import EcommPage from 'pages/ecomm';
import EcommProductsPage from 'pages/ecomm/products/';
import EcommCollectionsPage from 'pages/ecomm/collections/';
import DentistsPage from 'pages/dentists';
import DentistsAboutPage from 'pages/dentists/about';

const router = createBrowserRouter(
  createRoutesFromElements(
    <>
      <Route path="/" element={<IndexDefault />} />
      <Route element={<PublicLayout />}>
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/planos" element={<PlansPage />} />
        <Route path="/dentistas" element={<DentistsPage />} />
        <Route path="/dentistas/sobre" element={<DentistsAboutPage />} />
        <Route path="/ecomm" element={<EcommPage />} />
        <Route path="/ecomm/colecoes" element={<EcommCollectionsPage />} />
        <Route path="/ecomm/produtos" element={<EcommProductsPage />} />
      </Route>
      <Route path="/console" element={<PrivateRoute />}>
        <Route element={<ProtectedLayout />}>
          <Route index element={<CalendarDefault />} />
          <Route path="*" element={<ProtectedRoutes />} />
        </Route>
      </Route>
    </>
  ),
  { 
    basename: import.meta.env.VITE_APP_BASE_NAME 
  }
);

export default router;
