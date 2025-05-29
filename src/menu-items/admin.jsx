import React from 'react';
import { UnorderedListOutlined } from "@ant-design/icons";

const icons = {
  UnorderedListOutlined
};

const admin = {
  id: 'admin',
  title: 'Admin',
  type: 'group',
  children: [
    {
      id: 'permissions-list',
      title: 'Lista de Permissões',
      type: 'item',
      url: '/console/permissions-list',
      icon: icons.UnorderedListOutlined
    }
  ]
};

export default admin;