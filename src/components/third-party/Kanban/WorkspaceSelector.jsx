import React from 'react';
import PropTypes from 'prop-types';
import {
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Typography,
  Chip,
  CircularProgress,
  Tooltip
} from '@mui/material';
import { Business as WorkspaceIcon, Lock as LockIcon, Public as PublicIcon } from '@mui/icons-material';
import { useAuth } from 'contexts/auth-reducer/auth';

const WorkspaceSelector = ({ 
  workspaces,
  currentWorkspace,
  onWorkspaceChange,
  loading = false,
  size = 'medium',
  showCurrentInfo = true,
  disabled = false 
}) => {
  const { isAdmin } = useAuth();
  const handleChange = (event) => {
    const workspaceId = event.target.value;
    
    const workspace = workspaces.find(ws => ws.id === workspaceId);
    onWorkspaceChange(workspace);
  };

  const getStatusCount = (workspace) => {
    try {
      return Object.keys(workspace.statusConfig || {}).length;
    } catch {
      return 0;
    }
  };

  const getAccessInfo = (workspace) => {
    try {
      const config = workspace.workspaceConfig || { isPublic: true, allowedUsers: [] };
      return {
        isPublic: config.isPublic,
        allowedUsersCount: config.allowedUsers?.length || 0
      };
    } catch {
      return { isPublic: true, allowedUsersCount: 0 };
    }
  };

  return (
    <Box>
      <FormControl size={size} fullWidth disabled={disabled}>
        <InputLabel>Fluxo de Trabalho</InputLabel>
        <Select
          value={currentWorkspace?.id || ''}
          onChange={handleChange}
          label="Fluxo de Trabalho"
          startAdornment={loading && <CircularProgress size={16} sx={{ mr: 1 }} />}
        >
          {workspaces.map((workspace) => {
            const accessInfo = getAccessInfo(workspace);
            return (
              <MenuItem key={workspace.id} value={workspace.id}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography>{workspace.name}</Typography>
                    <Tooltip 
                      title={accessInfo.isPublic 
                        ? 'Workspace pública - todos podem ver' 
                        : `Workspace privada - ${accessInfo.allowedUsersCount} usuário(s) permitido(s)`
                      }
                    >
                      {isAdmin && accessInfo.isPublic ? (
                        <PublicIcon sx={{ fontSize: 16, color: 'success.main' }} />
                      ) : (
                        <LockIcon sx={{ fontSize: 16, color: 'warning.main' }} />
                      )}
                    </Tooltip>
                  </Box>
                  <Chip 
                    label={`${getStatusCount(workspace)} status`}
                    size="small"
                    variant="outlined"
                    sx={{ ml: 1 }}
                  />
                </Box>
              </MenuItem>
            );
          })}
          {workspaces.length === 0 && (
            <MenuItem disabled>
              <Typography color="text.secondary">
                Nenhuma workspace encontrada
              </Typography>
            </MenuItem>
          )}
        </Select>
      </FormControl>

      {showCurrentInfo && currentWorkspace && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
          <WorkspaceIcon color="primary" fontSize="small" />
          <Typography variant="body2" color="primary">
            <strong>{currentWorkspace.name}</strong> - {getStatusCount(currentWorkspace)} status configurados
          </Typography>
          {(() => {
            const accessInfo = getAccessInfo(currentWorkspace);
            return (
              <Tooltip 
                title={accessInfo.isPublic 
                  ? 'Workspace pública' 
                  : `Workspace privada - ${accessInfo.allowedUsersCount} usuário(s) permitido(s)`
                }
              >
                {/* {accessInfo.isPublic ? (
                  <PublicIcon sx={{ fontSize: 16, color: 'success.main' }} />
                ) : (
                  <LockIcon sx={{ fontSize: 16, color: 'warning.main' }} />
                )} */}
              </Tooltip>
            );
          })()}
        </Box>
      )}
    </Box>
  );
};

WorkspaceSelector.propTypes = {
  workspaces: PropTypes.array.isRequired,
  currentWorkspace: PropTypes.object,
  onWorkspaceChange: PropTypes.func.isRequired,
  loading: PropTypes.bool,
  size: PropTypes.oneOf(['small', 'medium']),
  showCurrentInfo: PropTypes.bool,
  disabled: PropTypes.bool,
};

export default WorkspaceSelector; 