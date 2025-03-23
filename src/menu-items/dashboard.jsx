// assets
import { CodeSandboxSquareFilled, CalendarOutlined } from '@ant-design/icons';

// icons
const icons = {
  CalendarOutlined,
  CodeSandboxSquareFilled
};

// ==============================|| MENU ITEMS - DASHBOARD ||============================== //

const dashboard = {
  id: 'group-dashboard',
  title: 'Principal',
  type: 'group',
  children: [
    {
      id: 'dashboard',
      title: 'Calendário',
      type: 'item',
      url: '/dashboard',
      icon: icons.CalendarOutlined,
      breadcrumbs: false
    },
    {
      id: 'dashboard',
      title: 'Kanban',
      type: 'item',
      url: '/dashboard',
      icon: icons.CodeSandboxSquareFilled,
      breadcrumbs: false
    }
  ]
};

export default dashboard;
