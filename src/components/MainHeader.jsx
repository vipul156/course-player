import React from 'react';
import { PanelLeft, PanelLeftClose, PanelRight, PanelRightClose } from 'lucide-react';

const MainHeader = ({
    isLibraryCollapsed,
    setIsLibraryCollapsed,
    isTopicsCollapsed,
    setIsTopicsCollapsed,
    activeCourse,
    currentPath,
    currentFolder
}) => {
    return (
        <div className="bg-gray-900 border-b border-gray-800 p-4 shrink-0 flex items-center gap-4">
            <button
                onClick={() => setIsLibraryCollapsed(!isLibraryCollapsed)}
                className="text-gray-400 hover:text-white transition-colors"
                title={isLibraryCollapsed ? "Show Library" : "Hide Library"}
            >
                {isLibraryCollapsed ? <PanelLeft size={20} /> : <PanelLeftClose size={20} />}
            </button>

            <div className="h-6 w-px bg-gray-800 mx-2"></div>

            <button
                onClick={() => setIsTopicsCollapsed(!isTopicsCollapsed)}
                className="text-gray-400 hover:text-white transition-colors"
                title={isTopicsCollapsed ? "Show Topics" : "Hide Topics"}
            >
                {isTopicsCollapsed ? <PanelRight size={20} className="transform rotate-180" /> : <PanelRightClose size={20} className="transform rotate-180" />}
            </button>

            <h2 className="text-xl font-bold truncate flex-1">
                {activeCourse.name}
                {currentPath.length > 0 && <span className="text-gray-500 font-normal"> / {currentFolder?.name}</span>}
            </h2>
        </div>
    );
};

export default MainHeader;
