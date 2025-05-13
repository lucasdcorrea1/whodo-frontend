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
import TimeClockPage from 'pages/time-clock';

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
    default:
      return <DashboardDefault />;
  }
};

export const ProtectedRoutes = () => {
  const { items, isLoading } = useMenu();
  
  if (isLoading) {
    return <Loader />;
  }

  const routes = items.map(item => {
    if (item.type === 'group' && item.children) {
      return item.children.map(child => {
        if (child.type === 'item') {
          const path = child.url.replace(/^\/console\//, '');
          return {
            path,
            element: getComponent(child.id)
          };
        }
        return null;
      });
    }
    return null;
  }).flat().filter(Boolean);

  console.log({routes});
  const element = useRoutes([
    {
      path: '/',
      element: <Outlet />,
      children: routes
    }
  ]);

  return element;
}; 