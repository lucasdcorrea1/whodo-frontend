// src/pages/ecomm/components/VibeCarousel.jsx

import React, { useState, useEffect, useRef } from "react";
import {
  Box,
  Grid,
  Stack,
  Typography,
  Button,
  IconButton,
} from "@mui/material";
import { ArrowBack, ArrowForward } from "@mui/icons-material";
import ProductModal from "./ProductModal";

// ----- CONFIG DA ANIMAÇÃO POR FRAMES -----
const FIRST_FRAME = 20;
const LAST_FRAME = 250;
const TOTAL_FRAMES = LAST_FRAME - FIRST_FRAME + 1;
const FPS = 24; // ajuste se o render do Blender tiver outro FPS

const pad4 = (n) => n.toString().padStart(4, "0");

const getFramePath = (frameNumber) =>
  `/animation/Stranger - black/black${pad4(frameNumber)}.png`;

/**
 * Canvas que anima os frames PNG com transparência.
 *
 * Regras de negócio:
 * - Cada canvas tem seu próprio índice de frame.
 * - Quando isActive = false:
 *    - a animação pausa,
 *    - o frame atual fica congelado.
 * - Quando isActive volta para true:
 *    - a animação continua a partir DO MESMO frame.
 * - Proporção do frame original é mantida (sem esticar).
 */
function FishAnimationCanvas({ isActive }) {
  const canvasRef = useRef(null);
  const framesRef = useRef([]);
  const indexRef = useRef(0);
  const animationIdRef = useRef(null);
  const lastTimeRef = useRef(0);
  const [loaded, setLoaded] = useState(false);

  // Carrega frames e define tamanho do canvas (uma vez)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let cancelled = false;
    let loadedCount = 0;
    let sizeSet = false;
    const frames = [];

    framesRef.current = frames;

    for (let frame = FIRST_FRAME; frame <= LAST_FRAME; frame++) {
      const img = new Image();
      img.src = getFramePath(frame);
      frames.push(img);

      img.onload = () => {
        if (cancelled) return;
        loadedCount++;

        // Na primeira imagem, define o tamanho lógico do canvas
        if (!sizeSet) {
          canvas.width = img.width;
          canvas.height = img.height;
          sizeSet = true;

          // Desenha o primeiro frame carregado como estado inicial
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        }

        if (loadedCount === TOTAL_FRAMES && !cancelled) {
          setLoaded(true);
        }
      };
    }

    return () => {
      cancelled = true;
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
        animationIdRef.current = null;
      }
    };
  }, []);

  // Controla o loop de animação de acordo com isActive
  useEffect(() => {
    if (!loaded) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const frames = framesRef.current;
    const frameDuration = 1000 / FPS;

    // Função para desenhar o frame atual
    const drawFrame = () => {
      const img = frames[indexRef.current];
      if (!img) return;

      const cw = canvas.width;
      const ch = canvas.height;

      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(img, 0, 0, cw, ch);
    };

    // Se não estiver ativo: cancela loop e mantém frame congelado
    if (!isActive) {
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
        animationIdRef.current = null;
      }
      // não redesenha nada; o último frame permanece
      return;
    }

    // Se estiver ativo: inicia/retoma o loop
    lastTimeRef.current = performance.now();

    const loop = (time) => {
      const delta = time - lastTimeRef.current;

      if (delta >= frameDuration) {
        lastTimeRef.current = time - (delta % frameDuration);
        drawFrame();
        indexRef.current = (indexRef.current + 1) % TOTAL_FRAMES;
      }

      animationIdRef.current = requestAnimationFrame(loop);
    };

    animationIdRef.current = requestAnimationFrame(loop);

    return () => {
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
        animationIdRef.current = null;
      }
    };
  }, [isActive, loaded]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: "100%",  // preenche largura do card
        height: "auto", // mantém proporção original do frame
        display: "block",
      }}
    />
  );
}

const formatBRL = (v) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export default function VibeCarousel({ products, onAddToCart }) {
  const length = products.length;
  const [activeIndex, setActiveIndex] = useState(length >= 3 ? 1 : 0);
  const [modalOpen, setModalOpen] = useState(false);

  const leftIndex = (activeIndex - 1 + length) % length;
  const rightIndex = (activeIndex + 1) % length;

  const active = products[activeIndex];

  // Para o modal, usamos um frame estático (pode trocar depois para vídeo, etc.)
  const modalProduct = {
    ...active,
    imageSrc: getFramePath(FIRST_FRAME),
  };

  const originalPrice =
    active.originalPrice && active.originalPrice > active.price
      ? active.originalPrice
      : active.price * 1.3;

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + length) % length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % length);
  };

  const openModal = () => setModalOpen(true);
  const closeModal = () => setModalOpen(false);

  return (
    <>
      <Box sx={{ width: "100%", py: { xs: 3, md: 4 } }}>
        <Grid
          container
          spacing={{ xs: 4, md: 6 }}
          alignItems="center"
          sx={{ mb: 1 }}
        >
          {/* COLUNA ANIMAÇÃO */}
          <Grid item xs={12} md={7}>
            <Box
              sx={{
                position: "relative",
                width: "100%",
                maxWidth: { xs: "100%", sm: 440, md: 520, lg: 640 },
                mx: "auto",
                aspectRatio: "3 / 4",
              }}
            >
              {products.map((product, idx) => {
                let pos;
                if (idx === activeIndex) pos = "center";
                else if (idx === leftIndex) pos = "left";
                else if (idx === rightIndex) pos = "right";
                else return null;

                const transforms = {
                  center: "translateX(-50%) translateY(0) scale(1)",
                  left: "translateX(-110%) translateY(12%) scale(0.5)",
                  right: "translateX(10%) translateY(12%) scale(0.5)",
                };

                const zIndexes = {
                  center: 3,
                  left: 1,
                  right: 1,
                };

                const opacities = {
                  center: 1,
                  left: 0.3,
                  right: 0.3,
                };

                const isCenter = pos === "center";

                return (
                  <Box
                    key={product.id}
                    onClick={() => {
                      if (!isCenter) {
                        setActiveIndex(idx);
                      } else {
                        openModal();
                      }
                    }}
                    sx={{
                      position: "absolute",
                      top: 0,
                      left: "50%",
                      width: isCenter ? "80%" : "50%",
                      height: "100%",
                      transform: transforms[pos],
                      transformOrigin: "center center",
                      transition:
                        "transform 0.6s cubic-bezier(0.22, 0.61, 0.36, 1), opacity 0.6s ease",
                      opacity: opacities[pos],
                      zIndex: zIndexes[pos],
                      cursor: "pointer",
                    }}
                  >
                    {/* Só a da frente anima; as laterais congelam no frame em que pararam */}
                    <FishAnimationCanvas isActive={isCenter} />
                  </Box>
                );
              })}

              {/* SETAS DESKTOP/TABLET */}
              <IconButton
                onClick={handlePrev}
                sx={{
                  position: "absolute",
                  top: "50%",
                  left: -8,
                  transform: "translateY(-50%)",
                  display: { xs: "none", sm: "flex" },
                  borderRadius: 999,
                  border: "1px solid rgba(0,0,0,0.08)",
                  backgroundColor: "rgba(255,255,255,0.9)",
                  backdropFilter: "blur(6px)",
                  "&:hover": {
                    backgroundColor: "rgba(255,255,255,1)",
                  },
                }}
              >
                <ArrowBack fontSize="small" />
              </IconButton>

              <IconButton
                onClick={handleNext}
                sx={{
                  position: "absolute",
                  top: "50%",
                  right: -8,
                  transform: "translateY(-50%)",
                  display: { xs: "none", sm: "flex" },
                  borderRadius: 999,
                  border: "1px solid rgba(0,0,0,0.08)",
                  backgroundColor: "rgba(255,255,255,0.9)",
                  backdropFilter: "blur(6px)",
                  "&:hover": {
                    backgroundColor: "rgba(255,255,255,1)",
                  },
                }}
              >
                <ArrowForward fontSize="small" />
              </IconButton>
            </Box>
          </Grid>

          {/* COLUNA TEXTO */}
          <Grid
            item
            xs={12}
            md={5}
            sx={{
              mt: { xs: 1, md: 0 },
            }}
          >
            <Stack
              spacing={{ xs: 2, md: 2.25 }}
              alignItems="flex-start"
              sx={{
                maxWidth: 480,
                textAlign: "left",
                width: "100%",
                pl: { xs: 0, md: 1 },
              }}
            >
              {/* Título + contador */}
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                sx={{
                  width: "100%",
                  mb: 1.5,
                  gap: 1,
                }}
              >
                <Typography sx={{ fontSize: 13, color: "#555", fontWeight: 500 }}>
                  Edições Stranger Things
                </Typography>
                <Typography
                  sx={{
                    fontSize: 12,
                    color: "#888",
                    letterSpacing: 1,
                    whiteSpace: "nowrap",
                  }}
                >
                  {String(activeIndex + 1).padStart(2, "0")} /{" "}
                  {String(length).padStart(2, "0")}
                </Typography>
              </Stack>

              {/* Botões de cor */}
              <Box
                sx={{
                  width: "100%",
                  overflowX: "auto",
                  pb: 0.5,
                  "&::-webkit-scrollbar": { display: "none" },
                  scrollbarWidth: "none",
                  msOverflowStyle: "none",
                }}
              >
                <Stack
                  direction="row"
                  spacing={1}
                  sx={{
                    flexWrap: "nowrap",
                    whiteSpace: "nowrap",
                    pr: 1,
                  }}
                >
                  {products.map((p, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <Button
                        key={p.id}
                        size="small"
                        variant={isActive ? "contained" : "outlined"}
                        onClick={() => setActiveIndex(idx)}
                        sx={{
                          textTransform: "none",
                          borderRadius: 999,
                          px: 1.8,
                          py: 0.7,
                          fontSize: 12,
                          flexShrink: 0,
                          backgroundColor: isActive ? "#111" : "transparent",
                          color: isActive ? "#fff" : "#444",
                          borderColor: isActive ? "#111" : "#ddd",
                          "&:hover": {
                            backgroundColor: isActive ? "#000" : "#f5f5f5",
                            borderColor: "#111",
                          },
                        }}
                      >
                        {p.color}
                      </Button>
                    );
                  })}
                </Stack>
              </Box>

              <Typography
                sx={{
                  fontSize: 12,
                  letterSpacing: 3,
                  textTransform: "uppercase",
                  color: "#999",
                }}
              >
                STRANGER THINGS · {active.color}
              </Typography>

              <Typography
                sx={{
                  fontSize: 22,
                  fontWeight: 700,
                  color: "#111",
                }}
              >
                {active.name}
              </Typography>

              <Typography sx={{ fontSize: 14, color: "#666" }}>
                {active.description}
              </Typography>

              {/* PREÇO + PRÉ-VENDA */}
              <Stack
                direction="row"
                spacing={1.5}
                alignItems="baseline"
                sx={{ mt: 1 }}
              >
                <Typography
                  sx={{
                    fontSize: 14,
                    color: "#999",
                    textDecoration: "line-through",
                  }}
                >
                  {formatBRL(originalPrice)}
                </Typography>

                <Typography
                  sx={{
                    fontSize: 20,
                    fontWeight: 700,
                    color: "#111",
                  }}
                >
                  {formatBRL(active.price)}
                </Typography>

                <Box
                  sx={{
                    ml: 0.5,
                    px: 1.2,
                    py: 0.3,
                    borderRadius: 999,
                    border: "1px solid #111",
                    fontSize: 10,
                    textTransform: "uppercase",
                    letterSpacing: 1,
                  }}
                >
                  Pré-venda
                </Box>
              </Stack>

              <Typography sx={{ fontSize: 11, color: "#888", mt: 0.5 }}>
                Desconto exclusivo de pré-venda por tempo limitado.
              </Typography>

              {/* CTA */}
              <Button
                variant="contained"
                onClick={openModal}
                sx={{
                  mt: 1.5,
                  backgroundColor: "#111",
                  color: "#fff",
                  px: { xs: 0, sm: 3.5 },
                  py: 1.1,
                  borderRadius: 999,
                  textTransform: "none",
                  fontSize: 14,
                  fontWeight: 700,
                  width: { xs: "100%", sm: "auto" },
                  "&:hover": { backgroundColor: "#000" },
                }}
              >
                Garantir Edição Limitada
              </Button>

              {/* Bolinhas */}
              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
                sx={{ mt: 2, pb: 0.5 }}
              >
                {products.map((_, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <Box
                      key={idx}
                      onClick={() => setActiveIndex(idx)}
                      sx={{
                        width: isActive ? 18 : 8,
                        height: 8,
                        borderRadius: 999,
                        backgroundColor: isActive ? "#111" : "#ccc",
                        cursor: "pointer",
                        transition: "all 0.15s ease-out",
                      }}
                    />
                  );
                })}
              </Stack>
            </Stack>
          </Grid>
        </Grid>
      </Box>

      {/* MODAL */}
      <ProductModal
        open={modalOpen}
        onClose={closeModal}
        product={modalProduct}
        onAddToCart={onAddToCart}
      />
    </>
  );
}
