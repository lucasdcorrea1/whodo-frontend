import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  CircularProgress,
  Alert,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Divider,
  Paper,
  TextField,
  InputAdornment,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Tooltip,
  Stack,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Chip
} from '@mui/material';

import {
  AccessTime,
  Login,
  Logout,
  CalendarToday,
  Search,
  Refresh,
  PlayArrow,
  Stop,
  Person,
  DateRange,
  Edit,
  Add,
  Close,
  Save,
  Delete
} from '@mui/icons-material';

import { useAuth } from 'contexts/auth-reducer/auth';
import useTimeClock from 'hooks/useTimeClock';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import UserService from 'services/UserService';
import TrackingService from 'services/TrackingService';
import TimeClockService from 'services/TimeClockService';

const formatDateTime = (dateStr) => {
  if (!dateStr) return 'N/A';
  return new Date(dateStr).toLocaleString('pt-BR', {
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
  return `${hours}h ${mins}m`;
};

const WORK_DAY_MINUTES = 8 * 60;

// const useNow = (interval = 1000) => {
//   const [now, setNow] = useState(Date.now());
//   useEffect(() => {
//     const timer = setInterval(() => setNow(Date.now()), interval);
//     return () => clearInterval(timer);
//   }, [interval]);
//   return now;
// };

function formatDatePtBr(dateStr) {
  const [year, month, day] = dateStr.split('-');
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  return date.toLocaleDateString('pt-BR', {
    weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric'
  });
}

// Função para exibir "Hoje", "Ontem" ou data formatada
function getDayLabel(dateStr) {
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  const [year, month, day] = dateStr.split('-');
  const date = new Date(Number(year), Number(month) - 1, Number(day));

  // Zerar horas para comparar só a data
  today.setHours(0,0,0,0);
  yesterday.setHours(0,0,0,0);
  date.setHours(0,0,0,0);

  if (date.getTime() === today.getTime()) return `Hoje (${formatDatePtBr(dateStr)})`;
  if (date.getTime() === yesterday.getTime()) return `Ontem (${formatDatePtBr(dateStr)})`;
  return formatDatePtBr(dateStr);
}

const TimeClockPage = () => {
  const navigate = useNavigate();
  const { state } = useAuth();
  const { user } = state;

  const isAdmin = user?.roles?.some(r => r.name === 'admin' || r.name === 'super.admin' || r.name === 'super_admin');
  const [selectedUserId, setSelectedUserId] = useState(isAdmin ? 0 : user?.id);
  const [searchTerm, setSearchTerm] = useState('');
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);

  // const now = useNow(1000);

  useEffect(() => {
    if (!user?.id) {
      toast.error('Usuário não encontrado. Redirecionando...');
      navigate('/console');
      return;
    }
  }, [user, navigate]);

  useEffect(() => {
    if (isAdmin) {
      setUsersLoading(true);
      UserService.getUsers()
        .then(setUsers)
        .catch(() => toast.error('Erro ao carregar usuários'))
        .finally(() => setUsersLoading(false));
    }
  }, [isAdmin]);

  if (!user?.id) {
    return null;
  }

  const userIdForHook = isAdmin && (selectedUserId === 0 || selectedUserId === '0') ? null : selectedUserId;

  const {
    isClockedIn,
    lastPoint,
    history,
    error,
    loading,
    registerPoint,
    loadHistory,
  } = useTimeClock(userIdForHook);

  
  const handlePoint = async () => {
    try {
      await registerPoint();
      toast.success('Ponto registrado com sucesso!');
    } catch (error) {
      toast.error(error.message || 'Erro ao registrar ponto');
    }
  };

  const [cardsTracking, setCardsTracking] = useState([]);
  const [loadingCards, setLoadingCards] = useState(false);
  const [errorCards, setErrorCards] = useState(null);

  useEffect(() => {
    if (!isAdmin) return;
    const fetchCardsTracking = async () => {
      setLoadingCards(true);
      setErrorCards(null);
      try {
        const today = new Date();
        const startDate = today.toISOString().slice(0, 10);
        const endDateObj = new Date(startDate + 'T00:00:00Z');
        endDateObj.setUTCDate(endDateObj.getUTCDate() + 1);
        const endDate = endDateObj.toISOString().slice(0, 10);
        const params = { startDate, endDate };
        if (userIdForHook) params.userId = userIdForHook;
        const data = await TrackingService.getCardUsersTracking(params);
        setCardsTracking(data.user);
      } catch (err) {
        setErrorCards('Erro ao carregar dados de cards');
      } finally {
        setLoadingCards(false);
      }
    };
    fetchCardsTracking();
  }, [isAdmin, userIdForHook]);

  const cardsGrouped = (cardsTracking || []).reduce((acc, tracking) => {
    const cardId = tracking.entityId;
    if (!acc[cardId]) {
      acc[cardId] = {
        cardId,
        cardTitle: `Card #${cardId}`,
        users: []
      };
    }
    acc[cardId].users.push({
      userId: tracking.userId,
      username: tracking.user?.username,
      profile: tracking.user?.profile,
      trackedMinutes: tracking.totalTimeMinutes
    });
    return acc;
  }, {});
  const cardsArray = Object.values(cardsGrouped);

  const renderCardsReport = () => (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h5" sx={{ fontWeight: 900, color: '#6c48e6', mb: 2 }}>
        Relatório de Horas em Cards (Kanban)
      </Typography>
      {loadingCards ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="80px">
          <CircularProgress />
        </Box>
      ) : errorCards ? (
        <Alert severity="error">{errorCards}</Alert>
      ) : (
        <Grid container spacing={2}>
          {cardsArray.length === 0 && (
            <Typography color="text.secondary" sx={{ ml: 2 }}>Nenhum dado encontrado para hoje.</Typography>
          )}
          {cardsArray.map(card => (
            <Grid item xs={12} md={6} lg={4} key={card.cardId}>
              <Card sx={{ p: 2, borderRadius: 3, boxShadow: 2 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
                  {card.cardTitle}
                </Typography>
                <List>
                  {card.users && card.users.length > 0 ? card.users.map(u => (
                    <ListItem key={u.userId}>
                      <ListItemAvatar>
                        <Avatar src={u.profile?.image_profile} />
                      </ListItemAvatar>
                      <ListItemText
                        primary={<>
                          <span style={{ fontWeight: 700 }}>{u.username}</span>
                          {u.trackedMinutes > 0 ? (
                            <span style={{ color: '#43a047', marginLeft: 8 }}>
                              {Math.floor(u.trackedMinutes / 60)}h {Math.round(u.trackedMinutes % 60)}m
                            </span>
                          ) : (
                            <span style={{ color: '#e65100', marginLeft: 8 }}>Não pontuou</span>
                          )}
                        </>}
                      />
                    </ListItem>
                  )) : (
                    <Typography color="text.secondary">Nenhum usuário pontuou neste card.</Typography>
                  )}
                </List>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );

  const calculateWorkedTime = (events, isClockedIn = false) => {
    if (!events || events.length === 0) return 0;
    
    let totalMinutes = 0;
    const sortedEvents = [...events].sort((a, b) => new Date(a.eventTimestamp) - new Date(b.eventTimestamp));
    
    const hasOddRecords = sortedEvents.length % 2 !== 0;
    const lastEvent = sortedEvents[sortedEvents.length - 1];
    
    for (let i = 0; i < sortedEvents.length - 1; i += 2) {
      const entry = new Date(sortedEvents[i].eventTimestamp);
      const exit = new Date(sortedEvents[i + 1].eventTimestamp);
      const diffMinutes = (exit - entry) / (1000 * 60);
      totalMinutes += diffMinutes;
    }
    
    if (hasOddRecords && isClockedIn) {
      const lastEntry = new Date(lastEvent.eventTimestamp);
      const now = new Date();
      const diffMinutes = (now - lastEntry) / (1000 * 60);
      totalMinutes += diffMinutes;
    }
    
    return totalMinutes;
  };

  const getDayStatus = (events, isClockedIn) => {
    if (!events || events.length === 0) return { type: 'empty', label: 'Sem registros' };
    
    const hasOddRecords = events.length % 2 !== 0;
    const workedTime = calculateWorkedTime(events, isClockedIn);
    const isOvertime = workedTime > WORK_DAY_MINUTES;
    
    if (hasOddRecords) {
      return { 
        type: 'warning', 
        label: isClockedIn ? 'Em andamento' : 'Registro incompleto',
        color: 'warning'
      };
    }
    
    if (isOvertime) {
      return { 
        type: 'overtime', 
        label: 'Hora extra',
        color: 'error'
      };
    }
    
    return { 
      type: 'normal', 
      label: 'Registro completo',
      color: 'success'
    };
  };

  const formatWorkedTime = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    return `${hours}h ${mins}m`;
  };

  const renderUserProgress = () => {
    if (!history || !Array.isArray(history)) return null;
    

    const today = new Date().toLocaleDateString('pt-BR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).split('/').reverse().join('-');
    
    const todayData = history.filter(day => day.date === today);
    const todayEvents = todayData[0]?.events || [];
    const workedTime = calculateWorkedTime(todayEvents, isClockedIn);
    const percent = Math.min(100, Math.round((workedTime / WORK_DAY_MINUTES) * 100));
    const isOvertime = workedTime > WORK_DAY_MINUTES;
    const dayStatus = getDayStatus(todayEvents, isClockedIn);
    
    return (
      <Box sx={{ mb: 4 }}>
        <Typography variant="h5" sx={{ fontWeight: 900, color: '#6c48e6', mb: 2 }}>
          Seu Progresso do Dia
        </Typography>
        <Card sx={{ p: 3, borderRadius: 4, boxShadow: 2, background: '#fff', border: '2px solid #6c48e6' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Avatar src={user.profile?.image_profile} sx={{ width: 48, height: 48, mr: 2 }} />
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>{user.username || user.profile?.full_name}</Typography>
              <Typography variant="body2" color={dayStatus.color}>
                {dayStatus.label}
              </Typography>
            </Box>
          </Box>
          <Box sx={{ mb: 1 }}>
            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
              Tempo total: {formatWorkedTime(workedTime)} / 8h
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={Math.min(100, percent)}
            sx={{
              height: 18,
              borderRadius: 9,
              background: '#e9e4f0',
              transition: 'all 0.7s cubic-bezier(.4,0,.2,1)',
              '& .MuiLinearProgress-bar': {
                background: isOvertime ? '#f44336' : (percent >= 100 ? '#43a047' : '#6c48e6'),
                transition: 'width 1s cubic-bezier(.4,0,.2,1)',
                animation: isClockedIn ? 'progressBarAnim 2s linear infinite' : 'none'
              }
            }}
          />
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
            <Typography variant="caption" color={isOvertime ? 'error' : (percent >= 100 ? 'success.main' : 'text.secondary')}>
              {percent}%
            </Typography>
            <Typography variant="caption" color={isOvertime ? 'error' : (percent < 100 ? 'warning.main' : 'success.main')}>
              {isOvertime 
                ? `${formatWorkedTime(workedTime - WORK_DAY_MINUTES)} de hora extra`
                : (percent < 100 ? `${formatWorkedTime(WORK_DAY_MINUTES - workedTime)} restantes` : 'Meta atingida')}
            </Typography>
          </Box>
        </Card>
      </Box>
    );
  };

  const [startDate, setStartDate] = useState(() => {
    const today = new Date();
    const lasWeek = new Date(today.setDate(today.getDate() - today.getDay() - 6));
    return lasWeek.toISOString().split('T')[0];
  });
  
  const [endDate, setEndDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });

  useEffect(() => {
    loadHistory(startDate, endDate);
  }, [startDate, endDate, selectedUserId, user.id]);

  const renderDateFilters = () => (
    <Box sx={{ mb: 3, display: 'flex', gap: 2, alignItems: 'center' }}>
      <TextField
        label="Data Inicial"
        type="date"
        value={startDate}
        onChange={(e) => setStartDate(e.target.value)}
        InputLabelProps={{ shrink: true }}
        inputProps={{ max: endDate }}
        sx={{ width: 200 }}
      />
      {isAdmin && (
        <TextField
          label="Data Final"
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          InputLabelProps={{ shrink: true }}
          inputProps={{ min: startDate }}
          sx={{ width: 200 }}
        /> 
      )}
      {/* <Button
        variant="outlined"
        startIcon={<Refresh />}
        onClick={() => loadHistory(startDate, endDate)}
        // disabled={loadingPeriod}
      >
        Atualizar
      </Button> */}
    </Box>
  );

  const [adjustmentModalOpen, setAdjustmentModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [newTimeRecord, setNewTimeRecord] = useState({
    eventTimestamp: '',
    details: '',
    notes: ''
  });
  const [loadingAdjustment, setLoadingAdjustment] = useState(false);


  const handleCloseAdjustmentModal = () => {
    setAdjustmentModalOpen(false);
    setSelectedRecord(null);
    setNewTimeRecord({
      eventTimestamp: '',
      details: '',
      notes: ''
    });
  };

  const handleSaveAdjustment = async () => {
    if (!selectedRecord) return;

    setLoadingAdjustment(true);
    try {
      await TimeClockService.requestTimeAdjustment(selectedRecord.id, {
        eventTimestamp: newTimeRecord.eventTimestamp,
        details: newTimeRecord.details,
        notes: newTimeRecord.notes
      });
      toast.success('Solicitação de ajuste enviada com sucesso!');
      handleCloseAdjustmentModal();
      loadHistory();
    } catch (error) {
      toast.error(error.message || 'Erro ao solicitar ajuste');
    } finally {
      setLoadingAdjustment(false);
    }
  };

  const renderAdjustmentModal = () => (
    <Dialog 
      open={adjustmentModalOpen} 
      onClose={handleCloseAdjustmentModal}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle sx={{ 
        bgcolor: '#6c48e6', 
        color: 'white',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        Solicitar Ajuste de Ponto
        <IconButton onClick={handleCloseAdjustmentModal} sx={{ color: 'white' }}>
          <Close />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ mt: 2 }}>
        <Stack spacing={3}>
          <TextField
            label="Horário do Ponto"
            type="datetime-local"
            value={newTimeRecord.eventTimestamp}
            onChange={(e) => setNewTimeRecord(prev => ({ ...prev, eventTimestamp: e.target.value }))}
            InputLabelProps={{ shrink: true }}
            fullWidth
          />
          <FormControl fullWidth>
            <InputLabel>Tipo de Ponto</InputLabel>
            <Select
              value={newTimeRecord.details}
              label="Tipo de Ponto"
              onChange={(e) => setNewTimeRecord(prev => ({ ...prev, details: e.target.value }))}
            >
              <MenuItem value="Entrada">Entrada</MenuItem>
              <MenuItem value="Saída">Saída</MenuItem>
            </Select>
          </FormControl>
          <TextField
            label="Observações"
            multiline
            rows={4}
            value={newTimeRecord.notes}
            onChange={(e) => setNewTimeRecord(prev => ({ ...prev, notes: e.target.value }))}
            fullWidth
          />
          {selectedRecord && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Registro Original:
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                <Chip 
                  label={`Horário: ${formatDateTime(selectedRecord.eventTimestamp)}`}
                  color="primary"
                  variant="outlined"
                />
                <Chip 
                  label={`Tipo: ${selectedRecord.details}`}
                  color="primary"
                  variant="outlined"
                />
              </Box>
            </Box>
          )}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 2, bgcolor: '#f5f5f5' }}>
        <Button 
          onClick={handleCloseAdjustmentModal}
          variant="outlined"
          color="inherit"
        >
          Cancelar
        </Button>
        <Button
          onClick={handleSaveAdjustment}
          variant="contained"
          color="primary"
          disabled={loadingAdjustment}
          startIcon={loadingAdjustment ? <CircularProgress size={20} /> : <Save />}
        >
          {loadingAdjustment ? 'Enviando...' : 'Solicitar Ajuste'}
        </Button>
      </DialogActions>
    </Dialog>
  );

  const [editDayModalOpen, setEditDayModalOpen] = useState(false);
  const [editingDayRecords, setEditingDayRecords] = useState([]);
  const [editingDay, setEditingDay] = useState('');
  const [editingNotes, setEditingNotes] = useState('');

  const handleOpenEditDayModal = (date, records) => {
    setEditingDay(date);
    setEditingDayRecords(records.map(r => ({ 
      id: r.id,
      eventTimestamp: r.eventTimestamp
    })).sort((a, b) => new Date(a.eventTimestamp) - new Date(b.eventTimestamp)));
    setEditingNotes('');
    setEditDayModalOpen(true);
  };

  const handleCloseEditDayModal = () => {
    setEditDayModalOpen(false);
    setEditingDay('');
    setEditingDayRecords([]);
    setEditingNotes('');
  };

  const handleAddRecord = (position = null) => {
    if (position === null) {
      const newRecord = {
        id: `temp_${Date.now()}`,
        eventTimestamp: new Date().toISOString().slice(0, 16)
      };
      setEditingDayRecords(prev => [...prev, newRecord].sort((a, b) => new Date(a.eventTimestamp) - new Date(b.eventTimestamp)));
    } else {
      const prevRecord = editingDayRecords[position];
      const nextRecord = editingDayRecords[position + 1];
      
      if (prevRecord && nextRecord) {
        const prevTime = new Date(prevRecord.eventTimestamp).getTime();
        const nextTime = new Date(nextRecord.eventTimestamp).getTime();
        const avgTime = new Date((prevTime + nextTime) / 2);
        
        const newRecord = {
          id: `temp_${Date.now()}`,
          eventTimestamp: avgTime.toISOString().slice(0, 16)
        };
        
        setEditingDayRecords(prev => {
          const newRecords = [...prev];
          newRecords.splice(position + 1, 0, newRecord);
          return newRecords;
        });
      } else {
        const newRecord = {
          id: `temp_${Date.now()}`,
          eventTimestamp: new Date().toISOString().slice(0, 16)
        };
        setEditingDayRecords(prev => [...prev, newRecord].sort((a, b) => new Date(a.eventTimestamp) - new Date(b.eventTimestamp)));
      }
    }
  };

  const handleEditDayRecordChange = (idx, value) => {
    setEditingDayRecords(prev => {
      const newRecords = [...prev];
      newRecords[idx] = { ...newRecords[idx], eventTimestamp: value };
      return newRecords.sort((a, b) => new Date(a.eventTimestamp) - new Date(b.eventTimestamp));
    });
  };

  const handleRemoveRecord = (id) => {
    setEditingDayRecords(prev => prev.filter(r => r.id !== id));
  };

  const handleSaveEditDay = async () => {
    try {
      setLoadingAdjustment(true);
      for (const rec of editingDayRecords.filter(r => !r.id.startsWith('temp_'))) {
        await TimeClockService.deleteTimeRecord(rec.id);
      }
      for (const rec of editingDayRecords) {
        await TimeClockService.requestTimeAdjustment(null, {
          eventTimestamp: rec.eventTimestamp,
          notes: editingNotes
        });
      }
      toast.success('Ajustes salvos com sucesso!');
      handleCloseEditDayModal();
      loadHistory();
    } catch (error) {
      toast.error(error.message || 'Erro ao salvar ajustes');
    } finally {
      setLoadingAdjustment(false);
    }
  };

  const renderEditDayModal = () => (
    <Dialog 
      open={editDayModalOpen} 
      onClose={handleCloseEditDayModal}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle sx={{ bgcolor: '#6c48e6', color: 'white' }}>
        Editar registros do dia {editingDay && new Date(editingDay).toLocaleDateString('pt-BR', {
          weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric'
        })}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={3} sx={{ mt: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              Horários do dia
            </Typography>
            <Button
              startIcon={<Add />}
              onClick={() => handleAddRecord()}
              variant="outlined"
              color="primary"
            >
              Adicionar Horário
            </Button>
          </Box>
          
          {editingDayRecords.map((rec, idx) => (
            <React.Fragment key={rec.id}>
              <Box sx={{ 
                display: 'flex', 
                gap: 2, 
                alignItems: 'center',
                border: '1px solid #eee',
                borderRadius: 2,
                p: 2
              }}>
                <TextField
                  label="Horário"
                  type="datetime-local"
                  value={rec.eventTimestamp ? new Date(rec.eventTimestamp).toISOString().slice(0, 16) : ''}
                  onChange={e => handleEditDayRecordChange(idx, e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  fullWidth
                />
                <IconButton 
                  color="error" 
                  onClick={() => handleRemoveRecord(rec.id)}
                  sx={{ ml: 1 }}
                >
                  <Delete />
                </IconButton>
              </Box>
              
              {/* Botão para adicionar entre registros */}
              {idx < editingDayRecords.length - 1 && (
                <Box sx={{ display: 'flex', justifyContent: 'center', my: 1 }}>
                  <Tooltip title="Adiciona um horário na média entre os registros adjacentes">
                    <Button
                      size="small"
                      startIcon={<Add />}
                      onClick={() => handleAddRecord(idx)}
                      variant="text"
                      color="primary"
                    >
                      Adicionar horário entre estes
                    </Button>
                  </Tooltip>
                </Box>
              )}
            </React.Fragment>
          ))}

          <TextField
            label="Observações Gerais"
            multiline
            rows={4}
            value={editingNotes}
            onChange={(e) => setEditingNotes(e.target.value)}
            fullWidth
            placeholder="Adicione observações gerais para esta solicitação de ajuste..."
          />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 2, bgcolor: '#f5f5f5' }}>
        <Button onClick={handleCloseEditDayModal} variant="outlined" color="inherit">
          Cancelar
        </Button>
        <Button
          onClick={handleSaveEditDay}
          variant="contained"
          color="primary"
          disabled={loadingAdjustment || editingDayRecords.length === 0}
          startIcon={loadingAdjustment ? <CircularProgress size={20} /> : <Save />}
        >
          {loadingAdjustment ? 'Salvando...' : 'Salvar Ajustes'}
        </Button>
      </DialogActions>
    </Dialog>
  );

  const renderHistoryByDay = () => {
    if (!history || !Array.isArray(history)) return null;

    return history.map((dayData) => {
      const { date, events } = dayData;
      if (!events || events.length === 0) return null;
      
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString().split('T')[0];
      const currentHistoryIsToday = date === today;
      const dayStatus = getDayStatus(events, currentHistoryIsToday && isClockedIn);
      const workedTime = calculateWorkedTime(events, currentHistoryIsToday && isClockedIn);
      const isOvertime = workedTime > WORK_DAY_MINUTES;
      
      return (
        <Box key={date} sx={{ mb: 3 }}>
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            mb: 2, 
            pl: 2,
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#6c48e6' }}>
                {getDayLabel(date)}
              </Typography>
              {!currentHistoryIsToday ? (
                <Stack direction="row" spacing={1}>
                  <Chip 
                    label={`Tempo: ${formatWorkedTime(workedTime)}`}
                    color={isOvertime ? 'error' : 'primary'}
                    variant="outlined"
                    sx={{ fontWeight: 600 }}
                  />
                  <Chip 
                    label={dayStatus.label}
                    color={dayStatus.color}
                    variant="outlined"
                    sx={{ fontWeight: 600 }}
                  />
                  {isOvertime && (
                    <Chip 
                      label={`+${formatWorkedTime(workedTime - WORK_DAY_MINUTES)} extra`}
                      color="error"
                      variant="outlined"
                      sx={{ fontWeight: 600 }}
                    />
                  )}
                </Stack>
              ) : (
                <Chip 
                  label={`Expediente em andamento`}
                  color="primary"
                  sx={{ fontWeight: 600 }}
                />
              )}
            </Box>
            {!currentHistoryIsToday && (
              <Tooltip title="Editar todos os horários do dia">
                <IconButton 
                  color="primary" 
                  onClick={() => handleOpenEditDayModal(date, events)}
                  disabled={events.length % 2 !== 0}
                >
                  <Edit />
                </IconButton>
              </Tooltip>
            )}
          </Box>
          <Paper sx={{ borderRadius: 4, background: '#f7f8fa', overflow: 'hidden' }}>
            {events.map((event, index) => (
              <React.Fragment key={event.id}>
                <ListItem 
                  alignItems="flex-start"
                  sx={{
                    transition: 'all 0.2s',
                    '&:hover': {
                      bgcolor: 'rgba(108, 72, 230, 0.04)',
                      cursor: 'pointer'
                    }
                  }}
                >
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: event.details === 'Entrada' ? 'success.main' : 'error.main' }}>
                      {event.details === 'Entrada' ? <Login /> : <Logout />}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Typography variant="h6" sx={{ fontWeight: 700, color: '#6c48e6' }}>
                        {new Date(event.eventTimestamp).toLocaleTimeString('pt-BR', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </Typography>
                    }
                    secondary={
                      <>
                        <Typography component="span" variant="body2" color="text.primary" sx={{ fontWeight: 600 }}>
                          {event.details}
                        </Typography>
                        {isAdmin && event.user && (
                          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                            Usuário: {event.user.profile?.full_name || event.user.username}
                          </Typography>
                        )}
                      </>
                    }
                  />
                </ListItem>
                {index < events.length - 1 && <Divider />}
              </React.Fragment>
            ))}
          </Paper>
        </Box>
      );
    }).filter(Boolean);
  };

  return (
    <Box sx={{ p: 3, background: 'linear-gradient(120deg, #f7f8fa 60%, #e9e4f0 100%)', minHeight: '100vh' }}>
      <Grid container spacing={4}>
        <Grid item xs={12} md={7}>
          <Card sx={{ height: '100%', boxShadow: 4, borderRadius: 5, p: 2, border: '2px solid #6c48e6' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 2 }}>
                <CalendarToday sx={{ fontSize: 40, color: '#6c48e6' }} />
                <Typography variant="h4" component="h1" sx={{ fontWeight: 900, color: '#6c48e6', letterSpacing: 1, flex: 1 }}>
                  {isAdmin ? 'Histórico do Dia' : 'Meus Registros de Ponto'}
                </Typography>
                {isAdmin && (
                  <FormControl sx={{ minWidth: 220 }} size="small" disabled={usersLoading}>
                    <InputLabel id="user-select-label">Filtrar usuário</InputLabel>
                    <Select
                      labelId="user-select-label"
                      value={selectedUserId}
                      label="Filtrar usuário"
                      onChange={e => setSelectedUserId(e.target.value)}
                      displayEmpty
                      renderValue={selected => {
                        if (!selected || selected === 0) return <span style={{ color: '#aaa' }}>Todos os usuários</span>;
                        const u = users.find(u => u.id === Number(selected));
                        return (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Avatar src={u?.profile?.image_profile} sx={{ width: 24, height: 24 }} />
                            <span>{u?.username || u?.profile?.full_name}</span>
                          </Box>
                        );
                      }}
                    >
                      <MenuItem value={0}><Person sx={{ mr: 1 }} /> Todos os usuários</MenuItem>
                      {users.map(u => (
                        <MenuItem key={u.id} value={u.id}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Avatar src={u.profile?.image_profile} sx={{ width: 24, height: 24 }} />
                            <span>{u.username || u.profile?.full_name}</span>
                          </Box>
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}
              </Box>

              {renderDateFilters()}
              {renderUserProgress()}

              {isAdmin && renderCardsReport()}
              {isAdmin && (
                <Box sx={{ mb: 3 }}>
                    <TextField
                      fullWidth
                    label="Buscar"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Search />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Box>
              )}

              {/* <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
                <Button
                  variant="outlined"
                  startIcon={<Refresh />}
                  onClick={loadHistory}
                  disabled={loading}
                  sx={{ fontWeight: 700 }}
                >
                  Atualizar
                </Button>
              </Box> */}

              {loading ? (
                <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
                  <CircularProgress />
                </Box>
              ) : Object.keys(history).length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Typography variant="body1" color="text.secondary">
                    Nenhum registro encontrado para o período selecionado
                  </Typography>
                </Box>
              ) : (
                renderHistoryByDay()
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Card de Ponto em destaque */}
        <Grid item xs={12} md={5}>
          <Card sx={{
            height: '100%',
            boxShadow: 8,
            borderRadius: 5,
            background: 'linear-gradient(135deg, #e9e4f0 0%, #d3cce3 100%)',
            p: 2,
            border: '2px solid #6c48e6'
          }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, justifyContent: 'center' }}>
                <AccessTime sx={{ fontSize: 56, mr: 2, color: '#6c48e6' }} />
                <Typography variant="h3" component="h1" sx={{ fontWeight: 900, color: '#6c48e6', letterSpacing: 1 }}>
                  Ponto Diário
                </Typography>
              </Box>

              {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {error}
                </Alert>
              )}

              <Box sx={{ textAlign: 'center', mb: 4 }}>
                <Typography variant="h6" gutterBottom sx={{ color: '#6c48e6', fontWeight: 700, letterSpacing: 0.5 }}>
                  Status Atual
                </Typography>
                <Typography
                  variant="h3"
                  color={isClockedIn ? 'success.main' : 'error.main'}
                  gutterBottom
                  sx={{ fontWeight: 900, letterSpacing: 1 }}
                >
                  {isClockedIn ? 'Em andamento' : 'Ativo'}
                </Typography>
                {lastPoint && (
                  <Typography variant="body1" color="text.secondary" sx={{ fontWeight: 600 }}>
                    Último registro: {formatDateTime(lastPoint.eventTimestamp)}
                  </Typography>
                )}
              </Box>

              <Button
                variant="contained"
                size="large"
                fullWidth
                color={isClockedIn ? 'error' : 'success'}
                startIcon={isClockedIn ? <Stop /> : <PlayArrow />}
                onClick={handlePoint}
                disabled={loading}
                sx={{ mb: 2, fontWeight: 900, fontSize: 22, py: 2.5, borderRadius: 4, letterSpacing: 1 }}
              >
                {isClockedIn ? 'Registrar Saída' : 'Registrar Entrada'}
              </Button>

              {loading && (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
                  <CircularProgress />
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      {renderAdjustmentModal()}
      {renderEditDayModal()}
    </Box>
  );
};

// Estilo global para animação da barra
const style = document.createElement('style');
style.innerHTML = `
@keyframes progressBarAnim {
  0% { filter: brightness(1); }
  50% { filter: brightness(1.2); }
  100% { filter: brightness(1); }
}`;
document.head.appendChild(style);

export default TimeClockPage; 