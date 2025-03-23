// src/shared/helpers/splitUtils.js

/**
 * Se o evento estiver dividido (split.isSplit true), cria para cada parte um novo objeto de evento
 * com startDate e endDate correspondentes à parte, mantendo os demais dados do evento original.
 */
export const expandSplitEvents = (events) => {
  if (!Array.isArray(events)) {
    return [];
  }
  return events.reduce((acc, event) => {
    if (event.split?.isSplit && Array.isArray(event.split.parts) && event.split.parts.length > 0) {
      // Para cada parte, cria um novo evento com os dados da parte
      event.split.parts.forEach((part, index) => {
        acc.push({
          ...event,
          // sobrescreve as datas com as da parte
          startDate: part.startDate,
          endDate: part.endDate,
          // adiciona um identificador da parte e referencia ao evento original
          splitPartIndex: index,
          parentId: event.id,
        });
      });
    } else {
      acc.push(event);
    }
    return acc;
  }, []);
};


export const updateCommonFields = (prevData, taskId, commonData) => {
  return prevData.map((event) => {
    if (event.taskId === taskId) {
      return {
        ...event,
        cardInfo: { ...event.cardInfo, ...commonData.cardInfo },
        // Atualize também outros campos comuns se necessário
      };
    }
    return event;
  });
};