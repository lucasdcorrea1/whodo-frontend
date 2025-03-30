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
      id: 'calendar',
      title: 'Calendário',
      type: 'item',
      url: '/console/calendar',
      icon: icons.CalendarOutlined,
    },
    {
      id: 'kanban',
      title: 'Kanban',
      type: 'item',
      url: '/console/kanban',
      icon: icons.CodeSandboxSquareFilled,
    }
  ]
};

export default dashboard;
