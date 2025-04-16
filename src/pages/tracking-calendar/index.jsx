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

import { useAuth } from 'contexts/auth-reducer/auth';
import UserService from 'services/UserService';
import KanbanService from 'services/KanbanService';
import { toast } from 'react-toastify';
import WebSocketService from 'services/WebSocketService';
import CustomToast from 'components/third-party/CustomToast/CustomToast';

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

const UserFilter = ({ users, selectedUser, onUserChange, isAdmin }) => {
  if (!isAdmin) return null;
  
  return (
    <FormControl sx={{ minWidth: 200 }}>
      <InputLabel id="user-select-label">Usuário</InputLabel>
      <Select
        labelId="user-select-label"
        value={selectedUser || ''}
        onChange={onUserChange}
        label="Usuário"
      >
        <MenuItem value="">
          <em>Todos os usuários</em>
        </MenuItem>
        {users.map((user) => (
          <MenuItem key={user.id} value={user.id}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Avatar 
                alt={user.username} 
                src={user.profile?.image_profile || ''}
                sx={{ width: 24, height: 24, mr: 1 }}
              >
                {!user.profile?.image_profile && <PersonIcon fontSize="small" />}
              </Avatar>
              {user.username}
            </Box>
          </MenuItem>
        ))}
      </Select>
    </FormControl>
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

// const UserSearchFilter = ({ users, onUserSelect }) => {
//   const [searchTerm, setSearchTerm] = useState('');
//   const [filteredUsers, setFilteredUsers] = useState([]);
//   const [showResults, setShowResults] = useState(false);

//   useEffect(() => {
//     if (searchTerm.trim() === '') {
//       setFilteredUsers([]);
//       return;
//     }

//     const term = searchTerm.toLowerCase();
//     const filtered = users.filter(user => 
//       user.username.toLowerCase().includes(term) || 
//       (user.profile?.full_name || '').toLowerCase().includes(term)
//     );
    
//     setFilteredUsers(filtered);
//   }, [searchTerm, users]);

//   const handleSearchChange = (event) => {
//     setSearchTerm(event.target.value);
//     setShowResults(true);
//   };

//   const handleUserSelect = (user) => {
//     onUserSelect(user);
//     setSearchTerm('');
//     setShowResults(false);
//   };

//   const handleBlur = () => {
//     setTimeout(() => {
//       setShowResults(false);
//     }, 200);
//   };

//   return (
//     <Box sx={{ position: 'relative', width: '100%' }}>
//       <TextField
//         fullWidth
//         placeholder="Buscar usuário..."
//         value={searchTerm}
//         onChange={handleSearchChange}
//         onBlur={handleBlur}
//         size="small"
//         InputProps={{
//           startAdornment: (
//             <InputAdornment position="start">
//               <SearchIcon />
//             </InputAdornment>
//           ),
//         }}
//       />
      
//       {showResults && filteredUsers.length > 0 && (
//         <Paper 
//           sx={{ 
//             position: 'absolute', 
//             zIndex: 10, 
//             width: '100%', 
//             maxHeight: 300, 
//             overflow: 'auto',
//             mt: 0.5,
//             boxShadow: 3
//           }}
//         >
//           <List dense>
//             {filteredUsers.map((user) => (
//               <ListItem 
//                 key={user.id} 
//                 button 
//                 onClick={() => handleUserSelect(user)}
//                 sx={{ '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.04)' } }}
//               >
//                 <ListItemAvatar>
//                   <Avatar 
//                     alt={user.username} 
//                     src={user.profile?.image_profile || ''}
//                     sx={{ width: 32, height: 32 }}
//                   >
//                     {!user.profile?.image_profile && <PersonIcon />}
//                   </Avatar>
//                 </ListItemAvatar>
//                 <ListItemText 
//                   primary={user.username} 
//                   secondary={user.profile?.full_name || user.email} 
//                 />
//                 {user.roles?.some(role => role.name === 'admin') && (
//                   <Badge color="primary" variant="dot" sx={{ mr: 1 }} />
//                 )}
//               </ListItem>
//             ))}
//           </List>
//         </Paper>
//       )}
//     </Box>
//   );
// };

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
    return `${Math.floor(minutes / 60)}h ${Math.round(minutes % 60)}m`;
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
                alt={item.username} 
                src={item.user?.profile?.image_profile || ''}
                sx={{ bgcolor: item.status === 'active' ? 'primary.main' : 'grey.500' }}
              >
                {!item.user?.profile?.image_profile && <PersonIcon />}
              </Avatar>
            </ListItemAvatar>
            <ListItemText
              primary={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography variant="subtitle1" component="span">
                    {item.username}
                  </Typography>
                  <Chip 
                    label={item.status === 'active' ? 'Em andamento' : 'Concluído'} 
                    color={item.status === 'active' ? 'primary' : 'default'}
                    size="small"
                  />
                </Box>
              }
              secondary={
                <React.Fragment>
                  <Typography variant="body2" color="text.primary" sx={{ mb: 0.5 }}>
                    {item.cardId || 'Sem card'}
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: { xs: 0.5, sm: 2 } }}>
                    <Typography variant="body2" color="text.secondary">
                      <strong>Início:</strong> {formatDateTime(item.startDate)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      <strong>Fim:</strong> {item.endDate ? formatDateTime(item.endDate) : 'Em andamento'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      <strong>Duração:</strong> {formatDuration(item.totalTimeMinutes)}
                    </Typography>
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
  const { state } = useAuth();
  const userId = state.user?.id;
  const isAdmin = state.user?.roles?.some(role => role.name === 'admin');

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
      let allTrackingData = [];
      let hasPermissionError = false;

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

      const trackingPromises = KanbanService.fetchAllTrackingHistory(userIdToFetch, startDate, endDate)
        .catch(error => {
          if (error.message && error.message.includes('permissão')) {
            hasPermissionError = true;
          }
          return [];
        });

      const trackingResults = await Promise.all([trackingPromises]);
      allTrackingData = trackingResults.flat();
      

      if (hasPermissionError) {
        setError('Você não tem permissão para acessar os dados de tracking.');
        setTrackingData([]);
        setDailyTotal(0);
        setWeeklyTotal(0);
        setSelectedDateTotal(0);
        setLoading(false);
        return;
      }

      if (allTrackingData.length === 0) {
        setInfoMessage(selectedUser 
          ? 'Não há dados de tracking para o usuário selecionado.' 
          : 'Não há dados de tracking disponíveis.');
        setTrackingData([]);
        setDailyTotal(0);
        setWeeklyTotal(0);
        setSelectedDateTotal(0);
        setLoading(false);
        return;
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const weekStart = getWeekStart(selectedDate);
      const weekEnd = getWeekEnd(weekStart);
      
      const weeklyData = allTrackingData.filter(item => {
        const itemDate = new Date(item.endTime);
        return itemDate >= weekStart && itemDate <= weekEnd;
      });

      const selectedDateObj = new Date(selectedDate);
      selectedDateObj.setHours(0, 0, 0, 0);
      const nextDay = new Date(selectedDateObj);
      nextDay.setDate(nextDay.getDate() + 1);
      
      const selectedDateData = allTrackingData.filter(item => {
        const itemDate = new Date(item.endTime);
        return itemDate >= selectedDateObj && itemDate < nextDay;
      });

      const dailyData = allTrackingData.filter(item => {
        const itemDate = new Date(item.endTime);
        itemDate.setHours(0, 0, 0, 0);
        return itemDate.getTime() === today.getTime();
      });

      const dailyTotalMinutes = dailyData.reduce((sum, item) => sum + item.totalTimeMinutes, 0);
      const weeklyTotalMinutes = weeklyData.reduce((sum, item) => sum + item.totalTimeMinutes, 0);
      const selectedDateTotalMinutes = selectedDateData.reduce((sum, item) => sum + item.totalTimeMinutes, 0);

      setDailyTotal(dailyTotalMinutes);
      setWeeklyTotal(weeklyTotalMinutes);
      setSelectedDateTotal(selectedDateTotalMinutes);

      const calendarData = allTrackingData.map(item => {
        const startDate = new Date(item.startTime);
        const endDate = new Date(item.endTime || new Date());
        
        if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
          console.error('Data inválida encontrada:', item);
          return null;
        }
        
        return {
          id: item.id,
          title: `${item.user?.username || 'Usuário'} - ${item.cardId || 'Sem card'}`,
          startDate: startDate,
          endDate: endDate,
          userId: item.userId,
          username: item.user?.username || 'Usuário',
          totalTimeMinutes: item.totalTimeMinutes,
          status: item.status,
          cardId: item.cardId
        };
      }).filter(Boolean);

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
    fetchUsers();
  }, []);

  useEffect(() => {
    const handleGeneralNotification = (card) => {
      toast.info(<CustomToast card={card} />, {
        stacked: true,
        icon: false,
        autoClose: 5000,
      });
      fetchTrackingData();
    };

    try {
      if (isAdmin) {
        WebSocketService.connect('geral', {
          role: 'tracking-list'
        }, fetchTrackingData);
      } else {
        WebSocketService.connect('geral-user', {
          role: 'tracking-list'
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
      WebSocketService.disconnect('geral', {role: 'tracking-list'});
      WebSocketService.disconnect('geral-user', {role: 'tracking-list'});
    };
  }, []);
  const Appointment = ({ data, ...restProps }) => {
    if (!data || !data.startDate || !data.endDate) {
      console.error('Dados inválidos para o componente Appointment:', data);
      return null;
    }
    
    const startDate = new Date(data.startDate);
    const endDate = new Date(data.endDate);
    const durationMinutes = (endDate - startDate) / (1000 * 60);

    const PIXELS_PER_30_MIN = 47.99;
    const heightPx = Math.max((durationMinutes / 30) * PIXELS_PER_30_MIN, 4); // altura mínima de 4px

    const isTiny = heightPx < 24;

    const cardStyle = {
      ...restProps.style,
      backgroundColor: data.status === 'active' ? '#e3f2fd' : '#f5f5f5',
      borderRadius: 8,
      padding: isTiny ? '0px' : '8px',
      position: 'relative',
      boxShadow: '0px 4px 4px rgba(0, 0, 0, 0.1)',
      borderRight: isTiny ? 'none' : '1px solid #e0e0e0',
      borderBottom: isTiny ? 'none' : '1px solid #e0e0e0',
      borderTop: isTiny ? 'none' : '1px solid #e0e0e0',
      height: `${heightPx}px`,
      minHeight: '4px',
      overflow: 'hidden',
      zIndex: 1
    };

    return (
      <Appointments.Appointment
        {...restProps}
        style={cardStyle}
      >
        {!isTiny && (
          <Box display="flex" flexDirection="column" gap={0.5}>
            <Typography variant="subtitle2" noWrap sx={{ fontWeight: 600 }}>
              {data.username}
            </Typography>
            <Typography variant="caption" noWrap>
              {data.title}
            </Typography>
            <Box display="flex" alignItems="center" gap={0.5}>
              <AccessTimeIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
              <Typography variant="caption">
                {Math.floor(data.totalTimeMinutes / 60)}h {Math.round(data.totalTimeMinutes % 60)}m
              </Typography>
            </Box>
          </Box>
        )}
      </Appointments.Appointment>
    );
  };

  const AppointmentTooltipContent = ({ appointmentData }) => {
    if (!appointmentData) return null;

    const formatDateTime = (date) => {
      if (!date) return '-';
      try {
        return new Date(date).toLocaleString('pt-BR', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
      } catch {
        return '-';
      }
    };

    const statusLabel = appointmentData.status === 'active' ? 'Em andamento' : 'Concluído';
    const username = appointmentData.username || (appointmentData.title ? appointmentData.title.split(' - ')[0] : 'Usuário');
    const cardId = appointmentData.cardId || (appointmentData.title ? appointmentData.title.split(' - ')[1] : '-');
    const start = appointmentData.startDate || appointmentData.startTime;
    const end = appointmentData.endDate || appointmentData.endTime;
    const totalTime = appointmentData.totalTimeMinutes;

    return (
      <Box sx={{ p: 2, minWidth: 220 }}>
        <Typography variant="subtitle1" fontWeight="bold">
          {username}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          <strong>Card:</strong> {cardId}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          <strong>Status:</strong> {statusLabel}
        </Typography>
        <Typography variant="body2">
          <strong>Início:</strong> {formatDateTime(start)}
        </Typography>
        <Typography variant="body2">
          <strong>Fim:</strong> {formatDateTime(end)}
        </Typography>
        <Typography variant="body2">
          <strong>Duração:</strong> {totalTime ? `${Math.floor(totalTime / 60)}h ${Math.round(totalTime % 60)}m` : '-'}
        </Typography>
      </Box>
    );
  };

  const weekStartDate = getWeekStart(selectedDate);
  const weekEndDate = getWeekEnd(weekStartDate);

  return (
    <Box sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">
          Horas Trabalhadas
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Tooltip title="Atualizar dados">
            <IconButton onClick={handleRefresh} color="primary">
              <RefreshIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Filtros">
            <IconButton onClick={toggleFilters} color="primary">
              <FilterListIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      <Paper sx={{ p: 2, mb: 3, display: showFilters ? 'block' : 'none' }}>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 2, mb: 2 }}>
          <UserFilter 
            users={users} 
            selectedUser={selectedUser} 
            onUserChange={handleUserChange} 
            isAdmin={isAdmin} 
          />
          
          <DateFilter 
            selectedDate={selectedDate}
            onDateChange={handleDateChange}
          />
          
          <Box sx={{ flexGrow: 1 }}>
            <Button 
              variant="outlined" 
              onClick={handleFetchAll}
              disabled={loading}
            >
              Buscar Todos
            </Button>
          </Box>
        </Box>
      </Paper>

      {infoMessage && (
        <Alert severity="info" sx={{ mb: 3 }}>
          {infoMessage}
        </Alert>
      )}

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <TrackingTimeCard 
            title="Tempo Hoje" 
            time={dailyTotal} 
            icon={<AccessTimeIcon color="primary" />} 
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <TrackingTimeCard 
            title={`Tempo ${selectedDate.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })}`} 
            time={selectedDateTotal} 
            icon={<CalendarTodayIcon color="secondary" />} 
            color="secondary"
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <TrackingTimeCard 
            title={`Tempo Semanal (${weekStartDate.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })} - ${weekEndDate.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })})`} 
            time={weeklyTotal} 
            icon={<DateRangeIcon color="info" />} 
            color="info"
          />
        </Grid>
      </Grid>

      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          indicatorColor="primary"
          textColor="primary"
          variant="fullWidth"
        >
          <Tab 
            icon={<ViewWeekIcon />} 
            label="Calendário Semanal" 
            iconPosition="start"
          />
          <Tab 
            icon={<ListAltIcon />} 
            label="Histórico" 
            iconPosition="start"
          />
        </Tabs>
      </Paper>

      {activeTab === 0 ? (
        <Paper sx={{ p: 2, mb: 4 }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress />
            </Box>
          ) : error ? (
            <Alert severity="error">{error}</Alert>
          ) : (
            <Scheduler
              data={trackingData}
              locale="pt-BR"
              height={660}
            >
              <ViewState 
                currentDate={currentViewDate}
                onCurrentDateChange={handleDateChange}
              />
              <WeekView
                startDayHour={6}
                endDayHour={21}
              />
              <Appointments
                appointmentComponent={Appointment}
              />
              <AppointmentTooltip
                contentComponent={AppointmentTooltipContent}
              />
              <Toolbar />
              <DateNavigator />
              <TodayButton />
              <CurrentTimeIndicator />
            </Scheduler>
          )}
        </Paper>
      ) : (
        <Paper sx={{ p: 2, mb: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <DateRangeIcon sx={{ mr: 1, color: 'primary.main' }} />
            <Typography variant="h6">
              Histórico de Rastreio
            </Typography>
          </Box>
          
          <TrackingHistoryList 
            data={trackingData} 
            loading={loading} 
          />
        </Paper>
      )}
    </Box>
  );
};

export default TrackingCalendar; 