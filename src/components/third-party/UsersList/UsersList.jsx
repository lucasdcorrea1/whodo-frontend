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
  Autocomplete,
  Checkbox,
  Select,
  MenuItem,
} from "@mui/material";
import { CloseCircleFilled, EditOutlined, SearchOutlined, DeleteFilled } from "@ant-design/icons";
import UserEditDialog from "./_components/UserEditDialog"; // Modal para criar/editar usuário
import UserService from "services/UserService";
import ConfirmDialog from "components/common/ConfirmDialog";
import { useAuth } from "contexts/auth-reducer/auth";
import StarIcon from '@mui/icons-material/Star';
import SecurityIcon from '@mui/icons-material/Security';
import PersonIcon from '@mui/icons-material/Person';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';

function distinctValues(array, fieldPath) {
  const set = new Set();
  array.forEach((item) => {
    const fields = fieldPath.split(".");
    let value = item;
    fields.forEach((field) => {
      value = value ? value[field] : undefined;
    });
    if (value) set.add(value);
  });
  return Array.from(set);
}

// Cabeçalho da Tabela para usuários
function TableHeader({ order, orderBy, numSelected, rowCount, onSelectAllClick, onRequestSort, allSelected, isSuperAdmin }) {
  const headCells = [
    // { id: "id", label: "ID", align: "left", disablePadding: false },
    { id: "profileImage", label: "Imagem", align: "center", disablePadding: false },
    { id: "username", label: "Nome de usuário", align: "left", disablePadding: false },
    { id: "email", label: "Email", align: "left", disablePadding: false },
    ...(isSuperAdmin ? [{ id: "company", label: "Empresa", align: "left", disablePadding: false }] : []),
    { id: "active", label: "Ativo", align: "center", disablePadding: false },
    { id: "role", label: "Perfil", align: "left", disablePadding: false },
    { id: "created_at", label: "Criado Em", align: "center", disablePadding: false },
    { id: "actions", label: "Ações", align: "center", disablePadding: false },
  ];

  const createSortHandler = (property) => (event) => {
    onRequestSort(event, property);
  };

  return (
    <TableHead>
      <TableRow>
        {/* <TableCell padding="checkbox">
          <Checkbox
            color="primary"
            indeterminate={numSelected > 0 && numSelected < rowCount}
            checked={allSelected}
            onChange={onSelectAllClick}
            inputProps={{ "aria-label": "selecionar todos os usuários" }}
          />
        </TableCell> */}
        {headCells.map((cell) => (
          <TableCell
            key={cell.id}
            align={cell.align}
            padding={cell.disablePadding ? "none" : "normal"}
            sortDirection={orderBy === cell.id ? order : false}
          >
            {cell.id !== "actions" ? (
              <TableSortLabel active={orderBy === cell.id} direction={orderBy === cell.id ? order : "asc"} onClick={createSortHandler(cell.id)}>
                {cell.label}
              </TableSortLabel>
            ) : (
              cell.label
            )}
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

export default function UsersList() {
  const [order, setOrder] = useState("asc");
  const [orderBy, setOrderBy] = useState("id");
  const [users, setUsers] = useState([]);
  const [selected, setSelected] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const { state, isSuperAdmin } = useAuth();  
  // Estados para filtros
  const [searchQuery, setSearchQuery] = useState("");
  const [appliedFilters, setAppliedFilters] = useState({});

  const userAccount = state.user;
  
  // Estado para modal de edição/criação
  const [modalOpen, setModalOpen] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [editStatusId, setEditStatusId] = useState(null);

  // Estado para diálogo de confirmação de deleção
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  // Busca usuários do backend
  const fetchUsers = async () => {
    setLoading(true);
    try {
      // Se necessário, passe os filtros como parâmetro
      const res = await UserService.getUsers(appliedFilters);
      // Suponha que res seja um array de usuários ou um objeto com { users, totalCount }
      setUsers(res.users || res);
      setTotalCount(res.totalCount || (res.users ? res.totalCount : res.length));
    } catch (error) {
      console.error("Erro ao buscar usuários:", error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, [appliedFilters, page, rowsPerPage]);

  // Função para selecionar/desselecionar todos os usuários na página
  const handleSelectAllClick = (event) => {
    if (event.target.checked) {
      const newSelecteds = users.map((user) => user.id);
      setSelected(newSelecteds);
    } else {
      setSelected([]);
    }
  };

  const handleClick = (event, id) => {
    const selectedIndex = selected.indexOf(id);
    let newSelected = [];
    if (selectedIndex === -1) newSelected = [...selected, id];
    else newSelected = selected.filter((sid) => sid !== id);
    setSelected(newSelected);
  };

  const isSelected = (id) => selected.includes(id);

  // Ordena os usuários conforme a propriedade escolhida
  const sortedUsers = useMemo(() => {
    const sorted = [...users].sort((a, b) => {
      let aVal = a[orderBy];
      let bVal = b[orderBy];
      if (typeof aVal === "string") aVal = aVal.toLowerCase();
      if (typeof bVal === "string") bVal = bVal.toLowerCase();
      if (aVal < bVal) return order === "asc" ? -1 : 1;
      if (aVal > bVal) return order === "asc" ? 1 : -1;
      return 0;
    });
    return sorted;
  }, [users, order, orderBy]);

  const paginatedUsers = useMemo(() => {
    return sortedUsers.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  }, [sortedUsers, page, rowsPerPage]);

  const allSelectedCurrentPage = paginatedUsers.length > 0 && paginatedUsers.every((user) => selected.includes(user.id));

  const handleRequestSort = (event, property) => {
    const isAsc = orderBy === property && order === "asc";
    setOrder(isAsc ? "desc" : "asc");
    setOrderBy(property);
  };

  const handleChangePage = (event, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const applyFilters = () => {
    setAppliedFilters({
      search: searchQuery,
      // Adicione outros filtros, se necessário
    });
  };

  const handleUserSave = async (updatedUser) => {
    try {
      if (!editUser) {
        await UserService.createUser(updatedUser);
        setModalOpen(false);
      } else {
        const { id } = editUser;
        delete updatedUser.company_id;
        if (updatedUser.password === "") {
          delete updatedUser.password;
        }
        await UserService.updateUser(id, updatedUser);
        setModalOpen(false);
        setEditUser(null);
      }
      fetchUsers();
    } catch (error) {
      console.error("Erro ao salvar usuário:", error);
    }
  };

  const handleUserStatusChange = async (userId, newStatus) => {
    try {
      await UserService.updateUserStatus(userId, newStatus ? 'enable' : 'disable');
      fetchUsers();
    } catch (error) {
      console.error("Erro ao alterar status do usuário:", error);
    }
  };

  const handleDeleteClick = (user) => {
    setUserToDelete(user);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (userToDelete) {
      try {
        await UserService.deleteUser(userToDelete.id);
        fetchUsers();
      } catch (error) {
        console.error("Erro ao deletar usuário:", error);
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
    const role = user.roles[0].name;
    if (!role) return { name: "Sem perfil", type: "default" };
    
    const roleMap = {
      "super.admin": { name: "Super Admin", type: "super" },
      "admin": { name: "Administrador", type: "admin" },
      "user": { name: "Usuário", type: "user" }
    };

    return roleMap[role] || { name: role, type: "default" };
  }

  const RoleChip = ({ role }) => {
    const config = {
      super: {
        label: role.name,
        icon: <StarIcon sx={{ color: '#FFD700' }} />, // Dourado
        sx: {
          background: 'linear-gradient(90deg, #FFD700 0%, #FFF8DC 100%)',
          color: '#000',
          fontWeight: 'bold',
          border: '1px solid #FFD700',
          boxShadow: '0 2px 8px 0 rgba(255,215,0,0.15)'
        }
      },
      admin: {
        label: role.name,
        icon: <SecurityIcon sx={{ color: '#1976d2' }} />, // Azul
        sx: {
          background: 'linear-gradient(90deg, #e3f2fd 0%, #bbdefb 100%)',
          color: '#1976d2',
          fontWeight: 'bold',
          border: '1px solid #1976d2',
          boxShadow: '0 2px 8px 0 rgba(25,118,210,0.10)'
        }
      },
      user: {
        label: role.name,
        icon: <PersonIcon sx={{ color: '#616161' }} />, // Cinza
        sx: {
          background: 'linear-gradient(90deg, #f5f5f5 0%, #eeeeee 100%)',
          color: '#616161',
          border: '1px solid #bdbdbd',
        }
      },
      default: {
        label: role.name,
        icon: <HelpOutlineIcon sx={{ color: '#757575' }} />, // Interrogação
        sx: {
          background: '#fafafa',
          color: '#757575',
          border: '1px dashed #bdbdbd',
        }
      }
    };
    const { label, icon, sx } = config[role.type] || config.default;
    return (
      <Chip
        icon={icon}
        label={<span style={{ fontWeight: role.type === 'super' || role.type === 'admin' ? 'bold' : 'normal' }}>{label}</span>}
        sx={{ ...sx, px: 1.5, py: 0.5, fontSize: '0.95em' }}
        size="small"
        variant="outlined"
      />
    );
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Button
          variant="contained"
          color="primary"
          onClick={() => {
            setEditUser(null);
            setModalOpen(true);
          }}
        >
          Novo Usuário
        </Button>
      </Box>

      {/* Filtros (opcional) */}
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} mb={2}>
        <TextField
          label="Pesquisar por Username ou Email"
          variant="outlined"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          fullWidth
        />
        <IconButton color="primary" onClick={applyFilters}>
          <SearchOutlined />
        </IconButton>
      </Stack>

      <TableContainer component={Paper}>
        <Table aria-labelledby="users-list">
          <TableHeader
            order={order}
            orderBy={orderBy}
            numSelected={selected.length}
            rowCount={paginatedUsers.length}
            // onSelectAllClick={handleSelectAllClick}
            onRequestSort={handleRequestSort}
            // allSelected={allSelectedCurrentPage}
            isSuperAdmin={isSuperAdmin}
          />
          <TableBody>
            {paginatedUsers.map((user, index) => {
              const role  = getUserRole(user);
              const fullName = user.profile ? user.profile.full_name : "Sem perfil";


              return (
                <TableRow
                  hover
                  key={user.id}
                  // role="checkbox"
                  // aria-checked={isItemSelected}
                  // selected={isItemSelected}
                  // onClick={(e) => handleClick(e, user.id)}
                  sx={{ cursor: "pointer" }}
                >
                  {/* <TableCell padding="checkbox">
                    <Checkbox
                      color="primary"
                      checked={isItemSelected}
                      inputProps={{ "aria-labelledby": labelId }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleClick(e, user.id);
                      }}
                    />
                  </TableCell> */}
                  {/* <TableCell component="th" id={labelId} scope="row">
                    <Typography>{user.id}</Typography>
                  </TableCell> */}
                  <TableCell align="center">
                    {user.profile?.image_profile ? (
                      <Box component="img" src={user.profile.image_profile} alt={user.profile.fullname} sx={{ width: 50, height: 50, objectFit: "cover" }} />
                    ) : (
                      <Typography variant="caption" color="textSecondary">
                        Sem imagem
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Typography noWrap>{user.username}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography noWrap>{user.email}</Typography>
                  </TableCell>
                  {isSuperAdmin && (
                    <TableCell>
                      <Typography variant="caption">{user.company?.name || "Sem empresa"}</Typography>
                    </TableCell>
                  )}
                  <TableCell align="center">
                    {editStatusId === user.id ? (
                      <Select
                        value={user.active}
                        onChange={(e) => {
                          handleUserStatusChange(user.id, e.target.value);
                          setEditStatusId(null);
                        }}
                        onBlur={() => setEditStatusId(null)}
                        autoFocus
                        size="small"
                        sx={{ minWidth: 100, '& .MuiSelect-select': { py: 0.5 } }}
                      >
                        <MenuItem value={true}>Ativo</MenuItem>
                        <MenuItem value={false}>Inativo</MenuItem>
                      </Select>
                    ) : (
                      <Chip
                        label={user.active ? "Ativo" : "Inativo"}
                        color={user.active ? "success" : "error"}
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditStatusId(user.id);
                        }}
                        sx={{ cursor: 'pointer' }}
                      />
                    )}
                  </TableCell>
                  <TableCell>
                    <RoleChip role={getUserRole(user)} />
                  </TableCell>
                  <TableCell align="center">
                    <Typography variant="caption">
                      {new Date(user.created_at).toLocaleDateString("pt-BR")}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditUser(user);
                        setModalOpen(true);
                      }}
                    >
                      <EditOutlined fontSize="small" />
                    </IconButton>
                    {user.profile?.role !== "admin" && user.profile?.role !== "super.admin" && userAccount.id !== user.id && (
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteClick(user);
                        }}
                        sx={{ color: "red" }}
                      >
                        <DeleteFilled fontSize="small" />
                      </IconButton>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={totalCount}
        page={page}
        onPageChange={handleChangePage}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        rowsPerPageOptions={[10, 20, 50, 100]}
      />

      {/* Modal para editar/criar usuário */}
      {modalOpen && (
        <UserEditDialog
          open={modalOpen}
          user={editUser}
          onClose={() => setModalOpen(false)}
          onSave={handleUserSave}
        />
      )}

      {/* Diálogo de confirmação de deleção */}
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

export { UsersList };
