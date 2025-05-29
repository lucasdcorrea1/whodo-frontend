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
// ==============================|| MENU ITEMS ||============================== //

const menuItems = {
  items: [kanban, tracking, taskList, users, pages, orders, companies, ecommerce, admin]
};

export default menuItems;
