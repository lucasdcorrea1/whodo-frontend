// Mock de status
export const STATUS_OPTIONS = [
  { value: 'a_fazer', label: 'A Fazer' },
  { value: 'em_progresso', label: 'Em Progresso' },
  { value: 'concluido', label: 'Concluído' },
  { value: 'aprovado', label: 'Aprovado' },
  { value: 'reprovado', label: 'Reprovado' }
];

// Mock de tipos de pedido
export const ORDER_TYPES = [
  { value: 'express', label: 'Express' },
  { value: 'normal', label: 'Normal' },
  { value: 'custom', label: 'Personalizado' }
];

// Mock de tipos de notificação
export const NOTIFICATION_TYPES = [
  { value: 'sms', label: 'SMS' },
  { value: 'email', label: 'E-mail' },
  { value: 'push', label: 'Push' }
];

// Blocos prontos de CRUD para Kanban/Card e Pedido
export const READY_TRIGGERS = [
  { type: 'trigger', label: 'Card criado (Kanban)', config: { type: 'card_created', entity: 'card' } },
  { type: 'trigger', label: 'Card alterado (Kanban)', config: { type: 'card_updated', entity: 'card' } },
  { type: 'trigger', label: 'Pedido criado', config: { type: 'pedido_created', entity: 'pedido' } },
  { type: 'trigger', label: 'Pedido alterado', config: { type: 'pedido_updated', entity: 'pedido' } }
];

export const READY_IFS = [
  { type: 'condition', label: 'Status = Aprovado', config: { field: 'status' }, branches: [{ value: 'Aprovado', next: [] }, { value: 'Outro', next: [] }] },
  { type: 'condition', label: 'Status = Concluído', config: { field: 'status' }, branches: [{ value: 'Concluído', next: [] }, { value: 'Outro', next: [] }] },
  { type: 'condition', label: 'Valor > 1000', config: { field: 'valor', operator: '>', value: 1000 }, branches: [{ value: '> 1000', next: [] }, { value: '<= 1000', next: [] }] }
];

export const READY_ACTIONS = [
  { type: 'action', label: 'Criar Pedido', config: { type: 'criar_pedido', entity: 'pedido', orderType: 'express' } },
  { type: 'action', label: 'Alterar Pedido', config: { type: 'alterar_pedido', entity: 'pedido' } },
  { type: 'action', label: 'Criar Card', config: { type: 'criar_card', entity: 'card' } },
  { type: 'action', label: 'Alterar Card', config: { type: 'alterar_card', entity: 'card' } },
  { type: 'action', label: 'Notificar', config: { type: 'notificar', entity: 'card', notificationType: 'email' } }
]; 