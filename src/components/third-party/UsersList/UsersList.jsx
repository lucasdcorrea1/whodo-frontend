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
} from "@mui/material";
import { CloseCircleFilled, EditOutlined, SearchOutlined } from "@ant-design/icons";
import UserEditDialog from "./_components/UserEditDialog"; // Modal para criar/editar usuário
import UserService from "services/UserService";

// Função utilitária para extrair valores distintos (caso seja necessário para filtros)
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
function TableHeader({ order, orderBy, numSelected, rowCount, onSelectAllClick, onRequestSort, allSelected }) {
  const headCells = [
    { id: "id", label: "ID", align: "left", disablePadding: false },
    { id: "profileImage", label: "Imagem", align: "center", disablePadding: false },
    { id: "username", label: "Username", align: "left", disablePadding: false },
    { id: "email", label: "Email", align: "left", disablePadding: false },
    { id: "active", label: "Ativo", align: "center", disablePadding: false },
    { id: "profile", label: "Perfil", align: "left", disablePadding: false },
    { id: "created_at", label: "Criado Em", align: "center", disablePadding: false },
    { id: "actions", label: "Ações", align: "center", disablePadding: false },
  ];

  const createSortHandler = (property) => (event) => {
    onRequestSort(event, property);
  };

  return (
    <TableHead>
      <TableRow>
        <TableCell padding="checkbox">
          <Checkbox
            color="primary"
            indeterminate={numSelected > 0 && numSelected < rowCount}
            checked={allSelected}
            onChange={onSelectAllClick}
            inputProps={{ "aria-label": "selecionar todos os usuários" }}
          />
        </TableCell>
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

  // Estados para filtros
  const [searchQuery, setSearchQuery] = useState("");
  const [appliedFilters, setAppliedFilters] = useState({});

  // Estado para modal de edição/criação
  const [modalOpen, setModalOpen] = useState(false);
  const [editUser, setEditUser] = useState(null);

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
        await UserService.updateUser(id, updatedUser);
        setModalOpen(false);
        setEditUser(null);
      }
      fetchUsers();
    } catch (error) {
      console.error("Erro ao salvar usuário:", error);
    }
  };

  return (
    <Box p={2}>
      {/* Cabeçalho com botão para criar novo usuário */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h5" gutterBottom>
          Lista de Usuários
        </Typography>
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
            onSelectAllClick={handleSelectAllClick}
            onRequestSort={handleRequestSort}
            allSelected={allSelectedCurrentPage}
          />
          <TableBody>
            {paginatedUsers.map((user, index) => {
              const isItemSelected = isSelected(user.id);
              const labelId = `checkbox-${index}`;
              const fullName = user.profile ? user.profile.full_name : "Sem perfil";
              return (
                <TableRow
                  hover
                  key={user.id}
                  role="checkbox"
                  aria-checked={isItemSelected}
                  selected={isItemSelected}
                  onClick={(e) => handleClick(e, user.id)}
                  sx={{ cursor: "pointer" }}
                >
                  <TableCell padding="checkbox">
                    <Checkbox
                      color="primary"
                      checked={isItemSelected}
                      inputProps={{ "aria-labelledby": labelId }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleClick(e, user.id);
                      }}
                    />
                  </TableCell>
                  <TableCell component="th" id={labelId} scope="row">
                    <Typography>{user.id}</Typography>
                  </TableCell>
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
                  <TableCell align="center">
                    <Chip label={user.active ? "Ativo" : "Inativo"} color={user.active ? "success" : "error"} size="small" />
                  </TableCell>
                  <TableCell>
                    <Typography variant="caption">{fullName}</Typography>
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
    </Box>
  );
}

UsersList.propTypes = {};

export { UsersList };
