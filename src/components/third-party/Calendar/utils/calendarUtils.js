// Atualiza campos aninhados (ex.: dentro de cardInfo, assignment, etc.)
export const handleNestedChange = (setFormValues, group) => (e) => {
  const { name, value } = e.target;
  setFormValues((prev) => ({
    ...prev,
    [group]: { ...prev[group], [name]: value }
  }));
};

// Atualiza switches (booleanos) dentro de um grupo
export const handleNestedSwitchChange = (setFormValues, group, field) => (e) => {
  const { checked } = e.target;
  setFormValues((prev) => ({
    ...prev,
    [group]: { ...prev[group], [field]: checked }
  }));
};

// Atualiza campos de seleção múltipla em um grupo
export const handleNestedMultiChange = (setFormValues, group, field) => (e) => {
  const { value } = e.target;
  setFormValues((prev) => ({
    ...prev,
    [group]: {
      ...prev[group],
      [field]: typeof value === 'string' ? value.split(',') : value
    }
  }));
};

// --- Opções de Prioridade ---
export const priorityOptions = [
  { value: 0, label: 'N/D', color: '#00000' },
  { value: 1, label: 'Alta', color: '#f44336' },
  { value: 2, label: 'Média', color: '#ff9800' },
  { value: 3, label: 'Baixa', color: '#4caf50' }
];

export const formatDateTime = (dateStr) => {
  if (!dateStr) return 'N/A';
  return new Date(dateStr).toLocaleString();
};

export const msToHHMMSS = (ms) => {
  if (!ms) return '00:00:00';
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
};

export function toDatetimeLocalString(date) {
  const pad = (n) => n < 10 ? '0' + n : n;
  return date.getFullYear() + '-' +
        pad(date.getMonth() + 1) + '-' +
        pad(date.getDate()) + 'T' +
        pad(date.getHours()) + ':' +
        pad(date.getMinutes());
}