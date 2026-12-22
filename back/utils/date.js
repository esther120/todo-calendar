export const getMonthFilter = (month) => {
  const startDate = new Date(`${month}-01`);
  const endDate = new Date(startDate);

  endDate.setUTCMonth(endDate.getUTCMonth() + 1);

  return { gte: startDate, lt: endDate };
};
