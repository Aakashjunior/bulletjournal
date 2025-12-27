import React, { useState } from 'react';

type Task = {
    id: string;
    text: string;
    completed: boolean;
};

export default function TasksPanel() {
    const [tasks, setTasks] = useState<Task[]>([
        { id: '1', text: 'Review ancient manuscripts', completed: false },
        { id: '2', text: 'Buy more ink', completed: true },
        { id: '3', text: 'Catalog the library', completed: false },
    ]);
    const [newTask, setNewTask] = useState('');

    const toggleTask = (id: string) => {
        setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
    };

    const addTask = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTask.trim()) return;
        setTasks([...tasks, { id: Date.now().toString(), text: newTask, completed: false }]);
        setNewTask('');
    };

    return (
        <div className="h-full flex flex-col relative p-6 md:p-12">
            <h2 className="text-4xl font-serif text-ink mb-2 border-b-2 border-ink/10 pb-4 flex items-center justify-between">
                <span>My Tasks</span>
                <span className="text-sm font-sans tracking-widest uppercase text-ink/40">Daily Log</span>
            </h2>

            <form onSubmit={addTask} className="mb-8 mt-6">
                <div className="relative">
                    <input
                        type="text"
                        value={newTask}
                        onChange={(e) => setNewTask(e.target.value)}
                        placeholder="Add a new task..."
                        className="w-full bg-transparent border-b-2 border-ink/20 py-2 px-4 text-xl font-serif placeholder-ink/30 focus:outline-none focus:border-ink/50 transition-colors"
                    />
                    <button
                        type="submit"
                        className="absolute right-2 top-2 text-ink/50 hover:text-ink transition-colors font-serif italic"
                    >
                        Add
                    </button>
                </div>
            </form>

            <ul className="space-y-4 flex-1 overflow-y-auto custom-scrollbar pr-2">
                {tasks.map(task => (
                    <li
                        key={task.id}
                        className={`flex items-center gap-4 p-3 rounded hover:bg-black/5 transition-all group ${task.completed ? 'opacity-50' : ''}`}
                    >
                        <button
                            onClick={() => toggleTask(task.id)}
                            className={`w-6 h-6 rounded-full border-2 border-ink/40 flex items-center justify-center transition-all
                                ${task.completed ? 'bg-ink/10 border-ink/60' : 'hover:border-ink/80'}`}
                        >
                            {task.completed && (
                                <span className="text-ink font-bold text-sm">✓</span>
                            )}
                        </button>
                        <span className={`text-xl font-serif pt-1 ${task.completed ? 'line-through decoration-ink/30' : ''}`}>
                            {task.text}
                        </span>

                        <button
                            onClick={() => setTasks(tasks.filter(t => t.id !== task.id))}
                            className="ml-auto opacity-0 group-hover:opacity-100 text-ink/30 hover:text-red-800 transition-all font-serif"
                        >
                            ×
                        </button>
                    </li>
                ))}
            </ul>

            <img
                src="/assets/flourish-corner.png"
                alt=""
                className="absolute bottom-0 right-0 w-32 md:w-48 opacity-20 pointer-events-none rotate-180"
            />
        </div>
    );
}
