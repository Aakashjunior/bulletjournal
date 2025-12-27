import React, { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Sidebar, { Page } from './components/Sidebar';
import Dashboard from './components/Dashboard';
import NewEntry from './components/NewEntry';
import AllEntries from './components/AllEntries';
import ViewEntry from './components/ViewEntry';
import EditEntry from './components/EditEntry';
import ScannerPanel from './components/ScannerPanel';
import TasksPanel from './components/TasksPanel';

const queryClient = new QueryClient();

export default function App() {
    const [activePage, setActivePage] = useState<Page>('dashboard');
    const [selectedEntryId, setSelectedEntryId] = useState<string | undefined>(undefined);

    const handleNavigate = (page: Page, id?: string) => {
        setActivePage(page);
        if (id) {
            setSelectedEntryId(id);
        }
    };

    // Global navigation hack support (if needed by other components)
    React.useEffect(() => {
        (window as any).navigateTo = handleNavigate;
    }, []);

    const renderContent = () => {
        switch (activePage) {
            case 'dashboard':
                return <Dashboard />;
            case 'new_entry':
                return <NewEntry />;
            case 'all_entries':
                return <AllEntries onNavigate={handleNavigate} />;
            case 'view_entry':
                return selectedEntryId ? <ViewEntry entryId={selectedEntryId} onNavigate={handleNavigate} /> : <Dashboard />;
            case 'edit_entry':
                return selectedEntryId ? <EditEntry entryId={selectedEntryId} onNavigate={handleNavigate} /> : <Dashboard />;
            case 'tasks':
                return <TasksPanel />;
            case 'scanner':
                return <ScannerPanel />;
            default:
                return <Dashboard />;
        }
    };

    return (
        <QueryClientProvider client={queryClient}>
            <div className="min-h-screen bg-[#2a2a2a] flex items-center justify-center p-4 md:p-8 lg:p-12 overflow-hidden">
                {/* The Book Container */}
                <div className="relative w-full max-w-[1600px] aspect-[16/10] bg-leather rounded-r-3xl rounded-l-lg shadow-book flex overflow-hidden border-t-2 border-b-2 border-[#1a1a1a]">

                    {/* Left Spine / Sidebar */}
                    <Sidebar activePage={activePage} onNavigate={handleNavigate} />

                    {/* Book Pages Container */}
                    <div className="flex-1 bg-paper relative flex">
                        {/* Shadow Binding Effect (Left side of pages) */}
                        <div className="absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-black/20 to-transparent pointer-events-none z-20"></div>

                        {/* Content Area */}
                        <div className="flex-1 relative z-10 h-full overflow-hidden">
                            {renderContent()}
                        </div>

                        {/* Right Page Edge Gradient */}
                        <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-black/10 to-transparent pointer-events-none z-20"></div>
                    </div>

                    {/* Right Book Edge (Minimal) */}
                    <div className="w-4 bg-leather border-l border-[#2a1b15] shadow-[inset_2px_0_5px_rgba(0,0,0,0.5)]"></div>
                </div>
            </div>
        </QueryClientProvider>
    );
}
