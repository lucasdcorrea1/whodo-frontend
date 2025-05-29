import React, { useState, useEffect, useCallback } from 'react';
import { Box, Chip, Typography, Alert } from '@mui/material';
import { toast } from 'react-toastify';
import { useAuth } from 'contexts/auth-reducer/auth';
import { useWorkspaces } from 'contexts/workspace/WorkspaceStatusContext';
import GenericCrud from 'components/_shared/GenericCrud';
import WorkspaceEditDialog from 'components/third-party/Kanban/WorkspaceEditDialog';
import WorkspaceService from 'services/WorkspaceService';

const WorkspacesPage = () => {
  const { isAdmin, isSuperAdmin } = useAuth();
  const { 
    workspaces: contextWorkspaces, 
    createWorkspace, 
    updateWorkspace, 
    deleteWorkspace,
    fetchWorkspaces: refreshWorkspaces
  } = useWorkspaces();
  const [workspaces, setWorkspaces] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [order, setOrder] = useState('asc');
  const [orderBy, setOrderBy] = useState('name');
  const [searchQuery, setSearchQuery] = useState('');

  // Verificação de permissões
  const hasPermission = isAdmin || isSuperAdmin;
  

  // Função utilitária para extrair configurações do statusJson
  const extractConfigs = (statusJson) => {
    try {
      if (!statusJson) {
        return {
          statusConfig: {},
          workspaceConfig: { isPublic: true, allowedUsers: [] }
        };
      }
      
      const parsedJson = JSON.parse(statusJson);
      
      // Se tem a nova estrutura (statusConfig + workspaceConfig)
      if (parsedJson.statusConfig && parsedJson.workspaceConfig) {
        return {
          statusConfig: parsedJson.statusConfig,
          workspaceConfig: parsedJson.workspaceConfig
        };
      } else {
        // Estrutura antiga - o JSON inteiro é o statusConfig
        return {
          statusConfig: parsedJson,
          workspaceConfig: { isPublic: true, allowedUsers: [] }
        };
      }
    } catch (error) {
      console.warn('Erro ao extrair configurações:', error);
      return {
        statusConfig: {},
        workspaceConfig: { isPublic: true, allowedUsers: [] }
      };
    }
  };

  // Colunas da tabela
  const columns = [
    {
      id: 'name',
      label: 'Nome da Workspace',
      sortable: true,
    },
    {
      id: 'statusCount',
      label: 'Quantidade de Status',
      align: 'center',
      sortable: false,
      render: (item) => {
        const { statusConfig } = extractConfigs(item.statusJson);
        return (
          <Typography variant="body2" fontWeight="bold">
            {Object.keys(statusConfig).length} status
          </Typography>
        );
      }
    },
    {
      id: 'statusPreview',
      label: 'Preview dos Status',
      sortable: false,
      render: (item) => {
        const { statusConfig } = extractConfigs(item.statusJson);
        
        const orderedStatuses = Object.entries(statusConfig)
          .sort(([, a], [, b]) => (a.order || 0) - (b.order || 0))
          .slice(0, 3); // Mostra apenas os 3 primeiros

        if (orderedStatuses.length === 0) {
          return <Typography variant="body2" color="text.secondary">Nenhum status</Typography>;
        }

        return (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
            {orderedStatuses.map(([statusId, status]) => (
              <Chip
                key={statusId}
                label={status.label || statusId}
                size="small"
                sx={{
                  backgroundColor: status.backgroundColor || '#f5f5f5',
                  color: status.color || '#333',
                  fontWeight: 'bold',
                  fontSize: '0.7rem'
                }}
              />
            ))}
            {Object.keys(statusConfig).length > 3 && (
              <Chip
                label={`+${Object.keys(statusConfig).length - 3}`}
                size="small"
                variant="outlined"
                sx={{ fontSize: '0.7rem' }}
              />
            )}
          </Box>
        );
      }
    },
    {
      id: 'accessConfig',
      label: 'Configuração de Acesso',
      sortable: false,
      render: (item) => {
        const { workspaceConfig } = extractConfigs(item.statusJson);

        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            <Chip
              label={workspaceConfig.isPublic ? 'Pública' : 'Privada'}
              size="small"
              color={workspaceConfig.isPublic ? 'success' : 'warning'}
              sx={{ fontSize: '0.7rem' }}
            />
            {!workspaceConfig.isPublic && (
              <Typography variant="caption" color="text.secondary">
                {workspaceConfig.allowedUsers?.length || 0} usuário(s) permitido(s)
              </Typography>
            )}
          </Box>
        );
      }
    },
    {
      id: 'createdAt',
      label: 'Data de Criação',
      sortable: true,
      render: (item) => {
        if (item.createdAt) {
          return new Date(item.createdAt).toLocaleDateString('pt-BR');
        }
        return '-';
      }
    }
  ];

  const fetchWorkspaces = useCallback(async () => {
    if (!hasPermission) {
      return;
    }
    

    setLoading(true);
    try {
      const data = await WorkspaceService.getWorkspaces();

      if (!Array.isArray(data)) {
        console.error('❌ Dados não são um array:', data);
        toast.error('Formato de dados inválido recebido do servidor');
        return;
      }
      
      let filteredData = data;
      if (searchQuery) {
        filteredData = data.filter(workspace =>
          workspace.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
        console.log(`🔍 Filtrados por busca "${searchQuery}":`, filteredData.length, 'de', data.length);
      }

      // Ordenar dados
      filteredData.sort((a, b) => {
        let aValue = a[orderBy];
        let bValue = b[orderBy];
        
        if (orderBy === 'statusCount') {
          const { statusConfig: statusConfigA } = extractConfigs(a.statusJson);
          const { statusConfig: statusConfigB } = extractConfigs(b.statusJson);
          aValue = Object.keys(statusConfigA).length;
          bValue = Object.keys(statusConfigB).length;
        }
        
        if (order === 'desc') {
          return bValue > aValue ? 1 : -1;
        }
        return aValue > bValue ? 1 : -1;
      });

      // Paginar dados
      const startIndex = page * rowsPerPage;
      const paginatedData = filteredData.slice(startIndex, startIndex + rowsPerPage);



      setWorkspaces(paginatedData);
      setTotalCount(filteredData.length);
      
    } catch (error) {
      console.error('❌ Erro ao buscar workspaces:', error);
      toast.error('Erro ao carregar workspaces');
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, order, orderBy, searchQuery, hasPermission]);

  useEffect(() => {
    fetchWorkspaces();
  }, [fetchWorkspaces]);

  // Handlers
  const handleSearch = (query) => {
    setSearchQuery(query);
    setPage(0); // Reset para primeira página
  };

  const handlePageChange = (event, newPage) => {
    setPage(newPage);
  };

  const handleRowsPerPageChange = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const handleEdit = async (workspaceData) => {
    
    if (!hasPermission) {
      toast.error('Você não tem permissão para esta ação');
      return;
    }

    try {
      if (workspaceData.id) {
        await updateWorkspace(workspaceData.id, workspaceData);
        toast.success('Workspace atualizada com sucesso!');
      } else {
        await createWorkspace(workspaceData);
        toast.success('Workspace criada com sucesso!');
      }
      
      fetchWorkspaces();
    } catch (error) {
      console.error('❌ Erro ao salvar workspace:', error);
      toast.error('Erro ao salvar workspace');
    }
  };

  const handleDelete = async (workspace) => {
    if (!hasPermission) {
      toast.error('Você não tem permissão para esta ação');
      return;
    }

    try {
      await deleteWorkspace(workspace.id);
      toast.success('Workspace excluída com sucesso!');
      
      // Recarrega a lista local
      fetchWorkspaces();
    } catch (error) {
      console.error('Erro ao excluir workspace:', error);
      toast.error('Erro ao excluir workspace');
    }
  };

  const handleAdd = () => {
    if (!hasPermission) {
      toast.error('Você não tem permissão para esta ação');
      return;
    }
  };

  const prepareItemForEdit = (item) => {

    if (!item) {
      return null;
    }
    
    try {
      let statusConfig = {};
      let workspaceConfig = { isPublic: true, allowedUsers: [] };
      if (item.statusJson) {
        try {
          const parsedJson = JSON.parse(item.statusJson);
          if (parsedJson.statusConfig && parsedJson.workspaceConfig) {
            statusConfig = parsedJson.statusConfig;
            workspaceConfig = parsedJson.workspaceConfig;
          } else {
            statusConfig = parsedJson;
            workspaceConfig = { isPublic: true, allowedUsers: [] };
          }
        } catch (statusError) {
          console.warn('⚠️ Erro ao parsear statusJson:', statusError);
        }
      }
      
      const preparedItem = {
        ...item,
        statusConfig,
        workspaceConfig
      };
      
      return preparedItem;
    } catch (error) {
      console.error('❌ Erro geral ao parsear configurações da workspace:', error);
      return {
        ...item,
        statusConfig: {},
        workspaceConfig: { isPublic: true, allowedUsers: [] }
      };
    }
  };

  // Se não tem permissão, mostra mensagem
  if (!hasPermission) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">
          <Typography variant="h6" gutterBottom>
            Acesso Negado
          </Typography>
          <Typography>
            Você não tem permissão para gerenciar workspaces. 
            Esta funcionalidade está disponível apenas para administradores.
          </Typography>
        </Alert>
      </Box>
    );
  }


  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Gerenciar Workspaces
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Crie e gerencie diferentes configurações de fluxo de trabalho para seus projetos.
      </Typography>

      <GenericCrud
        title="Workspace"
        columns={columns}
        data={workspaces}
        totalCount={totalCount}
        loading={loading}
        searchFields={['nome']}
        onSearch={handleSearch}
        onPageChange={handlePageChange}
        onRowsPerPageChange={handleRowsPerPageChange}
        onSort={handleSort}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onAdd={handleAdd}
        EditDialog={({ open, item, onClose, onSave }) => (
          <WorkspaceEditDialog
            open={open}
            item={prepareItemForEdit(item)}
            onClose={onClose}
            onSave={onSave}
          />
        )}
        page={page}
        rowsPerPage={rowsPerPage}
        order={order}
        orderBy={orderBy}
      />
    </Box>
  );
};

export default WorkspacesPage; 