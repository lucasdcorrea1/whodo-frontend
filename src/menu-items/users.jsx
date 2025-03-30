// assets
import { ProductOutlined, CreditCardOutlined } from "@ant-design/icons";

// icons
const icons = {
  ProductOutlined,
  CreditCardOutlined
};

// ==============================|| MENU ITEMS - EXTRA PAGES ||============================== //

const pages = {
  id: 'users',
  title: 'Usuários',
  type: 'group',
  children: [
    {
      id: 'users_list',
      title: 'Usuários',
      type: 'item',
      url: '/console/users',
      icon: icons.ProductOutlined,
      // target: true
    }
  ]
};

export default pages;
