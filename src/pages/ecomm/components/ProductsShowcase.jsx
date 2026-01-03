// src/pages/ecomm/components/ProductsShowcase.jsx

import React, { useState, useEffect, useRef } from "react";
import {
  Box,
  Typography,
  Stack,
  Button,
  IconButton,
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";
import { ArrowBack, ArrowForward } from "@mui/icons-material";
import ProductModal from "./ProductModal";

// Alturas fixas para os textos, pra não ficar pulando layout
const TITLE_MIN_HEIGHT = 60;
const DESCRIPTION_MIN_HEIGHT = 120;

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
 * Renderiza continuamente quando está ativo.
 */
function ProductAnimationCanvas({ isActive }) {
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

  // Controla o loop de animação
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
        width: "100%",
        height: "100%",
        objectFit: "contain",
        display: "block",
      }}
    />
  );
}

export default function ProductsShowcase({ products, onAddToCart }) {
  const [index, setIndex] = useState(0);

  // tamanho G já vem selecionado
  const [size, setSize] = useState("G");

  const [modalOpen, setModalOpen] = useState(false);
  const [isSwitching, setIsSwitching] = useState(false);

  const active = products[index];

  const hasDiscount =
    typeof active.originalPrice === "number" &&
    active.originalPrice > active.price;

  const discountPercent = hasDiscount
    ? Math.round((1 - active.price / active.originalPrice) * 100)
    : null;

  // Troca de produto com fade (sem controle de tempo, porque é <img>)
  const handleSwitch = (newIndex) => {
    setIsSwitching(true);
    setIndex(newIndex);

    // desliga o fade depois de um tempo
    setTimeout(() => {
      setIsSwitching(false);
    }, 250);
  };

  const slide = (dir) => {
    const newIndex =
      dir === "right"
        ? (index + 1) % products.length
        : (index - 1 + products.length) % products.length;

    handleSwitch(newIndex);
  };

  const selectProduct = (newIndex) => handleSwitch(newIndex);

  return (
    <>
      <Box
        sx={{
          py: { xs: 6, md: 10 },
          display: "flex",
          flexDirection: { xs: "column", lg: "row" },
          alignItems: "center",
          justifyContent: "center",
          gap: { xs: 6, lg: 10 },
          maxWidth: "1200px",
          mx: "auto",
        }}
      >
        {/* ------------------------ ANIMAÇÃO (Canvas) ------------------------ */}
        <Box
          sx={{
            width: { xs: "100%", lg: "55%" },
            height: { xs: 420, sm: 540, md: 620, lg: 720 },
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            position: "relative",
          }}
        >
          <Box
            onClick={() => setModalOpen(true)}
            sx={{
              width: "100%",
              height: "100%",
              opacity: isSwitching ? 0 : 1,
              transition: "opacity .25s ease",
              cursor: "pointer",
            }}
          >
            <ProductAnimationCanvas isActive={!isSwitching} />
          </Box>

          <IconButton
            onClick={() => slide("left")}
            sx={{
              position: "absolute",
              left: -10,
              top: "50%",
              transform: "translateY(-50%)",
              background: "#f5f5f7",
              borderRadius: 20,
              "&:hover": { background: "#e5e5e7" },
            }}
          >
            <ArrowBack />
          </IconButton>

          <IconButton
            onClick={() => slide("right")}
            sx={{
              position: "absolute",
              right: -10,
              top: "50%",
              transform: "translateY(-50%)",
              background: "#f5f5f7",
              borderRadius: 20,
              "&:hover": { background: "#e5e5e7" },
            }}
          >
            <ArrowForward />
          </IconButton>
        </Box>

        {/* ------------------------ TEXTO ------------------------ */}
        <Stack
          spacing={3}
          sx={{
            width: { xs: "100%", lg: "35%" },
            transition: "opacity .25s ease",
            opacity: isSwitching ? 0 : 1, // fade do bloco inteiro
          }}
        >
          {/* TÍTULO */}
          <Typography
            sx={{
              fontSize: { xs: 28, md: 34 },
              fontWeight: 700,
              color: "#1d1d1f",
              lineHeight: 1.1,
              minHeight: TITLE_MIN_HEIGHT,
              display: "block",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {active.name}
          </Typography>

          {/* BOTÕES DE COR */}
          <Stack direction="row" spacing={1}>
            {products.map((p, i) => {
              const isActive = i === index;
              return (
                <Button
                  key={p.id}
                  onClick={() => selectProduct(i)}
                  sx={{
                    textTransform: "none",
                    px: 2.2,
                    py: 0.8,
                    borderRadius: 999,
                    fontSize: 13,
                    fontWeight: 600,
                    backgroundColor: isActive ? "#111" : "#eee",
                    color: isActive ? "#fff" : "#555",
                    transition:
                      "background-color .25s ease, color .25s ease",
                    "&:hover": {
                      backgroundColor: isActive ? "#000" : "#ddd",
                    },
                  }}
                >
                  {p.color}
                </Button>
              );
            })}
          </Stack>

          {/* DESCRIÇÃO */}
          <Typography
            sx={{
              fontSize: 16,
              color: "#666",
              maxWidth: 420,
              minHeight: DESCRIPTION_MIN_HEIGHT,
              display: "flex",
              alignItems: "flex-start",
              transition: "opacity .25s ease",
            }}
          >
            {active.description}
          </Typography>

          {/* TAMANHO */}
          <Box>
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

          {/* PREÇO + GATILHOS DE PRÉ-VENDA */}
          <Box
            sx={{
              minHeight: 90,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-start",
              gap: 0.5,
            }}
          >
            {hasDiscount && (
              <Typography
                sx={{
                  fontSize: 13,
                  color: "#999",
                  textTransform: "uppercase",
                  letterSpacing: 1,
                }}
              >
                De{" "}
                <Box
                  component="span"
                  sx={{
                    textDecoration: "line-through",
                    fontWeight: 500,
                  }}
                >
                  R$ {active.originalPrice.toFixed(2)}
                </Box>
              </Typography>
            )}

            <Stack direction="row" spacing={1} alignItems="baseline">
              <Typography
                sx={{
                  fontSize: 32,
                  fontWeight: 800,
                  color: "#111",
                }}
              >
                R$ {active.price.toFixed(2)}
              </Typography>

              {active.preSale && (
                <Box
                  sx={{
                    px: 1.5,
                    py: 0.4,
                    borderRadius: 999,
                    fontSize: 11,
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: 1,
                    backgroundColor: "#111",
                    color: "#fff",
                  }}
                >
                  Pré-venda
                </Box>
              )}

              {discountPercent && (
                <Typography
                  sx={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: "#0a8f2a",
                  }}
                >
                  -{discountPercent}%
                </Typography>
              )}
            </Stack>

            {active.preSale && (
              <Typography
                sx={{
                  fontSize: 13,
                  color: "#666",
                }}
              >
                Preço especial de pré-venda. Alguns tamanhos podem esgotar
                antes do lançamento.
              </Typography>
            )}
          </Box>

          {/* BOTÃO CTA */}
          <Button
            variant="contained"
            disabled={!size}
            onClick={() => onAddToCart({ ...active, size })}
            sx={{
              px: 5,
              py: 1.6,
              borderRadius: 999,
              fontSize: 16,
              fontWeight: 700,
              backgroundColor: size ? "#111" : "#ccc",
              "&:hover": { backgroundColor: size ? "#000" : "#ccc" },
              transition: "background-color .25s ease",
            }}
          >
            {size ? "Garantir Edição Limitada" : "Selecione um tamanho"}
          </Button>
        </Stack>
      </Box>

      {/* ------------------------ MODAL ------------------------ */}
      <ProductModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        product={{ ...active, size }}
        onAddToCart={onAddToCart}
      />
    </>
  );
}
