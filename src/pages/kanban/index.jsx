import React from 'react';
import KanbanWorkspace from 'components/third-party/Kanban/KanbanWorkspace';
import KanbanWeeklyView from 'components/third-party/Kanban/KanbanWeeklyView';

const KanbanDefault = () => {
  const now = new Date();
  const filterStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const filterEnd = new Date(now.getFullYear(), 11, 31);

  return (
    <KanbanWorkspace
      showAllCards={true}
      title="Kanban Semanal"
      ViewComponent={KanbanWeeklyView}
      viewProps={{
        filterStart: filterStart.toISOString(),
        filterEnd: filterEnd.toISOString(),
      }}
    />
  );
};

export default KanbanDefault;
