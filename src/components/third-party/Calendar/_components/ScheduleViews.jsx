// src/components/SchedulerViews.jsx
import React from 'react';
import { 
  WeekView, 
  DayView, 
  MonthView,
} from '@devexpress/dx-react-scheduler-material-ui';
import { TimeTableCell } from 'components/third-party/Calendar/_components/CalendarRender';

const SchedulerViews = ({ currentView, handleCellClick, cellDuration }) => {
  if (currentView === 'week') {
    return (
      <WeekView
        cellDuration={cellDuration}
        timeTableCellComponent={(props) => (
          <TimeTableCell {...props} handleCellClick={handleCellClick} />
        )}
      />
    );
  } else if (currentView === 'month') {
    return (
      <MonthView
        timeTableCellComponent={(props) => (
          <MonthView.TimeTableCell 
            {...props}
            onClick={() => {
              if (props.startDate) {
                handleCellClick(props.startDate);
              }
            }}
            style={{ cursor: 'pointer' }}
          />
        )}
      />
    );
  } else if (currentView === 'day') {
    return (
      <DayView
        cellDuration={cellDuration}
        timeTableCellComponent={(props) => (
          <TimeTableCell {...props} handleCellClick={handleCellClick} />
        )}
      />
    );
  }
  return null;
};

export default SchedulerViews;
