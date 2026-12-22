"use client";

import { dayTitle } from "@/lib/calendar";
import { TodoType } from "@/types/todo";
import { useEffect, useState } from "react";
import { Trash2, Plus, Pencil } from "lucide-react";
import TodoModal from "./TodoModal";

type TodoListProps = { selectedDate: string; onTodosChange: () => void };

const TodoList = ({ selectedDate, onTodosChange }: TodoListProps) => {
  const [todos, setTodos] = useState<TodoType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState<TodoType | null>(null);

  const totalCount = todos.length;
  const doneCount = todos.filter((todo) => todo.done).length;
  const progress = totalCount === 0 ? 0 : Math.round((doneCount / totalCount) * 100);

  useEffect(() => {
    const getTodos = async () => {
      try {
        const res = await fetch(`/api/todos?date=${selectedDate}`);
        const data = await res.json();
        if (!data.meta.success) {
          setError(true);
          return;
        }
        setTodos(data.data);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    getTodos();
  }, [selectedDate]);

  const addTodo = (todo: TodoType) => {
    onTodosChange();
    if (todo.date.slice(0, 10) != selectedDate) return;
    setTodos((prev) => [...prev, todo]);
  };

  const updateTodo = (updatedTodo: TodoType) => {
    onTodosChange();
    if (updatedTodo.date.slice(0, 10) != selectedDate) {
      setTodos((prev) => prev.filter((todo) => todo.id != updatedTodo.id));
      return;
    }
    setTodos((prev) => prev.map((todo) => (todo.id === updatedTodo.id ? updatedTodo : todo)));
  };

  const toggleTodo = async (id: number, done: boolean) => {
    const res = await fetch(`/api/todos/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ done: !done }),
    });

    const data = await res.json();
    if (!data.meta.success) {
      alert(data.meta.message);
      return;
    }

    setTodos((prev) => prev.map((todo) => (todo.id === id ? data.data : todo)));
    onTodosChange();
  };

  const deleteTodo = async (id: number) => {
    const isConfirmed = window.confirm("Do you wanna delete the todo?");
    if (!isConfirmed) return;

    const res = await fetch(`/api/todos/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!data.meta.success) {
      alert(data.meta.message);
      return;
    }

    setTodos((prev) => prev.filter((todo) => todo.id !== id));
    onTodosChange();
  };

  const closeModal = () => {
    setIsOpen(false);
    setEditingTodo(null);
  };

  const openCreateModal = () => {
    setEditingTodo(null);
    setIsOpen(true);
  };

  const openEditModal = (todo: TodoType) => {
    setEditingTodo(todo);
    setIsOpen(true);
  };

  return (
    <section className="rounded-3xl border border-pink-100 bg-white p-6 shadow-sm">
      <h2 className="mt-2 text-xl font-bold text-gray-800">{dayTitle(selectedDate)}</h2>
      <div className="mb-6 mt-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm text-gray-500">
            {doneCount} of {totalCount} completed
          </span>

          <span className="text-sm font-semibold text-pink-500">{progress}%</span>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-pink-100">
          <div className="h-full rounded-full bg-pink-500 transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>
      </div>
      <div className="mt-6 flex flex-col gap-3">
        {loading && <p>Loading...</p>}
        {error && <p>Couldn't load the todo</p>}
        {!loading && !error && todos.length === 0 && <p className="text-sm text-gray-400">No todos registered</p>}
        {todos.map((todo) => (
          <div key={todo.id} className="flex items-center gap-3 rounded-xl bg-pink-50 p-4">
            <input type="checkbox" checked={todo.done} onChange={() => toggleTodo(todo.id, todo.done)} className="h-5 w-5 cursor-pointer accent-pink-500" />
            <p className={todo.done ? "flex-1 text-gray-400 line-through" : "flex-1 text-gray-700"}>{todo.title}</p>
            <div className="h-3 w-3 rounded-full" style={{ backgroundColor: todo.labelColor }} />
            <button type="button" onClick={() => deleteTodo(todo.id)} className="cursor-pointer text-gray-400 transition hover:text-pink-500" aria-label="delete todo">
              <Trash2 size={18} />
            </button>
            <button type="button" onClick={() => openEditModal(todo)} aria-label="수정" className="cursor-pointer text-gray-400 hover:text-pink-500">
              <Pencil size={18} />
            </button>
          </div>
        ))}
      </div>
      <button type="button" onClick={openCreateModal} className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-pink-500 py-3 font-semibold text-white transition hover:bg-pink-600">
        <Plus size={20} />
        Add Todo
      </button>
      {isOpen && <TodoModal selectedDate={selectedDate} editingTodo={editingTodo} onClose={closeModal} onAdd={addTodo} onUpdate={updateTodo} />}
    </section>
  );
};

export default TodoList;
