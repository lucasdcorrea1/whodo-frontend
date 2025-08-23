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
  FormControlLabel,
  Checkbox,
  FormGroup,
  Typography,
  Tabs,
  Tab,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  Chip,
} from "@mui/material";
// import "react-mde/lib/styles/css/react-mde-all.css";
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
      address: ""
    }
  };

  const [editedUser, setEditedUser] = useState(user || defaultUser);
  const [availablePermissions, setAvailablePermissions] = useState([]);
  const [userPermissions, setUserPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState(0);
  const [companies, setCompanies] = useState([]);
  const [errors, setErrors] = useState({});

  const loggedUserId = AuthUserService.getUserId();
  const isSelfEdit = user?.id && String(user.id) === String(loggedUserId);

  useEffect(() => {
    setEditedUser((user ? {
      ...defaultUser,
      ...user,
      role_ids: Array.isArray(user.role_ids) ? user.role_ids : [],
      profile: {
        ...defaultUser.profile,
        ...(user.profile || {})
      }
    } : defaultUser));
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
            setUserPermissions(userPerms);
            setEditedUser((prev) => ({
              ...prev,
              permission_ids: userPerms.map(p => p.id)
            }));
          } else {
            setEditedUser((prev) => ({
              ...prev,
              permission_ids: []
            }));
          }
        }
      } catch (error) {
        console.error("Erro ao buscar permissões:", error);
        setAvailablePermissions([]);
        setUserPermissions([]);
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
        setCompanies(Array.isArray(data) ? data : (data.companies || []));
      });
    }
  }, [open]);

  const handleChange = (e) => {
    const { name, value } = e.target;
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

  const handlePermissionChange = (permissionId) => {
    setEditedUser((prev) => {
      const currentPermissions = prev.permission_ids || [];
      const newPermissions = currentPermissions.includes(permissionId)
        ? currentPermissions.filter(id => id !== permissionId)
        : [...currentPermissions, permissionId];

      return {
        ...prev,
        permission_ids: newPermissions
      };
    });
  };

  const handleProfileImageChange = (url) => {
    setEditedUser((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        image_profile: url
      }
    }));
  };

  const handleTabChange = (event, newValue) => {
    setTab(newValue);
  };

  const handleRoleChange = (e) => {
    setEditedUser((prev) => ({
      ...prev,
      role_ids: [e.target.value], // sempre um valor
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
    return Array.isArray(roles) && roles.includes('super.admin'); 
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ fontWeight: 700, fontSize: 22, letterSpacing: 0.5, color: '#222' }}>
        {user ? (isSelfEdit ? "Editar Minha Conta" : "Editar Usuário") : "Criar Usuário"}
      </DialogTitle>
      <DialogContent dividers sx={{ background: '#fafbfc' }}>
        {isSelfEdit && (
          <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
            <Chip label="Você está editando sua própria conta" color="info" variant="outlined" sx={{ fontWeight: 500 }} />
          </Stack>
        )}
        <Tabs value={tab} onChange={handleTabChange} sx={{ mb: 2 }}>
          <Tab label="Dados" />
          {/* Só mostra a aba de permissões se não for self-edit */}
          {!isSelfEdit && <Tab label="Permissões" />}
        </Tabs>
        {tab === 0 && (
          <Stack spacing={3}>
            <Divider sx={{ fontWeight: 700, color: '#1976d2', mb: 1 }}>Dados do Usuário</Divider>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={4}>
                <TextField
                  label="Email"
                  name="email"
                  value={editedUser.email || ""}
                  onChange={handleChange}
                  fullWidth
                  size="small"
                  autoComplete="off"
                  sx={{ background: '#fff', borderRadius: 1 }}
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
                  sx={{ background: '#fff', borderRadius: 1 }}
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
                  sx={{ background: '#fff', borderRadius: 1 }}
                  error={!!errors.password}
                  helperText={errors.password}
                />
              </Grid>
              {/* Campo de seleção de empresa, só aparece se for super admin e não for self-edit */}
              {isSuperAdmin() && !isSelfEdit && (
                <Grid item xs={12} sm={6} md={6}>
                  <FormControl fullWidth size="small" sx={{ background: '#fff', borderRadius: 1 }}>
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
                        <MenuItem key={company.id} value={company.id}>{company.name}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              )}
            </Grid>

            <Divider sx={{ fontWeight: 700, color: '#1976d2', mb: 1 }}>Perfil</Divider>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Nome Completo"
                  name="profile.full_name"
                  value={editedUser.profile?.full_name || ""}
                  onChange={handleChange}
                  fullWidth
                  size="small"
                  sx={{ background: '#fff', borderRadius: 1 }}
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
                  sx={{ background: '#fff', borderRadius: 1 }}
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
                  sx={{ background: '#fff', borderRadius: 1 }}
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
                  sx={{ background: '#fff', borderRadius: 1 }}
                />
              </Grid>
              <Grid item xs={12}>
                <ProfileImageUploader
                  image={editedUser.profile?.image_profile !== "" ? editedUser.profile?.image_profile : undefined}
                  onChange={handleProfileImageChange}
                />
              </Grid>
            </Grid>
          </Stack>
        )}
        {/* Só mostra a aba de permissões se não for self-edit */}
        {tab === 1 && !isSelfEdit && (
          <Stack spacing={3}>
            <Divider sx={{ fontWeight: 700, color: '#1976d2', mb: 1 }}>Permissões</Divider>
            {/* Só super admin pode escolher a função */}
            {isSuperAdmin() && (
              <Grid item xs={12} sm={6} md={6}>
                <FormControl fullWidth size="small" sx={{ background: '#fff', borderRadius: 1 }}>
                  <InputLabel id="role-label">Função</InputLabel>
                  <Select
                    labelId="role-label"
                    id="role-select"
                    value={editedUser.role_ids[0] || ""}
                    label="Função"
                    onChange={handleRoleChange}
                  >
                    {roleOptions.map((role) => (
                      <MenuItem key={role.id} value={role.id}>{role.label}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            )}
            {loading ? (
              <Typography>Carregando permissões...</Typography>
            ) : (
              <Stack spacing={4}>
                {[
                  {
                    label: 'Workspace',
                    filter: p => p.name.includes('workspace')
                  },
                  {
                    label: 'Ponto',
                    filter: p => p.name.includes('time-clock')
                  },
                  { 
                    label: 'Kanban', 
                    filter: p => p.name.includes('kanban')
                  },
                  { 
                    label: 'Rastreamento', 
                    filter: p => p.name.includes('tracking')
                  },
                  { 
                    label: 'Usuários', 
                    filter: p => p.name.includes('user')
                  },
                  { 
                    label: 'Produtos', 
                    filter: p => p.name.includes('products') && !p.name.includes('stock')
                  },
                  { 
                    label: 'Brillify', 
                    filter: p => p.name.includes('website')
                  },
                  { 
                    label: 'Estoque', 
                    filter: p => p.name.includes('stock')
                  },
                  { 
                    label: 'Pedidos', 
                    filter: p => p.name.includes('orders')
                  },
                  { 
                    label: 'Empresas', 
                    filter: p => p.name.includes('companies')
                  },
                  { 
                    label: 'Clientes', 
                    filter: p => p.name.includes('customer')
                  },
                  { 
                    label: 'Calendário', 
                    filter: p => p.name.includes('calendar')
                  },
                  { 
                    label: 'Lista de Tarefas', 
                    filter: p => p.name.includes('task_list')
                  },
                  { 
                    label: 'Ordem de Compra', 
                    filter: p => p.name.includes('purchase_order')
                  }
                ].map(({ label, filter }) => {
                  const perms = availablePermissions.filter(filter);
                  if (perms.length === 0) return null;
                  
                  return (
                    <Stack key={label} spacing={1}>
                      <Typography 
                        variant="subtitle1" 
                        sx={{ 
                          fontWeight: 700, 
                          fontSize: 17, 
                          color: '#222', 
                          mb: 1, 
                          letterSpacing: 0.5 
                        }}
                      >
                        {label}
                      </Typography>
                      <Stack spacing={0.5} sx={{ ml: 2 }}>
                        {perms.map((permission) => (
                          <FormControlLabel
                            key={permission.id}
                            control={
                              <Checkbox
                                checked={editedUser.permission_ids?.includes(permission.id) || false}
                                onChange={() => handlePermissionChange(permission.id)}
                                sx={{ 
                                  color: '#1976d2', 
                                  '&.Mui-checked': { color: '#1976d2' } 
                                }}
                              />
                            }
                            label={
                              <Typography 
                                variant="body2" 
                                sx={{ 
                                  color: '#222', 
                                  fontWeight: 500 
                                }}
                              >
                                {permission.description}
                              </Typography>
                            }
                          />
                        ))}
                      </Stack>
                      {errors.permission_ids && (
                        <Typography color="error" variant="caption" sx={{ ml: 2 }}>
                          {errors.permission_ids}
                        </Typography>
                      )}
                      <Divider sx={{ my: 2 }} />
                    </Stack>
                  );
                })}
              </Stack>
            )}
          </Stack>
        )}
      </DialogContent>
      <DialogActions sx={{ p: 2, background: '#fafbfc' }}>
        <Button onClick={onClose} variant="outlined" sx={{ fontWeight: 600, borderRadius: 2 }}>
          Cancelar
        </Button>
        <Button onClick={handleSave} variant="contained" color="primary" sx={{ fontWeight: 600, borderRadius: 2 }} disabled={hasErrors}>
          Salvar
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default UserEditDialog;
