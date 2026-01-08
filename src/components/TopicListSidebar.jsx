import React from 'react';
import { ChevronRight, Folder, Video, FileText, Check, Clock } from 'lucide-react';

const TopicListSidebar = ({
    currentPath,
    setCurrentPath,
    navigateToFolder,
    currentFolder,
    toggleTopic,
    openFile,
    currentFile,
    progress,
    handleReconnect,
    isCollapsed,
    toggleFileCompletion
}) => {

    const getProgressIcon = (file) => {
        const prog = progress[file.path];
        const isCompleted = prog?.status === 'completed';

        return (
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    toggleFileCompletion(file);
                }}
                className="hover:bg-gray-700 p-1 rounded-full transition"
                title={isCompleted ? "Mark as Incomplete" : "Mark as Complete"}
            >
                {isCompleted ? <Check size={16} className="text-green-500" /> : <Clock size={16} className="text-yellow-500" />}
            </button>
        );
    };

    return (
        <div
            className={`bg-gray-900 border-r border-gray-800 flex flex-col overflow-y-auto shrink-0 transition-all duration-300 ease-in-out ${isCollapsed ? 'w-0 opacity-0 overflow-hidden' : 'w-80 opacity-100'
                }`}
        >
            {/* Breadcrumb */}
            {currentPath.length > 0 && (
                <div className="p-3 border-b border-gray-800 flex items-center gap-2 text-sm text-gray-400 flex-wrap bg-gray-900 sticky top-0 z-10">
                    <button onClick={() => setCurrentPath([])} className="hover:text-gray-200">Root</button>
                    {currentPath.map((folder, idx) => (
                        <React.Fragment key={idx}>
                            <ChevronRight size={14} />
                            <button onClick={() => navigateToFolder(folder, idx)} className="hover:text-gray-200">...</button>
                        </React.Fragment>
                    ))}
                </div>
            )}

            <div className="p-2 space-y-1">
                {(!currentFolder?.items || currentFolder.items.length === 0) && (
                    <div className="p-8 text-center text-gray-500 flex flex-col items-center">
                        <Folder size={48} className="mb-4 opacity-20" />
                        <p className="font-semibold mb-2">No items found</p>
                        <p className="text-sm opacity-70 max-w-xs mx-auto mb-6">
                            Files are not persisted across reloads for security. Please locate the folder again to restore access.
                        </p>
                        <button
                            onClick={() => handleReconnect(true)}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition flex items-center gap-2"
                        >
                            <Folder size={16} /> Locate Course Folder
                        </button>
                    </div>
                )}

                {currentFolder?.items?.map((item, idx) => (
                    <div key={idx}>
                        {item.type === 'folder' ? (
                            <button
                                onClick={() => { toggleTopic(item.path); navigateToFolder(item); }}
                                className="w-full flex items-center gap-2 p-2 hover:bg-gray-800 rounded-md transition text-sm group"
                            >
                                <Folder size={16} className="text-yellow-500 shrink-0" />
                                <span className="flex-1 text-left truncate">{item.name}</span>
                                <ChevronRight size={14} className="text-gray-600 group-hover:text-gray-400" />
                            </button>
                        ) : (
                            <button
                                onClick={() => openFile(item)}
                                className={`w-full flex items-center gap-2 p-2 rounded-md transition text-sm group/item ${currentFile?.path === item.path ? 'bg-blue-600/20 text-blue-300' : 'hover:bg-gray-800 text-gray-300'}`}
                            >
                                {item.mimeType?.startsWith('video/') ? <Video size={16} className="shrink-0" /> : <FileText size={16} className="shrink-0" />}
                                <span className="flex-1 text-left truncate">{item.name}</span>
                                {getProgressIcon(item)}
                            </button>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default TopicListSidebar;
