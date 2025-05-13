import { useState, useEffect } from 'react';

const usePlanData = () => {
  const [planData, setPlanData] = useState(null);

  useEffect(() => {
    const storedPlan = localStorage.getItem('selectedPlan');
    if (storedPlan) {
      setPlanData(JSON.parse(storedPlan));
    }
  }, []);

  const savePlanData = (plan) => {
    localStorage.setItem('selectedPlan', JSON.stringify(plan));
    setPlanData(plan);
  };

  const clearPlanData = () => {
    localStorage.removeItem('selectedPlan');
    setPlanData(null);
  };

  return { planData, savePlanData, clearPlanData };
};

export default usePlanData; 