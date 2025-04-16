import React, { useState, useEffect } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import './styles.css';

const Timer = ({ startTime, totalTrackedTime }) => {
  const [elapsedTime, setElapsedTime] = useState(0);

  useEffect(() => {
    if (!startTime) return;

    const timer = setInterval(() => {
      const now = new Date();
      const elapsed = Math.floor((now - new Date(startTime)) / 1000);
      setElapsedTime(elapsed);
    }, 1000);

    return () => clearInterval(timer);
  }, [startTime]);

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    return `${hours.toString().padStart(2, '0')}:${minutes
      .toString()
      .padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  if (!startTime) {
    return <div className="timer-value">00:00:00</div>;
  }

  return (
    <div className="timer">
      <div className="timer-value">{formatTime(elapsedTime)}</div>
      <div className="timer-label">
        desde {formatDistanceToNow(new Date(startTime), { locale: ptBR, addSuffix: true })}
      </div>
    </div>
  );
};

export default Timer; 