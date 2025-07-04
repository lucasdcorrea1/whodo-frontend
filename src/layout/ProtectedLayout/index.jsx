import React from 'react';
import { Outlet } from 'react-router-dom';
import { useRobotsMeta } from '../../hooks/useRobotsMeta';

const ProtectedLayout = () => {
  useRobotsMeta('noindex'); // Bloqueia indexação em todas as páginas protegidas

  return <Outlet />;
};

export default ProtectedLayout; 