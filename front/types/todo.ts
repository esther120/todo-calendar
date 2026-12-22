export type TodoType = {
  id: number;
  title: string;
  date: string;
  labelColor: string;
  done: boolean;
  userId: number;
};

export type TodoSummaryType = {
  date: string;
  total: number;
  done: number;
};
