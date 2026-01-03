// src/pages/ecomm/components/ProductModal.jsx

import React, { useRef, useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  Stack,
  IconButton,
  Button,
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

export default function ProductModal({ open, onClose, product, onAddToCart }) {
  const videoRef = useRef(null);
  const progressBarRef = useRef(null);

  const durationRef = useRef(0);
  const targetTimeRef = useRef(0);
  const animationFrameRef = useRef(null);

  const [progress, setProgress] = useState(0); // 0–100 para a barrinha
  const [size, setSize] = useState(product?.size || "G"); // tamanho dentro do modal

  // sincroniza tamanho quando o produto mudar / modal abrir
  useEffect(() => {
    setSize(product?.size || "G");
  }, [product]);

  // quando abre / troca produto
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (open) {
      video.pause();
      video.currentTime = 0;
      targetTimeRef.current = 0;
      setProgress(0);
    }

    return () => {
      // limpa o loop de animação ao fechar modal / desmontar
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
    };
  }, [open, product?.videoSrc]);

  if (!product) return null;

  const startAnimationLoop = () => {
    if (animationFrameRef.current) return; // já está rodando

    const tick = () => {
      const video = videoRef.current;
      if (!video) return;

      const current = video.currentTime || 0;
      const target = targetTimeRef.current;

      const diff = target - current;

      if (Math.abs(diff) > 0.001) {
        const nextTime = current + diff * 0.25; // suavização
        video.currentTime = nextTime;
      }

      animationFrameRef.current = requestAnimationFrame(tick);
    };

    animationFrameRef.current = requestAnimationFrame(tick);
  };

  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (!video) return;

    durationRef.current = video.duration || 0;
    video.pause();
    video.currentTime = 0;
    targetTimeRef.current = 0;
    setProgress(0);

    if (open) {
      startAnimationLoop();
    }
  };

  // mover o mouse na BARRINHA -> define alvo, o loop suaviza
  const handleBarMouseMove = (event) => {
    const bar = progressBarRef.current;
    const video = videoRef.current;
    const duration = durationRef.current;

    if (!bar || !video || !duration) return;

    const rect = bar.getBoundingClientRect();
    const x = event.clientX;

    const relative = (x - rect.left) / rect.width; // 0 à esquerda, 1 à direita da barra
    const clamped = Math.max(0, Math.min(1, relative));

    const pct = clamped * 100;
    const newTime = clamped * duration;

    targetTimeRef.current = newTime; // alvo suave
    setProgress(pct); // barrinha responde na hora
  };

  // sair da barrinha -> voltar ao início e pausar
  const handleBarMouseLeave = () => {
    const video = videoRef.current;
    if (!video) return;

    video.pause();
    video.currentTime = 0;
    targetTimeRef.current = 0;
    setProgress(0);
  };

  const handleAddToCart = () => {
    if (!size) return;
    onAddToCart({ ...product, size });
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xl"
      PaperProps={{
        sx: {
          borderRadius: 4,
          overflow: "hidden",
        },
      }}
    >
      <DialogContent
        sx={{
          p: 0,
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          backgroundColor: "#fff",
        }}
      >
        {/* VÍDEO + BARRA 360 (HOVER SÓ NA BARRA) */}
        <Box
          sx={{
            width: { xs: "100%", md: "60%" },
            p: 4,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 2,
            background: "#f5f5f7",
          }}
        >
          <video
            ref={videoRef}
            src={product.videoSrc}
            muted
            playsInline
            preload="auto"
            onLoadedMetadata={handleLoadedMetadata}
            style={{
              width: "100%",
              maxHeight: "80vh",
              objectFit: "contain",
              pointerEvents: "none",
            }}
          />

          {/* Barrinha de progresso (controle 360) */}
          <Box sx={{ width: "100%", maxWidth: 600 }}>
            <Box
              ref={progressBarRef}
              onMouseMove={handleBarMouseMove}
              onMouseLeave={handleBarMouseLeave}
              sx={{
                position: "relative",
                height: 8,
                borderRadius: 999,
                backgroundColor: "#ddd",
                overflow: "hidden",
                cursor: durationRef.current ? "ew-resize" : "default",
              }}
            >
              <Box
                sx={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: `${progress}%`,
                  borderRadius: 999,
                  backgroundColor: "#111",
                }}
              />
            </Box>
            <Typography
              sx={{
                fontSize: 12,
                textAlign: "center",
                mt: 0.5,
                color: "#666",
              }}
            >
              Mova o mouse da esquerda para a direita na barra para girar a camiseta em 360°
            </Typography>
          </Box>
        </Box>

        {/* INFO DO PRODUTO */}
        <Box
          sx={{
            width: { xs: "100%", md: "40%" },
            p: 4,
            position: "relative",
          }}
        >
          {/* FECHAR */}
          <IconButton
            onClick={onClose}
            sx={{ position: "absolute", top: 16, right: 16 }}
          >
            <CloseIcon />
          </IconButton>

          <Typography sx={{ fontSize: 32, fontWeight: 800, mb: 1 }}>
            {product.name}
          </Typography>

          <Typography sx={{ color: "#555", mb: 2, fontSize: 16 }}>
            {product.description}
          </Typography>

          {/* ESPECIFICAÇÕES */}
          <Typography
            sx={{
              textTransform: "uppercase",
              fontSize: 12,
              letterSpacing: 2,
              color: "#999",
              mt: 3,
              mb: 1,
            }}
          >
            Especificações
          </Typography>

          <Stack spacing={1} sx={{ fontSize: 14, color: "#333" }}>
            <Typography>• Malha premium 100% algodão penteado</Typography>
            <Typography>• Toque suave e respirável</Typography>
            <Typography>• Modelagem levemente oversized</Typography>
            <Typography>• Costura reforçada</Typography>
            <Typography>• Estampa Growfish em pigmento HD</Typography>
          </Stack>

          {/* TAMANHO (dentro do modal) */}
          <Box sx={{ mt: 4 }}>
            <Typography
              sx={{
                fontSize: 13,
                textTransform: "uppercase",
                fontWeight: 700,
                mb: 1,
                color: "#444",
                letterSpacing: 1,
              }}
            >
              Tamanho
            </Typography>

            <ToggleButtonGroup
              exclusive
              value={size}
              onChange={(e, v) => v && setSize(v)}
              sx={{ gap: 1 }}
            >
              {["P", "M", "G", "GG"].map((t) => (
                <ToggleButton
                  key={t}
                  value={t}
                  sx={{
                    px: 3,
                    py: 1,
                    borderRadius: 999,
                    fontWeight: 700,
                    textTransform: "none",
                    transition:
                      "background-color .25s ease, color .25s ease",
                    "&.Mui-selected": {
                      backgroundColor: "#111",
                      color: "#fff",
                    },
                  }}
                >
                  {t}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          </Box>

          {/* PREÇO */}
          <Typography sx={{ fontSize: 32, fontWeight: 800, mt: 4 }}>
            R$ {product.price.toFixed(2)}
          </Typography>

          {/* BOTÃO DE COMPRA */}
          <Button
            variant="contained"
            onClick={handleAddToCart}
            disabled={!size}
            sx={{
              mt: 3,
              px: 5,
              py: 1.6,
              borderRadius: 999,
              fontSize: 17,
              fontWeight: 700,
              backgroundColor: size ? "#111" : "#ccc",
              color: "#fff",
              "&:hover": { backgroundColor: size ? "#000" : "#ccc" },
            }}
          >
            {size ? "Adicionar ao carrinho" : "Selecione um tamanho"}
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
