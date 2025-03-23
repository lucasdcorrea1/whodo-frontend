"use client";

import React, { useEffect, useState } from "react";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import {
  Box,
  Button,
  Grid,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  useMediaQuery,
  useTheme,
  Checkbox,
  Typography,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  TextField,
} from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import SettingsIcon from "@mui/icons-material/Settings";
// import { CloseCircleFilled, EditOutlined, SearchOutlined } from "@mui/icons-material";

// import StockGroupSelectorModal from "../../_shared/modal/StockGroupSelectorModal";
// import DialogCategoryEdit from "../StockByCategoryList/_components/DialogEditCategory";
// import ProductEditDialog from "./_components/ProductEditDialog";
// import ProductService from "services/ProductService";
// import StockService from "services/StockService";

const availableBlocks = [
  {
    id: "Alerta",
    type: "ModalNewsletter",
    theme: "default",
    props: {
      open: "openModalNewsletter",
      onClose: "handleCloseModalNewsLetter",
    },
    icon: <Box component="span">⚠️</Box>,
  },
  {
    id: "Carousel",
    type: "Carousel",
    theme: "default",
    props: {},
    icon: <Box component="span">📽️</Box>,
  },
  {
    id: "Serviços",
    type: "ServiceList",
    theme: "default",
    props: {},
    icon: <Box component="span">🛠️</Box>,
  },
  {
    id: "Lista Produtos",
    type: "ProductList",
    theme: "default",
    props: {
      xs: 6,
      title: "Mais vendidos",
      maxItems: 6,
      priority: "component",
      products: "home.products",
    },
    icon: <Box component="span">📋</Box>,
  },
  {
    id: "Slider Produtos",
    type: "ProductSlider",
    theme: "default",
    props: {
      title: "Promoção Verão 2025",
      products: "home.products",
    },
    icon: <Box component="span">🎞️</Box>,
  },
  {
    id: "Banner",
    type: "PromotionalBanner",
    theme: "default",
    props: {
      src: "/assets/images/banners/promo_01.jpg",
    },
    icon: <Box component="span">🖼️</Box>,
  },
  {
    id: "Banner Botão",
    type: "PromotionalBanner2",
    theme: "default",
    props: {
      src: "https://bazaar.ui-lib.com/assets/images/products/bg-gradient.png",
    },
    icon: <Box component="span">🔘</Box>,
  },
  {
    id: "Banner Automático",
    type: "ScrollingBanner",
    theme: "default",
    props: {},
    icon: <Box component="span">🔄</Box>,
  },
];

export default function BrillifyEditor(props) {
  const [layoutBlocks, setLayoutBlocks] = useState([]);
  const setPreviewJson = props.setPreviewJson;

  // Estados para modais e configurações
  const [configModalOpen, setConfigModalOpen] = useState(false);
  const [configBlockIndex, setConfigBlockIndex] = useState(null);
  const [availableBlocksDialogOpen, setAvailableBlocksDialogOpen] = useState(false);

  // Hook para detectar mobile
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  // Exemplo: carregar template do backend e mapear para layoutBlocks
  useEffect(() => {
    if (props.template && props.template.length > 0) {
      try {
        const data = JSON.parse(props.template);
        const mapped = data.map((item) => {
          return {
            id: item.type, // ou um label customizado
            type: item.type,
            theme: item.theme,
            props: item.props,
            visible: true,
          };
        });
        setLayoutBlocks(mapped);
        setPreviewJson(mapped);
      } catch (error) {
        console.error("Erro ao parse do template JSON:", error);
      }
    }
  }, [props.template, setPreviewJson]);

  // Função para adicionar um bloco
  const addBlock = (block) => {
    const newBlock = {
      id: block.id,
      type: block.type,
      theme: block.theme,
      props: { ...block.props },
      visible: true,
    };

    const newLayout = [...layoutBlocks, newBlock];
    setLayoutBlocks(newLayout);
    setPreviewJson(newLayout);
  };

  // Função para o drag & drop
  const onDragEnd = (result) => {
    const { source, destination } = result;
    if (!destination) return;
    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) {
      return;
    }

    // Se arrastando do painel de blocos disponíveis para o layout
    if (
      source.droppableId === "AVAILABLE_BLOCKS" &&
      destination.droppableId === "LAYOUT_BLOCKS"
    ) {
      const block = availableBlocks.find((b) => b.id === result.draggableId);
      if (!block) return;
      addBlock(block);
    }

    // Reordenar dentro do layout
    if (
      source.droppableId === "LAYOUT_BLOCKS" &&
      destination.droppableId === "LAYOUT_BLOCKS"
    ) {
      const newLayout = Array.from(layoutBlocks);
      const [movedItem] = newLayout.splice(source.index, 1);
      newLayout.splice(destination.index, 0, movedItem);
      setLayoutBlocks(newLayout);
      setPreviewJson(newLayout);
    }
  };

  // Manipulação de blocos
  const handleDelete = (index) => {
    const newLayout = layoutBlocks.filter((_, i) => i !== index);
    setLayoutBlocks(newLayout);
    setPreviewJson(newLayout);
  };

  const handleThemeChange = (index, newTheme) => {
    const newLayout = layoutBlocks.map((block, i) =>
      i === index ? { ...block, theme: newTheme } : block
    );
    setLayoutBlocks(newLayout);
    setPreviewJson(newLayout);
  };

  const handlePropChange = (blockIndex, propName, value) => {
    const newLayout = layoutBlocks.map((block, i) =>
      i === blockIndex ? { ...block, props: { ...block.props, [propName]: value } } : block
    );
    setLayoutBlocks(newLayout);
    setPreviewJson(newLayout);
  };

  const handleToggleVisibility = (index) => {
    const newLayout = layoutBlocks.map((block, i) =>
      i === index ? { ...block, visible: !block.visible } : block
    );
    setLayoutBlocks(newLayout);
    setPreviewJson(newLayout);
  };

  const openConfigModal = (index) => {
    setConfigBlockIndex(index);
    setConfigModalOpen(true);
  };

  const closeConfigModal = () => {
    setConfigModalOpen(false);
    setConfigBlockIndex(null);
  };

  const renderConfigForm = (block, index) => {
    // Exemplo simples: renderiza inputs para cada propriedade visível
    const visibleProps = ["xs", "title", "maxItems", "priority", "products"];
    return (
      <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
        {visibleProps.map((propName) => (
          <Box key={propName}>
            <Typography variant="body2" sx={{ fontWeight: "medium" }}>
              {propName}:
            </Typography>
            <TextField
              size="small"
              value={block.props[propName] || ""}
              onChange={(e) => handlePropChange(index, propName, e.target.value)}
            />
          </Box>
        ))}
      </Box>
    );
  };

  return (
    <Box sx={{ zIndex: 45, width: "100%", maxWidth: isMobile ? "100%" : 1200, mx: "auto" }}>
      {/* Cabeçalho */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
        <Typography variant="h5" gutterBottom>
          Brillify Editor
        </Typography>
        <Button variant="contained" color="primary" onClick={() => setAvailableBlocksDialogOpen(true)}>
          Adicionar Bloco
        </Button>
      </Box>

      {/* Desktop */}
      {!isMobile && (
        <DragDropContext onDragEnd={onDragEnd}>
          <Box sx={{ display: "flex", gap: 2, width: "100%" }}>
            {/* Painel Esquerdo */}
            <Box sx={{ width: "33.33%" }}>
              <Droppable droppableId="AVAILABLE_BLOCKS" isDropDisabled type="BLOCK">
                {(provided) => (
                  <Box
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    sx={{
                      backgroundColor: "rgba(255,255,255,0.1)",
                      p: 2,
                      borderRadius: 1,
                      height: 600,
                      overflow: "auto",
                    }}
                  >
                    <Typography variant="h6" sx={{ mb: 2, color: "white" }}>
                      Blocos Disponíveis
                    </Typography>
                    <Grid container spacing={2}>
                      {availableBlocks.map((item, index) => (
                        <Grid item xs={6} key={item.id}>
                          <Draggable draggableId={item.id} index={index}>
                            {(providedDrag) => (
                              <Box
                              ref={providedDrag.innerRef}
                              {...providedDrag.draggableProps}
                              {...providedDrag.dragHandleProps}
                              sx={{
                                background: "linear-gradient(135deg, #7b1fa2, #8e24aa)",
                                borderRadius: 2,
                                boxShadow: 4,
                                p: 2,
                                minHeight: 100,
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                justifyContent: "center",
                                cursor: "pointer",
                                color: "white",
                                transition: "transform 0.2s, box-shadow 0.2s",
                                "&:hover": {
                                  transform: "scale(1.05)",
                                  boxShadow: 6,
                                },
                                ...providedDrag.draggableProps.style,
                              }}
                              onClick={() => {
                                addBlock(item);
                                setAvailableBlocksDialogOpen(false);
                              }}
                            >
                              {item.icon}
                              <Typography variant="subtitle2" sx={{ mt: 1, color: "white" }}>
                                {item.id}
                              </Typography>
                            </Box>
                            
                            )}
                          </Draggable>
                        </Grid>
                      ))}
                    </Grid>
                    {provided.placeholder}
                  </Box>
                )}
              </Droppable>
            </Box>

            {/* Painel Direito */}
            <Box sx={{ width: "66.66%" }}>
              <Droppable droppableId="LAYOUT_BLOCKS" type="BLOCK">
                {(provided, snapshot) => (
                  <Box
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    sx={{
                      backgroundColor: snapshot.isDraggingOver
                        ? "rgba(63, 81, 181, 0.2)"
                        : "rgba(255,255,255,0.05)",
                      border: "1px dashed white",
                      minHeight: 300,
                      borderColor: snapshot.isDraggingOver ? "#3f51b5" : "#aaa",
                      borderRadius: 1,
                      p: 2,
                    }}
                  >
                    <Typography variant="h6" sx={{ mb: 2, color: "white" }}>
                      Layout (Arraste aqui)
                    </Typography>
                    {layoutBlocks.map((block, index) => (
                      <Draggable
                        draggableId={`layout-${index}`}
                        index={index}
                        key={`layout-${index}`}
                      >
                        {(providedDrag, snapshotDrag) => (
                          <Box
                            ref={providedDrag.innerRef}
                            {...providedDrag.draggableProps}
                            {...providedDrag.dragHandleProps}
                            sx={{
                              background: "linear-gradient(135deg, #7b1fa2, #8e24aa)",
                              borderRadius: 2,
                              p: 2,
                              mb: 2,
                              minHeight: 100,
                              color: "white",
                              transition: "transform 0.2s, box-shadow 0.2s",
                              transform: snapshotDrag.isDragging ? "scale(1.05)" : "scale(1)",
                              boxShadow: snapshotDrag.isDragging ? 6 : 2,
                              ...providedDrag.draggableProps.style,
                            }}
                          >
                            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                              <Typography variant="h6" sx={{ fontWeight: "medium" }}>
                                {block.id}
                              </Typography>
                              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                <IconButton
                                  onClick={() => handleToggleVisibility(index)}
                                  size="small"
                                  sx={{ color: "white" }}
                                >
                                  {block.visible ? (
                                    <VisibilityIcon fontSize="small" />
                                  ) : (
                                    <VisibilityOffIcon fontSize="small" />
                                  )}
                                </IconButton>
                                <IconButton
                                  onClick={() => openConfigModal(index)}
                                  size="small"
                                  sx={{ color: "white" }}
                                >
                                  <SettingsIcon fontSize="small" />
                                </IconButton>
                              </Box>
                            </Box>
                            <Box sx={{ mt: 2, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                              <Typography variant="body2">Estilo:</Typography>
                              <Select
                                value={block.theme}
                                onChange={(e) => handleThemeChange(index, e.target.value)}
                                size="small"
                                sx={{ minWidth: 100 }}
                              >
                                <MenuItem value="default">Padrão</MenuItem>
                                <MenuItem value="neon">Neon</MenuItem>
                              </Select>
                            </Box>
                            <Box sx={{ mt: 2, display: "flex", justifyContent: "flex-end" }}>
                              <Button
                                variant="contained"
                                color="error"
                                onClick={() => handleDelete(index)}
                                size="small"
                                sx={{ textTransform: "none" }}
                              >
                                Remover
                              </Button>
                            </Box>
                          </Box>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </Box>
                )}
              </Droppable>
            </Box>
          </Box>
        </DragDropContext>
      )}

      {isMobile && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <DragDropContext onDragEnd={onDragEnd}>
            <Droppable droppableId="LAYOUT_BLOCKS" type="BLOCK">
              {(provided, snapshot) => (
                <Box
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  sx={{
                    backgroundColor: snapshot.isDraggingOver
                      ? "rgba(63, 81, 181, 0.2)"
                      : "rgba(255,255,255,0.05)",
                    border: "1px dashed white",
                    minHeight: 300,
                    borderColor: snapshot.isDraggingOver ? "#3f51b5" : "#aaa",
                    borderRadius: 1,
                    p: 2,
                  }}
                >
                  <Typography variant="h6" sx={{ mb: 2, color: "white" }}>
                    Layout (Arraste aqui)
                  </Typography>
                  {layoutBlocks.map((block, index) => (
                    <Draggable
                      draggableId={`layout-${index}`}
                      index={index}
                      key={`layout-${index}`}
                    >
                      {(providedDrag, snapshotDrag) => (
                        <Box
                          ref={providedDrag.innerRef}
                          {...providedDrag.draggableProps}
                          {...providedDrag.dragHandleProps}
                          sx={{
                            backgroundColor: "purple",
                            borderRadius: 1,
                            p: 2,
                            mb: 2,
                            minHeight: 80,
                            color: "white",
                            transform: snapshotDrag.isDragging ? "scale(1.05)" : "scale(1)",
                            boxShadow: snapshotDrag.isDragging ? 6 : 1,
                            ...providedDrag.draggableProps.style,
                          }}
                        >
                          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <Typography variant="h6" sx={{ fontWeight: "medium" }}>
                              {block.id}
                            </Typography>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                              <IconButton
                                onClick={() => handleToggleVisibility(index)}
                                size="small"
                                sx={{ color: "white" }}
                              >
                                {block.visible ? (
                                  <VisibilityIcon fontSize="small" />
                                ) : (
                                  <VisibilityOffIcon fontSize="small" />
                                )}
                              </IconButton>
                              <IconButton
                                onClick={() => openConfigModal(index)}
                                size="small"
                                sx={{ color: "white" }}
                              >
                                <SettingsIcon fontSize="small" />
                              </IconButton>
                            </Box>
                          </Box>
                          <Box sx={{ mt: 2, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <Typography variant="body2">Estilo:</Typography>
                            <Select
                              value={block.theme}
                              onChange={(e) => handleThemeChange(index, e.target.value)}
                              size="small"
                              sx={{ minWidth: 100 }}
                            >
                              <MenuItem value="default">Padrão</MenuItem>
                              <MenuItem value="neon">Neon</MenuItem>
                            </Select>
                          </Box>
                          <Box sx={{ mt: 2, display: "flex", justifyContent: "flex-end" }}>
                            <Button
                              variant="contained"
                              color="error"
                              onClick={() => handleDelete(index)}
                              size="small"
                              sx={{ textTransform: "none" }}
                            >
                              Remover
                            </Button>
                          </Box>
                        </Box>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </Box>
              )}
            </Droppable>
          </DragDropContext>
        </Box>
      )}

      <Dialog open={configModalOpen} onClose={closeConfigModal} fullWidth>
        <DialogTitle>Configurar Componente</DialogTitle>
        <DialogContent>
          {configBlockIndex !== null &&
            renderConfigForm(layoutBlocks[configBlockIndex], configBlockIndex)}
        </DialogContent>
        <DialogActions>
          <Button onClick={closeConfigModal} color="secondary">
            Cancelar
          </Button>
          <Button onClick={closeConfigModal} color="primary" variant="contained">
            Salvar
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={availableBlocksDialogOpen}
        onClose={() => setAvailableBlocksDialogOpen(false)}
        fullWidth
      >
        <DialogTitle>Selecione um Bloco</DialogTitle>
        <DialogContent>
          <Grid container spacing={2}>
            {availableBlocks.map((item, index) => (
              <Grid item xs={6} key={item.id}>
                <Box
                  sx={{
                    backgroundColor: "purple",
                    borderRadius: 1,
                    boxShadow: 1,
                    p: 2,
                    minHeight: 80,
                    color: "white",
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                  onClick={() => {
                    addBlock(item);
                    setAvailableBlocksDialogOpen(false);
                  }}
                >
                  {item.icon}
                  <Typography variant="subtitle2" sx={{ mt: 1, color: "black" }}>
                    {item.id}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAvailableBlocksDialogOpen(false)} color="secondary">
            Fechar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
