import {
  createBrowserRouter,
  createRoutesFromElements,
  Route
} from 'react-router-dom';

import PrivateRoute from './PrivateRoute';
import DashboardDefault from 'pages/calendar';
import OrdersDefault from 'pages/orders';
import ProductsDefault from 'pages/products';
import StockGroupDefault from 'pages/stock_group';

import LoginPage from 'pages/authentication/login';
import IndexRedirect from './IndexRedirect';
import CustomerDefault from 'pages/customers';
import BrillifyDefault from 'pages/brillify';
import CompaniesDefault from 'pages/companies';
import UsersDefault from 'pages/users';
import CalendarDefault from 'pages/calendar';
import KanbanDefault from 'pages/kanban';
import IndexDefault from 'pages/index';
import TrackingCalendar from 'pages/tracking-calendar';
import TaskListPage from 'pages/task-list';
import PurchaseOrder from 'pages/PurchaseOrder';


const router = createBrowserRouter(
  createRoutesFromElements(
    <Route path="/">
      <Route index element={<IndexDefault />} />
      {/* <Route index element={<IndexRedirect />} /> */}

      <Route path="/console" element={<PrivateRoute />}>
        <Route path="calendar" element={<CalendarDefault />} />
        <Route path="kanban" element={<KanbanDefault />} />
        <Route path="tracking-calendar" element={<TrackingCalendar />} />
        <Route path="task-list" element={<TaskListPage />} />
        <Route path="stock" element={<StockGroupDefault />} />
        <Route path="orders" element={<OrdersDefault />} />
        <Route path="products" element={<ProductsDefault />} />
        <Route path="customers" element={<CustomerDefault />} />
        <Route path="brillify" element={<BrillifyDefault />} />
        <Route path="PurchaseOrder" element={<PurchaseOrder />} />

        <Route path="companies" element={<CompaniesDefault />} />
        {/* <Route path="sectors" element={<SectorsDefault />} /> */}

        <Route path="users" element={<UsersDefault />} />
      </Route>
      <Route path="login" element={<LoginPage />} />
      <Route path="*" element={<h1>Página não encontrada</h1>} />
    </Route>
  )
);

export default router;
