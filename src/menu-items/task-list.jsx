import React from 'react';
import { UnorderedListOutlined } from '@ant-design/icons';

const icons = {
  UnorderedListOutlined
};

const taskList = {
  id: 'task-list',
  title: 'Lista de Tarefas',
  type: 'group',
  icon: icons.UnorderedListOutlined,
  children: [
    {
      id: 'task-list-view',
      title: 'Visualização em Lista',
      type: 'item',
      url: '/console/task-list',
      icon: icons.UnorderedListOutlined,
      breadcrumbs: false,
    },
  ],
};

export default taskList; 