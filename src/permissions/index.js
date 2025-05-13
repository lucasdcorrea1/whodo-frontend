import { kanbanPermissions } from './kanban';
import { trackingPermissions } from './tracking';
import { userPermissions } from './users';
import { productPermissions } from './products';
import { orderPermissions } from './orders';
import { customerPermissions } from './customers';
import { companyPermissions } from './companies';
import { calendarPermissions } from './calendar';
import { taskListPermissions } from './taskList';
import { themePermissions } from './themes';
import { timeClockPermissions } from './timeClock';
import { automationPermissions } from './automation';

export const allPermissions = {
  ...kanbanPermissions,
  ...trackingPermissions,
  ...userPermissions,
  ...productPermissions,
  ...orderPermissions,
  ...customerPermissions,
  ...companyPermissions,
  ...calendarPermissions,
  ...taskListPermissions,
  ...themePermissions,
  ...timeClockPermissions,
  ...automationPermissions
}; 