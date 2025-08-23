import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert
} from '@mui/material';
import {
  Menu as MenuIcon,
  Add as AddIcon,
  Edit as EditIcon,
  ArrowBack as ArrowBackIcon
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import WebsiteMenuService from 'services/WebsiteMenuService';
import WebsiteMenuModal from 'components/third-party/Websites/WebsiteMenuModal';

const WebsiteMenusPage = () => {
  const { websiteId } = useParams();
  const navigate = useNavigate();
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedMenu, setSelectedMenu] = useState(null);
  const [showMenuModal, setShowMenuModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newMenuName, setNewMenuName] = useState('');

  useEffect(() => {
    if (websiteId) {
      fetchMenus();
    }
  }, [websiteId]);

  const fetchMenus = async () => {
    setLoading(true);
    try {
      const data = await WebsiteMenuService.getMenus(websiteId);
      setMenus(data || []);
    } catch (error) {
      console.error('Erro ao buscar menus:', error);
      toast.error('Erro ao carregar menus');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateMenu = async () => {
    if (!newMenuName.trim()) {
      toast.warning('Digite um nome para o menu');
      return;
    }

    try {
      const menuData = {
        name: newMenuName,
        status: 'active'
      };

      const newMenu = await WebsiteMenuService.createMenu(websiteId, menuData);
      setMenus(prev => [...prev, newMenu]);
      setNewMenuName('');
      setShowCreateModal(false);
      toast.success('Menu criado com sucesso!');
    } catch (error) {
      console.error('Erro ao criar menu:', error);
      toast.error('Erro ao criar menu');
    }
  };

  const handleEditMenu = (menu) => {
    setSelectedMenu(menu);
    setShowMenuModal(true);
  };

  const handleCloseMenuModal = () => {
    setSelectedMenu(null);
    setShowMenuModal(false);
    fetchMenus(); // Atualizar lista após edição
  };

  const handleBack = () => {
    navigate('/console/websites');
  };

  const getMenuItemsSummary = (menu) => {
    if (!menu.items || menu.items.length === 0) return '-';
    return menu.items.map(item => item.label).join(', ');
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <IconButton onClick={handleBack} sx={{ mr: 2 }}>
          <ArrowBackIcon />
        </IconButton>
        <Box sx={{ flex: 1 }}>
          <Typography variant="h4" gutterBottom>
            Menus
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Gerencie os menus do website.
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            href="https://docs.whodo.dev/menus"
            target="_blank"
          >
            Redirecionamentos de URL
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setShowCreateModal(true)}
          >
            Criar menu
          </Button>
        </Box>
      </Box>

      {/* Tabela de Menus */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Menu</TableCell>
              <TableCell>Itens de menu</TableCell>
              <TableCell width={100} align="right">Ações</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {menus.map((menu) => (
              <TableRow
                key={menu.id}
                hover
                sx={{ cursor: 'pointer' }}
                onClick={() => handleEditMenu(menu)}
              >
                <TableCell>
                  <Typography variant="body1">{menu.name}</Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" color="text.secondary" noWrap>
                    {getMenuItemsSummary(menu)}
                  </Typography>
                </TableCell>
                <TableCell align="right">
                  <IconButton
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEditMenu(menu);
                    }}
                  >
                    <EditIcon fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
            {menus.length === 0 && !loading && (
              <TableRow>
                <TableCell colSpan={3} align="center">
                  <Typography color="text.secondary" sx={{ py: 2 }}>
                    Nenhum menu encontrado. Clique em "Criar menu" para começar.
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Modal de Criar Menu */}
      <Dialog
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Criar menu</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <TextField
              fullWidth
              label="Nome do menu"
              value={newMenuName}
              onChange={(e) => setNewMenuName(e.target.value)}
              placeholder="Ex: Menu principal"
              autoFocus
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowCreateModal(false)}>
            Cancelar
          </Button>
          <Button
            variant="contained"
            onClick={handleCreateMenu}
            disabled={!newMenuName.trim()}
          >
            Criar menu
          </Button>
        </DialogActions>
      </Dialog>

      {/* Modal de Editar Menu */}
      {selectedMenu && (
        <WebsiteMenuModal
          open={showMenuModal}
          onClose={handleCloseMenuModal}
          website={{ id: websiteId }}
          menu={selectedMenu}
        />
      )}
    </Box>
  );
};

export default WebsiteMenusPage;
