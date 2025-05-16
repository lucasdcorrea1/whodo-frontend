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
import TrackingCalendar from 'pages/tracking-calendar';
import TaskListPage from 'pages/task-list';
import PurchaseOrder from 'pages/PurchaseOrder';
const getComponent = (id) => {
  switch (id) {
    case 'calendar':
      return <CalendarDefault />;
    case 'kanban':
      return <KanbanDefault />;
    case 'tracking-calendar':
      return <TrackingCalendar />;
    case 'task-list-view':
      return <TaskListPage />;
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
        case 'purchase_order':
      return <PurchaseOrder />;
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
  console.log('ProtectedRoutes: generated routes', routes);

  const element = useRoutes([
    {
      path: '/',
      element: <Outlet />,  
      children: routes,
    },
  ]);

  return element;
};
