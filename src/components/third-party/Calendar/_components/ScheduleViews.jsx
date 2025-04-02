// src/components/SchedulerViews.jsx
import React from 'react';
import { WeekView, DayView, MonthView } from '@devexpress/dx-react-scheduler-material-ui';
import { TimeTableCell, CustomMonthCell } from 'components/third-party/Calendar/_components/CalendarRender';

// Wrapper para customizar a célula de horário
const CustomTimeTableCellWrapper = (props) => {
  const { startDate, style, handleCellClick, ...restProps } = props;
  const cellDate = startDate instanceof Date ? startDate : new Date(startDate);
  const customStyle =
    cellDate.getHours() < 8 || cellDate.getHours() > 17
      ? { ...style, backgroundColor: 'rgba(0, 0, 0, 0.04)' }
      : style;

  return (
    <TimeTableCell
      {...restProps}
      startDate={cellDate}
      style={customStyle}
      handleCellClick={handleCellClick}
      onDoubleClick={() => handleCellClick(cellDate)}
    />
  );
};

const SchedulerViews = ({ currentView, handleCellClick }) => {
  if (currentView === 'week') {
    return (
      <WeekView
        startDayHour={6}
        endDayHour={21}
        timeTableCellComponent={(props) => (
          <CustomTimeTableCellWrapper {...props} handleCellClick={handleCellClick} />
        )}
      />
    );
  } else if (currentView === '3days') {
    return (
      <DayView
        startDayHour={6}
        endDayHour={21}
        intervalCount={3}
        timeTableCellComponent={(props) => (
          <CustomTimeTableCellWrapper {...props} handleCellClick={handleCellClick} />
        )}
      />
    );
  } else if (currentView === 'month') {
    return (
      <MonthView
        cellComponent={(props) => (
          <CustomMonthCell {...props} handleCellClick={handleCellClick} />
        )}
      />
    );
  } else if (currentView === 'day') {
    return (
      <DayView
        startDayHour={6}
        endDayHour={21}
        timeTableCellComponent={(props) => (
          <CustomTimeTableCellWrapper {...props} handleCellClick={handleCellClick} />
        )}
      />
    );
  }
  return null;
};

export default SchedulerViews;
