import { getMonthGrid, monthKey, shiftMonth, todayString } from "@/lib/calendar";
import { useEffect, useState } from "react";
import TodoList from "./TodoList";
import { TodoSummaryType } from "@/types/todo";

const Calendar = () => {
  const today = new Date();
  const [current, setCurrent] = useState({ year: today.getFullYear(), month: today.getMonth() + 1 });
  const [selectedDate, setSelectedDate] = useState(todayString());
  const [summary, setSummary] = useState<TodoSummaryType[]>([]);
  const [refreshCount, setRefreshCount] = useState(0);
  const currentMonth = monthKey(current.year, current.month);
  const days = getMonthGrid(current.year, current.month);
  const weekdays = ["SUN", "MON", "TUES", "WED", "THURS", "FRI", "SAT"];

  const moveMonth = (delta: number) => {
    setCurrent((prev) => shiftMonth(prev.year, prev.month, delta));
  };

  const moveToday = () => {
    const today = new Date();
    setCurrent({ year: today.getFullYear(), month: today.getMonth() + 1 });
    setSelectedDate(todayString());
  };

  const refreshSummary = () => {
    setRefreshCount((prev) => prev + 1);
  };

  useEffect(() => {
    const getSummary = async () => {
      try {
        const res = await fetch(`/api/todos/summary?month=${currentMonth}`);
        const data = await res.json();
        if (!res.ok || !data.meta.success) {
          alert(data.meta.message);
          return;
        }
        setSummary(data.data);
      } catch {
        alert("Failed to retrieve todo summary");
      }
    };
    getSummary();
  }, [currentMonth, refreshCount]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <section className="rounded-3xl border border-pink-100 bg-white p-6 shadow-sm lg:col-span-2">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800">
            {current.year}. {current.month}
          </h2>
          <div className="flex gap-2">
            <button onClick={moveToday} className="rounded-xl cursor-pointer bg-pink-50 px-4 py-2 text-pink-500 hover:bg-pink-100">
              Today
            </button>
            <button onClick={() => moveMonth(-1)} className="rounded-xl cursor-pointer bg-pink-50 px-4 py-2 text-pink-500 hover:bg-pink-100">
              {"<"}
            </button>
            <button onClick={() => moveMonth(1)} className="rounded-xl cursor-pointer bg-pink-50 px-4 py-2 text-pink-500 hover:bg-pink-100">
              {">"}
            </button>
          </div>
        </div>

        <div className="mb-3 grid grid-cols-7">
          {weekdays.map((weekday) => (
            <div key={weekday} className="text-center text-sm font-semibold text-gray-400">
              {weekday}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {days.map((day) => {
            const isToday = day.date === todayString();
            const isSelected = day.date === selectedDate;
            const daySummary = summary.find((x) => x.date === day.date);

            return (
              <button
                key={day.date}
                onClick={() => setSelectedDate(day.date)}
                disabled={!day.inMonth}
                className={`flex h-24 items-start rounded-xl p-3 transition
          ${isSelected ? "bg-pink-500 text-white" : day.inMonth ? "cursor-pointer bg-pink-50 text-gray-700 hover:bg-pink-100" : "bg-white text-gray-300"}
          ${isToday ? "ring-2 ring-pink-400" : ""}
        `}
              >
                <span className="font-medium">{day.day}</span>
                {daySummary && (
                  <span className={`text-xs font-semibold px-2 py-1 ${day.date === selectedDate ? "text-white" : daySummary.done === daySummary.total ? "text-blue-600" : "text-pink-500"}`}>
                    {daySummary.done}/{daySummary.total}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>
      <TodoList key={selectedDate} selectedDate={selectedDate} onTodosChange={refreshSummary} />
    </div>
  );
};

export default Calendar;
