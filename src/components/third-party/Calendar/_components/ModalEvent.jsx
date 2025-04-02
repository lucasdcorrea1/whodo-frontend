import React, { useEffect, useLayoutEffect, useState } from 'react';

import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  MenuItem,
  Select,
  Switch,
  Button,
  TextField,
  Box,
  InputLabel,
  Typography,
  Chip,
  Stack
} from '@mui/material';

import PriorityHighIcon from '@mui/icons-material/PriorityHigh';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';

import {
  priorityOptions,
  toDatetimeLocalString,
} from '../utils/calendarUtils';

import { useCards } from 'contexts/card/cards';
import UserService from 'services/UserService';
import CompanyService from 'services/CompanyService';

const ModalEvent = ({
  open,
  onClose,
  currentEvent,
  formValues,
  setFormValues,
}) => {
  const { updateCard, createCard, updateCardAssigment } = useCards();
  const isScheduled = formValues.scheduled || false;
  const [assignedUser, setAssignedUser] = useState("");

  const currentPriority = formValues.priority || 0;
  const priorityObj = priorityOptions.find((p) => p.value === Number(currentPriority));

  const handleStartDateChange = (e) => {
    const newStart = e.target.value;
    setFormValues((prev) => {
      const currentDevHours = Number(prev.developmentHours) || 0;
      const newEstimated =
        newStart && currentDevHours
          ? toLocalISOString(new Date(new Date(newStart).getTime() + currentDevHours * 60 * 60 * 1000))
          : '';
      return {
        ...prev,
        startDate: newStart,
        endDate: newEstimated,
        // estimatedDelivery: newEstimated
      };
    });
  };

  // Manipulação das datas de fim
  const handleEndDateChange = (e) => {
    const newEnd = e.target.value;
    setFormValues((prev) => {
      const start = prev.startDate ? new Date(prev.startDate) : null;
      const devHours = start ? ((new Date(newEnd) - start) / (1000 * 60 * 60)).toFixed(2) : prev.developmentHours;
      return {
        ...prev,
        endDate: newEnd,
        developmentHours: devHours,
        // estimatedDelivery: newEnd
      };
    });
  };

  // Manipulação das horas de desenvolvimento
  const handleDevelopmentHoursChange = (e) => {
    const newDevHours = e.target.value;
    setFormValues((prev) => {
      const start = prev.startDate ? new Date(prev.startDate) : null;
      const newEstimated = start
        ? toDatetimeLocalString(new Date(start.getTime() + Number(newDevHours) * 60 * 60 * 1000))
        : '';

      return {
        ...prev,
        developmentHours: newDevHours,
        // estimatedDelivery: newEstimated,
        endDate: newEstimated
      };
    });
  };

  const handleScheduledToggle = (e) => {
    const { checked } = e.target;
    setFormValues((prev) => ({ ...prev, scheduled: checked }));
  };

  const onSave = async () => {
    const { isEditing } = formValues;

    const originalDate = new Date(formValues.estimatedDelivery);
    const newEstimatedDelivery = new Date(formValues.estimatedDelivery);

    newEstimatedDelivery.setHours(
      originalDate.getHours(),
      originalDate.getMinutes(),
      originalDate.getSeconds(),
      originalDate.getMilliseconds()
    );

    const updatedCards = {
      ...currentEvent,
      ...formValues,
      startDate: new Date(formValues.startDate),
      endDate: new Date(formValues.endDate),
      estimatedDelivery: newEstimatedDelivery.toISOString(),
      developmentHours: Number(formValues.developmentHours),
      companyId: formValues.companyId,
      isEditing: !!formValues.isEditing,
    };

    if (isEditing) {
      // updatedCards.companyId = null;
      delete updatedCards.company;
      // TODO: Tirar essa gambiarra 
      updateCard(updatedCards).then(() => {
        if (assignedUser) {
          updateCardAssigment({
            card_id: updatedCards.id,
            user_id: assignedUser
          }).then(() => {
            onClose();
          });
        } else {
          onClose();
        }
      });
    } else {
      delete updatedCards.id;
      createCard(updatedCards).then((res) => {

        if (assignedUser) {
          updateCardAssigment({
            card_id: res.card.id,
            user_id: assignedUser
          }).then(() => {
            onClose();
          });
        } else {
          onClose();
        }
      });
    }

    setAssignedUser(false);
  };

  const [users, setUsers] = useState(null);
  const [companies, setCompanies] = useState(null);
  useEffect(() => {
    if (!open) {
      setAssignedUser(false);
      return;
    };

    setAssignedUser(currentEvent?.assignedUser?.id || false);

    CompanyService.listCompanies().then((response) => {
      setCompanies(response);
    });

    UserService.getUsers().then((response) => {
      setUsers(response);
    });
  }, [open]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{currentEvent ? 'Editar Evento' : 'Criar Evento'}</DialogTitle>
      <DialogContent>
        {/* Seção de Informações Básicas */}
        <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Informações Básicas
          </Typography>
          <FormControlLabel
            control={
              <Switch
                checked={isScheduled}
                onChange={handleScheduledToggle}
                color="success"
                name="scheduled"
              />
            }
            label={
              <Box display="flex" alignItems="center" gap={0.5}>
                <EventAvailableIcon sx={{ fontSize: 20 }} />
                <Typography variant="body2">Agendado</Typography>
              </Box>
            }
          />
        </Stack>
        <TextField
          autoFocus
          margin="dense"
          name="title"
          label="Título"
          fullWidth
          variant="outlined"
          value={formValues.title}
          onChange={(e) => setFormValues((prev) => ({ ...prev, title: e.target.value }))}
        />
        {/* Datas: Início e Fim */}
        <Stack direction="row" spacing={2} mt={2}>
          <TextField
            fullWidth
            margin="dense"
            name="startDate"
            label="Início"
            type="datetime-local"
            variant="outlined"
            value={formValues.startDate}
            onChange={handleStartDateChange}
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            fullWidth
            margin="dense"
            name="endDate"
            label="Fim"
            type="datetime-local"
            variant="outlined"
            value={formValues.endDate}
            onChange={handleEndDateChange}
            InputLabelProps={{ shrink: true }}
          />
        </Stack>
        <TextField
          margin="dense"
          name="customData"
          label="Local / Dados Customizados"
          fullWidth
          variant="outlined"
          value={formValues.customData}
          onChange={(e) => setFormValues((prev) => ({ ...prev, customData: e.target.value }))}
          sx={{ mt: 2 }}
        />
        {/* Prioridade */}
        <Stack direction="row" spacing={2} mt={2} alignItems="center">
          <Box flexGrow={1}>
            <TextField
              margin="dense"
              name="priority"
              label="Prioridade"
              select
              fullWidth
              variant="outlined"
              value={formValues.priority}
              onChange={(e) => setFormValues((prev) => ({ ...prev, priority: e.target.value }))}
            >
              {priorityOptions.map((p) => (
                <MenuItem key={p.value} value={p.value}>
                  {p.label}
                </MenuItem>
              ))}
            </TextField>
          </Box>
          {priorityObj && (
            <Chip
              label={priorityObj.label}
              icon={<PriorityHighIcon />}
              sx={{
                backgroundColor: priorityObj.color,
                color: '#fff',
                fontWeight: 'bold',
                '& .MuiChip-icon': { color: '#fff' }
              }}
            />
          )}
        </Stack>
        {/* Status */}
        <FormControl fullWidth variant="outlined" sx={{ mt: 2 }}>
          <InputLabel id="status-label">Status</InputLabel>
          <Select
            labelId="status-label"
            name="status"
            value={formValues.status}
            onChange={(e) => setFormValues((prev) => ({ ...prev, status: e.target.value }))}
            label="Status"
          >
            <MenuItem value="todo">A Fazer</MenuItem>
            <MenuItem value="in-progress">Em Andamento</MenuItem>
            <MenuItem value="done">Concluído</MenuItem>
          </Select>
        </FormControl>
        {/* Estimativa de Entrega */}
        <TextField
          margin="dense"
          name="estimatedDelivery"
          label="Estimativa de Entrega"
          type="datetime-local"
          fullWidth
          variant="outlined"
          value={formValues.estimatedDelivery}
          onChange={(e) => setFormValues((prev) => ({ ...prev, estimatedDelivery: e.target.value }))}
          InputLabelProps={{ shrink: true }}
          sx={{ mt: 2 }}
        />
        {/* Horas de Desenvolvimento */}
        <TextField
          margin="dense"
          name="developmentHours"
          label="Horas de Desenvolvimento"
          type="number"
          fullWidth
          variant="outlined"
          value={formValues.developmentHours}
          onChange={handleDevelopmentHoursChange}
          InputLabelProps={{ shrink: true }}
          sx={{ mt: 2 }}
        />
        <FormControl fullWidth variant="outlined" sx={{ mt: 2 }}>
          <InputLabel id="assigned-user-label">Atribuir Usuário</InputLabel>
          <Select
            labelId="assigned-user-label"
            name="assignedUser"
            value={assignedUser}
            onChange={(e) => setAssignedUser(e.target.value)}
            label="Atribuir Usuário"
          >
            {users && users.map((user) => (
              <MenuItem key={user.id} value={user.id}>
                {user.username}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        {/* Usuários Atribuídos */}
        {/* <FormControl fullWidth variant="outlined" sx={{ mt: 2 }}>
          <InputLabel id="assigned-users-label">Usuários Atribuídos</InputLabel>
          <Select
            labelId="assigned-users-label"
            multiple
            name="assignedUsers"
            value={formValues.assignedUsers}
            onChange={handleNestedMultiChange(setFormValues, 'assignment', 'assignedUsers')}
            input={<OutlinedInput label="Usuários Atribuídos" />}
            renderValue={(selected) =>
              selected
                .map((id) => {
                  const user = mockUsers.find((u) => u.id === id);
                  return user ? user.name : id;
                })
                .join(', ')
            }
            label="Usuários Atribuídos"
          >
            {mockUsers.map((user) => (
              <MenuItem key={user.id} value={user.id}>
                <ListItemText primary={user.name} />
              </MenuItem>
            ))}
          </Select>
        </FormControl> */}
        {/* Projeto */}
        <FormControl fullWidth variant="outlined" sx={{ mt: 2 }}>
          <InputLabel id="project-label">Projeto</InputLabel>
          <Select
            labelId="project-label"
            name="company"
            value={formValues.companyId}
            onChange={(e) => setFormValues((prev) => ({ ...prev, companyId: e.target.value }))}
            label="Projeto"
          >
            {companies && companies.map((company) => (
              <MenuItem key={company.id} value={company.id}>
                {company.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        {/* Comentários */}
        {/* <TextField
          margin="dense"
          name="comments"
          label="Comentários"
          fullWidth
          multiline
          rows={3}
          variant="outlined"
          value={formValues.comments}
          onChange={handleNestedChange(setFormValues, 'cardInfo')}
          sx={{ mt: 2 }}
        /> */}
        {/* Recorrência */}
        {/* <Typography variant="h6" sx={{ mt: 3, mb: 1 }}>
          Recorrência
        </Typography>
        <FormControlLabel
          control={
            <Switch
              checked={formValues.isRecurring}
              onChange={handleNestedSwitchChange(setFormValues, 'recurrence', 'isRecurring')}
              name="isRecurring"
            />
          }
          label="Tornar Recorrente"
        />
        {formValues.isRecurring && (
          <Box sx={{ ml: 3 }}>
            <FormControl fullWidth variant="outlined" sx={{ mt: 2 }}>
              <InputLabel id="recurrence-label">Frequência</InputLabel>
              <Select
                labelId="recurrence-label"
                name="recurrenceType"
                value={formValues.recurrenceType}
                onChange={handleNestedChange(setFormValues, 'recurrence')}
                label="Frequência"
              >
                <MenuItem value="daily">Diária</MenuItem>
                <MenuItem value="weekly">Semanal</MenuItem>
              </Select>
            </FormControl>
            <FormControlLabel
              control={
                <Switch
                  checked={formValues.syncRecurrence}
                  onChange={handleNestedSwitchChange(setFormValues, 'recurrence', 'syncRecurrence')}
                  name="syncRecurrence"
                />
              }
              label="Sincronizar Recorrência"
              sx={{ mt: 1 }}
            />
          </Box>
        )} */}
        {/* Resumo do Agendamento */}
        {/* <Box mt={3} p={2} sx={{ border: '1px solid #ddd', borderRadius: 2, backgroundColor: '#fafafa' }}>
          <Typography variant="subtitle1" gutterBottom>
            Resumo do Agendamento
          </Typography>
          <Stack spacing={1}>
            <Typography variant="body2">
              <strong>Início Geral:</strong> {formatDateTime(formValues.startDate)}
            </Typography>
            <Typography variant="body2">
              <strong>Término Geral:</strong> {formatDateTime(formValues.endDate)}
            </Typography>
            <Typography variant="body2">
              <strong>Duração Estimada:</strong> {formValues.dateInfo.developmentHours ? `${formValues.dateInfo.developmentHours} h` : 'N/A'}
            </Typography>
            <Typography variant="body2">
              <strong>Tempo Executado:</strong> {formValues.tracking?.trackingSummary ? msToHHMMSS(formValues.tracking.trackingSummary.totalTrackedTime) : '00:00:00'}
            </Typography>
            <Typography variant="body2">
              <strong>Comentários Comuns:</strong> {formValues.comments || 'Sem comentários'}
            </Typography>
            <Typography variant="body2">
              <strong>Status:</strong> {formValues.status}
            </Typography>
          </Stack>
          <Box mt={1}>
            <Button variant="outlined" color="secondary" size="small" onClick={() => schedulePartialEvent(formValues)}>
              Split Parcial
            </Button>
          </Box>
        </Box> */}
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose}>Cancelar</Button>
        <Button onClick={onSave} variant="contained" color="primary">
          Salvar
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ModalEvent;
