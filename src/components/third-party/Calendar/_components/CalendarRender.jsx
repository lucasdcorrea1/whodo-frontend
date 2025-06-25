import React from 'react';

import {
  WeekView,
} from '@devexpress/dx-react-scheduler-material-ui';

export const TimeTableCell = (props) => {
  const { startDate, handleCellClick, ...restProps } = props;
  
  const handleClick = () => {
    if (startDate && handleCellClick) {
      handleCellClick(startDate);
    }
  };

  return (
    <WeekView.TimeTableCell
      {...restProps}
      onClick={handleClick}
      style={{ cursor: 'pointer' }}
    />
  );
};
