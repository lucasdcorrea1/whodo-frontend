import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import {
  Box,
  TextField,
  Autocomplete,
  Avatar,
  Button,
  Popover,
  Typography,
  Divider,
  IconButton,
  Stack,
  Menu,
  MenuItem,
  Chip,
  Paper
} from '@mui/material';
import Business from '@mui/icons-material/Business';
import SortControl from 'components/common/SortControl';
import UserService from 'services/UserService';
import { useCards } from 'contexts/card/cards';
import { useAuth } from 'contexts/auth-reducer/auth';
import { useWorkspaceStatus, useWorkspaces } from 'contexts/workspace/WorkspaceStatusContext';
import FilterListIcon from '@mui/icons-material/FilterList';
import CloseIcon from '@mui/icons-material/Close';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import PersonIcon from '@mui/icons-material/Person';

const WorkspaceSelectButton = ({ workspaces, currentWorkspace, onWorkspaceChange, disabled }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleSelect = (ws) => {
    onWorkspaceChange(ws);
    handleClose();
  };

  return (
    <>
      <Button
        onClick={handleClick}
        disabled={disabled}
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          py: 2,
          m: 0,
          // background: '#f5f7fa',
          // border: '1px solid #e0e4e8',
          borderRadius: 2,
          // minWidth: 180,
          boxShadow: 'none',
          textTransform: 'none',
          fontWeight: 'bold',
          color: 'primary.main',
          '&:hover': {
            background: '#e3e8ee',
            borderColor: '#b0bec5',
          }
        }}
      >
        <Business color="primary" />
        <Typography variant="body2" color="primary" fontWeight="bold" sx={{ flex: 1, textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {currentWorkspace ? currentWorkspace.name : 'Selecionar workspace'}
        </Typography>
      </Button>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        PaperProps={{ sx: { minWidth: 200 } }}
      >
        {workspaces?.map((ws) => (
          <MenuItem
            key={ws.id}
            selected={currentWorkspace?.id === ws.id}
            onClick={() => handleSelect(ws)}
            sx={{ fontWeight: currentWorkspace?.id === ws.id ? 'bold' : 'normal' }}
          >
            {/* <Business fontSize="small" sx={{ mr: 1, color: 'primary.main' }} /> */}
            {ws.name}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};

const KanbanFilters = ({
  viewType,
  sortBy,
  sortOrder,
  onSortChange,
  onOrderChange,
  canViewWorkspaces,
  showDateFilter = true,
}) => {
  const [users, setUsers] = useState([]);
  const { setFilters, state: { filters } } = useCards();
  const {
    currentWorkspace,
    selectWorkspace,
    loading: workspacesLoading,
  } = useWorkspaces();

  const { allWorkspaces: workspaces, loading: contextLoading } = useWorkspaceStatus();
  const { isAdmin } = useAuth();

  // Popover control
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  useEffect(() => {
    UserService.getUsers().then((response) => {
      setUsers(response);
    });
  }, []);

  const formatDateForInput = (date) => {
    if (!date) return '';
    const pad = (n) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  };

  const formatDateForDisplay = (date) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('pt-BR');
  };

  const handleDateChange = (isStart) => (event) => {
    const date = event.target.value;

    if (!date) {
      const newFilters = {
        ...filters,
        [isStart ? 'startDate' : 'endDate']: null
      };
      setFilters(newFilters);
      return;
    };

    const newDate = new Date(date);
    const newFilters = {
      ...filters,
      [isStart ? 'startDate' : 'endDate']: newDate
    };
    setFilters(newFilters);
  };

  const handleWorkspaceChange = (newValue) => {
    const newFilters = {
      ...filters,
      workspaceId: newValue?.id || null
    };
    setFilters(newFilters);
    selectWorkspace(newValue);
  };

  const handleRemoveFilter = (filterType) => {
    const newFilters = { ...filters };
    
    switch (filterType) {
      case 'startDate':
        newFilters.startDate = null;
        break;
      case 'endDate':
        newFilters.endDate = null;
        break;
      case 'user':
        newFilters.userId = null;
        break;
      default:
        break;
    }
    
    setFilters(newFilters);
  };

  const getActiveFilters = () => {
    const activeFilters = [];

    // Data Inicial
    if (filters?.startDate) {
      activeFilters.push(
        <Chip
          key="start-date-filter"
          icon={<CalendarTodayIcon />}
          label={`Início: ${formatDateForDisplay(filters.startDate)}`}
          onDelete={() => handleRemoveFilter('startDate')}
          size="small"
          sx={{
            backgroundColor: '#e3f2fd',
            '& .MuiChip-deleteIcon': {
              color: '#1976d2',
              '&:hover': { color: '#d32f2f' }
            }
          }}
        />
      );
    }

    // Data Final
    if (filters?.endDate) {
      activeFilters.push(
        <Chip
          key="end-date-filter"
          icon={<CalendarTodayIcon />}
          label={`Fim: ${formatDateForDisplay(filters.endDate)}`}
          onDelete={() => handleRemoveFilter('endDate')}
          size="small"
          sx={{
            backgroundColor: '#e3f2fd',
            '& .MuiChip-deleteIcon': {
              color: '#1976d2',
              '&:hover': { color: '#d32f2f' }
            }
          }}
        />
      );
    }

    if (filters?.userId && users.length) {
      const user = users.find(u => u.id === filters.userId);
      if (user) {
        activeFilters.push(
          <Chip
            key="user-filter"
            icon={<PersonIcon />}
            avatar={
              <Avatar
                src={user.avatarUrl}
                sx={{ width: 24, height: 24 }}
              >
                {!user.avatarUrl && user.username[0]}
              </Avatar>
            }
            label={user.username}
            onDelete={() => handleRemoveFilter('user')}
            size="small"
            sx={{
              backgroundColor: '#e8f5e9',
              '& .MuiChip-deleteIcon': {
                color: '#2e7d32',
                '&:hover': { color: '#d32f2f' }
              }
            }}
          />
        );
      }
    }

    return activeFilters;
  };

  return (
    <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2, width: '100%' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
            Fluxo de Trabalho
          </Typography>
          <WorkspaceSelectButton
            workspaces={workspaces}
            currentWorkspace={currentWorkspace}
            onWorkspaceChange={handleWorkspaceChange}
            disabled={workspacesLoading || contextLoading || !canViewWorkspaces || workspaces?.length <= 1}
          />
      </Box>

      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
        <Box sx={{ flex: 1, display: 'flex', gap: 1, alignItems: 'center' }}>
          {getActiveFilters()}
        </Box>

        <Button
          variant="contained"
          startIcon={<FilterListIcon />}
          onClick={handleClick}
          size="medium"
          sx={{
            borderRadius: 2,
            fontWeight: 'bold',
            background: '#f5f7fa',
            color: '#37474f',
            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
            // border: '1px solid #e0e4e8',
            '&:hover': {
              background: 'linear-gradient(90deg, #e3e8ee 0%, #f5f7fa 100%)',
              borderColor: '#b0bec5',
              color: '#263238'
            }
          }}
        >
          Filtros
        </Button>
      </Box>

      <SortControl
        viewType={viewType}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSortChange={onSortChange}
        onOrderChange={onOrderChange}
        size="small"
        showLabel={true}
      />

      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
        PaperProps={{
          sx: {
            width: 340,
            p: 0,
            backgroundColor: '#ffffff',
            borderRadius: 3,
            boxShadow: '0 8px 32px rgba(0,0,0,0.10)',
            border: '1px solid #e0e4e8'
          }
        }}
      >
        <Paper elevation={0} sx={{ p: 2, pb: 0 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#263238', fontSize: 16 }}>
              Filtros Avançados
            </Typography>
            <IconButton size="small" onClick={handleClose} sx={{ color: '#90a4ae' }}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>
        </Paper>
        <Divider />
        <Paper elevation={0} sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Box>
            <Typography variant="caption" sx={{ color: '#78909c', mb: 0.5, fontWeight: 600, display: 'block' }}>
              Período
            </Typography>
            {showDateFilter && (
              <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                <TextField
                  type="date"
                  label="Data Inicial"
                  value={formatDateForInput(filters?.startDate)}
                  onChange={handleDateChange(true)}
                  size="small"
                  InputLabelProps={{ shrink: true }}
                  fullWidth
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: '#f8fafc'
                    }
                  }}
                />
                <TextField
                  type="date"
                  label="Data Final"
                  value={formatDateForInput(filters?.endDate)}
                  onChange={handleDateChange(false)}
                  size="small"
                  InputLabelProps={{ shrink: true }}
                  fullWidth
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: '#f8fafc'
                    }
                  }}
                />
              </Box>
            )}
          </Box>

          {isAdmin && (
            <Box>
              <Typography variant="caption" sx={{ color: '#78909c', mb: 0.5, fontWeight: 600, display: 'block' }}>
                Responsável
              </Typography>
              <Autocomplete
                id="filter-users"
                options={users || []}
                value={users?.find(u => u.id === filters?.userId) || null}
                onChange={(event, newValue) => {
                  const newFilters = {
                    ...filters,
                    userId: newValue?.id || null
                  };
                  setFilters(newFilters);
                }}
                getOptionLabel={(option) => option.username}
                renderOption={(props, option) => (
                  <li {...props} key={option.id}>
                    <Avatar src={option.avatarUrl} sx={{ width: 24, height: 24, mr: 1 }}>
                      {!option.avatarUrl && option.username[0]}
                    </Avatar>
                    {option.username}
                  </li>
                )}
                renderInput={(params) => (
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <TextField
                      {...params}
                      label="Filtrar por Usuário"
                      placeholder="Selecione um usuário..."
                      InputProps={{
                        ...params.InputProps,
                        startAdornment: filters?.userId && users ? (
                          <Avatar
                            src={users.find(u => u.id === filters.userId)?.avatarUrl}
                            sx={{ width: 24, height: 24, ml: 1, mr: 1 }}
                          >
                            {!users.find(u => u.id === filters.userId)?.avatarUrl &&
                              users.find(u => u.id === filters.userId)?.username[0]}
                          </Avatar>
                        ) : null
                      }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          backgroundColor: '#f8fafc'
                        }
                      }}
                    />
                  </Box>
                )}
                isOptionEqualToValue={(option, value) => option.id === value?.id}
                loading={!users.length}
                size="small"
              />
            </Box>
          )}
        </Paper>
      </Popover>
    </Stack>
  );
};

KanbanFilters.propTypes = {
  viewType: PropTypes.string.isRequired,
  sortBy: PropTypes.string.isRequired,
  sortOrder: PropTypes.string.isRequired,
  onSortChange: PropTypes.func.isRequired,
  onOrderChange: PropTypes.func.isRequired,
  selectedStartDate: PropTypes.instanceOf(Date),
  selectedEndDate: PropTypes.instanceOf(Date),
  workspaces: PropTypes.array,
  currentWorkspace: PropTypes.object,
  canViewWorkspaces: PropTypes.bool,
  showDateFilter: PropTypes.bool,
};

export default KanbanFilters; 