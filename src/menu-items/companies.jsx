// assets
import { ProductOutlined, CreditCardOutlined } from "@ant-design/icons";

// icons
const icons = {
  ProductOutlined,
  CreditCardOutlined
};

// ==============================|| MENU ITEMS - EXTRA PAGES ||============================== //

const companies = {
  id: 'companies',
  title: 'Gerenciar Empresas',
  type: 'group',
  children: [
    {
      id: 'companies',
      title: 'Empresas',
      type: 'item',
      url: '/console/companies',
      icon: icons.ProductOutlined,
      // target: true
    }
  ]
};

export default companies;
