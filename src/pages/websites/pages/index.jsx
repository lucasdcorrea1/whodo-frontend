import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Chip,
  Typography,
  Alert,
  IconButton,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TablePagination,
  TextField,
  InputAdornment
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import DeleteIcon from '@mui/icons-material/Delete';
import { toast } from 'react-toastify';
import { usePermissions } from 'contexts/permissions/PermissionsContext';
import WebsitePageConfigDialog from 'components/third-party/Websites/WebsitePageConfigDialog';
import WebsitePageService from 'services/WebsiteService';
const WebsitePagesPage = () => {
  const { websiteId } = useParams();
  const navigate = useNavigate();
  const { hasPermission, PERMISSIONS } = usePermissions();
  
  const [pages, setPages] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [order, setOrder] = useState('asc');
  const [orderBy, setOrderBy] = useState('description');
  const [searchQuery, setSearchQuery] = useState('');
  const [configDialogOpen, setConfigDialogOpen] = useState(false);
  const [selectedPage, setSelectedPage] = useState(null);

  // Verificação de permissões
  const canRead = hasPermission(PERMISSIONS.VIEW_WEBSITE_PAGES);
  const canCreate = hasPermission(PERMISSIONS.CREATE_WEBSITE_PAGES);
  const canEdit = hasPermission(PERMISSIONS.EDIT_WEBSITE_PAGES);
  const canDelete = hasPermission(PERMISSIONS.DELETE_WEBSITE_PAGES);

  // Colunas da tabela
  const columns = [
    {
      id: 'description',
      label: 'Descrição',
      sortable: true,
    },
    {
      id: 'url',
      label: 'URL',
      sortable: true,
    },
    {
      id: 'status',
      label: 'Status',
      sortable: true,
    },
    {
      id: 'created_at',
      label: 'Data de Criação',
      sortable: true,
    },
    {
      id: 'actions',
      label: 'Ações',
      sortable: false,
    }
  ];

  const fetchPages = useCallback(async () => {
    if (!canRead || !websiteId) {
      return;
    }

    setLoading(true);
    try {
      const data = await WebsitePageService.getPages(websiteId);

      if (!Array.isArray(data)) {
        console.error('❌ Dados não são um array:', data);
        toast.error('Formato de dados inválido recebido do servidor');
        return;
      }
      
      let filteredData = data;
      if (searchQuery) {
        filteredData = data.filter(page =>
          page.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          page.url.toLowerCase().includes(searchQuery.toLowerCase())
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

      setPages(filteredData);
      setTotalCount(filteredData.length);
      
    } catch (error) {
      console.error('❌ Erro ao buscar páginas:', error);
      toast.error('Erro ao carregar páginas');
    } finally {
      setLoading(false);
    }
  }, [websiteId, searchQuery, orderBy, order, canRead]);

  useEffect(() => {
    fetchPages();
  }, [fetchPages]);

  const handleSearch = (event) => {
    setSearchQuery(event.target.value);
    setPage(0);
  };

  const handleSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleEdit = async (pageData) => {
    if (!canEdit && !canCreate) {
      toast.error('Você não tem permissão para esta ação');
      return;
    }

    try {
      console.log('Dados recebidos do formulário:', pageData);

      // Garante que temos todos os dados necessários
      const dataToSend = {
        description: pageData.description,
        url: pageData.url,
        status: pageData.status,
        website_id: websiteId,
        page_seo: pageData.page_seo,
        json_config: pageData.json_config,
        page_config: pageData.page_config ? {
          id: pageData.page_config.id
        } : undefined
      };

      console.log('Dados preparados para API:', dataToSend);

      let savedPage;
      if (pageData.id) {
        savedPage = await WebsitePageService.updatePage(websiteId, pageData.id, dataToSend);
        toast.success('Página atualizada com sucesso!');
        fetchPages();
        handleCloseConfig();
      } else {
        savedPage = await WebsitePageService.createPage(websiteId, dataToSend);
        toast.success('Página criada com sucesso!');
        fetchPages();
        // NÃO fecha o modal para criação, apenas retorna a página criada
      }
      
      return savedPage;
    } catch (error) {
      console.error('❌ Erro ao salvar página:', error);
      toast.error('Erro ao salvar página');
      throw error; // Re-throw para que o modal possa tratar
    }
  };

  const handleDelete = async (page) => {
    if (!canDelete) {
      toast.error('Você não tem permissão para esta ação');
      return;
    }

    try {
      if (window.confirm(`Tem certeza que deseja excluir a página "${page.description}"?`)) {
        await WebsitePageService.deletePage(websiteId, page.id);
        toast.success('Página excluída com sucesso!');
        fetchPages();
      }
    } catch (error) {
      console.error('❌ Erro ao excluir página:', error);
      toast.error('Erro ao excluir página');
    }
  };

  const handleOpenConfig = (page) => {
    setSelectedPage(page);
    setConfigDialogOpen(true);
  };

  const handleCloseConfig = () => {
    setSelectedPage(null);
    setConfigDialogOpen(false);
  };

  const handleBack = () => {
    navigate('/console/websites');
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
            Você não tem permissão para gerenciar páginas.
          </Typography>
        </Alert>
      </Box>
    );
  }

  const paginatedPages = pages.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <IconButton onClick={handleBack} sx={{ mr: 2 }}>
          <ArrowBackIcon />
        </IconButton>
        <Box sx={{ flex: 1 }}>
          <Typography variant="h4" gutterBottom>
            Gerenciar Páginas
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Gerencie as páginas do website selecionado.
          </Typography>
        </Box>
        {canCreate && (
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={() => handleOpenConfig(null)}
          >
            Nova Página
          </Button>
        )}
      </Box>

      <Box sx={{ mb: 2 }}>
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Pesquisar páginas..."
          value={searchQuery}
          onChange={handleSearch}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              {columns.map((column) => (
                <TableCell
                  key={column.id}
                  sortDirection={orderBy === column.id ? order : false}
                  onClick={() => column.sortable && handleSort(column.id)}
                  style={{ cursor: column.sortable ? 'pointer' : 'default' }}
                >
                  {column.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedPages.map((row) => (
              <TableRow key={row.id}>
                <TableCell>{row.description}</TableCell>
                <TableCell>{row.url}</TableCell>
                <TableCell>
                  <Chip
                    label={row.status === 'active' ? 'Ativo' : 'Inativo'}
                    color={row.status === 'active' ? 'success' : 'warning'}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  {row.created_at ? new Date(row.created_at).toLocaleDateString('pt-BR') : '-'}
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <IconButton
                      color="primary"
                      onClick={() => handleOpenConfig(row)}
                      title="Editor Visual e Configurações"
                    >
                      <EditIcon />
                    </IconButton>
                    {canDelete && (
                      <IconButton
                        color="error"
                        onClick={() => handleDelete(row)}
                        title="Excluir Página"
                      >
                        <DeleteIcon />
                      </IconButton>
                    )}
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={totalCount}
        page={page}
        onPageChange={handleChangePage}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        labelRowsPerPage="Itens por página"
      />

      <WebsitePageConfigDialog
        open={configDialogOpen}
        onClose={handleCloseConfig}
        onSave={handleEdit}
        page={selectedPage}
        websiteId={websiteId}
      />
    </Box>
  );
};

export default WebsitePagesPage; 