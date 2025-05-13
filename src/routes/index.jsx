import { createBrowserRouter, createRoutesFromElements, Route } from 'react-router-dom';
import PrivateRoute from './PrivateRoute';
import LoginPage from 'pages/authentication/login';
import IndexDefault from 'pages/index';
import TrackingCalendar from 'pages/tracking-calendar';
import TaskListPage from 'pages/task-list';
import PurchaseOrder from 'pages/PurchaseOrder';

import { ProtectedRoutes } from './ProtectedRoutes';
import CalendarDefault from 'pages/calendar';

const router = createBrowserRouter(
  createRoutesFromElements(
    <>
      <Route path="/" element={<IndexDefault />} />
      <Route path="/login" element={<LoginPage />} />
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
