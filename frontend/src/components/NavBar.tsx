import React from 'react';

export default function NavBar() {
    return (
        <header className="bg-white shadow-sm">
            <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="text-2xl font-serif">📔 Joural AI</div>
                    <nav className="hidden sm:flex gap-2">
                        <a className="text-sm px-3 py-1 rounded hover:bg-gray-100 focus:outline-none focus:ring" href="/">Dashboard</a>
                        <a className="text-sm px-3 py-1 rounded hover:bg-gray-100 focus:outline-none focus:ring" href="/upload">Upload</a>
                    </nav>
                </div>
                <div className="text-sm text-gray-500">Warm muted UI</div>
            </div>
        </header>
    );
}
