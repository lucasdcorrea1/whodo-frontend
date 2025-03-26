import {
  createBrowserRouter,
  createRoutesFromElements,
  Route
} from 'react-router-dom';

import PrivateRoute from './PrivateRoute';
import DashboardDefault from 'pages/dashboard';
import OrdersDefault from 'pages/orders';
import ProductsDefault from 'pages/products';
import StockGroupDefault from 'pages/stock_group';

import LoginPage from 'pages/authentication/login';
import IndexRedirect from './IndexRedirect';
import CustomerDefault from 'pages/customers';
import BrillifyDefault from 'pages/brillify';
import CompaniesDefault from 'pages/companies';
import UsersDefault from 'pages/users';

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route path="/">
      <Route index element={<IndexRedirect />} />

      <Route element={<PrivateRoute />}>
        <Route path="dashboard" element={<DashboardDefault />} />
        <Route path="stock" element={<StockGroupDefault />} />
        <Route path="orders" element={<OrdersDefault />} />
        <Route path="products" element={<ProductsDefault />} />
        <Route path="customers" element={<CustomerDefault />} />
        <Route path="brillify" element={<BrillifyDefault />} />
        <Route path="companies" element={<CompaniesDefault />} />
        <Route path="users" element={<UsersDefault />} />
      </Route>
      <Route path="login" element={<LoginPage />} />
      <Route path="*" element={<h1>Página não encontrada</h1>} />
    </Route>
  )
);

export default router;
