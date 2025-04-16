import React from 'react';
import { ClockCircleOutlined } from '@ant-design/icons';

const icons = {
  ClockCircleOutlined
};

const tracking = {
  id: 'tracking',
  title: 'Tracking',
  type: 'group',
  icon: icons.ClockCircleOutlined,
  children: [
    {
      id: 'tracking-calendar',
      title: 'Calendário de Tracking',
      type: 'item',
      url: '/console/tracking-calendar',
      icon: icons.ClockCircleOutlined,
      breadcrumbs: false,
    },
  ],
};

export default tracking; 