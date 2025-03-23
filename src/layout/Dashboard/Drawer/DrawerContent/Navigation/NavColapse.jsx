import React, { useState } from "react";
import { DownOutlined, ExpandAltOutlined, UpOutlined } from "@ant-design/icons";
import { Collapse, List, ListItemButton, ListItemIcon, ListItemText } from "@mui/material";
import NavItem from "./NavItem"; // Certifique-se de ter o NavItem

export default function NavCollapse({ item, level = 0 }) {
  const [open, setOpen] = useState(false);

  const handleToggle = () => {
    setOpen((prevOpen) => !prevOpen);
  };

  
  // Converte children para array, se necessário
  const childrenArray = Array.isArray(item.children)
    ? item.children
    : item.children
    ? [item.children]
    : [];
  // Verifica se o item.icon é um componente (função ou classe) e renderiza-o
  const IconComponent = item.icon;

  return (
    <>
      <ListItemButton onClick={handleToggle} sx={{ pl: level * 2 }}>
        {IconComponent && (
          <ListItemIcon>
            <IconComponent />
          </ListItemIcon>
        )}
        <ListItemText primary={item.title} />
        {open ? <UpOutlined size={8}/> : <DownOutlined size={8}/>}
      </ListItemButton>
      <Collapse in={open} timeout="auto" unmountOnExit>
        <List component="div" disablePadding>
          {childrenArray.map((menuItem) => {
            if (menuItem.type === "collapse") {
              return (
                <NavCollapse
                  key={menuItem.id}
                  item={menuItem}
                  level={level + 1}
                />
              );
            }
            if (menuItem.type === "item") {
              return (
                <NavItem key={menuItem.id} item={menuItem} level={level + 1} />
              );
            }
            return (
              <ListItemButton key={menuItem.id} sx={{ pl: (level + 1) * 2 }}>
                <ListItemText primary={`[Erro] Tipo não definido: ${menuItem.type}`} />
              </ListItemButton>
            );
          })}
        </List>
      </Collapse>
    </>
  );
}
