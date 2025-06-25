import React from 'react';
import { KanbanWorkspace, KanbanStatusView } from 'components/third-party/Kanban';

const KanbanStatusPage = () => {
  return (
    <KanbanWorkspace
      title="Kanban por Status"
      ViewComponent={KanbanStatusView}
    />
  );
};

export default KanbanStatusPage; 