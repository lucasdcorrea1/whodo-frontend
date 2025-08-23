import React from 'react';
import { Outlet, useRoutes } from 'react-router-dom';
import { useMenu } from 'contexts/menu/MenuContext';
import Loader from 'components/Loader';
import DashboardDefault from 'pages/calendar';
import OrdersDefault from 'pages/orders';
import ProductsDefault from 'pages/products';
import StockGroupDefault from 'pages/stock_group';
import CustomerDefault from 'pages/customers';
import BrillifyDefault from 'pages/brillify';
import CompaniesDefault from 'pages/companies';
import UsersDefault from 'pages/users';
import CalendarDefault from 'pages/calendar';
import KanbanDefault from 'pages/kanban';
import KanbanStatusPage from 'pages/kanban-status';
import WorkspacesPage from 'pages/workspaces';
import TrackingCalendar from 'pages/tracking-calendar';
import TaskListPage from 'pages/task-list';
import PurchaseOrder from 'pages/PurchaseOrder';import TimeClockPage from 'pages/time-clock';
import PermissionsListPage from 'pages/permissions-list';
import TaskDetailPage from 'pages/task-detail';
import WebsitesPage from 'pages/websites';
import WebsitePagesPage from 'pages/websites/pages';

const getComponent = (id) => {
  switch (id) {
    case 'calendar':
      return <CalendarDefault />;
    case 'kanban-weekly':
      return <KanbanDefault />;
    case 'kanban-status':
      return <KanbanStatusPage />;
    case 'workspaces':
      return <WorkspacesPage />;
    case 'tracking-calendar':
      return <TrackingCalendar />;
    case 'task-list-view':
      return <TaskListPage />;
    case 'permissions-list':
      return <PermissionsListPage />;
    case 'time-clock':
      return <TimeClockPage />;
    case 'stock':
    case 'products_stock_group':
      return <StockGroupDefault />;
    case 'orders':
      return <OrdersDefault />;
    case 'products':
      return <ProductsDefault />;
    case 'customers':
      return <CustomerDefault />;
    case 'themeEditor':
      return <BrillifyDefault />;
    case 'companies':
      return <CompaniesDefault />;
    case 'users_list':
      return <UsersDefault />;
    case 'task-detail':
      return <TaskDetailPage />;
    case 'purchase_order':
      return <PurchaseOrder />;
    case 'websites_list':
      return <WebsitesPage />;
    default:
      return <DashboardDefault />;
  }
};

const flattenRoutes = (items) => {
  return items.reduce((acc, item) => {
    if ((item.type === 'group' || item.type === 'collapse') && item.children) {
      const childRoutes = flattenRoutes(item.children);
      return acc.concat(childRoutes);
    }
    if (item.type === 'item') {
      const path = item.url.replace(/^\/console\//, '');
      acc.push({ path, element: getComponent(item.id) });
    }
    return acc;
  }, []);
};

export const ProtectedRoutes = () => {
  const { items, isLoading } = useMenu();
  
  if (isLoading) {
    return <Loader />;
  }

  const routes = flattenRoutes(items);

  const element = useRoutes([
    {
      path: '/',
      element: <Outlet />,  
      children: [
        { path: 'tasks/:taskId', element: <TaskDetailPage /> },
        ...routes,
      ],
    },
    { path: '/websites', element: <WebsitesPage /> },
    { path: '/websites/:websiteId/pages', element: <WebsitePagesPage /> },
  ]);

  return element;
};
