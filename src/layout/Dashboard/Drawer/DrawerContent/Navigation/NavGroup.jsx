import React from "react";
import PropTypes from "prop-types";
import List from "@mui/material/List";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import NavItem from "./NavItem";
import NavCollapse from "./NavColapse"; // Componente de collapse que você deve implementar
import { useGetMenuMaster } from "api/menu";

export default function NavGroup({ item }) {
  const { menuMaster } = useGetMenuMaster();
  const drawerOpen = menuMaster.isDashboardDrawerOpened;

  // Mapeia os itens do menu para componentes apropriados:
  const navItems = item.children?.map((menuItem) => {
    if (menuItem.type === "collapse") {
      return <NavCollapse key={menuItem.id} item={menuItem} level={1} />;
    } else if (menuItem.type === "item") {
      return <NavItem key={menuItem.id} item={menuItem} level={1} />;
    } else {
      return (
        <Typography key={menuItem.id} variant="h6" color="error" align="center">
          [Erro] Tipo inválido: {menuItem.type}
        </Typography>
      );
    }
  });

  return (
    <List
      subheader={
        item.title &&
        drawerOpen && (
          <Box sx={{ pl: 3, mb: 1.5 }}>
            <Typography variant="subtitle2" color="text.secondary">
              {item.title}
            </Typography>
          </Box>
        )
      }
      sx={{ mb: drawerOpen ? 1.5 : 0, py: 0, zIndex: 0 }}
    >
      {navItems}
    </List>
  );
}

NavGroup.propTypes = {
  item: PropTypes.object.isRequired,
};
