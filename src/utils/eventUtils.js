// src/utils/eventUtils.js
import { parseLocal, formatLocalDate, toLocalISOString } from './dateUtils';

export const adjustEventDates = (changes) => {
  try {
    let start = parseLocal(changes.startDate);
    let end = parseLocal(changes.endDate);
    
    // Ajusta horários zerados
    if (start.getHours() === 0 && start.getMinutes() === 0) {
      start.setHours(9, 0, 0, 0);
    }
    if (end.getHours() === 0 && end.getMinutes() === 0) {
      end.setHours(10, 0, 0, 0);
    }
    
    // Se os dias forem diferentes, força o end a ser no mesmo dia do start
    if (end.getDate() !== start.getDate()) {
      end.setDate(start.getDate());
    }
    
    return {
      ...changes,
      startDate: toLocalISOString(start),
      endDate: toLocalISOString(end),
      developmentHours: (end - start) / (1000 * 60 * 60),
      estimatedDelivery: toLocalISOString(end)
    };
  } catch (error) {
    console.error("Erro ao processar datas:", error);
    return changes;
  }
};
