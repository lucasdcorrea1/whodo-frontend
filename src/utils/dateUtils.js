// src/utils/dateUtils.js

export const toLocalISOString = (date) => {
  if (!(date instanceof Date)) return '';
  const pad = (n) => String(n).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  const seconds = pad(date.getSeconds());
  // Calcula o offset em minutos e converte para hh:mm
  const tzo = -date.getTimezoneOffset();
  const diff = tzo >= 0 ? '+' : '-';
  const offsetHours = pad(Math.floor(Math.abs(tzo) / 60));
  const offsetMinutes = pad(Math.abs(tzo) % 60);
  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}${diff}${offsetHours}:${offsetMinutes}`;
};

export const parseLocal = (dateInput) => {
  if (dateInput instanceof Date) return dateInput;
  if (typeof dateInput === 'string') {
    const [datePart, timePart] = dateInput.split('T');
    const [year, month, day] = datePart.split('-').map(Number);
    let hh = 0,
      mm = 0;
    if (timePart) {
      const parts = timePart.split(':');
      hh = Number(parts[0]) || 0;
      mm = Number(parts[1]) || 0;
    }
    return new Date(year, month - 1, day, hh, mm, 0, 0);
  }
  return new Date(dateInput);
};

export const formatLocalDate = (date) => {
  const year = date.getFullYear();
  const month = ('0' + (date.getMonth() + 1)).slice(-2);
  const day = ('0' + date.getDate()).slice(-2);
  const hours = ('0' + date.getHours()).slice(-2);
  const minutes = ('0' + date.getMinutes()).slice(-2);
  return `${year}-${month}-${day}T${hours}:${minutes}`;
};
