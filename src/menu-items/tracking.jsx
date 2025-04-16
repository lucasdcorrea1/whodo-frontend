import React from 'react';
import { ClockCircleOutlined } from '@ant-design/icons';

const icons = {
  ClockCircleOutlined
};

const tracking = {
  id: 'tracking',
  title: 'Registro de horas',
  type: 'group',
  icon: icons.ClockCircleOutlined,
  children: [
    {
      id: 'tracking-calendar',
      title: 'Horas Trabalhadas',
      type: 'item',
      url: '/console/tracking-calendar',
      icon: icons.ClockCircleOutlined,
      breadcrumbs: false,
    },
  ],
};

export default tracking; 