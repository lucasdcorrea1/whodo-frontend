import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';

import NavGroup from './NavGroup';
import { useMenu } from 'contexts/menu/MenuContext';
import { useEffect } from 'react';
import { useAuth } from 'contexts/auth-reducer/auth';


export default function Navigation() {
  const { items, values } = useMenu();
  const { state } = useAuth();
  useEffect(() => {
    values?.loadMenuItems && values?.loadMenuItems();
  }, []);
  const navGroups = items.map((item) => {
    switch (item.type) {
      case 'group':
        return <NavGroup key={item.id} item={item} />;
      default:
        return (
          <Typography key={item.id} variant="h6" color="error" align="center">
            Fix - Navigation Group
          </Typography>
        );
    }
  });

  return <Box sx={{ pt: 2 }}>{navGroups}</Box>;
}
