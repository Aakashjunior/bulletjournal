import React from "react";

export type Page = 'dashboard' | 'new_entry' | 'all_entries' | 'view_entry' | 'edit_entry' | 'tasks' | 'scanner';

interface SidebarProps {
    activePage: Page;
    onNavigate: (page: Page) => void;
}

export default function Sidebar({ activePage, onNavigate }: SidebarProps): JSX.Element {
    // Only show main navigation items in the sidebar
    const navItems: { id: Page; label: string; icon: React.ReactNode }[] = [
        {
            id: 'dashboard',
            label: 'Home',
            icon: (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                    <polyline points="9 22 9 12 15 12 15 22"></polyline>
                </svg>
            )
        },
        {
            id: 'new_entry',
            label: 'New Entry',
            icon: (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M12 5v14M5 12h14" />
                </svg>
            )
        },
        {
            id: 'all_entries',
            label: 'All Entries',
            icon: (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M4 6h16M4 12h16M4 18h16" />
                </svg>
            )
        },
        {
            id: 'tasks',
            label: 'Tasks',
            icon: (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <polyline points="9 11 12 14 22 4"></polyline>
                    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
                </svg>
            )
        },
        {
            id: 'scanner',
            label: 'Scanner',
            icon: (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
                    <line x1="12" y1="8" x2="12" y2="16"></line>
                    <line x1="8" y1="12" x2="16" y2="12"></line>
                </svg>
            )
        }
    ];

    return (
        <aside className="bg-leather w-20 md:w-64 flex flex-col justify-between py-8 text-black/80 shadow-[inset_-10px_0_20px_rgba(0,0,0,0.5)] z-10 border-r border-[#2a1b15]">
            <div className="px-6 mb-8 text-center">
                <div className="w-16 h-16 mx-auto rounded-full flex items-center justify-center font-serif text-2xl text-amber-50 overflow-hidden bg-white/10 p-1">
                    <img src="/assets/logo.png" alt="Logo" className="w-full h-full object-cover rounded-full" />
                </div>
                <h1 className="mt-4 font-serif text-lg tracking-widest hidden md:block uppercase text-black/60">Journal</h1>
            </div>

            <nav className="flex-1 px-4 space-y-2">
                {navItems.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => onNavigate(item.id)}
                        className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg transition-all font-serif
                            ${activePage === item.id
                                ? 'bg-black/10 text-black shadow-[inset_0_2px_4px_rgba(0,0,0,0.1)] border border-black/5'
                                : 'hover:bg-black/5 hover:text-black/90 text-black/50'
                            }`}
                    >
                        <span className="shrink-0">{item.icon}</span>
                        <span className="hidden md:block tracking-wide text-sm uppercase">{item.label}</span>
                    </button>
                ))}
            </nav>

            <div className="px-6 text-center text-xs text-black/30 font-serif hidden md:block">
                EST. 2025
            </div>
        </aside>
    );
}
