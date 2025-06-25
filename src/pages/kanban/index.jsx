import React from 'react';
import { KanbanWorkspace, KanbanWeeklyView } from 'components/third-party/Kanban';

const KanbanPage = () => {
  return (
    <KanbanWorkspace
      title="Kanban Semanal"
      ViewComponent={KanbanWeeklyView}
    />
  );
};

export default KanbanPage;
