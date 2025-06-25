import React from 'react';

// assets
import { CodeSandboxSquareFilled, CalendarOutlined, AppstoreOutlined, BarChartOutlined, SettingOutlined } from '@ant-design/icons';

const icons = {
  CodeSandboxSquareFilled,
  CalendarOutlined,
  AppstoreOutlined,
  BarChartOutlined,
  SettingOutlined
};

// ==============================|| MENU ITEMS - KANBAN ||============================== //

const kanban = {
  id: 'group-kanban',
  title: 'Kanban',
  type: 'group',
  children: [
    {
      id: 'workspace-selector',
      title: 'Workspace',
      type: 'workspace-selector',
      component: 'workspace-selector',
      icon: icons.SettingOutlined,
    },
    {
      id: 'calendar',
      title: 'Calendário',
      type: 'item',
      url: '/console/calendar',
      icon: icons.CalendarOutlined,
    },
    {
      id: 'kanban-views',
      title: 'Kanban',
      type: 'collapse',
      icon: icons.CodeSandboxSquareFilled,
      children: [
        {
          id: 'kanban-weekly',
          title: 'Visualização Semanal',
          type: 'item',
          url: '/console/kanban',
          icon: icons.BarChartOutlined,
        },
        {
          id: 'kanban-status',
          title: 'Visualização por Status',
          type: 'item',
          url: '/console/kanban-status',
          icon: icons.AppstoreOutlined,
        }
      ]
    },
    {
      id: 'workspaces',
      title: 'Gerenciar Workspaces',
      type: 'item',
      url: '/console/workspaces',
      icon: icons.SettingOutlined,
    }
  ]
};

export default kanban;
