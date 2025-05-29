# Sistema de Kanban Componentizado

Este sistema permite criar diferentes visualizações de Kanban de forma escalável e reutilizável, com **configuração dinâmica de fluxo de trabalho** e **sistema de workspaces**.

## 🚀 Novidades - Sistema de Workspaces

### ✨ Workspaces Dinâmicas
- **Múltiplas Configurações**: Crie diferentes workspaces para diferentes tipos de projeto
- **Gerenciamento Completo**: CRUD completo de workspaces via interface administrativa
- **Templates Predefinidos**: 5 templates prontos para uso imediato
- **Persistência Backend**: Configurações salvas no banco de dados
- **Sistema de Permissões**: Controle de acesso baseado em papéis de usuário

### 🔐 Sistema de Permissões

#### **Administradores** (Admin/Super Admin)
- ✅ **Gerenciar Workspaces**: Criar, editar, excluir workspaces
- ✅ **Configurar Status**: Personalizar fluxos de trabalho
- ✅ **Acesso Total**: Todas as funcionalidades disponíveis

#### **Usuários Comuns**
- ✅ **Visualizar Workspaces**: Ver e selecionar workspaces criadas por admins
- ✅ **Usar Kanban**: Trabalhar com fluxos personalizados
- ❌ **Gerenciar**: Não podem criar ou editar workspaces

#### **Usuários Não Logados**
- ✅ **Configuração Padrão**: Acesso ao Kanban básico
- ❌ **Workspaces**: Sem acesso a configurações personalizadas

### 🎨 Templates Disponíveis
1. **Básico**: Fluxo simples (A Fazer → Em Progresso → Concluído)
2. **Desenvolvimento**: Fluxo completo de dev (Backlog → A Fazer → Desenvolvimento → Revisão → Teste → Concluído)
3. **Marketing**: Fluxo de campanhas (Ideação → Planejamento → Criação → Aprovação → Execução → Análise)
4. **Suporte**: Atendimento ao cliente (Novo → Atribuído → Em Andamento → Aguardando Cliente → Resolvido → Fechado)
5. **Vendas**: Pipeline de vendas (Lead → Qualificado → Proposta → Negociação → Fechado)

## Componentes Principais

### KanbanWorkspace
Componente base que gerencia o estado e as operações comuns do Kanban (CRUD, WebSocket, etc.).

**Props:**
- `title`: Título da visualização
- `ViewComponent`: Componente de visualização específico
- `viewProps`: Props específicas para o componente de visualização
- `filterConfig`: Configurações de filtro (opcional)
- `onDataFilter`: Função personalizada de filtro (opcional)

### KanbanWeeklyView
Visualização por semanas, mostrando cards organizados por semana de entrega.

**Props:**
- `events`: Array de cards/eventos
- `openEditModal`: Função para abrir modal de edição
- `openCreateModal`: Função para criar novo card
- `handleTrackingUpdate`: Função para atualizar tracking
- `filterStart`: Data de início do filtro (opcional)
- `filterEnd`: Data de fim do filtro (opcional)

### KanbanStatusView ⭐ **WORKSPACES INTEGRADAS**
Visualização por status com **workspaces dinâmicas**.

**Props:**
- `events`: Array de cards/eventos
- `openEditModal`: Função para abrir modal de edição
- `openCreateModal`: Função para criar novo card
- `handleTrackingUpdate`: Função para atualizar tracking

**Novas Funcionalidades:**
- Seletor de workspace no header
- Configurações baseadas em workspace selecionada
- Fallback para configuração padrão
- Sistema de permissões integrado

### WorkspaceEditDialog 🆕
Modal para criar e editar workspaces.

**Props:**
- `open`: Controla se o modal está aberto
- `onClose`: Função chamada ao fechar
- `item`: Workspace sendo editada (null para nova)
- `onSave`: Função chamada ao salvar

### WorkspaceSelector 🆕
Componente reutilizável para seleção de workspace.

**Props:**
- `workspaces`: Array de workspaces disponíveis
- `currentWorkspace`: Workspace atualmente selecionada
- `onWorkspaceChange`: Função chamada ao mudar workspace
- `loading`: Estado de carregamento
- `size`: Tamanho do componente
- `showCurrentInfo`: Mostrar informações da workspace atual
- `disabled`: Desabilitar seleção

### useWorkspaces 🆕
Hook personalizado para gerenciar workspaces.

**Retorna:**
- `workspaces`: Array de workspaces disponíveis
- `currentWorkspace`: Workspace atualmente selecionada
- `loading`: Estado de carregamento
- `error`: Erro se houver
- `selectWorkspace`: Função para selecionar workspace
- `createWorkspace`: Função para criar workspace
- `updateWorkspace`: Função para atualizar workspace
- `deleteWorkspace`: Função para deletar workspace
- `getCurrentStatusConfig`: Obtém configuração da workspace atual
- `hasSelectedWorkspace`: Verifica se há workspace selecionada

## Como Usar o Sistema de Workspaces

### 1. Gerenciar Workspaces (Admin)
```javascript
// Acesse a página de gerenciamento
// URL: /console/workspaces

// Criar nova workspace
1. Clique em "Nova Workspace"
2. Digite o nome
3. Escolha um template
4. Salve

// Editar workspace existente
1. Clique no ícone de edição
2. Modifique nome ou template
3. Salve alterações
```

### 2. Usar Workspaces no Kanban
```javascript
// Na visualização por status
// URL: /console/kanban-status

// Selecionar workspace
1. Use o dropdown no canto superior direito
2. Escolha a workspace desejada
3. O Kanban será atualizado automaticamente

// Configurar status (apenas admins)
1. Clique no ícone de configuração (⚙️)
2. Personalize os status
3. Salve as alterações
```

### 3. Integrar em Código
```javascript
import { useWorkspaces } from 'contexts/workspace/WorkspaceStatusContext';
import { WorkspaceSelector } from 'components/third-party/Kanban';

const MyComponent = () => {
  const { 
    workspaces, 
    currentWorkspace, 
    selectWorkspace,
    getCurrentStatusConfig 
  } = useWorkspaces();
  
  const statusConfig = getCurrentStatusConfig();
  
  return (
    <WorkspaceSelector
      workspaces={workspaces}
      currentWorkspace={currentWorkspace}
      onWorkspaceChange={selectWorkspace}
    />
  );
};
```

## Estrutura de Dados

### Backend (API)
```json
{
  "id": 1,
  "name": "Desenvolvimento Frontend",
  "companyId": 34,
  "statusJson": "{\"todo\":{\"label\":\"A Fazer\",\"color\":\"#f44336\",\"backgroundColor\":\"#ffebee\",\"order\":0}}",
  "createdAt": "2025-05-25T21:36:20.876-03:00",
  "updatedAt": "2025-05-25T21:36:20.876-03:00"
}
```

### Frontend (Processado)
```javascript
{
  id: 1,
  name: "Desenvolvimento Frontend",
  companyId: 34,
  statusConfig: {
    todo: { 
      label: "A Fazer", 
      color: "#f44336", 
      backgroundColor: "#ffebee", 
      order: 0 
    },
    // ... outros status
  },
  createdAt: "2025-05-25T21:36:20.876-03:00",
  updatedAt: "2025-05-25T21:36:20.876-03:00"
}
```

## Como Criar uma Nova Visualização

1. **Criar o componente de visualização:**
```jsx
// src/components/third-party/Kanban/KanbanCustomView.jsx
import React from 'react';
import PropTypes from 'prop-types';

const KanbanCustomView = ({
  events,
  openEditModal,
  openCreateModal,
  handleTrackingUpdate,
  // suas props específicas
}) => {
  // Sua lógica de agrupamento/organização
  
  return (
    // Sua interface personalizada
  );
};

export default KanbanCustomView;
```

2. **Criar a página:**
```jsx
// src/pages/kanban-custom/index.jsx
import React from 'react';
import KanbanWorkspace from 'components/third-party/Kanban/KanbanWorkspace';
import KanbanCustomView from 'components/third-party/Kanban/KanbanCustomView';

const KanbanCustomPage = () => {
  return (
    <KanbanWorkspace
      title="Minha Visualização Personalizada"
      ViewComponent={KanbanCustomView}
      viewProps={{
        // props específicas para sua visualização
      }}
    />
  );
};

export default KanbanCustomPage;
```

3. **Adicionar ao menu e rotas:**
- Atualizar `src/menu-items/kanban.jsx`
- Atualizar `src/routes/ProtectedRoutes.jsx`

## Visualizações Disponíveis

### 1. Visualização Semanal (`/console/kanban`)
- Organiza cards por semana de entrega
- Permite arrastar cards entre semanas
- Atualiza automaticamente a data de entrega

### 2. Visualização por Status (`/console/kanban-status`) ⭐ **WORKSPACES**
- Organiza cards por status configurável
- Permite arrastar cards entre status
- **Workspaces dinâmicas**
- **Sistema de permissões**
- **Templates predefinidos**
- **Configuração personalizada**

### 3. Gerenciamento de Workspaces (`/console/workspaces`) 🆕
- Lista todas as workspaces
- CRUD completo
- Preview dos status
- Busca e filtros
- **Apenas para administradores**

## Funcionalidades Comuns

- **Drag & Drop**: Todas as visualizações suportam arrastar e soltar
- **CRUD**: Criar, editar e excluir cards
- **Tracking**: Controle de tempo de trabalho
- **WebSocket**: Atualizações em tempo real
- **Filtros**: Sistema de filtros flexível
- **Responsivo**: Interface adaptável a diferentes tamanhos de tela
- **🆕 Workspaces**: Sistema completo de configuração dinâmica
- **🆕 Permissões**: Controle de acesso baseado em papéis

## Extensibilidade

O sistema foi projetado para ser facilmente extensível. Você pode:

- Criar novas visualizações (por prioridade, por usuário, por projeto, etc.)
- Adicionar filtros personalizados
- Customizar a aparência de cada visualização
- **🆕 Criar templates personalizados**
- **🆕 Integrar workspaces em outras visualizações**
- **🆕 Implementar permissões granulares**
- Integrar com outros sistemas

## Estrutura de Arquivos

```
src/components/third-party/Kanban/
├── KanbanWorkspace.jsx          # Componente base
├── KanbanWeeklyView.jsx         # Visualização semanal
├── KanbanStatusView.jsx         # Visualização por status (workspaces)
├── StatusConfigManager.jsx      # Gerenciador de configurações
├── WorkspaceEditDialog.jsx      # 🆕 Modal de edição de workspace
├── WorkspaceSelector.jsx        # 🆕 Seletor de workspace
├── WorkflowTemplates.jsx        # Templates de fluxo
├── KanbanBoard.jsx              # Componente legado
├── index.js                     # Exportações
├── README.md                    # Esta documentação
└── PERMISSIONS.md               # 🆕 Documentação de permissões

src/hooks/
└── useWorkspaces.js             # 🆕 Hook para workspaces

src/services/
└── WorkspaceService.js          # 🆕 Service para API

src/pages/
├── kanban/                      # Página da visualização semanal
├── kanban-status/               # Página da visualização por status
└── workspaces/                  # 🆕 Página de gerenciamento
```

## Armazenamento

### LocalStorage
- `selected_workspace`: Workspace atualmente selecionada

### Backend
- **Endpoint**: `/api/v1/workspaces`
- **Métodos**: GET, POST, PUT, DELETE
- **Formato**: JSON com `statusJson` serializado

## Próximos Passos

- [ ] **Permissões por Workspace**: Controle individual de acesso
- [ ] **Permissões por Empresa**: Filtrar por empresa do usuário
- [ ] **Workspace Padrão**: Definir workspace padrão por usuário
- [ ] **Auditoria**: Log de mudanças em workspaces
- [ ] **Importar/Exportar**: Backup e restore de configurações
- [ ] **Validações de Fluxo**: Regras de transição entre status
- [ ] **Métricas**: Analytics por workspace
- [ ] **Notificações**: Alertas de mudanças em workspaces

---

## 📋 Resumo das Permissões

| Funcionalidade | Super Admin | Admin | Usuário | Não Logado |
|---|---|---|---|---|
| Gerenciar Workspaces | ✅ | ✅ | ❌ | ❌ |
| Configurar Status | ✅ | ✅ | ❌ | ❌ |
| Visualizar Workspaces | ✅ | ✅ | ✅ | ❌ |
| Selecionar Workspace | ✅ | ✅ | ✅ | ❌ |
| Usar Kanban Status | ✅ | ✅ | ✅ | ✅* |
| Acessar Menu Workspaces | ✅ | ✅ | ❌ | ❌ |

*Apenas com configuração padrão

Para mais detalhes sobre permissões, consulte [PERMISSIONS.md](./PERMISSIONS.md). 