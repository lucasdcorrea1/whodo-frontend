// project import
import kanban from './kanban';
import pages from './page';
import users from './users';
import ecommerce from './ecommerce';
import orders from './orders'
import companies from './companies'
import tracking from './tracking';
import taskList from './task-list';
import admin from './admin';
import websites from './websites';
import WebsitesIcon from '@mui/icons-material/Web';

// ==============================|| MENU ITEMS ||============================== //

const menuItems = {
  items: [
    kanban,
    tracking,
    taskList,
    users,
    pages,
    orders,
    companies,
    ecommerce,
    admin,
    websites,
    {
      id: 'websites',
      title: 'Websites',
      type: 'item',
      url: '/console/websites',
      icon: WebsitesIcon,
      breadcrumbs: false
    }
  ]
};

export default menuItems;
