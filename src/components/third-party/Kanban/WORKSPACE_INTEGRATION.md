# Integração de Workspaces com CustomAppointments

## 🚀 Visão Geral

O sistema foi atualizado para consumir dinamicamente os status das workspaces em todos os componentes de appointment (Kanban e Calendário), eliminando a dependência de dados mockados.

## 🔧 Implementação

### **1. Contexto Global - WorkspaceStatusContext**

Criado um contexto global que:
- ✅ **Carrega todas as workspaces** uma única vez na inicialização
- ✅ **Processa configurações de status** de todas as workspaces
- ✅ **Fornece funções utilitárias** para buscar informações de status
- ✅ **Mantém cache** para performance otimizada
- ✅ **Fallback automático** para configuração padrão

### **2. Componentes Atualizados**

#### **CustomAppointmentAlternativeKanban** ⭐
- ✅ Usa `getStatusInfo(statusId, workspaceId)` para buscar dados dinâmicos
- ✅ Renderiza cores e labels baseados na workspace
- ✅ Suporte completo a todos os status personalizados
- ✅ Fallback para configuração padrão

#### **CustomAppointment**
- ✅ Integração com contexto global
- ✅ Status dinâmicos no calendário
- ✅ Cores e labels personalizados

#### **CustomAppointmentAlternative**
- ✅ Atualizado para usar workspaces
- ✅ Bordas coloridas baseadas no status da workspace

## 📊 Estrutura de Dados

### **Card/Event com Workspace**
```javascript
const cardData = {
  id: 1,
  title: "Implementar Feature X",
  status: "backlog", // ID do status
  workspaceId: 5, // ID da workspace (opcional)
  // ... outros campos
};
```

### **Busca de Status**
```javascript
// No componente
const { getStatusInfo } = useWorkspaceStatus();

// Busca status específico de uma workspace
const statusInfo = getStatusInfo("backlog", 5);
// Retorna: { label: "Backlog", color: "#607d8b", backgroundColor: "#eceff1", order: 0 }

// Busca status com fallback para padrão
const statusInfo = getStatusInfo("todo"); // sem workspaceId
// Retorna: { label: "A Fazer", color: "#f44336", backgroundColor: "#ffebee", order: 0 }
```

## 🎯 Funcionalidades

### **Status Dinâmicos**
- ✅ **Backlog, Em Análise, Aprovado** - Todos os status personalizados funcionam
- ✅ **Cores Personalizadas** - Cada workspace define suas cores
- ✅ **Labels Personalizados** - Nomes configuráveis para cada status
- ✅ **Ordenação** - Ordem definida na workspace

### **Fallback Inteligente**
- ✅ **Workspace não encontrada** → Usa configuração padrão
- ✅ **Status não existe** → Usa status genérico com cor neutra
- ✅ **Erro no JSON** → Fallback gracioso

### **Performance**
- ✅ **Carregamento único** - Workspaces carregadas uma vez
- ✅ **Cache em memória** - Acesso rápido aos dados
- ✅ **Lazy loading** - Apenas quando necessário

## 🔄 Fluxo de Uso

### **1. Inicialização**
```javascript
// App.jsx - Provider configurado
<WorkspaceStatusProvider>
  <CardsProvider>
    {/* Sua aplicação */}
  </CardsProvider>
</WorkspaceStatusProvider>
```

### **2. Nos Componentes**
```javascript
// CustomAppointment
const { getStatusInfo } = useWorkspaceStatus();

// Busca informações do status
const statusInfo = getStatusInfo(data?.status, data?.workspaceId);
const statusText = statusInfo.label;
const statusColor = statusInfo.color;

// Renderiza com dados dinâmicos
<Chip
  label={statusText}
  sx={{ backgroundColor: statusColor }}
/>
```

### **3. Criação de Cards**
```javascript
// Ao criar um card, pode especificar workspace
const newCard = {
  title: "Nova Tarefa",
  status: "backlog", // Status da workspace
  workspaceId: 5, // Workspace específica
  // ...
};
```

## 📋 Benefícios

### **Para Desenvolvedores**
- ✅ **Código Limpo** - Sem dados mockados
- ✅ **Manutenibilidade** - Configuração centralizada
- ✅ **Extensibilidade** - Fácil adicionar novos status
- ✅ **Type Safety** - Estrutura bem definida

### **Para Usuários**
- ✅ **Flexibilidade Total** - Status personalizados por projeto
- ✅ **Consistência Visual** - Cores e labels uniformes
- ✅ **Experiência Fluida** - Transição automática entre workspaces

### **Para Administradores**
- ✅ **Controle Total** - Gerenciar todos os fluxos
- ✅ **Configuração Fácil** - Interface intuitiva
- ✅ **Escalabilidade** - Suporte a múltiplas workspaces

## 🔧 API do Contexto

### **Funções Disponíveis**

```javascript
const {
  // Estados
  allWorkspaces,           // Array de todas as workspaces
  allStatusConfigs,        // Objeto com todas as configurações
  loading,                 // Estado de carregamento
  error,                   // Erro se houver
  
  // Funções principais
  getStatusInfo,           // (statusId, workspaceId?) => StatusInfo
  getStatusConfigByWorkspaceId, // (workspaceId) => StatusConfig
  getAllUniqueStatuses,    // () => StatusConfig (agregado)
  
  // Utilitárias
  getWorkspaceById,        // (workspaceId) => Workspace
  refreshWorkspaces,       // () => void (recarrega)
  
  // Configuração padrão
  defaultStatusConfig      // StatusConfig padrão
} = useWorkspaceStatus();
```

### **Tipos**

```typescript
interface StatusInfo {
  label: string;           // "Backlog", "Em Análise"
  color: string;           // "#607d8b"
  backgroundColor: string; // "#eceff1"
  order: number;           // 0, 1, 2...
}

interface StatusConfig {
  [statusId: string]: StatusInfo;
}

interface Workspace {
  id: number;
  name: string;
  companyId: number;
  statusJson: string;      // JSON serializado
  createdAt: string;
  updatedAt: string;
}
```

## 🚨 Migração

### **Antes (Mockado)**
```javascript
const statusColors = {
  todo: '#f44336',
  'in-progress': '#ff9800',
  done: '#4caf50'
};

const statusText = {
  todo: 'A Fazer',
  'in-progress': 'Em Andamento',
  done: 'Concluído'
}[data?.status] || '';
```

### **Depois (Dinâmico)**
```javascript
const { getStatusInfo } = useWorkspaceStatus();

const statusInfo = getStatusInfo(data?.status, data?.workspaceId);
const statusText = statusInfo.label;
const statusColor = statusInfo.color;
```

## 🎯 Próximos Passos

- [ ] **Cache Persistente** - LocalStorage para workspaces
- [ ] **Sincronização Real-time** - WebSocket para mudanças
- [ ] **Validação de Status** - Verificar se status existe antes de usar
- [ ] **Métricas** - Analytics de uso por workspace
- [ ] **Importação/Exportação** - Backup de configurações

---

## 🔗 Arquivos Relacionados

- `src/contexts/workspace/WorkspaceStatusContext.jsx` - Contexto principal
- `src/components/third-party/Calendar/_components/CustomAppointmentAlternativeKanban.jsx` - Kanban
- `src/components/third-party/Calendar/_components/CustomAppointment.jsx` - Calendário
- `src/components/third-party/Calendar/_components/CustomAppointmentAlternative.jsx` - Alternativo
- `src/App.jsx` - Provider configurado

O sistema agora está **100% dinâmico** e pronto para suportar qualquer configuração de workspace! 🚀 