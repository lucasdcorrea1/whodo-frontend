import React, { useState, useEffect } from 'react';
import {
  Paper,
  Box,
  Typography,
  Tabs,
  Tab,
  Card,
  CardContent,
  Grid,
  Avatar,
  Chip,
  CircularProgress,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Divider,
  TextField,
  IconButton,
  Tooltip,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
} from '@mui/material';

import { ViewState } from '@devexpress/dx-react-scheduler';

import {
  Scheduler,
  WeekView,
  Appointments,
  AppointmentTooltip,
  Toolbar,
  DateNavigator,
  TodayButton,
  CurrentTimeIndicator
} from '@devexpress/dx-react-scheduler-material-ui';

import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PersonIcon from '@mui/icons-material/Person';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import FilterListIcon from '@mui/icons-material/FilterList';
import RefreshIcon from '@mui/icons-material/Refresh';
import DateRangeIcon from '@mui/icons-material/DateRange';
import ViewWeekIcon from '@mui/icons-material/ViewWeek';
import ListAltIcon from '@mui/icons-material/ListAlt';
import Autocomplete from '@mui/material/Autocomplete';
import InputAdornment from '@mui/material/InputAdornment';
import SearchIcon from '@mui/icons-material/Search';

import { useAuth } from 'contexts/auth-reducer/auth';
import UserService from 'services/UserService';
import KanbanService from 'services/KanbanService';
import { toast } from 'react-toastify';
import WebSocketService from 'services/WebSocketService';
import CustomToast from 'components/third-party/CustomToast/CustomToast';
import TrackingService from 'services/TrackingService';

const TrackingTimeCard = ({ title, time, icon, color = 'primary' }) => (
  <Card sx={{ height: '100%', transition: 'transform 0.3s', '&:hover': { transform: 'translateY(-5px)' } }}>
    <CardContent>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
        {icon}
        <Typography variant="subtitle1" sx={{ ml: 1 }}>
          {title}
        </Typography>
      </Box>
      <Typography variant="h4" fontWeight="bold" color={color}>
        {Math.floor(time / 60)}h {(time % 60).toFixed(0)}m
      </Typography>
    </CardContent>
  </Card>
);

const UserAutocompleteFilter = ({ users, selectedUser, onUserChange, isAdmin }) => {
  if (!isAdmin) return null;

  return (
    <Autocomplete
      options={users}
      getOptionLabel={(user) => user.profile?.full_name || user.username || ''}
      value={users.find(u => u.id === selectedUser) || null}
      onChange={(_, newValue) => onUserChange(newValue ? newValue.id : null)}
      isOptionEqualToValue={(option, value) => option.id === value.id}
      noOptionsText="Nenhum usuário encontrado"
      renderInput={(params) => (
        <TextField
          {...params}
          label="Buscar usuário"
          placeholder="Digite nome, username ou email"
          size="small"
          InputProps={{
            ...params.InputProps,
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
      )}
      renderOption={(props, user) => (
        <li {...props} key={user.id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Avatar
            alt={user.username}
            src={user.profile?.image_profile || ''}
            sx={{ width: 28, height: 28 }}
          >
            {!user.profile?.image_profile && <PersonIcon fontSize="small" />}
          </Avatar>
          <Box>
            <Typography variant="body2" fontWeight={500}>{user.profile?.full_name || user.username}</Typography>
            <Typography variant="caption" color="text.secondary">{user.email}</Typography>
          </Box>
          {user.roles?.some(r => r.name === 'super.admin') && (
            <Chip label="Super Admin" size="small" sx={{ ml: 1, background: 'linear-gradient(90deg, #FFD700 0%, #FFF8DC 100%)', color: '#000', fontWeight: 'bold' }} />
          )}
          {user.roles?.some(r => r.name === 'admin') && !user.roles?.some(r => r.name === 'super.admin') && (
            <Chip label="Administrador" size="small" sx={{ ml: 1, background: 'linear-gradient(90deg, #e3f2fd 0%, #bbdefb 100%)', color: '#1976d2', fontWeight: 'bold' }} />
          )}
        </li>
      )}
      sx={{ minWidth: 260, maxWidth: 350 }}
    />
  );
};

const getWeekStart = (date) => {
  const result = new Date(date);
  const day = result.getDay();
  const diff = result.getDate() - day + (day === 0 ? -6 : 1);
  result.setDate(diff);
  result.setHours(0, 0, 0, 0);
  return result;
};

const getWeekEnd = (weekStart) => {
  const result = new Date(weekStart);
  result.setDate(result.getDate() + 4); 
  result.setHours(23, 59, 59, 999);
  return result;
};

const formatDateForBackend = (date) => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const DateFilter = ({ selectedDate, onDateChange }) => {
  return (
    <TextField
      label="Selecione uma data"
      type="date"
      value={selectedDate ? selectedDate.toISOString().split('T')[0] : ''}
      onChange={(e) => {
        const newDate = new Date(e.target.value);
        newDate.setMinutes(newDate.getMinutes() + newDate.getTimezoneOffset());
        onDateChange(newDate);
      }}
      InputLabelProps={{ shrink: true }}
      size="small"
      sx={{ minWidth: 200 }}
    />
  );
};

const AppointmentContent = ({ appointmentData }) => {
  if (!appointmentData) return null;

  const duration = appointmentData.totalTimeMinutes || 0;
  const hours = Math.floor(duration / 60);
  const minutes = Math.round(duration % 60);
  
  const formatDuration = (hours, minutes) => {
    if (hours >= 24) {
      const days = Math.floor(hours / 24);
      const remainingHours = hours % 24;
      return `${days}d ${remainingHours}h ${minutes}m`;
    }
    return `${hours}h ${minutes}m`;
  };
  
  return (
    <Box sx={{ p: 1 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
        <Avatar 
          sx={{ width: 24, height: 24, fontSize: '0.75rem' }}
          alt={appointmentData.user?.username || 'Usuário'}
        >
          {appointmentData.user?.username?.charAt(0) || 'U'}
        </Avatar>
        <Typography variant="subtitle2" noWrap sx={{ flex: 1 }}>
          {appointmentData.title || 'Sem título'}
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <AccessTimeIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
        <Typography variant="caption" color="text.secondary">
          {formatDuration(hours, minutes)}
        </Typography>
        <Chip 
          label={appointmentData.status === 'active' ? 'Em andamento' : 'Concluído'} 
          size="small"
          color={appointmentData.status === 'active' ? 'warning' : 'success'}
          sx={{ ml: 'auto', height: 20 }}
        />
      </Box>
    </Box>
  );
};

const AppointmentTooltipContent = ({ appointmentData }) => {
  if (!appointmentData) return null;

  const duration = appointmentData.totalTimeMinutes || 0;
  const hours = Math.floor(duration / 60);
  const minutes = Math.round(duration % 60);

  const formatDuration = (hours, minutes) => {
    if (hours >= 24) {
      const days = Math.floor(hours / 24);
      const remainingHours = hours % 24;
      return `${days}d ${remainingHours}h ${minutes}m`;
    }
    return `${hours}h ${minutes}m`;
  };

  return (
    <Box sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
        <Avatar 
          sx={{ width: 40, height: 40 }}
          alt={appointmentData.user?.username || 'Usuário'}
        >
          {appointmentData.user?.username?.charAt(0) || 'U'}
        </Avatar>
        <Box>
          <Typography variant="subtitle1" fontWeight="bold">
            {appointmentData.user?.username || 'Usuário'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {appointmentData.title || 'Sem título'}
          </Typography>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <CalendarTodayIcon sx={{ color: 'text.secondary' }} />
          <Typography variant="body2">
            Início: {appointmentData.startDate?.toLocaleString() || 'N/A'}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <CalendarTodayIcon sx={{ color: 'text.secondary' }} />
          <Typography variant="body2">
            Fim: {appointmentData.status === 'active' ? 'Em andamento' : appointmentData.endDate?.toLocaleString() || 'N/A'}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <AccessTimeIcon sx={{ color: 'text.secondary' }} />
          <Typography variant="body2">
            Duração: {formatDuration(hours, minutes)}
          </Typography>
        </Box>
      </Box>

      <Chip 
        label={appointmentData.status === 'active' ? 'Em andamento' : 'Concluído'} 
        size="small"
        color={appointmentData.status === 'active' ? 'warning' : 'success'}
        sx={{ mt: 2 }}
      />
    </Box>
  );
};

const TrackingHistoryList = ({ data, loading }) => {
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (data.length === 0) {
    return (
      <Alert severity="info">Nenhum registro de tracking encontrado</Alert>
    );
  }

  const formatDateTime = (date) => {
    return new Date(date).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    
    if (hours >= 24) {
      const days = Math.floor(hours / 24);
      const remainingHours = hours % 24;
      return `${days}d ${remainingHours}h ${mins}m`;
    }
    return `${hours}h ${mins}m`;
  };

  return (
    <List sx={{ width: '100%', bgcolor: 'background.paper' }}>
      {data.map((item, index) => (
        <React.Fragment key={item.id}>
          <ListItem 
            alignItems="flex-start"
            sx={{ 
              '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' },
              borderRadius: 1,
              mb: 1
            }}
          >
            <ListItemAvatar>
              <Avatar 
                sx={{ 
                  bgcolor: item.status === 'active' ? 'warning.main' : 'success.main',
                  width: 40,
                  height: 40
                }}
              >
                {item.user?.username?.charAt(0) || 'U'}
              </Avatar>
            </ListItemAvatar>
            <ListItemText
              primary={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography variant="subtitle1" component="span">
                    {item.user?.username || 'Usuário'}
                  </Typography>
                  <Chip 
                    label={item.status === 'active' ? 'Em andamento' : 'Concluído'} 
                    color={item.status === 'active' ? 'warning' : 'success'}
                    size="small"
                  />
                </Box>
              }
              secondary={
                <React.Fragment>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    {item.title}
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: { xs: 0.5, sm: 2 }, mt: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <CalendarTodayIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">
                        Início: {formatDateTime(item.startDate)}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <CalendarTodayIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">
                        Fim: {item.status === 'active' ? 'Em andamento' : formatDateTime(item.endDate)}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <AccessTimeIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">
                        Duração: {formatDuration(item.totalTimeMinutes)}
                      </Typography>
                    </Box>
                  </Box>
                </React.Fragment>
              }
            />
          </ListItem>
          {index < data.length - 1 && <Divider component="li" />}
        </React.Fragment>
      ))}
    </List>
  );
};

const TrackingCalendar = () => {
  const { state, isAdmin, isSuperAdmin } = useAuth();
  const userId = state.user?.id;

  const [activeTab, setActiveTab] = useState(0);
  const [selectedUser, setSelectedUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [trackingData, setTrackingData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dailyTotal, setDailyTotal] = useState(0);
  const [weeklyTotal, setWeeklyTotal] = useState(0);
  const [selectedDateTotal, setSelectedDateTotal] = useState(0);
  const [infoMessage, setInfoMessage] = useState(null);
  
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showFilters, setShowFilters] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentViewDate, setCurrentViewDate] = useState(new Date());
  
  useEffect(() => {
    const today = new Date();
    setSelectedDate(today);
    setCurrentViewDate(today);
  }, []);

  const fetchTrackingData = async () => {
    if (isLoading) return;
    
    setIsLoading(true);
    setLoading(true);
    setInfoMessage(null);
    
    try {
      let userIdToFetch = null;
      
      if (isAdmin) {
        userIdToFetch = selectedUser;
      } else {
        userIdToFetch = userId;
      }

      let startDate = null;
      let endDate = null;

      if (selectedDate) {
        const weekStart = getWeekStart(selectedDate);
        startDate = formatDateForBackend(weekStart);
        
        const weekEnd = getWeekEnd(weekStart);
        endDate = formatDateForBackend(weekEnd);
      }

      const response = await TrackingService.getTrackingSessions({
        startDate,
        endDate,
        userId: userIdToFetch
      });

      const sessions = response?.sessions || [];

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const dailyData = sessions.filter(item => {
        if (!item?.startTime) return false;
        const itemDate = new Date(item.startTime);
        itemDate.setHours(0, 0, 0, 0);
        return itemDate.getTime() === today.getTime();
      });

      const weekStart = getWeekStart(selectedDate);
      const weekEnd = getWeekEnd(weekStart);

      const weeklyData = sessions.filter(item => {
        if (!item?.startTime) return false;
        const itemDate = new Date(item.startTime);
        return itemDate >= weekStart && itemDate <= weekEnd;
      });

      const selectedDateData = sessions.filter(item => {
        if (!item?.startTime) return false;
        const itemDate = new Date(item.startTime);
        itemDate.setHours(0, 0, 0, 0);
        const selectedDateObj = new Date(selectedDate);
        selectedDateObj.setHours(0, 0, 0, 0);
        return itemDate.getTime() === selectedDateObj.getTime();
      });

      const calculateTotalMinutes = (items) => {
        return items.reduce((sum, item) => {
          if (item.status === 'active') {
            const startTime = new Date(item.startTime);
            const now = new Date();
            const diffMinutes = Math.floor((now - startTime) / (1000 * 60));
            return sum + diffMinutes;
          }
          return sum + (item.totalTimeMinutes || 0);
        }, 0);
      };

      const dailyTotalMinutes = calculateTotalMinutes(dailyData);
      const weeklyTotalMinutes = calculateTotalMinutes(weeklyData);
      const selectedDateTotalMinutes = calculateTotalMinutes(selectedDateData);

      setDailyTotal(dailyTotalMinutes);
      setWeeklyTotal(weeklyTotalMinutes);
      setSelectedDateTotal(selectedDateTotalMinutes);

      const calendarData = sessions
        .filter(item => item?.startTime)
        .map(item => {
          const startDate = new Date(item.startTime);
          const endDate = item.endTime ? new Date(item.endTime) : new Date();
          
          const finalEndDate = endDate > startDate ? endDate : new Date(startDate.getTime() + 24 * 60 * 60 * 1000);
          
          return {
            id: item.id,
            title: `Card #${item.entityId || 'N/A'}`,
            startDate,
            endDate: finalEndDate,
            userId: item.userId,
            user: item.user,
            totalTimeMinutes: item.totalTimeMinutes || 0,
            status: item.status || 'completed',
            entityId: item.entityId,
            entityType: item.entityType
          };
        });

      setTrackingData(calendarData);
      setLoading(false);
    } catch (err) {
      console.error('Erro ao carregar dados de tracking:', err);
      setError('Erro ao carregar dados de tracking');
      setLoading(false);
    } finally {
      setIsLoading(false);
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const users = await UserService.getUsers();
      setUsers(users);

      if (selectedUser && !users.some(user => user.id === selectedUser)) {
        setSelectedUser(null);
        toast.error('O usuário selecionado não existe mais.', {
          icon: false,
          stacked: true,
          autoClose: 5000
        });
      }
    } catch (error) {
      console.error('Erro ao buscar usuários:', error);
    }
  };

  const handleUserChange = (event) => {
    const userId = event.target.value;
    setSelectedUser(userId);
  };

  const handleUserSelect = (user) => {
    setSelectedUser(user.id);
  };

  const handleFetchAll = () => {
    setSelectedUser(null);
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleDateChange = (newDate) => {
    setSelectedDate(newDate);
    setCurrentViewDate(newDate);
  };

  const handleRefresh = () => {
    fetchTrackingData();
  };

  const toggleFilters = () => {
    setShowFilters(!showFilters);
  };

  useEffect(() => {
    fetchTrackingData();
  }, [selectedUser, selectedDate]);

  useEffect(() => {
    const hasActiveSessions = trackingData.some(item => item.status === 'active');
    
    if (hasActiveSessions) {
      const interval = setInterval(() => {
        const now = new Date();
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const dailyData = trackingData.filter(item => {
          const itemDate = new Date(item.startDate);
          itemDate.setHours(0, 0, 0, 0);
          return itemDate.getTime() === today.getTime();
        });

        const weekStart = getWeekStart(selectedDate);
        const weekEnd = getWeekEnd(weekStart);

        const weeklyData = trackingData.filter(item => {
          const itemDate = new Date(item.startDate);
          return itemDate >= weekStart && itemDate <= weekEnd;
        });

        const selectedDateData = trackingData.filter(item => {
          const itemDate = new Date(item.startDate);
          itemDate.setHours(0, 0, 0, 0);
          const selectedDateObj = new Date(selectedDate);
          selectedDateObj.setHours(0, 0, 0, 0);
          return itemDate.getTime() === selectedDateObj.getTime();
        });

        const calculateTotalMinutes = (items) => {
          return items.reduce((sum, item) => {
            if (item.status === 'active') {
              const startTime = new Date(item.startDate);
              const diffMinutes = Math.floor((now - startTime) / (1000 * 60));
              return sum + diffMinutes;
            }
            return sum + (item.totalTimeMinutes || 0);
          }, 0);
        };

        setDailyTotal(calculateTotalMinutes(dailyData));
        setWeeklyTotal(calculateTotalMinutes(weeklyData));
        setSelectedDateTotal(calculateTotalMinutes(selectedDateData));
      }, 60000); // Atualiza a cada minuto

      return () => clearInterval(interval);
    }
  }, [trackingData, selectedDate]);

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    const handleGeneralNotification = (card) => {
      fetchTrackingData();
    };

    try {
      if (isAdmin || isSuperAdmin) {
        WebSocketService.connect('admin', {
          role: 'task-notification'
        }, fetchTrackingData);
      } else {
        WebSocketService.connect('geral-user', {
          role: 'task-notification'
        }, handleGeneralNotification);
      }
      console.log('WebSocket para notificações do calendário conectado');
    } catch (error) {
      console.error('Erro ao conectar WebSockets:', error);
      toast.error('Erro ao conectar aos serviços de notificação', {
        icon: false,
        stacked: true,
        autoClose: 5000
      });
    }

    return () => {
      WebSocketService.disconnect('admin', {role: 'task-notification'});
      WebSocketService.disconnect('geral-user', {role: 'task-notification'});
    };
  }, []);

  return (
    <Box sx={{ p: 3 }}>
      <Paper elevation={0} sx={{ p: 3, mb: 3, bgcolor: 'background.default', border: '1px solid #e0e0e0' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h5" component="h1">
            Registro de Horas
          </Typography>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="outlined"
              startIcon={<FilterListIcon />}
              onClick={toggleFilters}
            >
              Filtros
            </Button>
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={handleRefresh}
              disabled={isLoading}
            >
              Atualizar
            </Button>
          </Box>
        </Box>

        <Paper sx={{ p: 2, mb: 3, display: showFilters ? 'block' : 'none' }}>
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 2, mb: 2, alignItems: 'center' }}>
            <UserAutocompleteFilter 
              users={users} 
              selectedUser={selectedUser} 
              onUserChange={setSelectedUser} 
              isAdmin={isAdmin} 
            />
            <DateFilter 
              selectedDate={selectedDate}
              onDateChange={handleDateChange}
            />
            <Button 
              variant="outlined" 
              onClick={handleFetchAll}
              disabled={loading}
              sx={{ height: 40, minWidth: 120 }}
            >
              Buscar Todos
            </Button>
          </Box>
        </Paper>

        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={4}>
            <TrackingTimeCard
              title="Hoje"
              time={dailyTotal}
              icon={<AccessTimeIcon color="primary" />}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TrackingTimeCard
              title="Esta Semana"
              time={weeklyTotal}
              icon={<DateRangeIcon color="primary" />}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TrackingTimeCard
              title="Data Selecionada"
              time={selectedDateTotal}
              icon={<CalendarTodayIcon color="primary" />}
            />
          </Grid>
        </Grid>

        <Tabs value={activeTab} onChange={handleTabChange} sx={{ mb: 3 }}>
          <Tab label="Calendário" icon={<ViewWeekIcon />} />
          <Tab label="Lista" icon={<ListAltIcon />} />
        </Tabs>

        {activeTab === 0 ? (
          <Box sx={{ height: 600 }}>
            <Scheduler
              data={trackingData}
              height="100%"
            >
              <ViewState
                currentDate={currentViewDate}
                onCurrentDateChange={handleDateChange}
              />
              <WeekView />
              <Appointments
                appointmentContentComponent={AppointmentContent}
              />
              <AppointmentTooltip
                contentComponent={AppointmentTooltipContent}
              />
              <Toolbar />
              <DateNavigator />
              <TodayButton />
              <CurrentTimeIndicator />
            </Scheduler>
          </Box>
        ) : (
          <TrackingHistoryList data={trackingData} loading={loading} />
        )}
      </Paper>
    </Box>
  );
};

export default TrackingCalendar; 