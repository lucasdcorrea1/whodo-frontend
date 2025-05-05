// assets
import { ProductOutlined, CreditCardOutlined } from "@ant-design/icons";

// icons
const icons = {
  ProductOutlined,
  CreditCardOutlined
};

// ==============================|| MENU ITEMS - EXTRA PAGES ||============================== //

const orders = {
  id: 'authentication',
  title: 'Pedidos',
  type: 'group',
  children: [
    {
      id: 'orders',
      title: 'Pedidos',
      type: 'item',
      url: '/console/orders',
      icon: icons.ProductOutlined,
      // target: true
    },
    {
      id: 'customers',
      title: 'Clientes',
      type: 'item',
      url: '/console/customers',
      icon: icons.CreditCardOutlined,
      // target: true
    }
  ]
};

export default orders;
