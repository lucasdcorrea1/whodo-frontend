// assets
import { RobotOutlined } from "@ant-design/icons";

// icons
const icons = {
  RobotOutlined
};

// ==============================|| MENU ITEMS - AUTOMATION ||============================== //

const automation = {
  id: 'automation',
  title: 'Automações',
  type: 'group',
  children: [
    {
      id: 'automation',
      title: 'Automações',
      type: 'item',
      url: '/console/automation',
      icon: icons.RobotOutlined,
    },
    {
      id: 'automation-create',
      title: 'Criar Automação',
      type: 'item',
      url: '/console/automation/create',
      icon: icons.RobotOutlined,
    }
  ]
};

export default automation; 