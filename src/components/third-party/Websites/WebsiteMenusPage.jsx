import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField
} from '@mui/material';
import {
  Menu as MenuIcon,
  Add as AddIcon,
  Edit as EditIcon
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import WebsiteMenuService from 'services/WebsiteMenuService';
import WebsiteMenuModal from './WebsiteMenuModal';

const WebsiteMenusPage = ({ website }) => {
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedMenu, setSelectedMenu] = useState(null);
  const [showMenuModal, setShowMenuModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newMenuName, setNewMenuName] = useState('');

  useEffect(() => {
    fetchMenus();
  }, []);

  const fetchMenus = async () => {
    setLoading(true);
    try {
      const data = await WebsiteMenuService.getMenus(website.id);
      setMenus(data);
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

      const newMenu = await WebsiteMenuService.createMenu(website.id, menuData);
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
    fetchMenus();
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <MenuIcon />
          <Typography variant="h6">Menus</Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setShowCreateModal(true)}
        >
          Criar menu
        </Button>
      </Box>

      <List>
        {menus.map((menu) => (
          <ListItem
            key={menu.id}
            button
            onClick={() => handleEditMenu(menu)}
            sx={{
              mb: 1,
              bgcolor: 'background.paper',
              borderRadius: 1,
              border: '1px solid',
              borderColor: 'divider'
            }}
          >
            <ListItemText
              primary={menu.name}
              secondary={`${menu.items?.length || 0} itens`}
            />
            <ListItemSecondaryAction>
              <IconButton
                edge="end"
                onClick={(e) => {
                  e.stopPropagation();
                  handleEditMenu(menu);
                }}
              >
                <EditIcon />
              </IconButton>
            </ListItemSecondaryAction>
          </ListItem>
        ))}
      </List>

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

      {selectedMenu && (
        <WebsiteMenuModal
          open={showMenuModal}
          onClose={handleCloseMenuModal}
          website={website}
          menu={selectedMenu}
        />
      )}
    </Box>
  );
};

export default WebsiteMenusPage;
