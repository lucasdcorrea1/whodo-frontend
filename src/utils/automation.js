// Tipos de gatilhos disponíveis
export const triggerTypes = {
  card_status_change: {
    label: 'Mudança de Status do Card',
    config: {
      fromStatus: {
        type: 'select',
        label: 'Status Inicial',
        required: true
      },
      toStatus: {
        type: 'select',
        label: 'Status Final',
        required: true
      }
    }
  },
  card_created: {
    label: 'Card Criado',
    config: {
      workspace: {
        type: 'select',
        label: 'Workspace',
        required: true
      }
    }
  },
  card_updated: {
    label: 'Card Atualizado',
    config: {
      workspace: {
        type: 'select',
        label: 'Workspace',
        required: true
      }
    }
  },
  card_deleted: {
    label: 'Card Excluído',
    config: {
      workspace: {
        type: 'select',
        label: 'Workspace',
        required: true
      }
    }
  }
};

// Tipos de ações disponíveis
export const actionTypes = {
  change_card_status: {
    label: 'Mudar Status do Card',
    config: {
      status: {
        type: 'select',
        label: 'Novo Status',
        required: true
      }
    }
  },
  transfer_workspace: {
    label: 'Transferir para Workspace',
    config: {
      targetWorkspace: {
        type: 'select',
        label: 'Workspace de Destino',
        required: true
      }
    }
  },
  assign_user: {
    label: 'Atribuir Usuário',
    config: {
      userId: {
        type: 'select',
        label: 'Usuário',
        required: true
      }
    }
  },
  add_label: {
    label: 'Adicionar Etiqueta',
    config: {
      label: {
        type: 'select',
        label: 'Etiqueta',
        required: true
      }
    }
  }
};

// Função para validar a configuração de um gatilho
export const validateTrigger = (trigger) => {
  if (!trigger || !trigger.type) {
    return false;
  }

  const triggerType = triggerTypes[trigger.type];
  if (!triggerType) {
    return false;
  }

  const config = trigger.config || {};
  const requiredFields = Object.entries(triggerType.config)
    .filter(([_, field]) => field.required)
    .map(([key]) => key);

  return requiredFields.every(field => config[field] !== undefined && config[field] !== '');
};

// Função para validar a configuração de uma ação
export const validateAction = (action) => {
  if (!action || !action.type) {
    return false;
  }

  const actionType = actionTypes[action.type];
  if (!actionType) {
    return false;
  }

  const config = action.config || {};
  const requiredFields = Object.entries(actionType.config)
    .filter(([_, field]) => field.required)
    .map(([key]) => key);

  return requiredFields.every(field => config[field] !== undefined && config[field] !== '');
};

// Função para validar uma automação completa
export const validateAutomation = (automation) => {
  if (!automation || !automation.name || !automation.trigger || !automation.actions) {
    return false;
  }

  if (!validateTrigger(automation.trigger)) {
    return false;
  }

  if (!Array.isArray(automation.actions) || automation.actions.length === 0) {
    return false;
  }

  return automation.actions.every(action => validateAction(action));
};

// Função para formatar a descrição de um gatilho
export const formatTriggerDescription = (trigger) => {
  if (!trigger || !trigger.type) {
    return '';
  }

  const triggerType = triggerTypes[trigger.type];
  if (!triggerType) {
    return '';
  }

  const config = trigger.config || {};
  switch (trigger.type) {
    case 'card_status_change':
      return `Quando um card muda de "${config.fromStatus}" para "${config.toStatus}"`;
    case 'card_created':
      return `Quando um card é criado no workspace "${config.workspace}"`;
    case 'card_updated':
      return `Quando um card é atualizado no workspace "${config.workspace}"`;
    case 'card_deleted':
      return `Quando um card é excluído do workspace "${config.workspace}"`;
    default:
      return '';
  }
};

// Função para formatar a descrição de uma ação
export const formatActionDescription = (action) => {
  if (!action || !action.type) {
    return '';
  }

  const actionType = actionTypes[action.type];
  if (!actionType) {
    return '';
  }

  const config = action.config || {};
  switch (action.type) {
    case 'change_card_status':
      return `Mudar o status do card para "${config.status}"`;
    case 'transfer_workspace':
      return `Transferir o card para o workspace "${config.targetWorkspace}"`;
    case 'assign_user':
      return `Atribuir o usuário "${config.userId}" ao card`;
    case 'add_label':
      return `Adicionar a etiqueta "${config.label}" ao card`;
    default:
      return '';
  }
}; 