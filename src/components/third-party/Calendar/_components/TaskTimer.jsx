import React, { useState, useEffect } from 'react';
import { Button, Typography, Box } from '@mui/material';

const TaskTimer = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [endTime, setEndTime] = useState(null);

  // Função para iniciar/parar o timer
  const toggleTimer = () => {
    if (!isRunning) {
      // Iniciar o timer
      const now = new Date();
      setStartTime(now);
      setEndTime(null);
      setIsRunning(true);
    } else {
      // Parar o timer
      setEndTime(new Date());
      setIsRunning(false);
    }
  };

  return (
    <Box sx={{ p: 2, border: '1px solid #ccc', borderRadius: 2 }}>
      <Button variant="contained" color="primary" onClick={toggleTimer}>
        {isRunning ? 'Parar Tarefa' : 'Iniciar Tarefa'}
      </Button>
      <Box sx={{ mt: 2 }}>
        {startTime && (
          <Typography variant="body1">
            Início: {startTime.toLocaleTimeString()}
          </Typography>
        )}
        {endTime && (
          <Typography variant="body1">
            Fim: {endTime.toLocaleTimeString()}
          </Typography>
        )}
      </Box>
    </Box>
  );
};

export default TaskTimer;
