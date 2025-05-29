// assets
import { ProductOutlined, CreditCardOutlined } from "@ant-design/icons";

// icons
const icons = {
  ProductOutlined,
  CreditCardOutlined
};

// ==============================|| MENU ITEMS - EXTRA PAGES ||============================== //

const pages = {
  id: 'authentication',
  title: 'Produtos',
  type: 'group',
  children: [
    {
      id: 'products_group',
      title: 'Gerenciar Produtos',
      type: 'collapse',
      url: '/',
      icon: icons.ProductOutlined,
      children: [
        {
          id: 'products',
          title: 'Produtos',
          type: 'item',
          url: '/console/products',
          icon: icons.CreditCardOutlined,
          // target: true
          
        },
        {
          id: 'stock',
          title: 'Grupos de Estoque',
          type: 'item',
          url: '/console/stock',
          icon: icons.CreditCardOutlined,
          // target: true
        },
        {
          id: 'purchase_order',
          title: 'Ordem de Compra',
          type: 'item',
          url: '/console/purchaseOrder',
          icon: icons.CreditCardOutlined,
          // target: true
        }
      ]
      // target: true
    },
    
  ]
};

export default pages;
