import React, { useState, useEffect } from "react";
import { Box, IconButton, Typography, styled, Tooltip } from "@mui/material";
import { Add, Delete } from "@mui/icons-material";
import CDNService from "services/CDNService";

const SlotContainer = styled("div")(({ theme }) => ({
  width: 180,
  height: 180,
  border: "2px dashed #ccc",
  borderRadius: 8,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  position: "relative",
  overflow: "hidden",
  "&:hover": {
    borderColor: theme.palette.primary.main,
  },
}));

const ImagePreview = styled("img")({
  width: "100%",
  height: "100%",
  objectFit: "cover",
});

export default function ProfileImageUploader({ image, onChange }) {
  // logo é a URL da logo atual, ou string vazia
  const [currentLogo, setCurrentLogo] = useState(image || "");

  useEffect(() => {
    setCurrentLogo(image || "");
  }, [image]);

  const handleSelectFile = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (file) {
        try {
          const res = await CDNService.uploadImage(file);
          if (!res || !res.objectURL) {
            console.error("Upload failed: objeto retornado inválido", res);
            return;
          }
          const uploadedURL = res.objectURL;
          setCurrentLogo(uploadedURL);
          if (onChange) {
            onChange(uploadedURL);
          }
        } catch (err) {
          console.error("Erro ao fazer upload da logo:", err);
        }
      }
    };
    input.click();
  };

  const handleRemoveLogo = () => {
    setCurrentLogo("");
    if (onChange) {
      onChange("");
    }
  };

  return (
    <Box>
      <Typography variant="subtitle1" gutterBottom>
        Logo da Empresa
      </Typography>
      <SlotContainer>
        {currentLogo ? (
          <>
            <ImagePreview src={currentLogo} alt="Logo da Empresa" />
            <Tooltip title="Remover logo">
              <IconButton
                size="small"
                sx={{ position: "absolute", top: 4, right: 4, bgcolor: "#fff" }}
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemoveLogo();
                }}
              >
                <Delete fontSize="small" />
              </IconButton>
            </Tooltip>
          </>
        ) : (
          <Tooltip title="Adicionar logo">
            <IconButton onClick={handleSelectFile} sx={{ color: "primary.main" }}>
              <Add fontSize="large" />
            </IconButton>
          </Tooltip>
        )}
      </SlotContainer>
      <Typography variant="caption" color="text.secondary">
        Tamanho mínimo recomendado: 1024px • Formatos recomendados: WEBP, PNG, JPEG ou GIF
      </Typography>
    </Box>
  );
}
