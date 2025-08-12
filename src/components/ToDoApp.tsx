import React, { useEffect, useRef, useState } from "react";
import { LuNotepadText } from "react-icons/lu";
type Todo = {
    id: string;
    text: string;
    completed: boolean;
};

const STORAGE_KEY = "todos_v1";

const IconCheck = (props: React.SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M20 6L9 17l-5-5" />
    </svg>
);
const IconEdit = (props: React.SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
    </svg>
);
const IconTrash = (props: React.SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
        <polyline points="3 6 5 6 21 6" />
        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
        <path d="M10 11v6M14 11v6" />
    </svg>
);
const IconX = (props: React.SVGProps<SVGSVGElement>) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M18 6L6 18" />
        <path d="M6 6l12 12" />
    </svg>
);

export default function ToDoApp() {
    const [todos, setTodos] = useState<Todo[]>(() => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            return raw ? JSON.parse(raw) : [];
        } catch {
            return [];
        }
    });
    const [input, setInput] = useState("");
    const [error, setError] = useState("");
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editingText, setEditingText] = useState("");

    const editInputRef = useRef<HTMLInputElement | null>(null);

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    }, [todos]);

    useEffect(() => {
        if (editingId && editInputRef.current) {
            editInputRef.current.focus();
            editInputRef.current.select();
        }
    }, [editingId]);

    const addTask = () => {
        if (!input.trim()) {
            setError("Please fill in the task field.");
            return;
        }
        const newTodo: Todo = {
            id: `${Date.now()}-${Math.random()}`,
            text: input.trim(),
            completed: false,
        };
        setTodos((t) => [newTodo, ...t]);
        setInput("");
        setError("");
    };

    const removeTask = (id: string) => {
        setTodos((t) => t.filter((x) => x.id !== id));
    };

    const toggleComplete = (id: string) => {
        setTodos((t) =>
            t.map((x) => (x.id === id ? { ...x, completed: !x.completed } : x))
        );
    };

    const startEditing = (id: string, text: string) => {
        setEditingId(id);
        setEditingText(text);
    };

    const cancelEditing = () => {
        setEditingId(null);
        setEditingText("");
        setError("");
    };

    const saveEditing = (id: string) => {
        const trimmed = editingText.trim();
        if (!trimmed) {
            setError("Task cannot be empty.");
            return;
        }
        setTodos((t) => t.map((x) => (x.id === id ? { ...x, text: trimmed } : x)));
        cancelEditing();
    };

    const handleKeyDownOnEdit = (e: React.KeyboardEvent<HTMLInputElement>, id: string) => {
        if (e.key === "Enter") saveEditing(id);
        if (e.key === "Escape") cancelEditing();
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#5B21B6] via-[#8B5CF6] to-[#F9A8D4] p-4">

            <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-xl p-6 sm:p-8">
                <h1 className="text-2xl sm:text-3xl font-bold mb-4 text-center flex items-center justify-center gap-2">
                    Task List
                </h1>

                <div className="flex gap-2 items-center mb-4">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && addTask()}
                        placeholder="add new task..."
                        className="flex-1 px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500 "
                        aria-label="add new task"
                    />
                    <button
                        onClick={addTask}
                        className="bg-pink-400 hover:bg-pink-500 text-white px-4 py-2 rounded-lg"
                    >
                        Add
                    </button>
                </div>

                {error && <p className="text-red-600 mt-1 text-sm">{error}</p>}

                <ul className="flex flex-col gap-2 mt-6">
                    {todos.length === 0 ? (
                        <div className="flex flex-col items-center justify-center bg-gray-50 p-6 rounded-lg shadow-sm">
                            <LuNotepadText className="text-purple-500 text-4xl mb-2" />
                            <p className="text-lg font-semibold text-gray-700">No tasks</p>
                            <p className="text-sm text-gray-500">
                                Get started by adding your first task!
                            </p>
                        </div>
                    ) : (
                        todos.map((todo) => (
                            <li
                                key={todo.id}
                                className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded-lg shadow-sm"
                            >
                                <div className="flex items-center gap-3 flex-1 min-w-0">
                                    <button
                                        onClick={() => toggleComplete(todo.id)}
                                        aria-label={todo.completed ? "Completed - undo" : "Mark as completed"}
                                        className={`w-6 h-6 rounded-full flex items-center justify-center border-2 transition-all shrink-0 ${todo.completed ? "bg-green-500 border-green-500" : "border-gray-300 bg-white"
                                            }`}
                                    >
                                        {todo.completed && <IconCheck className="w-4 h-4 text-white" />}
                                    </button>

                                    <div className="min-w-0 flex-1">
                                        {editingId === todo.id ? (
                                            <input
                                                ref={editInputRef}
                                                value={editingText}
                                                onChange={(e) => setEditingText(e.target.value)}
                                                onKeyDown={(e) => handleKeyDownOnEdit(e, todo.id)}
                                                onBlur={() => saveEditing(todo.id)}
                                                className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                                                aria-label="Edit task"
                                            />
                                        ) : (
                                            <button
                                                onClick={() => startEditing(todo.id, todo.text)}
                                                className={`w-full text-left truncate ${todo.completed ? "line-through text-gray-400" : "text-gray-800"
                                                    }`}
                                                aria-label={`Task: ${todo.text}`}
                                            >
                                                {todo.text}
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 ml-3">
                                    {editingId === todo.id ? (
                                        <>
                                            <button
                                                onClick={() => saveEditing(todo.id)}
                                                className="p-2 rounded-md hover:bg-gray-100"
                                                aria-label="Save"
                                            >
                                                <IconCheck className="w-4 h-4 text-green-600" />
                                            </button>
                                            <button
                                                onClick={cancelEditing}
                                                className="p-2 rounded-md hover:bg-gray-100"
                                                aria-label="Cancel editing"
                                            >
                                                <IconX className="w-4 h-4 text-gray-600" />
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <button
                                                onClick={() => startEditing(todo.id, todo.text)}
                                                className="p-2 rounded-md hover:bg-gray-100"
                                                aria-label="Edit"
                                            >
                                                <IconEdit className="w-4 h-4 text-blue-500" />
                                            </button>
                                            <button
                                                onClick={() => removeTask(todo.id)}
                                                className="p-2 rounded-md hover:bg-gray-100"
                                                aria-label="Delete"
                                            >
                                                <IconTrash className="w-4 h-4 text-red-500" />
                                            </button>
                                        </>
                                    )}
                                </div>
                            </li>
                        ))
                    )}
                </ul>
            </div>
        </div>
    );
}
