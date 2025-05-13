import React from 'react';
import { ClockCircleOutlined, CalendarOutlined, UnorderedListOutlined, FieldTimeOutlined } from "@ant-design/icons";

const icons = {
  ClockCircleOutlined,
  CalendarOutlined,
  UnorderedListOutlined,
  FieldTimeOutlined
};

const tracking = {
  id: 'tracking',
  title: 'Tracking',
  type: 'group',
  children: [
    {
      id: 'tracking-calendar',
      title: 'Calendário',
      type: 'item',
      url: '/console/tracking-calendar',
      icon: icons.CalendarOutlined
    },
    // {
    //   id: 'task-list-view',
    //   title: 'Lista de Tarefas',
    //   type: 'item',
    //   url: '/console/task-list-view',
    //   icon: icons.UnorderedListOutlined
    // },
    {
      id: 'time-clock',
      title: 'Registro de Ponto',
      type: 'item',
      url: '/console/time-clock',
      icon: icons.FieldTimeOutlined
    }
  ]
};

export default tracking; 