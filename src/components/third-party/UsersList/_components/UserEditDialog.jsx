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
  Typography,
  Tabs,
  Tab,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  Box,
  Chip,
  Checkbox,
  CircularProgress,
  IconButton,
  Tooltip,
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import SelectAllIcon from "@mui/icons-material/DoneAll";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import SupervisorAccountIcon from "@mui/icons-material/SupervisorAccount";
import PersonIcon from "@mui/icons-material/Person";
import SecurityIcon from "@mui/icons-material/Security";
import ProfileImageUploader from "./ProfileImageUploader";
import PermissionService from "services/PermissionService";
import AuthUserService from "services/AuthUserService";
import CompanyService from "services/CompanyService";

const roleOptions = [
  { id: 1, label: "admin" },
  { id: 2, label: "editor" },
  { id: 3, label: "user" },
  { id: 4, label: "super.admin" },
];

const roleIcons = {
  admin: <AdminPanelSettingsIcon fontSize="small" />,
  editor: <SupervisorAccountIcon fontSize="small" />,
  user: <PersonIcon fontSize="small" />,
  "super.admin": <SecurityIcon fontSize="small" />,
};

const permissionGroups = [
  { label: "Workspace", icon: "🏢", color: "#664aff", filter: p => p.name.includes("workspace") },
  { label: "Ponto", icon: "⏰", color: "#12b886", filter: p => p.name.includes("time-clock") },
  { label: "Kanban", icon: "🗂️", color: "#fab005", filter: p => p.name.includes("kanban") },
  { label: "Rastreamento", icon: "📍", color: "#228be6", filter: p => p.name.includes("tracking") },
  { label: "Usuários", icon: "👤", color: "#be4bdb", filter: p => p.name.includes("user") },
  { label: "Produtos", icon: "📦", color: "#40c057", filter: p => p.name.includes("product") && !p.name.includes("stock") },
  { label: "Estoque", icon: "🏬", color: "#fd7e14", filter: p => p.name.includes("stock") },
  { label: "Pedidos", icon: "📝", color: "#f76707", filter: p => p.name.includes("orders") },
  { label: "Empresas", icon: "🏢", color: "#1098ad", filter: p => p.name.includes("companies") },
  { label: "Clientes", icon: "💼", color: "#f03e3e", filter: p => p.name.includes("customers") },
  { label: "Calendário", icon: "📅", color: "#ffa94d", filter: p => p.name.includes("calendar") },
  { label: "Lista de Tarefas", icon: "📋", color: "#63e6be", filter: p => p.name.includes("task_list") },
  { label: "Ordem de Compra", icon: "🛒", color: "#ff922b", filter: p => p.name.includes("purchase_order") },
];

function UserEditDialog({ open, user, onClose, onSave }) {
  const defaultUser = {
    email: "",
    password: "",
    username: "",
    company_id: "",
    permission_ids: [],
    role_ids: [],
    profile: {
      full_name: "",
      phone_number: "",
      image_profile: "",
      cnpj: "",
      address: "",
    },
  };

  const [editedUser, setEditedUser] = useState(() => ({
    ...defaultUser,
    ...user,
    role_ids: Array.isArray(user?.role_ids) ? user.role_ids : [],
    profile: { ...defaultUser.profile, ...(user?.profile || {}) },
  }));

  const [availablePermissions, setAvailablePermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState(0);
  const [companies, setCompanies] = useState([]);
  const [errors, setErrors] = useState({});

  const loggedUserId = AuthUserService.getUserId();
  const isSelfEdit = user?.id && String(user.id) === String(loggedUserId);

  useEffect(() => {
    setEditedUser(
      user
        ? {
            ...defaultUser,
            ...user,
            role_ids: Array.isArray(user.role_ids) ? user.role_ids : [],
            profile: { ...defaultUser.profile, ...(user.profile || {}) },
          }
        : defaultUser
    );
  }, [user]);

  useEffect(() => {
    if (!isSuperAdmin()) {
      setEditedUser((prev) => ({
        ...prev,
        role_ids: [3],
      }));
    }
  }, [open, user]);

  useEffect(() => {
    const fetchPermissions = async () => {
      try {
        const userId = AuthUserService.getUserId();
        if (userId) {
          const permissions = await PermissionService.getUserPermissions(userId);
          setAvailablePermissions(permissions);

          if (user?.id) {
            const userPerms = await PermissionService.getUserPermissions(user.id);
            setEditedUser((prev) => ({
              ...prev,
              permission_ids: userPerms.map((p) => p.id),
            }));
          } else {
            setEditedUser((prev) => ({
              ...prev,
              permission_ids: [],
            }));
          }
        }
      } catch {
        setAvailablePermissions([]);
      } finally {
        setLoading(false);
      }
    };

    if (open) {
      fetchPermissions();
    }
  }, [open, user?.id]);

  useEffect(() => {
    if (open) {
      CompanyService.listCompanies().then((data) => {
        setCompanies(Array.isArray(data) ? data : data.companies || []);
      });
    }
  }, [open]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith("profile.")) {
      const profileField = name.split(".")[1];
      setEditedUser((prev) => ({
        ...prev,
        profile: { ...prev.profile, [profileField]: value },
      }));
    } else {
      setEditedUser((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handlePermissionChange = (permissionId) => {
    setEditedUser((prev) => {
      const currentPermissions = prev.permission_ids || [];
      const newPermissions = currentPermissions.includes(permissionId)
        ? currentPermissions.filter((id) => id !== permissionId)
        : [...currentPermissions, permissionId];
      return { ...prev, permission_ids: newPermissions };
    });
  };

  const handleProfileImageChange = (url) => {
    setEditedUser((prev) => ({
      ...prev,
      profile: { ...prev.profile, image_profile: url },
    }));
  };

  const handleTabChange = (event, newValue) => setTab(newValue);
  const handleRoleChange = (newValue) => {
    setEditedUser((prev) => ({
      ...prev,
      role_ids: [newValue],
    }));
  };

  const validateEmail = (email) => {
    if (!email) return "O email é obrigatório.";
    const re = /^\S+@\S+\.\S+$/;
    if (!re.test(email)) return "Email inválido.";
    return null;
  };
  const validatePassword = (password) => {
    if (!user && !password) return "A senha é obrigatória.";
    if (password && password.length < 6) return "A senha deve ter pelo menos 6 caracteres.";
    return null;
  };
  const validateUsername = (username) => {
    if (!username) return "O nome de usuário é obrigatório.";
    return null;
  };
  const validatePermissions = (permission_ids) => {
    if (!isSelfEdit && (!permission_ids || permission_ids.length === 0)) {
      return "Selecione ao menos uma permissão.";
    }
    return null;
  };
  const validateAll = () => {
    const newErrors = {};
    newErrors.email = validateEmail(editedUser.email);
    newErrors.username = validateUsername(editedUser.username);
    newErrors.password = validatePassword(editedUser.password);
    newErrors.permission_ids = validatePermissions(editedUser.permission_ids);
    return newErrors;
  };
  useEffect(() => {
    setErrors(validateAll());
  }, [editedUser, tab]);
  const hasErrors = Object.values(errors).some((err) => !!err);
  const handleSave = () => {
    const validation = validateAll();
    setErrors(validation);
    if (Object.values(validation).some((err) => !!err)) return;
    onSave(editedUser);
  };
  const isSuperAdmin = () => {
    const roles = AuthUserService.getRoleList();
    return Array.isArray(roles) && roles.includes("super.admin");
  };

  // Select all handler
  const handleSelectAllGroup = (permIds) => {
    setEditedUser((prev) => ({
      ...prev,
      permission_ids: [
        ...new Set([...prev.permission_ids, ...permIds]),
      ],
    }));
  };
  const handleUnselectAllGroup = (permIds) => {
    setEditedUser((prev) => ({
      ...prev,
      permission_ids: prev.permission_ids.filter((id) => !permIds.includes(id)),
    }));
  };

  // Valor seguro para role
  const roleValue = Array.isArray(editedUser.role_ids) && editedUser.role_ids.length > 0
    ? editedUser.role_ids[0]
    : "";

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle sx={{ p: 0, background: "#fafbfc" }}>
        <Stack direction="row" alignItems="center" spacing={2} sx={{ px: 3, pt: 2 }}>
          <Typography fontWeight={700} fontSize={22} color="#222" flex={1}>
            {user ? (isSelfEdit ? "Editar Minha Conta" : "Editar Usuário") : "Criar Usuário"}
          </Typography>
          {isSelfEdit && (
            <Chip label="Você está editando sua própria conta" color="info" variant="outlined" sx={{ fontWeight: 500 }} />
          )}
        </Stack>
        <Tabs
          value={tab}
          onChange={handleTabChange}
          sx={{ px: 3, mb: 0, minHeight: 36, background: "#fafbfc" }}
        >
          <Tab label="Dados" sx={{ fontWeight: 600, fontSize: 15 }} />
          {!isSelfEdit && <Tab label="Permissões" sx={{ fontWeight: 600, fontSize: 15 }} />}
        </Tabs>
      </DialogTitle>

      <DialogContent
        dividers
        sx={{
          background: "#fafbfc",
          px: { xs: 1, sm: 2, md: 3 },
          pt: 2,
          pb: 2,
        }}
      >
        {tab === 0 && (
          <Stack spacing={3}>
            <Divider sx={{ fontWeight: 700, color: "#1976d2", mb: 2 }}>Dados do Usuário</Divider>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} sm={6} md={4}>
                <TextField
                  label="Email"
                  name="email"
                  value={editedUser.email || ""}
                  onChange={handleChange}
                  fullWidth
                  size="small"
                  autoComplete="off"
                  sx={{ background: "#fff", borderRadius: 1, minHeight: 46 }}
                  error={!!errors.email}
                  helperText={errors.email}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <TextField
                  label="Username"
                  name="username"
                  value={editedUser.username || ""}
                  onChange={handleChange}
                  fullWidth
                  size="small"
                  autoComplete="off"
                  sx={{ background: "#fff", borderRadius: 1, minHeight: 46 }}
                  error={!!errors.username}
                  helperText={errors.username}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <TextField
                  label="Senha"
                  name="password"
                  type="password"
                  value={editedUser.password || ""}
                  onChange={handleChange}
                  fullWidth
                  size="small"
                  autoComplete="new-password"
                  sx={{ background: "#fff", borderRadius: 1, minHeight: 46 }}
                  error={!!errors.password}
                  helperText={errors.password}
                />
              </Grid>
              {/* Função moderna, premium */}
              {isSuperAdmin() && !isSelfEdit && (
                <Grid item xs={12}>
                  <Stack spacing={2} sx={{ mb: 2 }}>
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 700,
                        color: "#23223c",
                        letterSpacing: 0.3,
                        mb: 1,
                        ml: 1,
                        fontSize: 18,
                      }}
                    >
                      Função
                    </Typography>
                    <ToggleButtonGroup
                      exclusive
                      value={roleValue}
                      onChange={(e, newValue) => {
                        if (newValue !== null) handleRoleChange(newValue);
                      }}
                      sx={{
                        background: "#f6f8fa",
                        borderRadius: 3,
                        py: 0.5,
                        px: 2,
                        gap: 2,
                        boxShadow: "0 1px 6px 0 rgba(60,60,80,0.07)",
                        '& .MuiToggleButton-root': {
                          border: "none",
                          borderRadius: 2,
                          px: 3,
                          py: 1.2,
                          fontSize: 16,
                          fontWeight: 600,
                          color: "#23223c",
                          background: "#fff",
                          transition: "all 0.13s",
                          '&.Mui-selected': {
                            background: "#ede7ff",
                            color: "#6741d9",
                            boxShadow: "0 1px 7px 0 rgba(102,65,217,0.09)",
                          },
                          '&:hover': {
                            background: "#ede7ff66",
                          },
                        },
                      }}
                    >
                      {roleOptions.map((role) => (
                        <ToggleButton key={role.id} value={role.id}>
                          <Stack direction="row" alignItems="center" spacing={1}>
                            {roleIcons[role.label]}
                            <span style={{ textTransform: "capitalize" }}>{role.label.replace(".", " ")}</span>
                          </Stack>
                        </ToggleButton>
                      ))}
                    </ToggleButtonGroup>
                    <Divider sx={{ mt: 1 }} />
                  </Stack>
                </Grid>
              )}
              {isSuperAdmin() && !isSelfEdit && (
                <Grid item xs={12} sm={6} md={4}>
                  <FormControl fullWidth size="small" sx={{ background: "#fff", borderRadius: 2, minHeight: 46 }}>
                    <InputLabel id="company-label">Empresa</InputLabel>
                    <Select
                      labelId="company-label"
                      id="company-select"
                      name="company_id"
                      value={editedUser.company_id || ""}
                      label="Empresa"
                      onChange={handleChange}
                    >
                      {companies.map((company) => (
                        <MenuItem key={company.id} value={company.id}>
                          {company.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              )}
            </Grid>
            <Divider sx={{ fontWeight: 700, color: "#1976d2", mb: 2 }}>Perfil</Divider>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Nome Completo"
                  name="profile.full_name"
                  value={editedUser.profile?.full_name || ""}
                  onChange={handleChange}
                  fullWidth
                  size="small"
                  sx={{ background: "#fff", borderRadius: 1, minHeight: 46 }}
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
                  sx={{ background: "#fff", borderRadius: 1, minHeight: 46 }}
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
                  sx={{ background: "#fff", borderRadius: 1, minHeight: 46 }}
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
                  sx={{ background: "#fff", borderRadius: 1, minHeight: 46 }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <ProfileImageUploader
                  image={editedUser.profile?.image_profile !== "" ? editedUser.profile?.image_profile : undefined}
                  onChange={handleProfileImageChange}
                />
              </Grid>
            </Grid>
          </Stack>
        )}

        {tab === 1 && !isSelfEdit && (
          <Stack spacing={3}>
            <Divider sx={{ fontWeight: 700, color: "#1976d2", mb: 2 }}>
              Permissões
            </Divider>
            {/* Repita o campo Função na aba de permissões se for necessário! */}
            {isSuperAdmin() && (
              <Grid container spacing={2} alignItems="center" sx={{ mb: 2 }}>
                <Grid item xs={12}>
                  <Stack spacing={2} sx={{ mb: 2 }}>
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 700,
                        color: "#23223c",
                        letterSpacing: 0.3,
                        mb: 1,
                        ml: 1,
                        fontSize: 18,
                      }}
                    >
                      Função
                    </Typography>
                    <ToggleButtonGroup
                      exclusive
                      value={roleValue}
                      onChange={(e, newValue) => {
                        if (newValue !== null) handleRoleChange(newValue);
                      }}
                      sx={{
                        background: "#f6f8fa",
                        borderRadius: 3,
                        py: 0.5,
                        px: 2,
                        gap: 2,
                        boxShadow: "0 1px 6px 0 rgba(60,60,80,0.07)",
                        '& .MuiToggleButton-root': {
                          border: "none",
                          borderRadius: 2,
                          px: 3,
                          py: 1.2,
                          fontSize: 16,
                          fontWeight: 600,
                          color: "#23223c",
                          background: "#fff",
                          transition: "all 0.13s",
                          '&.Mui-selected': {
                            background: "#ede7ff",
                            color: "#6741d9",
                            boxShadow: "0 1px 7px 0 rgba(102,65,217,0.09)",
                          },
                          '&:hover': {
                            background: "#ede7ff66",
                          },
                        },
                      }}
                    >
                      {roleOptions.map((role) => (
                        <ToggleButton key={role.id} value={role.id}>
                          <Stack direction="row" alignItems="center" spacing={1}>
                            {roleIcons[role.label]}
                            <span style={{ textTransform: "capitalize" }}>{role.label.replace(".", " ")}</span>
                          </Stack>
                        </ToggleButton>
                      ))}
                    </ToggleButtonGroup>
                    <Divider sx={{ mt: 1 }} />
                  </Stack>
                </Grid>
              </Grid>
            )}
            {loading ? (
              <Stack alignItems="center" sx={{ py: 4 }}>
                <CircularProgress size={32} />
                <Typography sx={{ mt: 2 }}>
                  Carregando permissões...
                </Typography>
              </Stack>
            ) : (
              <Box sx={{ width: "100%", overflowX: "auto" }}>
                <Grid
                  container
                  spacing={3}
                  alignItems="stretch"
                  justifyContent="flex-start"
                  wrap="wrap"
                  sx={{ minWidth: 1000 }}
                >
                  {permissionGroups.map(({ label, icon, color, filter }) => {
                    const perms = availablePermissions.filter(filter);
                    if (perms.length === 0) return null;
                    const allSelected = perms.every(p =>
                      editedUser.permission_ids?.includes(p.id)
                    );

                    return (
                      <Grid item xs={12} sm={6} md={4} key={label} sx={{ display: "flex" }}>
                        <Stack
                          spacing={2}
                          sx={{
                            flex: 1,
                            background: "#fff",
                            borderRadius: 3,
                            boxShadow: "0 3px 16px 0 rgba(0,0,0,0.06)",
                            p: 2.4,
                            border: "1px solid #ebe7fb",
                            minHeight: 195,
                            alignItems: "flex-start",
                            height: "100%",
                          }}
                        >
                          <Stack direction="row" alignItems="center" spacing={1.5} sx={{ width: "100%" }}>
                            <Box
                              sx={{
                                fontSize: 32,
                                mr: 1,
                                width: 40,
                                height: 40,
                                borderRadius: "50%",
                                background: color + "22",
                                color,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                              }}
                            >
                              {icon}
                            </Box>
                            <Stack>
                              <Typography fontWeight={700} color="#23223c" fontSize={18}>{label}</Typography>
                              <Typography color="#868e96" fontSize={14}>{perms.length} permissão{perms.length > 1 && "s"}</Typography>
                            </Stack>
                            <Tooltip title={allSelected ? "Desmarcar todas" : "Selecionar todas"}>
                              <IconButton
                                sx={{
                                  ml: "auto",
                                  borderRadius: 2,
                                  color: color,
                                  bgcolor: allSelected ? color + "22" : "#f6f6fc",
                                  "&:hover": { bgcolor: color + "33" }
                                }}
                                onClick={() =>
                                  allSelected
                                    ? handleUnselectAllGroup(perms.map(p => p.id))
                                    : handleSelectAllGroup(perms.map(p => p.id))
                                }
                                size="small"
                              >
                                <SelectAllIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                          <Box
                            sx={{
                              width: "100%",
                              maxHeight: 190,
                              overflowY: perms.length > 8 ? "auto" : "visible",
                              pt: 0.5,
                            }}
                          >
                            <Stack
                              spacing={0.5}
                              sx={{
                                width: "100%",
                                pr: 0.3,
                              }}
                            >
                              {perms.map((permission) => {
                                const checked = editedUser.permission_ids?.includes(permission.id);
                                return (
                                  <Stack
                                    key={permission.id}
                                    direction="row"
                                    alignItems="center"
                                    sx={{
                                      px: 1.1,
                                      py: 0.8,
                                      borderRadius: 2,
                                      background: checked ? color + "18" : "transparent",
                                      transition: "background 0.15s",
                                      cursor: "pointer",
                                      "&:hover": {
                                        background: checked ? color + "22" : "#f6f6fa",
                                      },
                                    }}
                                    onClick={() => handlePermissionChange(permission.id)}
                                  >
                                    <Checkbox
                                      checked={checked}
                                      icon={
                                        <RadioButtonUncheckedIcon
                                          fontSize="small"
                                          sx={{
                                            color: "#ced4da",
                                            fontWeight: 700,
                                          }}
                                        />
                                      }
                                      checkedIcon={
                                        <CheckCircleIcon
                                          fontSize="small"
                                          sx={{
                                            color,
                                            fontWeight: 700,
                                            bgcolor: "#fff",
                                            borderRadius: "50%",
                                          }}
                                        />
                                      }
                                      sx={{
                                        p: 0,
                                        mr: 1,
                                        transition: "all .14s",
                                      }}
                                      tabIndex={-1}
                                      disableRipple
                                    />
                                    <Typography
                                      variant="body2"
                                      sx={{
                                        color: checked ? color : "#23223c",
                                        fontWeight: checked ? 600 : 500,
                                        letterSpacing: 0.1,
                                        userSelect: "none",
                                      }}
                                    >
                                      {permission.description}
                                    </Typography>
                                  </Stack>
                                );
                              })}
                            </Stack>
                          </Box>
                          {errors.permission_ids && (
                            <Typography color="error" variant="caption" sx={{ ml: 1, mt: 1 }}>
                              {errors.permission_ids}
                            </Typography>
                          )}
                        </Stack>
                      </Grid>
                    );
                  })}
                  {availablePermissions.length === 0 && (
                    <Grid item xs={12}>
                      <Stack
                        sx={{
                          p: 3,
                          borderRadius: 3,
                          background: "#f8fafb",
                          alignItems: "center",
                          justifyContent: "center",
                          border: "1px solid #e0e0e0",
                        }}
                      >
                        <Typography variant="body1" color="text.secondary">
                          Nenhuma permissão disponível.
                        </Typography>
                      </Stack>
                    </Grid>
                  )}
                </Grid>
              </Box>
            )}
          </Stack>
        )}
      </DialogContent>
      <DialogActions
        sx={{
          p: 2,
          background: "#fafbfc",
          justifyContent: "flex-end",
          borderTop: "1px solid #f0f0f0",
        }}
      >
        <Button onClick={onClose} variant="outlined" sx={{ fontWeight: 600, borderRadius: 2 }}>
          Cancelar
        </Button>
        <Button
          onClick={handleSave}
          variant="contained"
          color="primary"
          sx={{ fontWeight: 600, borderRadius: 2 }}
          disabled={hasErrors}
        >
          Salvar
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default UserEditDialog;
