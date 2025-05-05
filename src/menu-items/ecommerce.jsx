// assets
import { ProductOutlined, CreditCardOutlined } from "@ant-design/icons";

// icons
const icons = {
  ProductOutlined,
  CreditCardOutlined
};

// ==============================|| MENU ITEMS - EXTRA PAGES ||============================== //

const ecommerce = {
  id: 'ecommerce',
  title: 'Ecommerce',
  type: 'group',
  children: [
    {
      id: 'ecommerceTemas',
      title: 'Temas',
      type: 'collapse',
      url: '/',
      icon: icons.ProductOutlined,
      children: [
        {
          id: 'themeEditor',
          title: 'Editor de Temas',
          type: 'item',
          url: '/console/brillify',
          // target: true
        },
        // {
        //   id: 'themeColors',
        //   title: 'Cores',
        //   type: 'item',
        //   url: '/brillify/cores',
        //   // target: true
        // }
      ]
      // target: true
    }
  ]
};

export default ecommerce;
