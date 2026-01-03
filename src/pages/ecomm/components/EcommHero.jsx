// src/pages/ecomm/components/EcommHero.jsx

import React, { useRef, useState, useEffect } from "react";
import {
  Box,
  Container,
  Grid,
  Stack,
  Typography,
  Button,
} from "@mui/material";

// ----- CONFIG DA ANIMAÇÃO POR FRAMES -----
const FIRST_FRAME = 0;
const LAST_FRAME = 220;
const TOTAL_FRAMES = LAST_FRAME - FIRST_FRAME + 1;
const FPS = 24;

const pad4 = (n) => n.toString().padStart(4, "0");

const getFramePath = (frameNumber) =>
  `/animation/DemoGoorg - Creat - png/${pad4(frameNumber)}.png`;

/**
 * Canvas que anima os frames PNG com transparência para o Hero.
 */
function HeroAnimationCanvas() {
  const canvasRef = useRef(null);
  const framesRef = useRef([]);
  const indexRef = useRef(0);
  const animationIdRef = useRef(null);
  const lastTimeRef = useRef(0);
  const [loaded, setLoaded] = useState(false);

  // Carrega frames e define tamanho do canvas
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

        if (!sizeSet) {
          canvas.width = img.width;
          canvas.height = img.height;
          sizeSet = true;

          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        }

        if (loadedCount === TOTAL_FRAMES && !cancelled) {
          console.log(`Hero animation: All ${TOTAL_FRAMES} frames loaded!`);
          setLoaded(true);
        }
      };

      img.onerror = (e) => {
        console.error("Failed to load frame:", getFramePath(frame), e);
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

  // Loop de animação contínua
  useEffect(() => {
    if (!loaded) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const frames = framesRef.current;
    const frameDuration = 1000 / FPS;

    const drawFrame = () => {
      const img = frames[indexRef.current];
      if (!img) return;

      const cw = canvas.width;
      const ch = canvas.height;

      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(img, 0, 0, cw, ch);
    };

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
  }, [loaded]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "contain",
        display: "block",
        backgroundColor: "transparent",
      }}
    />
  );
}

export default function EcommHero({ onBuyHighlight }) {

  return (
    <Box
      sx={{
        py: { xs: 4, md: 8 },
      }}
    >
      <Container maxWidth="lg">
        <Grid
          container
          spacing={{ xs: 4, md: 6 }}
          alignItems="center"
          direction={{ xs: "column-reverse", md: "row" }}
        >
          {/* Texto */}
          <Grid item xs={12} md={6}>
            <Stack
              spacing={{ xs: 2, md: 2.5 }}
              sx={{
                maxWidth: 480,
              }}
            >
              <Typography
                sx={{
                  fontSize: 12,
                  letterSpacing: 4,
                  textTransform: "uppercase",
                  color: "#999",
                }}
              >
                Lançamento · Coleção Terror
              </Typography>

              <Typography
                sx={{
                  fontSize: { xs: "2rem", sm: "2.4rem", md: "3rem" },
                  fontWeight: 800,
                  color: "#111",
                  lineHeight: { xs: 1.1, md: 1.05 },
                }}
              >
                Stranger Things: Vista o Mundo Invertido.
              </Typography>

              <Typography
                sx={{
                  fontSize: { xs: 14, md: 15 },
                  color: "#666",
                  maxWidth: 420,
                }}
              >
                Camisetas premium inspiradas nas suas séries de terror favoritas.
                De Hawkins ao Mundo Invertido, cada peça traz a essência sombria
                e nostálgica que você ama. Conforto e estilo para os fãs de verdade.
              </Typography>

              <Typography
                sx={{
                  fontSize: 12,
                  color: "#888",
                  textTransform: "uppercase",
                  letterSpacing: 1.5,
                }}
              >
                Edição limitada · Pré-venda com desconto exclusivo.
              </Typography>

              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={2}
                sx={{ mt: 1 }}
                alignItems={{ xs: "stretch", sm: "center" }}
              >
                <Button
                  variant="contained"
                  sx={{
                    width: { xs: "100%", sm: "auto" },
                    backgroundColor: "#111",
                    color: "#fff",
                    px: { xs: 0, sm: 4 },
                    py: 1.4,
                    borderRadius: 999,
                    textTransform: "none",
                    fontSize: 15,
                    fontWeight: 700,
                    boxShadow: "0 10px 25px rgba(0,0,0,0.14)",
                    "&:hover": {
                      backgroundColor: "#000",
                      boxShadow: "0 12px 30px rgba(0,0,0,0.20)",
                    },
                  }}
                  onClick={() => {
                    const el = document.getElementById("carousel-vibe");
                    if (el) el.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  Ver Coleção de Terror
                </Button>

                <Button
                  variant="text"
                  sx={{
                    textTransform: "none",
                    fontSize: 14,
                    color: "#111",
                    px: 0,
                    minWidth: "auto",
                    "&:hover": {
                      backgroundColor: "transparent",
                      textDecoration: "underline",
                    },
                  }}
                  onClick={onBuyHighlight}
                >
                  Garantir edição limitada
                </Button>
              </Stack>
            </Stack>
          </Grid>

          {/* Animação Hero com Canvas */}
          <Grid item xs={12} md={6}>
            <Box
              sx={{
                width: "100%",
                maxWidth: { xs: "100%", sm: 520 },
                mx: "auto",
                aspectRatio: "3 / 4",
                borderRadius: { xs: 18, md: 24 },
                overflow: "hidden",
                backgroundColor: "#e5e5e5",
              }}
            >
              <HeroAnimationCanvas />
            </Box>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
