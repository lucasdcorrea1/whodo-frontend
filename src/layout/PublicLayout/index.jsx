import React from 'react';
import { Outlet } from 'react-router-dom';
import { useRobotsMeta } from '../../hooks/useRobotsMeta';

const PublicLayout = () => {
  useRobotsMeta('noindex'); // Bloqueia indexação em páginas públicas (exceto home)

  return <Outlet />;
};

export default PublicLayout; 