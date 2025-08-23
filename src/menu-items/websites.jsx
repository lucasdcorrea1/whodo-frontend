// assets
import { GlobalOutlined } from "@ant-design/icons";

// icons
const icons = {
  GlobalOutlined
};

// ==============================|| MENU ITEMS - WEBSITES ||============================== //

const websites = {
  id: 'websites',
  title: 'Websites',
  type: 'group',
  children: [
    {
      id: 'websites_list',
      title: 'Gerenciar Websites',
      type: 'item',
      url: '/console/websites',
      icon: icons.GlobalOutlined,
    }
  ]
};

export default websites; 