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
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import SettingsIcon from "@mui/icons-material/Settings";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
// import { CloseCircleFilled, EditOutlined, SearchOutlined } from "@mui/icons-material";

// import StockGroupSelectorModal from "../../_shared/modal/StockGroupSelectorModal";
// import DialogCategoryEdit from "../StockByCategoryList/_components/DialogEditCategory";
// import ProductEditDialog from "./_components/ProductEditDialog";
// import ProductService from "services/ProductService";
// import StockService from "services/StockService";

const availableBlocks = {
  default: [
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
  ],
  nex: [
    {
      id: "Banner com Vídeo",
      type: "BannerVideo",
      theme: "nex",
      props: {
        video: {
          url: "/assets/videos/presentation_01.mp4",
          height: "700px",
          opacity: 0.5
        },
        contents: [
          {
            title: "Título do Banner",
            subtitle: "Subtítulo do Banner",
            text: "Descrição do banner com vídeo",
            url: null
          }
        ]
      },
      icon: <Box component="span">🎥</Box>,
    },
    {
      id: "Conteúdo Informativo",
      type: "ContentInfo",
      theme: "nex",
      props: {
        contents: [
          {
            title: "Título do Conteúdo",
            subtitle: "Subtítulo do Conteúdo",
            text: "Texto descritivo do conteúdo",
            url: null
          }
        ]
      },
      icon: <Box component="span">📝</Box>,
    },
    {
      id: "Banner Principal",
      type: "BannerPrimary",
      theme: "nex",
      props: {
        url: "/assets/images/banners/example.jpg",
        title: "Título do Banner",
        subtitle: "Subtítulo do Banner",
        button: {
          text: "Clique Aqui",
          url: "#"
        }
      },
      icon: <Box component="span">🖼️</Box>,
    },
    {
      id: "Lista de Serviços Nex",
      type: "ServiceList",
      theme: "nex",
      props: {
        services: [
          {
            icon: "agriculture",
            title: "Agricultura",
            description: "Soluções especializadas para o campo"
          },
          {
            icon: "security",
            title: "Defesa",
            description: "Tecnologia de ponta para segurança"
          }
        ]
      },
      icon: <Box component="span">🛠️</Box>,
    }
  ]
};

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
        let data;
        if (typeof props.template === 'string') {
          data = JSON.parse(props.template);
        } else {
          data = props.template;
        }

        if (!Array.isArray(data)) {
          console.error('Template não é um array:', data);
          return;
        }

        const mapped = data.map((item) => ({
          id: item.type,
          type: item.type,
          theme: item.theme || 'default',
          props: item.props || {},
          visible: item.visible !== undefined ? item.visible : true,
        }));

        // Só atualiza se realmente houver mudança
        if (JSON.stringify(mapped) !== JSON.stringify(layoutBlocks)) {
          setLayoutBlocks(mapped);
        }
      } catch (error) {
        console.error("Erro ao processar template:", error);
      }
    } else {
      setLayoutBlocks([]);
    }
  }, [props.template]);

  // Função para notificar mudanças
  const notifyChanges = (newBlocks) => {
    setLayoutBlocks(newBlocks);
    if (setPreviewJson) {
      const jsonData = newBlocks.map(block => ({
        id: block.id,
        type: block.type,
        theme: block.theme,
        props: block.props,
        visible: block.visible
      }));
      setPreviewJson(jsonData);
    }
  };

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
    notifyChanges(newLayout);
  };

  // Atualizar o renderSidebar para usar um único Droppable
  const renderSidebar = () => (
    <Box sx={{ width: "33.33%" }}>
      <Box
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
        
        {/* Acordeão para componentes Default */}
        <Accordion defaultExpanded sx={{
          background: 'rgba(255,255,255,0.05)',
          mb: 2,
          '&:before': { display: 'none' },
        }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography>Componentes Padrão</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Droppable droppableId="DEFAULT_BLOCKS" isDropDisabled type="BLOCK">
              {(provided) => (
                <div ref={provided.innerRef} {...provided.droppableProps}>
                  <Grid container spacing={2}>
                    {availableBlocks.default.map((item, index) => (
                      <Grid item xs={6} key={item.id}>
                        <Draggable draggableId={`default-${item.id}`} index={index}>
                          {(providedDrag) => (
                            <Box
                              ref={providedDrag.innerRef}
                              {...providedDrag.draggableProps}
                              {...providedDrag.dragHandleProps}
                              sx={{
                                background: "linear-gradient(135deg, #1976d2, #2196f3)",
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
                </div>
              )}
            </Droppable>
          </AccordionDetails>
        </Accordion>

        {/* Acordeão para componentes Nex */}
        <Accordion defaultExpanded sx={{
          background: 'rgba(255,255,255,0.05)',
          '&:before': { display: 'none' },
        }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography>Componentes Nex</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Droppable droppableId="NEX_BLOCKS" isDropDisabled type="BLOCK">
              {(provided) => (
                <div ref={provided.innerRef} {...provided.droppableProps}>
                  <Grid container spacing={2}>
                    {availableBlocks.nex.map((item, index) => (
                      <Grid item xs={6} key={item.id}>
                        <Draggable draggableId={`nex-${item.id}`} index={index}>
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
                </div>
              )}
            </Droppable>
          </AccordionDetails>
        </Accordion>
      </Box>
    </Box>
  );

  // Atualizar o onDragEnd para suportar os dois tipos de blocos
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
      (source.droppableId === "DEFAULT_BLOCKS" || source.droppableId === "NEX_BLOCKS") &&
      destination.droppableId === "LAYOUT_BLOCKS"
    ) {
      const blockType = source.droppableId === "DEFAULT_BLOCKS" ? "default" : "nex";
      const blockId = result.draggableId.replace(`${blockType}-`, "");
      const block = availableBlocks[blockType].find((b) => b.id === blockId);
      
      if (!block) return;
      addBlock(block);
      return;
    }

    // Reordenar dentro do layout
    if (
      source.droppableId === "LAYOUT_BLOCKS" &&
      destination.droppableId === "LAYOUT_BLOCKS"
    ) {
      const newLayout = Array.from(layoutBlocks);
      const [movedItem] = newLayout.splice(source.index, 1);
      newLayout.splice(destination.index, 0, movedItem);
      notifyChanges(newLayout);
    }
  };

  // Manipulação de blocos
  const handleDelete = (index) => {
    const newLayout = layoutBlocks.filter((_, i) => i !== index);
    notifyChanges(newLayout);
  };

  const handleThemeChange = (index, newTheme) => {
    const newLayout = layoutBlocks.map((block, i) =>
      i === index ? { ...block, theme: newTheme } : block
    );
    notifyChanges(newLayout);
  };

  const handlePropChange = (blockIndex, propName, value) => {
    const newLayout = layoutBlocks.map((block, i) =>
      i === blockIndex ? { ...block, props: { ...block.props, [propName]: value } } : block
    );
    notifyChanges(newLayout);
  };

  const handleToggleVisibility = (index) => {
    const newLayout = layoutBlocks.map((block, i) =>
      i === index ? { ...block, visible: !block.visible } : block
    );
    notifyChanges(newLayout);
  };

  const openConfigModal = (index) => {
    setConfigBlockIndex(index);
    setConfigModalOpen(true);
  };

  const closeConfigModal = () => {
    setConfigModalOpen(false);
    setConfigBlockIndex(null);
  };

  // Atualizar o renderConfigForm para suportar os novos componentes
  const renderConfigForm = (block, index) => {
    const handleNestedPropChange = (propPath, value) => {
      const paths = propPath.split('.');
      const newProps = { ...block.props };
      let current = newProps;
      
      for (let i = 0; i < paths.length - 1; i++) {
        if (!current[paths[i]]) {
          current[paths[i]] = {};
        }
        current = current[paths[i]];
      }
      current[paths[paths.length - 1]] = value;
      
      handlePropChange(index, 'props', newProps);
    };

    const renderTextField = (label, value, path) => (
      <TextField
        fullWidth
        size="small"
        label={label}
        value={value || ""}
        onChange={(e) => handleNestedPropChange(path, e.target.value)}
        sx={{ mb: 2 }}
      />
    );

    const renderContentFields = (content, contentIndex, basePath) => (
      <Box key={contentIndex} sx={{ mb: 2 }}>
        <Typography variant="subtitle2" sx={{ mb: 1 }}>
          Conteúdo {contentIndex + 1}
        </Typography>
        {renderTextField("Título", content.title, `${basePath}.title`)}
        {renderTextField("Subtítulo", content.subtitle, `${basePath}.subtitle`)}
        {renderTextField("Texto", content.text, `${basePath}.text`)}
        {renderTextField("URL", content.url, `${basePath}.url`)}
        {content.button && (
          <Box sx={{ ml: 2 }}>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>
              Botão
            </Typography>
            {renderTextField("Texto do Botão", content.button.text, `${basePath}.button.text`)}
            {renderTextField("URL do Botão", content.button.url, `${basePath}.button.url`)}
          </Box>
        )}
      </Box>
    );

    switch (block.type) {
      case "BannerVideo":
        return (
          <Box>
            <Accordion defaultExpanded>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography>Configurações do Vídeo</Typography>
              </AccordionSummary>
              <AccordionDetails>
                {renderTextField("URL do Vídeo", block.props.video?.url, "video.url")}
                {renderTextField("Altura", block.props.video?.height, "video.height")}
                {renderTextField("Opacidade", block.props.video?.opacity, "video.opacity")}
              </AccordionDetails>
            </Accordion>
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography>Conteúdo</Typography>
              </AccordionSummary>
              <AccordionDetails>
                {block.props.contents?.map((content, i) => 
                  renderContentFields(content, i, `contents.${i}`)
                )}
              </AccordionDetails>
            </Accordion>
          </Box>
        );

      case "ContentInfo":
        return (
          <Box>
            <Accordion defaultExpanded>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography>Conteúdos</Typography>
              </AccordionSummary>
              <AccordionDetails>
                {block.props.contents?.map((content, i) => 
                  renderContentFields(content, i, `contents.${i}`)
                )}
              </AccordionDetails>
            </Accordion>
          </Box>
        );

      case "BannerPrimary":
        return (
          <Box>
            <Accordion defaultExpanded>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography>Configurações do Banner</Typography>
              </AccordionSummary>
              <AccordionDetails>
                {renderTextField("URL da Imagem", block.props.url, "url")}
                {renderTextField("Título", block.props.title, "title")}
                {renderTextField("Subtítulo", block.props.subtitle, "subtitle")}
                {renderTextField("Altura", block.props.height, "height")}
                <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                  <InputLabel>Largura Total</InputLabel>
                  <Select
                    value={block.props.fullWidth || false}
                    onChange={(e) => handleNestedPropChange("fullWidth", e.target.value)}
                    label="Largura Total"
                  >
                    <MenuItem value={true}>Sim</MenuItem>
                    <MenuItem value={false}>Não</MenuItem>
                  </Select>
                </FormControl>
              </AccordionDetails>
            </Accordion>
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography>Botão</Typography>
              </AccordionSummary>
              <AccordionDetails>
                {renderTextField("Texto do Botão", block.props.button?.text, "button.text")}
                {renderTextField("URL do Botão", block.props.button?.url, "button.url")}
              </AccordionDetails>
            </Accordion>
          </Box>
        );

      case "ServiceList":
        return (
          <Box>
            <Accordion defaultExpanded>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography>Serviços</Typography>
              </AccordionSummary>
              <AccordionDetails>
                {block.props.services?.map((service, i) => (
                  <Box key={i} sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" sx={{ mb: 1 }}>
                      Serviço {i + 1}
                    </Typography>
                    {renderTextField("Ícone", service.icon, `services.${i}.icon`)}
                    {renderTextField("Título", service.title, `services.${i}.title`)}
                    {renderTextField("Descrição", service.description, `services.${i}.description`)}
                  </Box>
                ))}
              </AccordionDetails>
            </Accordion>
          </Box>
        );

      default:
        return (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {Object.entries(block.props).map(([key, value]) => (
              <TextField
                key={key}
                fullWidth
                size="small"
                label={key}
                value={value || ""}
                onChange={(e) => handlePropChange(index, key, e.target.value)}
              />
            ))}
          </Box>
        );
    }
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
            {/* Menu Lateral */}
            {renderSidebar()}

            {/* Área de Layout */}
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
                              background: block.theme === "nex" 
                                ? "linear-gradient(135deg, #7b1fa2, #8e24aa)"
                                : "linear-gradient(135deg, #1976d2, #2196f3)",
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
                                <MenuItem value="nex">Nex</MenuItem>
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
                              <MenuItem value="nex">Nex</MenuItem>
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
            {availableBlocks.default.map((item, index) => (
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
