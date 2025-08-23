import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  TextField,
  Chip,
  Tab,
  Tabs,
  Card,
  CardContent,
  CardActions,
  Grid,
  Divider,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  ListItemIcon
} from '@mui/material';
import {
  DragIndicator as DragIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  Menu as MenuIcon,
  Link as LinkIcon,
  Edit as EditIcon,
  ArrowBack as ArrowBackIcon,
  Home as HomeIcon,
  Search as SearchIcon,
  Category as CategoryIcon,
  Pages as PagesIcon,
  Article as ArticleIcon,
  ShoppingCart as CartIcon,
  Person as PersonIcon,
  Settings as SettingsIcon,
  ContactMail as ContactIcon
} from '@mui/icons-material';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { toast } from 'react-toastify';
import WebsiteMenuService from 'services/WebsiteMenuService';
import WebsiteService from 'services/WebsiteService';

const WebsiteMenuModal = ({ open, onClose, website }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [menus, setMenus] = useState([]);
  const [selectedMenu, setSelectedMenu] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pages, setPages] = useState([]);
  
  // Estados para criação/edição de menu
  const [showMenuForm, setShowMenuForm] = useState(false);
  const [menuFormData, setMenuFormData] = useState({ name: '', status: 'active' });
  const [editingMenu, setEditingMenu] = useState(null);
  
  // Estados para modal de item
  const [showItemModal, setShowItemModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [itemFormData, setItemFormData] = useState({ 
    label: '', 
    path: '',
    icon: '',
    type: 'page' // page, system, custom
  });

  // URLs predefinidas do sistema
  const systemUrls = [
    { 
      label: 'Página inicial', 
      path: '/', 
      icon: <HomeIcon />,
      type: 'system',
      category: 'Loja virtual'
    },
    { 
      label: 'Busca', 
      path: '/search', 
      icon: <SearchIcon />,
      type: 'system',
      category: 'Loja virtual'
    },
    { 
      label: 'Coleções', 
      path: '/collections', 
      icon: <CategoryIcon />,
      type: 'system',
      category: 'Loja virtual'
    },
    { 
      label: 'Produtos', 
      path: '/products', 
      icon: <CartIcon />,
      type: 'system',
      category: 'Loja virtual'
    },
    { 
      label: 'Blogs', 
      path: '/blogs', 
      icon: <ArticleIcon />,
      type: 'system',
      category: 'Loja virtual'
    },
    { 
      label: 'Posts do blog', 
      path: '/blog-posts', 
      icon: <ArticleIcon />,
      type: 'system',
      category: 'Loja virtual'
    },
    { 
      label: 'Políticas', 
      path: '/policies', 
      icon: <SettingsIcon />,
      type: 'system',
      category: 'Loja virtual'
    },
    { 
      label: 'Pedidos', 
      path: '/orders', 
      icon: <CartIcon />,
      type: 'system',
      category: 'Contas de clientes'
    },
    { 
      label: 'Perfil', 
      path: '/profile', 
      icon: <PersonIcon />,
      type: 'system',
      category: 'Contas de clientes'
    },
    { 
      label: 'Configurações', 
      path: '/settings', 
      icon: <SettingsIcon />,
      type: 'system',
      category: 'Contas de clientes'
    }
  ];

  useEffect(() => {
    if (open && website?.id) {
      fetchMenus();
      fetchPages();
    }
  }, [open, website]);

  const fetchPages = async () => {
    if (!website?.id) return;

    try {
      const pagesData = await WebsiteService.getPages(website.id);
      setPages(pagesData);
    } catch (error) {
      console.error('Erro ao buscar páginas:', error);
    }
  };

  const fetchMenus = async () => {
    if (!website?.id) return;

    setLoading(true);
    try {
      const menusData = await WebsiteMenuService.getMenus(website.id);
      setMenus(menusData);
    } catch (error) {
      console.error('Erro ao buscar menus:', error);
      toast.error('Erro ao carregar menus');
    } finally {
      setLoading(false);
    }
  };

  const fetchMenuItems = async (menuId) => {
    if (!website?.id || !menuId) return;

    setLoading(true);
    try {
      const items = await WebsiteMenuService.getMenuItems(website.id, menuId);
      setMenuItems(items);
    } catch (error) {
      console.error('Erro ao buscar itens do menu:', error);
      toast.error('Erro ao carregar itens do menu');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectMenu = (menu) => {
    setSelectedMenu(menu);
    setActiveTab(1); // Mudar para aba de itens
    fetchMenuItems(menu.id);
  };

  const handleBackToMenus = () => {
    setSelectedMenu(null);
    setMenuItems([]);
    setActiveTab(0);
  };

  // CRUD de Menus
  const handleCreateMenu = async () => {
    if (!menuFormData.name.trim()) {
      toast.warning('Nome do menu é obrigatório!');
      return;
    }

    try {
      const newMenu = await WebsiteMenuService.createMenu(website.id, menuFormData);
      setMenus(prev => [...prev, newMenu]);
      setMenuFormData({ name: '', status: 'active' });
      setShowMenuForm(false);
      toast.success('Menu criado com sucesso!');
    } catch (error) {
      console.error('Erro ao criar menu:', error);
      toast.error('Erro ao criar menu');
    }
  };

  const handleUpdateMenu = async () => {
    if (!menuFormData.name.trim() || !editingMenu) {
      toast.warning('Nome do menu é obrigatório!');
      return;
    }

    try {
      const updatedMenu = await WebsiteMenuService.updateMenu(website.id, editingMenu.id, menuFormData);
      setMenus(prev => prev.map(m => m.id === editingMenu.id ? updatedMenu : m));
      setMenuFormData({ name: '', status: 'active' });
      setEditingMenu(null);
      setShowMenuForm(false);
      toast.success('Menu atualizado com sucesso!');
    } catch (error) {
      console.error('Erro ao atualizar menu:', error);
      toast.error('Erro ao atualizar menu');
    }
  };

  const handleDeleteMenu = async (menuId) => {
    if (!window.confirm('Tem certeza que deseja excluir este menu? Esta ação não pode ser desfeita.')) {
      return;
    }

    try {
      await WebsiteMenuService.deleteMenu(website.id, menuId);
      setMenus(prev => prev.filter(m => m.id !== menuId));
      toast.success('Menu excluído com sucesso!');
    } catch (error) {
      console.error('Erro ao excluir menu:', error);
      toast.error('Erro ao excluir menu');
    }
  };

  const handleEditMenu = (menu) => {
    setEditingMenu(menu);
    setMenuFormData({ name: menu.name, status: menu.status });
    setShowMenuForm(true);
  };

  // Funções do modal de item
  const getAllUrls = () => {
    const pageUrls = pages.map(page => ({
      label: page.description,
      path: `/${page.url}`,
      icon: <PagesIcon />,
      type: 'page',
      category: 'Páginas'
    }));

    return [...systemUrls, ...pageUrls];
  };

  const handleOpenItemModal = (item = null) => {
    if (item) {
      setEditingItem(item);
      setItemFormData({
        label: item.label,
        path: item.path,
        icon: item.icon || '',
        type: item.type || 'system'
      });
    } else {
      setEditingItem(null);
      setItemFormData({ label: '', path: '', icon: '', type: 'page' });
    }
    setShowItemModal(true);
  };

  const handleCloseItemModal = () => {
    setShowItemModal(false);
    setEditingItem(null);
    setItemFormData({ label: '', path: '', icon: '', type: 'page' });
  };

  const handleSelectUrl = (selectedUrl) => {
    setItemFormData(prev => ({
      ...prev,
      label: selectedUrl.label,
      path: selectedUrl.path,
      icon: selectedUrl.icon,
      type: selectedUrl.type
    }));
  };

  const handleSaveItem = async () => {
    if (!itemFormData.label.trim() || !itemFormData.path.trim()) {
      toast.warning('Preencha todos os campos!');
      return;
    }

    try {
      if (editingItem) {
        // Editar item existente
        const updatedItem = await WebsiteMenuService.updateMenuItem(
          website.id, 
          selectedMenu.id, 
          editingItem.id, 
          {
            ...itemFormData,
            order: editingItem.order
          }
        );
        setMenuItems(prev => prev.map(item => 
          item.id === editingItem.id ? updatedItem : item
        ));
        toast.success('Item atualizado com sucesso!');
      } else {
        // Criar novo item
        const newItem = await WebsiteMenuService.createMenuItem(website.id, selectedMenu.id, {
          ...itemFormData,
          order: menuItems.length + 1,
          status: 'active'
        });
        setMenuItems(prev => [...prev, newItem]);
        toast.success('Item adicionado com sucesso!');
      }
      
      handleCloseItemModal();
    } catch (error) {
      console.error('Erro ao salvar item:', error);
      toast.error('Erro ao salvar item');
    }
  };

  // CRUD de Itens do Menu
  const handleDragEnd = (result) => {
    if (!result.destination) return;

    const items = Array.from(menuItems);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setMenuItems(items.map((item, index) => ({
      ...item,
      order: index + 1
    })));
  };



  const handleToggleVisibility = async (itemId) => {
    const item = menuItems.find(i => i.id === itemId);
    if (!item) return;

    try {
      const updatedItem = {
        ...item,
        status: item.status === 'active' ? 'inactive' : 'active'
      };

      await WebsiteMenuService.updateMenuItem(website.id, selectedMenu.id, itemId, updatedItem);
      setMenuItems(prev => prev.map(i => i.id === itemId ? updatedItem : i));
      toast.success('Status atualizado!');
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
      toast.error('Erro ao atualizar status');
    }
  };

  const handleDeleteItem = async (itemId) => {
    try {
      await WebsiteMenuService.deleteMenuItem(website.id, selectedMenu.id, itemId);
      setMenuItems(prev => prev.filter(i => i.id !== itemId));
      toast.success('Item removido!');
    } catch (error) {
      console.error('Erro ao remover item:', error);
      toast.error('Erro ao remover item');
    }
  };

  const handleSaveMenuOrder = async () => {
    if (menuItems.length === 0) return;

    setLoading(true);
    try {
      await WebsiteMenuService.updateMenuItems(website.id, selectedMenu.id, menuItems);
      toast.success('Ordem dos itens salva com sucesso!');
    } catch (error) {
      console.error('Erro ao salvar ordem:', error);
      toast.error('Erro ao salvar ordem dos itens');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSelectedMenu(null);
    setMenuItems([]);
    setActiveTab(0);
    setShowMenuForm(false);
    setMenuFormData({ name: '', status: 'active' });
    setEditingMenu(null);
    handleCloseItemModal();
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{ sx: { minHeight: '70vh' } }}
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {selectedMenu && (
            <IconButton onClick={handleBackToMenus} sx={{ mr: 1 }}>
              <ArrowBackIcon />
            </IconButton>
          )}
          <MenuIcon />
          <Typography variant="h6">
            {selectedMenu ? `Menu: ${selectedMenu.name}` : `Menus - ${website?.name || 'Website'}`}
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent>
        {!selectedMenu ? (
          // Lista de Menus
          <>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6">Gerenciar Menus</Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setShowMenuForm(true)}
              >
                Criar Menu
              </Button>
            </Box>

            {/* Formulário de Criação/Edição de Menu */}
            {showMenuForm && (
              <Card sx={{ mb: 3 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    {editingMenu ? 'Editar Menu' : 'Criar Novo Menu'}
                  </Typography>
                  <TextField
                    fullWidth
                    label="Nome do Menu"
                    value={menuFormData.name}
                    onChange={(e) => setMenuFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="ex: Menu Principal, Menu Footer"
                    margin="normal"
                  />
                </CardContent>
                <CardActions>
                  <Button onClick={() => {
                    setShowMenuForm(false);
                    setEditingMenu(null);
                    setMenuFormData({ name: '', status: 'active' });
                  }}>
                    Cancelar
                  </Button>
                  <Button
                    variant="contained"
                    onClick={editingMenu ? handleUpdateMenu : handleCreateMenu}
                    disabled={!menuFormData.name.trim()}
                  >
                    {editingMenu ? 'Atualizar' : 'Criar'}
                  </Button>
                </CardActions>
              </Card>
            )}

            {/* Lista de Menus */}
            <Grid container spacing={2}>
              {menus.map((menu) => (
                <Grid item xs={12} md={6} key={menu.id}>
                  <Card sx={{ height: '100%' }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="h6">{menu.name}</Typography>
                        <Chip
                          label={menu.status === 'active' ? 'Ativo' : 'Inativo'}
                          color={menu.status === 'active' ? 'success' : 'warning'}
                          size="small"
                        />
                      </Box>
                      <Typography variant="body2" color="text.secondary">
                        Identificador: {menu.identifier || 'N/A'}
                      </Typography>
                    </CardContent>
                    <CardActions>
                      <Button
                        size="small"
                        startIcon={<MenuIcon />}
                        onClick={() => handleSelectMenu(menu)}
                      >
                        Gerenciar Itens
                      </Button>
                      <Button
                        size="small"
                        startIcon={<EditIcon />}
                        onClick={() => handleEditMenu(menu)}
                      >
                        Editar
                      </Button>
                      <Button
                        size="small"
                        color="error"
                        startIcon={<DeleteIcon />}
                        onClick={() => handleDeleteMenu(menu.id)}
                      >
                        Excluir
                      </Button>
                    </CardActions>
                  </Card>
                </Grid>
              ))}
            </Grid>

            {menus.length === 0 && !loading && (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="h6" color="text.secondary">
                  Nenhum menu encontrado
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Crie seu primeiro menu para começar
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => setShowMenuForm(true)}
                >
                  Criar Primeiro Menu
                </Button>
              </Box>
            )}
          </>
        ) : (
          // Gerenciamento de Itens do Menu Selecionado
          <>
            <DragDropContext onDragEnd={handleDragEnd}>
              <Droppable droppableId="menu-items">
                {(provided) => (
                  <List {...provided.droppableProps} ref={provided.innerRef}>
                    {menuItems.map((item, index) => (
                      <Draggable key={item.id} draggableId={item.id} index={index}>
                        {(provided) => (
                          <ListItem
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            sx={{
                              mb: 1,
                              border: 1,
                              borderColor: 'divider',
                              borderRadius: 1
                            }}
                          >
                            <Box {...provided.dragHandleProps} sx={{ mr: 2 }}>
                              <DragIcon color="action" />
                            </Box>

                            <ListItemText
                              primary={
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                  {item.label}
                                  {item.status !== 'active' && (
                                    <Chip
                                      label="Oculto"
                                      size="small"
                                      color="warning"
                                      variant="outlined"
                                    />
                                  )}
                                </Box>
                              }
                              secondary={
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                  <LinkIcon fontSize="small" color="action" />
                                  {item.path}
                                </Box>
                              }
                            />

                            <ListItemSecondaryAction>
                              <IconButton
                                size="small"
                                onClick={() => handleToggleVisibility(item.id)}
                                color={item.status === 'active' ? 'success' : 'warning'}
                              >
                                {item.status === 'active' ? <VisibilityIcon /> : <VisibilityOffIcon />}
                              </IconButton>
                              <IconButton
                                size="small"
                                color="primary"
                                onClick={() => handleOpenItemModal(item)}
                              >
                                <EditIcon />
                              </IconButton>
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleDeleteItem(item.id)}
                              >
                                <DeleteIcon />
                              </IconButton>
                            </ListItemSecondaryAction>
                          </ListItem>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </List>
                )}
              </Droppable>
            </DragDropContext>

            <Button
              fullWidth
              startIcon={<AddIcon />}
              onClick={() => handleOpenItemModal()}
              sx={{ mt: 2 }}
            >
              Adicionar item de menu
            </Button>

            {menuItems.length === 0 && !loading && (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="h6" color="text.secondary">
                  Nenhum item encontrado
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Adicione itens para construir seu menu
                </Typography>
              </Box>
            )}
          </>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose}>
          {selectedMenu ? 'Voltar' : 'Fechar'}
        </Button>
        {selectedMenu && menuItems.length > 0 && (
          <Button
            variant="contained"
            onClick={handleSaveMenuOrder}
            disabled={loading}
          >
            {loading ? 'Salvando...' : 'Salvar Ordem'}
          </Button>
        )}
      </DialogActions>

      {/* Modal de Criação/Edição de Item */}
      <Dialog
        open={showItemModal}
        onClose={handleCloseItemModal}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {editingItem ? 'Editar item de menu' : 'Adicionar item de menu'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <TextField
              fullWidth
              label="Nome"
              value={itemFormData.label}
              onChange={(e) => setItemFormData(prev => ({ ...prev, label: e.target.value }))}
              margin="normal"
              placeholder="ex: Início, Catálogo, Busca"
            />

            <FormControl fullWidth margin="normal">
              <InputLabel>Link</InputLabel>
              <Select
                value={itemFormData.path}
                onChange={(e) => {
                  const selectedUrl = getAllUrls().find(url => url.path === e.target.value);
                  if (selectedUrl) {
                    handleSelectUrl(selectedUrl);
                  }
                }}
                label="Link"
              >
                {/* Agrupar por categoria */}
                {Object.entries(
                  getAllUrls().reduce((acc, url) => {
                    const category = url.category || 'Outros';
                    if (!acc[category]) acc[category] = [];
                    acc[category].push(url);
                    return acc;
                  }, {})
                ).map(([category, urls]) => [
                  <Typography 
                    key={category} 
                    variant="subtitle2" 
                    sx={{ 
                      px: 2, 
                      py: 1, 
                      backgroundColor: 'grey.100', 
                      fontWeight: 'bold' 
                    }}
                  >
                    {category}
                  </Typography>,
                  ...urls.map((url) => (
                    <MenuItem key={url.path} value={url.path}>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        {url.icon}
                      </ListItemIcon>
                      <ListItemText primary={url.label} />
                    </MenuItem>
                  ))
                ])}
              </Select>
            </FormControl>

            {/* Prévia do item selecionado */}
            {itemFormData.path && (
              <Box sx={{ 
                mt: 2, 
                p: 2, 
                border: 1, 
                borderColor: 'divider', 
                borderRadius: 1,
                backgroundColor: 'grey.50'
              }}>
                <Typography variant="subtitle2" gutterBottom>
                  Prévia:
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {itemFormData.icon}
                  <Box>
                    <Typography variant="body2" fontWeight="bold">
                      {itemFormData.label}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {itemFormData.path}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseItemModal}>
            Cancelar
          </Button>
          <Button
            variant="contained"
            onClick={handleSaveItem}
            disabled={!itemFormData.label.trim() || !itemFormData.path.trim()}
          >
            {editingItem ? 'Atualizar' : 'Adicionar'}
          </Button>
        </DialogActions>
      </Dialog>
    </Dialog>
  );
};

export default WebsiteMenuModal;