import { TodoType } from "@/types/todo";
import { X } from "lucide-react";
import { useState } from "react";
import ColorPicker from "./ColorPicker";

type TodoModalProps = {
  selectedDate: string;
  editingTodo: TodoType | null;
  onClose: () => void;
  onAdd: (todo: TodoType) => void;
  onUpdate: (todo: TodoType) => void;
};

type TodoFormType = Pick<TodoType, "title" | "date" | "labelColor">;

const TodoModal = ({ selectedDate, editingTodo, onClose, onAdd, onUpdate }: TodoModalProps) => {
  const [values, setValues] = useState<TodoFormType>({
    title: editingTodo?.title ?? "",
    date: editingTodo?.date.slice(0, 10) ?? selectedDate,
    labelColor: editingTodo?.labelColor ?? "#FF8F8D",
  });
  const [isSaving, setIsSaving] = useState(false);

  const changeColor = (color: string) => {
    setValues((prev) => ({
      ...prev,
      labelColor: color,
    }));
  };

  const saveTodo = async () => {
    if (!values.title.trim()) {
      alert("Please enter a title");
      return;
    }
    if (!values.date) {
      alert("Please select a date");
      return;
    }
    setIsSaving(true);

    try {
      const url = editingTodo ? `/api/todos/${editingTodo.id}` : `/api/todos`;
      const method = editingTodo ? `PATCH` : `POST`;
      const res = await fetch(url, {
        method: method,
        headers: { "content-type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();

      if (!res.ok || !data.meta.success) {
        alert(data.meta.message);
        return;
      }

      if (editingTodo) {
        onUpdate(data.data);
      } else {
        onAdd(data.data);
      }
      onClose();
    } catch {
      alert("Failed to create todo");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
      <div role="dialog" aria-modal="true" aria-labelledby="modal-title" className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 id="modal-title" className="text-xl font-bold text-gray-800">
            Add Todo
          </h2>

          <button type="button" onClick={onClose} disabled={isSaving} aria-label="close" className="cursor-pointer text-gray-400 hover:text-pink-500">
            <X size={24} />
          </button>
        </div>

        <div className="mt-6 flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label htmlFor="title" className="text-sm font-medium text-gray-700">
              TITLE
            </label>
            <input
              id="title"
              type="text"
              placeholder="What do you need to do?"
              value={values.title}
              onChange={(e) => {
                setValues((prev) => ({
                  ...prev,
                  title: e.target.value,
                }));
              }}
              className="rounded-xl border border-pink-200 px-4 py-3 text-gray-800 outline-none focus:border-pink-400"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="date" className="text-sm font-medium text-gray-700">
              DATE
            </label>
            <input
              id="date"
              type="date"
              value={values.date}
              onChange={(e) => {
                setValues((prev) => ({
                  ...prev,
                  date: e.target.value,
                }));
              }}
              className="rounded-xl border border-pink-200 px-4 py-3 text-gray-800 outline-none focus:border-pink-400"
            />
          </div>

          <ColorPicker selectedColor={values.labelColor} onSelect={changeColor} />

          <button type="button" onClick={saveTodo} disabled={isSaving} className="cursor-pointer rounded-xl bg-pink-500 py-3 font-semibold text-white transition hover:bg-pink-600">
            {isSaving ? "SAVING..." : editingTodo ? "UPDATE" : "SAVE"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TodoModal;
