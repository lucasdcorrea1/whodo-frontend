import React, { useState, useEffect, useCallback } from 'react';
import { Box, Chip, Typography, Alert, IconButton, Card, CardContent, Grid } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import PagesIcon from '@mui/icons-material/Pages';
import MenuIcon from '@mui/icons-material/Menu';
import BarChartIcon from '@mui/icons-material/BarChart';
import { toast } from 'react-toastify';
import { usePermissions } from 'contexts/permissions/PermissionsContext';
import GenericCrud from 'components/_shared/GenericCrud';
import WebsiteService from 'services/WebsiteService';
import WebsiteEditDialog from 'components/third-party/Websites/WebsiteEditDialog';
import WebsiteMenuModal from 'components/third-party/Websites/WebsiteMenuModal';

const WebsitesPage = () => {
  const navigate = useNavigate();
  const { hasPermission, PERMISSIONS } = usePermissions();
  const [websites, setWebsites] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [order, setOrder] = useState('asc');
  const [orderBy, setOrderBy] = useState('name');
  const [searchQuery, setSearchQuery] = useState('');
  const [menuModalOpen, setMenuModalOpen] = useState(false);
  const [selectedWebsite, setSelectedWebsite] = useState(null);

  // Verificação de permissões
  const canRead = hasPermission(PERMISSIONS.VIEW_WEBSITES);
  const canCreate = hasPermission(PERMISSIONS.CREATE_WEBSITES);
  const canEdit = hasPermission(PERMISSIONS.EDIT_WEBSITES);
  const canDelete = hasPermission(PERMISSIONS.DELETE_WEBSITES);

  // Função para gerar dados de acesso mockados
  const generateMockAccessData = () => {
    return Array.from({ length: 6 }, (_, i) => ({
      day: `Dia ${i + 1}`,
      visits: Math.floor(Math.random() * 100) + 10
    }));
  };

  // Função para determinar status do site
  const getWebsiteStatus = (website) => {
    if (!website.created_at) return 'creating';
    
    const createdDate = new Date(website.created_at);
    const now = new Date();
    const daysSinceCreated = (now - createdDate) / (1000 * 60 * 60 * 24);
    
    if (daysSinceCreated < 1) return 'creating';
    if (website.status === 'active') return 'active';
    return 'pending';
  };

  const getStatusChip = (status) => {
    const statusConfig = {
      creating: { label: 'Criando Site', color: 'info' },
      active: { label: 'Ativo', color: 'success' },
      pending: { label: 'Pendente', color: 'warning' },
      maintenance: { label: 'Manutenção', color: 'error' }
    };
    
    const config = statusConfig[status] || statusConfig.pending;
    return (
      <Chip
        label={config.label}
        color={config.color}
        size="small"
      />
    );
  };

  // Colunas da tabela
  const columns = [
    {
      id: 'name',
      label: 'Nome do Website',
      sortable: true,
    },
    {
      id: 'description',
      label: 'Descrição',
      sortable: true,
    },
    {
      id: 'site_status',
      label: 'Status do Site',
      sortable: true,
      render: (item) => getStatusChip(getWebsiteStatus(item))
    },
    {
      id: 'access_chart',
      label: 'Acessos (6 dias)',
      sortable: false,
      render: (item) => {
        const data = generateMockAccessData();
        const maxValue = Math.max(...data.map(d => d.visits));
        
        return (
          <Box sx={{ display: 'flex', alignItems: 'end', gap: 0.5, height: 40 }}>
            {data.map((day, index) => (
              <Box
                key={index}
                sx={{
                  width: 8,
                  height: `${(day.visits / maxValue) * 35}px`,
                  backgroundColor: 'primary.main',
                  borderRadius: '2px 2px 0 0',
                  minHeight: 3
                }}
                title={`${day.day}: ${day.visits} visitas`}
              />
            ))}
          </Box>
        );
      }
    },
    {
      id: 'status',
      label: 'Status Sistema',
      sortable: true,
      render: (item) => (
        <Chip
          label={item.status === 'active' ? 'Ativo' : 'Pendente'}
          color={item.status === 'active' ? 'success' : 'warning'}
          size="small"
        />
      )
    },
    {
      id: 'created_at',
      label: 'Data de Criação',
      sortable: true,
      render: (item) => {
        if (item.created_at) {
          return new Date(item.created_at).toLocaleDateString('pt-BR');
        }
        return '-';
      }
    },
    {
      id: 'actions',
      label: 'Ações',
      render: (item) => (
        <Box sx={{ display: 'flex', gap: 1 }}>
          <IconButton
            color="primary"
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/console/websites/${item.id}/pages`);
            }}
            title="Gerenciar Páginas"
          >
            <PagesIcon />
          </IconButton>
          <IconButton
            color="secondary"
            onClick={(e) => {
              e.stopPropagation();
              handleOpenMenuModal(item);
            }}
            title="Gerenciar Menus"
          >
            <MenuIcon />
          </IconButton>
        </Box>
      )
    }
  ];

  const fetchWebsites = useCallback(async () => {
    if (!canRead) {
      return;
    }

    setLoading(true);
    try {
      const data = await WebsiteService.getWebsites();

      if (!Array.isArray(data)) {
        console.error('❌ Dados não são um array:', data);
        toast.error('Formato de dados inválido recebido do servidor');
        return;
      }
      
      let filteredData = data;
      if (searchQuery) {
        filteredData = data.filter(website =>
          website.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          website.description?.toLowerCase().includes(searchQuery.toLowerCase())
        );
      }

      // Ordenar dados
      filteredData.sort((a, b) => {
        let aValue = a[orderBy];
        let bValue = b[orderBy];
        
        if (order === 'desc') {
          return bValue > aValue ? 1 : -1;
        }
        return aValue > bValue ? 1 : -1;
      });

      // Paginar dados
      const startIndex = page * rowsPerPage;
      const paginatedData = filteredData.slice(startIndex, startIndex + rowsPerPage);

      setWebsites(paginatedData);
      setTotalCount(filteredData.length);
      
    } catch (error) {
      console.error('❌ Erro ao buscar websites:', error);
      toast.error('Erro ao carregar websites');
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, order, orderBy, searchQuery, canRead]);

  useEffect(() => {
    fetchWebsites();
  }, [fetchWebsites]);

  // Handlers
  const handleSearch = (query) => {
    setSearchQuery(query);
    setPage(0);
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

  const handleEdit = async (websiteData) => {
    if (!canEdit && !canCreate) {
      toast.error('Você não tem permissão para esta ação');
      return;
    }

    try {
      if (websiteData.id) {
        await WebsiteService.updateWebsite(websiteData.id, websiteData);
        toast.success('Website atualizado com sucesso!');
      } else {
        await WebsiteService.createWebsite(websiteData);
        toast.success('Website criado com sucesso!');
      }
      
      fetchWebsites();
    } catch (error) {
      console.error('❌ Erro ao salvar website:', error);
      toast.error('Erro ao salvar website');
    }
  };

  const handleDelete = async (website) => {
    if (!canDelete) {
      toast.error('Você não tem permissão para esta ação');
      return;
    }

    try {
      await WebsiteService.deleteWebsite(website.id);
      toast.success('Website excluído com sucesso!');
      fetchWebsites();
    } catch (error) {
      console.error('Erro ao excluir website:', error);
      toast.error('Erro ao excluir website');
    }
  };

  const handleAdd = () => {
    if (!canCreate) {
      toast.error('Você não tem permissão para esta ação');
      return;
    }
  };

  const handleOpenMenuModal = (website) => {
    setSelectedWebsite(website);
    setMenuModalOpen(true);
  };

  const handleCloseMenuModal = () => {
    setSelectedWebsite(null);
    setMenuModalOpen(false);
  };

  // Se não tem permissão, mostra mensagem
  if (!canRead) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">
          <Typography variant="h6" gutterBottom>
            Acesso Negado
          </Typography>
          <Typography>
            Você não tem permissão para gerenciar websites.
          </Typography>
        </Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Gerenciar Websites
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Gerencie os websites cadastrados no sistema.
      </Typography>

      <GenericCrud
        title="Website"
        columns={columns}
        data={websites}
        totalCount={totalCount}
        loading={loading}
        searchFields={['nome', 'descrição']}
        onSearch={handleSearch}
        onPageChange={handlePageChange}
        onRowsPerPageChange={handleRowsPerPageChange}
        onSort={handleSort}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onAdd={handleAdd}
        EditDialog={WebsiteEditDialog}
        page={page}
        rowsPerPage={rowsPerPage}
        order={order}
        orderBy={orderBy}
      />

      <WebsiteMenuModal
        open={menuModalOpen}
        onClose={handleCloseMenuModal}
        website={selectedWebsite}
      />
    </Box>
  );
};

export default WebsitesPage; 