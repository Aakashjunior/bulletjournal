import React, { useState } from "react";

// Mock data or empty initial state match the "Grid / List controls" placeholder
export default function TodoGrid() {
    const [task, setTask] = useState("");

    return (
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6 transition-all hover:shadow-md">
            <h2 className="text-lg font-medium text-gray-800 mb-4">Quick Tasks</h2>

            <div className="flex items-center gap-3 mb-6">
                <div className="w-5 h-5 border-2 border-gray-300 rounded-full cursor-pointer hover:border-blue-500 transition-colors" />
                <input
                    className="flex-1 outline-none text-gray-700 placeholder-gray-400 bg-transparent border-b border-transparent focus:border-blue-100 pb-1 transition-all"
                    placeholder="Add a new task..."
                    value={task}
                    onChange={(e) => setTask(e.target.value)}
                />
                <button className="px-4 py-1.5 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors shadow-sm">
                    Add
                </button>
            </div>

            <div className="space-y-3">
                {/* Placeholder for list items */}
                <div className="text-sm text-gray-500 flex justify-between items-center bg-gray-50 p-3 rounded-md border border-gray-100">
                    <span>Grid / List controls (Sort · Group · Suggestions)</span>
                    <span className="text-xs px-2 py-1 bg-gray-200 rounded text-gray-600">Coming Soon</span>
                </div>
            </div>
        </div>
    );
}
