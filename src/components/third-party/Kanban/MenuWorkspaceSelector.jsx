import React from 'react';
import {
  Box,
  FormControl,
  Select,
  MenuItem,
  Typography,
  Chip,
  ListItemIcon,
  ListItemText,
  Skeleton
} from '@mui/material';
import { Business as WorkspaceIcon } from '@mui/icons-material';
import { useWorkspaces } from 'contexts/workspace/WorkspaceStatusContext';
import { useAuth } from 'contexts/auth-reducer/auth';

const MenuWorkspaceSelector = () => {
  const { 
    currentWorkspace, 
    workspaces = [], 
    loading: workspacesLoading,
    setCurrentWorkspace 
  } = useWorkspaces();
  const { state: authState } = useAuth();
  const canViewWorkspaces = authState.isLoggedIn;

  if (!canViewWorkspaces) return null;

  if (workspacesLoading) {
    return (
      <Box sx={{ px: 2.5, py: 2 }}>
        <Skeleton variant="rectangular" height={40} />
      </Box>
    );
  }

  return (
    <Box sx={{ px: 2.5, py: 2 }}>
      <FormControl fullWidth size="small">
        <Select
          value={currentWorkspace?.id || ''}
          onChange={(e) => {
            const workspace = workspaces.find(w => w.id === e.target.value);
            setCurrentWorkspace(workspace);
          }}
          displayEmpty
          sx={{
            '& .MuiSelect-select': {
              py: 1.25,
              bgcolor: 'background.paper',
            }
          }}
        >
          <MenuItem value="" disabled>
            <ListItemIcon>
              <WorkspaceIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText 
              primary="Selecione uma Workspace"
              primaryTypographyProps={{
                variant: 'body2',
                sx: { fontWeight: 'medium' }
              }}
            />
          </MenuItem>
          
          {workspaces.map((workspace) => (
            <MenuItem key={workspace.id} value={workspace.id}>
              <ListItemIcon>
                <WorkspaceIcon fontSize="small" color={currentWorkspace?.id === workspace.id ? 'primary' : 'inherit'} />
              </ListItemIcon>
              <ListItemText>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography variant="body2" sx={{ 
                    fontWeight: currentWorkspace?.id === workspace.id ? 'bold' : 'regular',
                    color: currentWorkspace?.id === workspace.id ? 'primary.main' : 'text.primary'
                  }}>
                    {workspace.name}
                  </Typography>
                  {workspace.workspaceConfig?.isPublic === false && (
                    <Chip 
                      label="Privada" 
                      size="small" 
                      color="warning" 
                      sx={{ height: 20 }}
                    />
                  )}
                </Box>
              </ListItemText>
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Box>
  );
};

export default MenuWorkspaceSelector; 