// src/hooks/useAutoCalculateDevelopmentHours.js
import { useEffect } from 'react';

const useAutoCalculateDevelopmentHours = (formValues, setFormValues) => {
  useEffect(() => {
    if (formValues.startDate && formValues.endDate) {
      const start = new Date(formValues.startDate);
      const end = new Date(formValues.endDate);
      const diffHours = (end - start) / (1000 * 60 * 60);
      if (diffHours !== formValues.developmentHours) {
        setFormValues((prev) => ({ ...prev, developmentHours: diffHours }));
      }
    }
  }, [formValues.startDate, formValues.endDate, formValues.developmentHours, setFormValues]);
};

export default useAutoCalculateDevelopmentHours;
