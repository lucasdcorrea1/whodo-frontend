import React from 'react';

import {
  WeekView,
  MonthView,
} from '@devexpress/dx-react-scheduler-material-ui';

export const CustomMonthCell = ({ startDate, ...restProps }) => {
  return (
    <MonthView.Cell
      {...restProps}
      onClick={() => props.handleCellClick(startDate)}
    />
  );
};


export const TimeTableCell = (props) => {
  const { startDate, ...restProps } = props;
  return (
    <WeekView.TimeTableCell
      {...restProps}
      onClick={() => props.handleCellClick(startDate)}
    />
  );
};
