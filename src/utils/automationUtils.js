// Tipos de gatilhos disponíveis
export const TRIGGER_TYPES = {
  STATUS_CHANGE: 'status_change',
  DUE_DATE: 'due_date',
  ASSIGNEE_CHANGE: 'assignee_change',
  TAG_ADDED: 'tag_added',
  TAG_REMOVED: 'tag_removed',
  CARD_CREATED: 'card_created',
  CARD_UPDATED: 'card_updated',
  COMMENT_ADDED: 'comment_added',
  ATTACHMENT_ADDED: 'attachment_added',
};

// Tipos de condições disponíveis
export const CONDITION_TYPES = {
  IF_STATUS: 'if_status',
  IF_DUE_DATE: 'if_due_date',
  IF_ASSIGNEE: 'if_assignee',
  IF_TAG: 'if_tag',
  IF_PRIORITY: 'if_priority',
  IF_WORKSPACE: 'if_workspace',
  IF_HAS_ATTACHMENT: 'if_has_attachment',
  IF_HAS_COMMENT: 'if_has_comment',
};

// Tipos de ações disponíveis
export const ACTION_TYPES = {
  MOVE_CARD: 'move_card',
  CHANGE_STATUS: 'change_status',
  CHANGE_ASSIGNEE: 'change_assignee',
  ADD_TAG: 'add_tag',
  REMOVE_TAG: 'remove_tag',
  SEND_NOTIFICATION: 'send_notification',
  CREATE_ORDER: 'create_order',
  UPDATE_CARD: 'update_card',
  ADD_COMMENT: 'add_comment',
  ADD_ATTACHMENT: 'add_attachment',
};

// Função para validar a automação
export const validateAutomation = (blocks) => {
  if (!blocks || blocks.length === 0) return false;

  const hasTrigger = blocks.some((block) => block.type === 'trigger' && block.config.trigger);
  const hasAction = blocks.some((block) => block.type === 'action' && block.config.action);

  // Validar ordem dos blocos
  const triggerIndex = blocks.findIndex((block) => block.type === 'trigger');
  const actionIndex = blocks.findIndex((block) => block.type === 'action');
  const conditionIndex = blocks.findIndex((block) => block.type === 'condition');

  if (triggerIndex === -1 || actionIndex === -1) return false;
  if (triggerIndex > actionIndex) return false;
  if (conditionIndex !== -1 && (conditionIndex < triggerIndex || conditionIndex > actionIndex)) return false;

  return hasTrigger && hasAction;
};

// Funções de formatação para exibição
export const formatBlockType = (type) => {
  const types = {
    trigger: 'Gatilho',
    condition: 'Condição',
    action: 'Ação',
  };
  return types[type] || type;
};

export const formatTriggerType = (type) => {
  const types = {
    status_change: 'Mudança de Status',
    due_date: 'Data de Vencimento',
    assignee_change: 'Mudança de Responsável',
    tag_added: 'Tag Adicionada',
    tag_removed: 'Tag Removida',
    card_created: 'Card Criado',
    card_updated: 'Card Atualizado',
    comment_added: 'Comentário Adicionado',
    attachment_added: 'Anexo Adicionado',
  };
  return types[type] || type;
};

export const formatConditionType = (type) => {
  const types = {
    if_status: 'Se Status',
    if_due_date: 'Se Data de Vencimento',
    if_assignee: 'Se Responsável',
    if_tag: 'Se Tag',
    if_priority: 'Se Prioridade',
    if_workspace: 'Se Workspace',
    if_has_attachment: 'Se Tem Anexo',
    if_has_comment: 'Se Tem Comentário',
  };
  return types[type] || type;
};

export const formatActionType = (type) => {
  const types = {
    move_card: 'Mover Card',
    change_status: 'Alterar Status',
    change_assignee: 'Alterar Responsável',
    add_tag: 'Adicionar Tag',
    remove_tag: 'Remover Tag',
    send_notification: 'Enviar Notificação',
    create_order: 'Criar Pedido',
    update_card: 'Atualizar Card',
    add_comment: 'Adicionar Comentário',
    add_attachment: 'Adicionar Anexo',
  };
  return types[type] || type;
}; 