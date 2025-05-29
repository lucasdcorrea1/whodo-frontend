import React from 'react';
import KanbanWorkspace from 'components/third-party/Kanban/KanbanWorkspace';
import KanbanStatusView from 'components/third-party/Kanban/KanbanStatusView';

const KanbanStatusPage = () => {
  return (
    <KanbanWorkspace
      title="Kanban por Status"
      ViewComponent={KanbanStatusView}
    />
  );
};

export default KanbanStatusPage; 