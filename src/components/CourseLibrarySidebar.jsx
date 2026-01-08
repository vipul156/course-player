import React from 'react';
import { Library, Trash2, Folder } from 'lucide-react';

const CourseLibrarySidebar = ({
    courses,
    activeCourseId,
    setActiveCourseId,
    setCurrentPath,
    setCurrentFile,
    removeCourse,
    handleAddCourse,
    isCollapsed
}) => {
    return (
        <div
            className={`bg-gray-950 border-r border-gray-800 flex flex-col h-screen transition-all duration-300 ease-in-out ${isCollapsed ? 'w-0 opacity-0 overflow-hidden' : 'w-64 opacity-100'
                }`}
        >
            <div className="p-4 border-b border-gray-800 flex items-center gap-2 whitespace-nowrap">
                <Library className="text-blue-500 shrink-0" />
                <span className="font-bold text-lg">My Library</span>
            </div>

            <div className="flex-1 overflow-y-auto p-2 scrollbar-thin scrollbar-thumb-gray-800">
                {courses.length === 0 ? (
                    <div className="p-4 text-center text-gray-500 text-sm">No courses added yet.</div>
                ) : (
                    <div className="space-y-2">
                        {courses.map(course => (
                            <div
                                key={course.id}
                                onClick={() => { setActiveCourseId(course.id); setCurrentPath([]); setCurrentFile(null); }}
                                className={`p-3 rounded-lg cursor-pointer group relative whitespace-nowrap overflow-hidden ${activeCourseId === course.id ? 'bg-blue-900/40 border border-blue-700' : 'bg-gray-800/50 hover:bg-gray-800 border border-transparent'
                                    }`}
                            >
                                <h4 className="font-semibold text-sm truncate pr-6" title={course.name}>{course.name}</h4>
                                <p className="text-xs text-gray-400 mt-1">{course.itemsCount ? `${course.itemsCount} items` : 'Ready'}</p>
                                <button onClick={(e) => removeCourse(e, course.id)} className="absolute right-2 top-3 opacity-0 group-hover:opacity-100 text-gray-500 hover:text-red-500 transition-opacity">
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="p-4 border-t border-gray-800 whitespace-nowrap">
                <button onClick={() => handleAddCourse(false)} className="w-full bg-blue-600 hover:bg-blue-700 py-2 px-4 rounded-lg font-semibold flex items-center justify-center gap-2 transition text-sm">
                    <Folder size={16} /> Add Course
                </button>
            </div>
        </div>
    );
};

export default CourseLibrarySidebar;
