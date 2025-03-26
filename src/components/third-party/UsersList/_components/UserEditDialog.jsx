import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Stack,
  Divider,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from "@mui/material";
import ReactMde from "react-mde";
import ReactMarkdown from "react-markdown";
import "react-mde/lib/styles/css/react-mde-all.css";
import ProfileImageUploader from "./ProfileImageUploader";

function UserEditDialog({ open, user, onClose, onSave }) {
  const defaultUser = {
    email: "",
    password: "",
    username: "",
    profile: {
      full_name: "",
      phone_number: "",
      image_profile: "",
      cnpj: "",
      address: ""
    }
  };

  const [editedUser, setEditedUser] = useState(user || defaultUser);
  // Se precisar de um editor Markdown para algum campo (por exemplo, descrição), use selectedTab
  const [selectedTab, setSelectedTab] = useState("write");

  useEffect(() => {
    setEditedUser(user || defaultUser);
  }, [user]);

  // Manipula os campos simples do usuário
  const handleChange = (e) => {
    const { name, value } = e.target;
    // Se o campo pertence ao profile (prefixo "profile."), atualiza o objeto profile
    if (name.startsWith("profile.")) {
      const profileField = name.split(".")[1];
      setEditedUser((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          [profileField]: value
        }
      }));
    } else {
      setEditedUser((prev) => ({ ...prev, [name]: value }));
    }
  };

  // Manipula o upload de imagem para o profile, usando o ProfileImageUploader
  const handleProfileImageChange = (url) => {
    setEditedUser((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        image_profile: url
      }
    }));
  };

  const handleSave = () => {
    onSave(editedUser);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{user ? "Editar Usuário" : "Criar Usuário"}</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={3}>
          <Divider>Dados do Usuário</Divider>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={4}>
              <TextField
                label="Email"
                name="email"
                value={editedUser.email || ""}
                onChange={handleChange}
                fullWidth
                size="small"
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                label="Username"
                name="username"
                value={editedUser.username || ""}
                onChange={handleChange}
                fullWidth
                size="small"
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                label="Password"
                name="password"
                type="password"
                value={editedUser.password || ""}
                onChange={handleChange}
                fullWidth
                size="small"
              />
            </Grid>
          </Grid>

          <Divider>Perfil</Divider>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Nome Completo"
                name="profile.full_name"
                value={editedUser.profile?.full_name || ""}
                onChange={handleChange}
                fullWidth
                size="small"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Telefone"
                name="profile.phone_number"
                value={editedUser.profile?.phone_number || ""}
                onChange={handleChange}
                fullWidth
                size="small"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="CNPJ"
                name="profile.cnpj"
                value={editedUser.profile?.cnpj || ""}
                onChange={handleChange}
                fullWidth
                size="small"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Endereço"
                name="profile.address"
                value={editedUser.profile?.address || ""}
                onChange={handleChange}
                fullWidth
                size="small"
              />
            </Grid>
            <Grid item xs={12}>
              <ProfileImageUploader
                image={editedUser.profile?.image_profile != "" ? editedUser.profile?.image_profile : undefined}
                onChange={handleProfileImageChange}
              />
            </Grid>
          </Grid>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose} variant="outlined">
          Cancelar
        </Button>
        <Button onClick={handleSave} variant="contained" color="primary">
          Salvar
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default UserEditDialog;
