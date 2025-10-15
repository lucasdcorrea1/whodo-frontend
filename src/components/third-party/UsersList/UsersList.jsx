import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Button,
  Chip,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  TextField,
  Typography,
  Stack,
  Checkbox,
  InputAdornment,
  Tooltip,
  Dialog,
  Avatar,
  CircularProgress,
  Menu,
  MenuItem,
  useMediaQuery,
} from "@mui/material";
import {
  Edit as EditIcon,
  Search as SearchIcon,
  Add as AddIcon,
  MoreVert as MoreVertIcon,
} from "@mui/icons-material";
import PaidIcon from "@mui/icons-material/Paid";
import StarOutlineRoundedIcon from "@mui/icons-material/StarOutlineRounded";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import PersonOutlineRoundedIcon from "@mui/icons-material/PersonOutlineRounded";
import HelpOutlineOutlinedIcon from "@mui/icons-material/HelpOutlineOutlined";
import ToggleOnIcon from "@mui/icons-material/ToggleOn";
import ToggleOffIcon from "@mui/icons-material/ToggleOff";

import UserEditDialog from "./_components/UserEditDialog";
import UserService from "services/UserService";
import TokenService from "services/TokenService";
import ConfirmDialog from "components/common/ConfirmDialog";
import { useAuth } from "contexts/auth-reducer/auth";

// Table Header
function TableHeader({
  order,
  orderBy,
  numSelected,
  rowCount,
  onSelectAllClick,
  onRequestSort,
  allSelected,
  isSuperAdmin,
}) {
  const headCells = [
    { id: "profileImage", label: "", align: "center", minWidth: 50 },
    { id: "username", label: "Usuário", align: "left", minWidth: 130 },
    { id: "email", label: "Email", align: "left", minWidth: 170 },
    ...(isSuperAdmin ? [{ id: "company", label: "Empresa", align: "left", minWidth: 100 }] : []),
    { id: "active", label: "Status", align: "center", minWidth: 80 },
    { id: "role", label: "Perfil", align: "center", minWidth: 110 },
    { id: "created_at", label: "Criado Em", align: "center", minWidth: 110 },
    { id: "balance", label: "Saldo", align: "center", minWidth: 95 },
    { id: "actions", label: "", align: "center", minWidth: 36 },
  ];

  const createSortHandler = (property) => (event) => onRequestSort(event, property);

  return (
    <TableHead>
      <TableRow
        sx={{
          background: "none",
          "& th": {
            border: 0,
            fontWeight: 700,
            color: "#5a2584",
            fontSize: 15,
            letterSpacing: 0.08,
            py: 2,
            fontFamily: "'Inter', sans-serif",
            background: "none"
          }
        }}
      >
        <TableCell padding="checkbox" sx={{ pl: 2 }}>
          <Checkbox
            color="primary"
            indeterminate={numSelected > 0 && numSelected < rowCount}
            checked={allSelected}
            onChange={onSelectAllClick}
            sx={{ borderRadius: 2, p: 0.7 }}
          />
        </TableCell>
        {headCells.map((cell) => (
          <TableCell
            key={cell.id}
            align={cell.align}
            sortDirection={orderBy === cell.id ? order : false}
            sx={{
              minWidth: cell.minWidth,
              border: 0,
              py: 2,
              px: cell.id === "profileImage" ? 1.2 : 2,
            }}
          >
            {cell.id !== "actions" && cell.id !== "profileImage" ? (
              <TableSortLabel
                active={orderBy === cell.id}
                direction={orderBy === cell.id ? order : "asc"}
                onClick={createSortHandler(cell.id)}
                sx={{
                  fontWeight: 700,
                  color: "#5a2584",
                  "& .MuiTableSortLabel-icon": {
                    color: "#b89ae0!important",
                  },
                }}
              >
                {cell.label}
              </TableSortLabel>
            ) : null}
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
  );
}

TableHeader.propTypes = {
  numSelected: PropTypes.number.isRequired,
  rowCount: PropTypes.number.isRequired,
  onSelectAllClick: PropTypes.func.isRequired,
  order: PropTypes.oneOf(["asc", "desc"]).isRequired,
  orderBy: PropTypes.string.isRequired,
  onRequestSort: PropTypes.func.isRequired,
  allSelected: PropTypes.bool.isRequired,
  isSuperAdmin: PropTypes.bool.isRequired,
};

// --- CORES DE PERFIL E STATUS MAIS INTUITIVAS --- //
const roleStyles = {
  super: {
    icon: <StarOutlineRoundedIcon sx={{ color: "#ffb300" }} />,
    sx: {
      fontWeight: 700,
      fontSize: "0.87rem",
      borderRadius: 3,
      height: 32,
      background: "linear-gradient(90deg, #ffe7b2 0%, #fff8e1 100%)",
      color: "#b18904",
      border: "1.5px solid #ffe082",
      px: 1.5,
    },
  },
  admin: {
    icon: <ShieldOutlinedIcon sx={{ color: "#2196f3" }} />,
    sx: {
      fontWeight: 700,
      fontSize: "0.87rem",
      borderRadius: 3,
      height: 32,
      background: "linear-gradient(90deg, #bbdefb 0%, #e3f2fd 100%)",
      color: "#1769aa",
      border: "1.5px solid #90caf9",
      px: 1.5,
    },
  },
  user: {
    icon: <PersonOutlineRoundedIcon sx={{ color: "#43a047" }} />,
    sx: {
      fontWeight: 700,
      fontSize: "0.87rem",
      borderRadius: 3,
      height: 32,
      background: "linear-gradient(90deg, #c8e6c9 0%, #e8f5e9 100%)",
      color: "#27632a",
      border: "1.5px solid #a5d6a7",
      px: 1.5,
    },
  },
  default: {
    icon: <HelpOutlineOutlinedIcon sx={{ color: "#bdbdbd" }} />,
    sx: {
      fontWeight: 700,
      fontSize: "0.87rem",
      borderRadius: 3,
      height: 32,
      background: "#f5f5f5",
      color: "#757575",
      border: "1.5px dashed #e0e0e0",
      px: 1.5,
    },
  },
};

const statusStyles = {
  ativo: {
    background: "#e9f7ef",
    color: "#43a047",
    border: "1.5px solid #b9f6ca",
  },
  inativo: {
    background: "#ffebee",
    color: "#e53935",
    border: "1.5px solid #ffcdd2",
  },
};

// UsersList main
export default function UsersList() {
  const [order, setOrder] = useState("asc");
  const [orderBy, setOrderBy] = useState("id");
  const [users, setUsers] = useState([]);
  const [balances, setBalances] = useState({});
  const [selected, setSelected] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const { state, isSuperAdmin } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [appliedFilters, setAppliedFilters] = useState({});
  const userAccount = state.user;

  const [modalOpen, setModalOpen] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [zoomImg, setZoomImg] = useState(null);
  const [zoomUser, setZoomUser] = useState(null);

  const [anchorEl, setAnchorEl] = useState(null);
  const [menuUserId, setMenuUserId] = useState(null);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  const isMobile = useMediaQuery("(max-width:900px)");

  const handleZoomOpen = (img, user) => {
    setZoomImg(img);
    setZoomUser(user);
    setZoomOpen(true);
  };
  const handleZoomClose = () => {
    setZoomOpen(false);
    setZoomImg(null);
    setZoomUser(null);
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await UserService.getUsers({
        ...appliedFilters,
        page,
        limit: rowsPerPage,
      });
      const list = res.users || res;
      setUsers(list);
      setTotalCount(res.totalCount ?? list.length);
    } catch (error) {
      console.error("Erro ao buscar usuários:", error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, [appliedFilters, page, rowsPerPage]);

  useEffect(() => {
    if (!users.length) return setBalances({});
    (async () => {
      const map = {};
      await Promise.all(
        users.map(async (u) => {
          try {
            const { balance } = await TokenService.getBalance(u.id);
            map[u.id] = balance;
          } catch {
            map[u.id] = 0;
          }
        })
      );
      setBalances(map);
    })();
  }, [users]);

  const handleSelectAllClick = (e) => {
    if (e.target.checked) setSelected(paginatedUsers.map((u) => u.id));
    else setSelected([]);
  };
  const handleClick = (e, id) => {
    const idx = selected.indexOf(id);
    let newSel = [];
    if (idx === -1) newSel = [...selected, id];
    else newSel = selected.filter((sid) => sid !== id);
    setSelected(newSel);
  };
  const isSelected = (id) => selected.includes(id);

  const sortedUsers = useMemo(() => {
    return [...users].sort((a, b) => {
      let aVal = orderBy === "balance" ? balances[a.id] ?? 0 : a[orderBy];
      let bVal = orderBy === "balance" ? balances[b.id] ?? 0 : b[orderBy];
      if (typeof aVal === "string") aVal = aVal.toLowerCase();
      if (typeof bVal === "string") bVal = bVal.toLowerCase();
      if (aVal < bVal) return order === "asc" ? -1 : 1;
      if (aVal > bVal) return order === "asc" ? 1 : -1;
      return 0;
    });
  }, [users, order, orderBy, balances]);

  const paginatedUsers = useMemo(() => {
    const start = page * rowsPerPage;
    return sortedUsers.slice(start, start + rowsPerPage);
  }, [sortedUsers, page, rowsPerPage]);

  const allSelectedCurrentPage =
    paginatedUsers.length > 0 &&
    paginatedUsers.every((u) => selected.includes(u.id));

  const handleRequestSort = (e, prop) => {
    const isAsc = orderBy === prop && order === "asc";
    setOrder(isAsc ? "desc" : "asc");
    setOrderBy(prop);
  };
  const handleChangePage = (_, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (e) => {
    setRowsPerPage(+e.target.value);
    setPage(0);
  };
  const applyFilters = () => setAppliedFilters({ search: searchQuery });

  const handleUserSave = async (data) => {
    try {
      if (!editUser) await UserService.createUser(data);
      else {
        const { id } = editUser;
        delete data.company_id;
        if (data.password === "") delete data.password;
        await UserService.updateUser(id, data);
      }
      setModalOpen(false);
      setEditUser(null);
      fetchUsers();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUserStatusChange = async (userId, newStatus) => {
    try {
      await UserService.updateUserStatus(userId, newStatus ? "enable" : "disable");
      fetchUsers();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMenuOpen = (event, userId) => {
    setAnchorEl(event.currentTarget);
    setMenuUserId(userId);
  };
  const handleMenuClose = () => {
    setAnchorEl(null);
    setMenuUserId(null);
  };

  const handleDeleteClick = (user) => {
    setUserToDelete(user);
    setDeleteDialogOpen(true);
    handleMenuClose();
  };
  const handleDeleteConfirm = async () => {
    if (userToDelete) {
      try {
        await UserService.deleteUser(userToDelete.id);
        fetchUsers();
      } catch (err) {
        console.error(err);
      }
    }
    setDeleteDialogOpen(false);
    setUserToDelete(null);
  };
  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setUserToDelete(null);
  };

  const getUserRole = (user) => {
    const rn = user.roles?.[0]?.name;
    return {
      "super.admin": { name: "Super Admin", type: "super" },
      admin: { name: "Administrador", type: "admin" },
      user: { name: "Usuário", type: "user" },
    }[rn] || { name: rn || "Sem perfil", type: "default" };
  };

  const RoleChip = ({ role }) => {
    const config = roleStyles[role.type] || roleStyles.default;
    return <Chip icon={config.icon} label={role.name} sx={config.sx} />;
  };

  const totalAtivos = users.filter((u) => u.active).length;
  const totalInativos = users.length - totalAtivos;

  return (
    <Box sx={{ minHeight: "100vh", px: { xs: 1, md: 5 }, pt: 3, pb: 8, fontFamily: "'Inter', sans-serif" }}>
      {/* Cards de resumo */}
      <Stack direction="row" gap={2} mb={3} flexWrap="wrap" alignItems="center">
        <Box sx={{ px: 3, py: 1.5, minWidth: 85, borderRadius: 2, border: "1px solid #e6ddfa", bgcolor: "#faf8ff", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Typography fontWeight={700} fontSize={21} color="#6c3bcf">{users.length}</Typography>
          <Typography fontSize={13} color="#a99cd3">Total</Typography>
        </Box>
        <Box sx={{ px: 3, py: 1.5, minWidth: 85, borderRadius: 2, border: "1px solid #b9f6ca", bgcolor: "#e9f7ef", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Typography fontWeight={700} fontSize={21} color="#43a047">{totalAtivos}</Typography>
          <Typography fontSize={13} color="#68c68b">Ativos</Typography>
        </Box>
        <Box sx={{ px: 3, py: 1.5, minWidth: 85, borderRadius: 2, border: "1px solid #ffcdd2", bgcolor: "#ffebee", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Typography fontWeight={700} fontSize={21} color="#e53935">{totalInativos}</Typography>
          <Typography fontSize={13} color="#e57373">Inativos</Typography>
        </Box>
        <Box sx={{ px: 3, py: 1.5, minWidth: 130, borderRadius: 2, border: "1px solid #b9f6ca", bgcolor: "#e9f7ef", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Typography fontWeight={700} fontSize={21} color="#43a047" display="flex" alignItems="center" gap={0.5}>
            <PaidIcon fontSize="small" sx={{ mb: "-2px", color: "#43a047" }} />
            {users.reduce((acc, u) => acc + (balances[u.id] ?? 0), 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
          </Typography>
          <Typography fontSize={13} color="#68c68b">Saldo Total</Typography>
        </Box>
        <Box sx={{ flex: 1 }} />
        <Button
          variant="contained"
          color="primary"
                    startIcon={<AddIcon />}
          sx={{
            borderRadius: 2,
            fontWeight: 600,
            fontSize: 16,
            px: 3,
            py: 1.5,
            boxShadow: "none",
            background: "linear-gradient(90deg, #8b3be8 0%, #6c3bcf 100%)",
            textTransform: "none",
          }}
          onClick={() => {
            setEditUser(null);
            setModalOpen(true);
          }}
        >
          Novo Usuário
        </Button>
      </Stack>

      {/* Filtros */}
      <Stack direction={{ xs: "column", sm: "row" }} gap={2} mb={3} alignItems="center">
        <TextField
          placeholder="Pesquisar usuário ou email"
          variant="outlined"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          size="medium"
          sx={{
            minWidth: 220,
            background: "#fff",
            borderRadius: 2,
            fontSize: 16,
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon style={{ color: "#b3b8c8" }} />
              </InputAdornment>
            ),
          }}
          onKeyDown={e => e.key === "Enter" && applyFilters()}
        />
        <Button
          variant="contained"
          color="primary"
          sx={{
            borderRadius: 2,
            px: 3,
            py: 1.2,
            fontWeight: 600,
            background: "linear-gradient(90deg,#b89ae0 0%,#6c3bcf 100%)",
            textTransform: "none",
            fontSize: 16,
            boxShadow: "none",
          }}
          onClick={applyFilters}
        >
          Buscar
        </Button>
      </Stack>

      {/* Tabela */}
      <TableContainer
        component={Paper}
        sx={{
          borderRadius: 3,
          boxShadow: "0 2px 18px 0px rgba(108,59,207,0.04)",
          background: "#fff",
          minHeight: 220,
          overflowX: "auto",
          border: "none"
        }}
      >
        <Table aria-labelledby="users-list" size="small">
          <TableHeader
            order={order}
            orderBy={orderBy}
            numSelected={selected.length}
            rowCount={paginatedUsers.length}
            onSelectAllClick={handleSelectAllClick}
            onRequestSort={handleRequestSort}
            allSelected={allSelectedCurrentPage}
            isSuperAdmin={isSuperAdmin}
          />
          <TableBody>
            {loading && (
              <TableRow>
                <TableCell colSpan={99} align="center" sx={{ py: 8 }}>
                  <CircularProgress />
                </TableCell>
              </TableRow>
            )}
            {!loading && paginatedUsers.length === 0 && (
              <TableRow>
                <TableCell colSpan={99} align="center" sx={{ py: 7 }}>
                  <Typography color="#b8bcca" fontSize={18}>
                    Nenhum usuário encontrado.
                  </Typography>
                </TableCell>
              </TableRow>
            )}
            {!loading && paginatedUsers.map((user, idx) => {
              const role = getUserRole(user);
              const isItemSelected = isSelected(user.id);
              const avatarSrc = user.profile?.image_profile || null;
              const initials =
                user.username?.split(" ").map((n) => n[0]).join("").substring(0, 2).toUpperCase() || "U";
              return (
                <TableRow
                  hover
                  key={user.id}
                  sx={{
                    background: "#fff",
                    borderBottom: "1px solid #f0ecf7",
                    "&:hover": { background: "#f7f3fa" }
                  }}
                >
                  <TableCell padding="checkbox">
                    <Checkbox
                      color="primary"
                      checked={isItemSelected}
                      onChange={(e) => handleClick(e, user.id)}
                      sx={{ borderRadius: 2 }}
                    />
                  </TableCell>
                  <TableCell align="center" sx={{ px: 1.3 }}>
                    <Box
                      sx={{
                        position: "relative",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Tooltip title={avatarSrc ? "Ver foto" : "Sem imagem"} arrow>
                        <span>
                          {avatarSrc ? (
                            <Avatar
                              src={avatarSrc}
                              alt={user.username}
                              sx={{
                                width: 44,
                                height: 44,
                                cursor: "pointer",
                                border: "2px solid #e2d0fb",
                                boxShadow: "0 2px 6px 0 rgba(108,59,207,0.09)",
                                transition: "transform 0.14s",
                                "&:hover": { transform: "scale(1.09)" },
                              }}
                              onClick={() => handleZoomOpen(avatarSrc, user)}
                            />
                          ) : (
                            <Avatar
                              sx={{
                                width: 44,
                                height: 44,
                                bgcolor: "#f3f7fa",
                                color: "#b89ae0",
                                fontWeight: 700,
                                fontSize: 18,
                                border: "2px solid #e2d0fb",
                                cursor: "default",
                              }}
                            >
                              {initials}
                            </Avatar>
                          )}
                        </span>
                      </Tooltip>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography fontWeight={600} fontSize={15} color="#391967">
                      {user.username}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography fontSize={15} color="#7d68b4">{user.email}</Typography>
                  </TableCell>
                  {isSuperAdmin && (
                    <TableCell>
                      <Typography variant="body2" color="#a99cd3">
                        {user.company?.name || "Sem empresa"}
                      </Typography>
                    </TableCell>
                  )}
                  <TableCell align="center">
                    <Chip
                      label={user.active ? "Ativo" : "Inativo"}
                      icon={user.active ? <ToggleOnIcon sx={{ color: "#43a047" }} /> : <ToggleOffIcon sx={{ color: "#e53935" }} />}
                      size="small"
                      sx={{
                        fontWeight: 700,
                        fontSize: "0.9rem",
                        px: 2,
                        py: 0.5,
                        borderRadius: 2,
                        ...(
                          user.active
                            ? statusStyles.ativo
                            : statusStyles.inativo
                        ),
                      }}
                    />
                  </TableCell>
                  <TableCell align="center">
                    <RoleChip role={role} />
                  </TableCell>
                  <TableCell align="center">
                    <Typography variant="caption" fontWeight={500} color="#b89ae0">
                      {new Date(user.created_at).toLocaleDateString("pt-BR")}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Chip
                      icon={<PaidIcon sx={{ color: "#43a047" }} />}
                      label={(balances[user.id] ?? 0).toLocaleString("pt-BR", {
                        style: "currency",
                        currency: "BRL",
                        minimumFractionDigits: 2,
                      })}
                      sx={{
                        fontWeight: 700,
                        fontSize: "1rem",
                        background: "#e9f7ef",
                        color: "#27632a",
                        px: 1.5,
                        py: 0.22,
                        borderRadius: 2,
                        boxShadow: "none",
                        border: "1.5px solid #b9f6ca"
                      }}
                    />
                  </TableCell>
                  {/* Coluna de ações com menu 3 pontos */}
                  <TableCell
                    align="center"
                    sx={{
                      px: 0.7,
                      py: 0,
                      minWidth: 36,
                      position: "relative",
                    }}
                  >
                    <Box
                      className="row-actions"
                      sx={{
                        opacity: 1,
                        pointerEvents: "auto",
                        transition: "opacity 0.17s",
                        position: "relative",
                        zIndex: 2,
                      }}
                    >
                      <Tooltip title="Mais ações" arrow>
                        <IconButton
                          size="small"
                          onClick={(e) => handleMenuOpen(e, user.id)}
                          sx={{
                            borderRadius: 2,
                            bgcolor: "#faf8ff",
                            "&:hover": { bgcolor: "#edeaff" },
                          }}
                        >
                          <MoreVertIcon />
                        </IconButton>
                      </Tooltip>
                      {menuUserId === user.id && (
                        <Menu
                          anchorEl={anchorEl}
                          open={Boolean(anchorEl)}
                          onClose={handleMenuClose}
                          PaperProps={{
                            elevation: 4,
                            sx: { borderRadius: 2, mt: 1, minWidth: 150, p: 0.5 },
                          }}
                        >
                          <MenuItem
                            onClick={() => {
                              handleUserStatusChange(user.id, !user.active);
                              handleMenuClose();
                            }}
                            sx={{ fontWeight: 600, fontSize: 15 }}
                          >
                            {user.active ? (
                              <>
                                <ToggleOffIcon fontSize="small" style={{ marginRight: 8 }} />
                                Inativar
                              </>
                            ) : (
                              <>
                                <ToggleOnIcon fontSize="small" style={{ marginRight: 8 }} />
                                Ativar
                              </>
                            )}
                          </MenuItem>
                          <MenuItem
                            onClick={() => {
                              setEditUser(user);
                              setModalOpen(true);
                              handleMenuClose();
                            }}
                            sx={{ fontWeight: 600, fontSize: 15 }}
                          >
                            <EditIcon fontSize="small" style={{ marginRight: 8 }} />
                            Editar
                          </MenuItem>
                        </Menu>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Paginação */}
      <Box display="flex" justifyContent="flex-end" mt={3}>
        <TablePagination
          component="div"
          count={totalCount}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          rowsPerPageOptions={[10, 20, 50, 100]}
          sx={{
            borderRadius: 3,
            background: "#faf8ff",
            mt: 1,
            px: 2,
            fontWeight: 600,
            boxShadow: "none",
          }}
        />
      </Box>

      {/* Dialog ZOOM */}
      <Dialog
        open={zoomOpen}
        onClose={handleZoomClose}
        maxWidth={false}
        PaperProps={{
          sx: {
            background: "transparent",
            boxShadow: "none",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "visible",
          },
        }}
      >
        <Box
          sx={{
            borderRadius: "50%",
            background: "rgba(255,255,255,0.97)",
            p: 1.5,
            boxShadow: "0 2px 22px 0 rgba(108,59,207,0.10)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: { xs: 230, sm: 360 },
            height: { xs: 230, sm: 360 },
            position: "relative",
            cursor: "pointer",
            "&:hover .editOverlay": {
              opacity: 1,
              pointerEvents: "auto",
            },
            "&:hover .zoomImage": {
              opacity: 0.56,
            },
          }}
        >
          <Box
            component="img"
            className="zoomImage"
            src={zoomImg}
            alt="Zoom"
            sx={{
              width: { xs: 180, sm: 300 },
              height: { xs: 180, sm: 300 },
              borderRadius: "50%",
              objectFit: "cover",
              boxShadow: "0px 2px 10px 0px rgba(44,62,80,0.07)",
              border: "2.5px solid #fff",
              background: "#f8fafc",
              transition: "opacity 0.18s",
              display: "block",
            }}
          />
          <Box
            className="editOverlay"
            onClick={() => {
              setEditUser(zoomUser);
              setModalOpen(true);
              setZoomOpen(false);
            }}
            sx={{
              opacity: 0,
              pointerEvents: "none",
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "opacity 0.18s",
              zIndex: 12,
              borderRadius: "50%",
              cursor: "pointer",
            }}
          >
            <Box
              sx={{
                px: 3,
                py: 1.3,
                bgcolor: "rgba(255,255,255,0.98)",
                borderRadius: 10,
                fontWeight: 500,
                fontSize: 18,
                color: "#6c3bcf",
                boxShadow: "0px 1px 4px 0px rgba(108, 59, 207, 0.06)",
                letterSpacing: 0.1,
                border: "1px solid #edeaff",
                fontFamily: "inherit",
                display: "flex",
                alignItems: "center",
                gap: 1,
              }}
            >
              <EditIcon fontSize="small" sx={{ mr: 1 }} />
              Editar
            </Box>
          </Box>
        </Box>
      </Dialog>

      {/* Modal de edição */}
      {modalOpen && (
        <UserEditDialog
          open={modalOpen}
          user={editUser}
          onClose={() => setModalOpen(false)}
          onSave={handleUserSave}
        />
      )}

      {/* Diálogo de delete */}
      <ConfirmDialog
        open={deleteDialogOpen}
        title="Confirmar Deleção"
        message={`Tem certeza que deseja deletar o usuário ${userToDelete?.username}? Esta ação não pode ser desfeita.`}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        confirmText="Deletar"
        cancelText="Cancelar"
        confirmColor="error"
      />
    </Box>
  );
}

UsersList.propTypes = {};
