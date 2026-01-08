import React, { useState, useEffect, useRef } from 'react';
import { Library, Folder } from 'lucide-react';
import CourseLibrarySidebar from './components/CourseLibrarySidebar';
import TopicListSidebar from './components/TopicListSidebar';
import VideoPlayerArea from './components/VideoPlayerArea';
import MainHeader from './components/MainHeader';

const LocalCoursePlayer = () => {
  const fileInputRef = useRef(null);

  // State for Course Library
  const [courses, setCourses] = useState([]);
  const [activeCourseId, setActiveCourseId] = useState(null);

  const [currentPath, setCurrentPath] = useState([]);
  const [currentFile, setCurrentFile] = useState(null);
  const [progress, setProgress] = useState({});
  const [expandedTopics, setExpandedTopics] = useState({});

  // UI State
  const [isLibraryCollapsed, setIsLibraryCollapsed] = useState(false);
  const [isTopicsCollapsed, setIsTopicsCollapsed] = useState(false);

  // Playback Speed State
  const [playbackSpeed, setPlaybackSpeed] = useState(1);

  const videoRef = useRef(null);

  // Load persistence (Progress & Course Metadata & Speed)
  useEffect(() => {
    try {
      const savedProgress = localStorage.getItem('course-player-progress');
      if (savedProgress) setProgress(JSON.parse(savedProgress));

      const savedCourses = localStorage.getItem('course-player-courses');
      if (savedCourses) setCourses(JSON.parse(savedCourses));

      const savedSpeed = localStorage.getItem('course-player-speed');
      if (savedSpeed) setPlaybackSpeed(parseFloat(savedSpeed));
    } catch (e) {
      console.error("Failed to load state", e);
    }
  }, []);

  // Save persistence
  useEffect(() => {
    localStorage.setItem('course-player-progress', JSON.stringify(progress));
  }, [progress]);

  useEffect(() => {
    const serializableCourses = courses.map(c => ({
      id: c.id,
      name: c.name,
      type: c.type,
      path: c.path,
      itemsCount: c.items?.length || 0
    }));
    localStorage.setItem('course-player-courses', JSON.stringify(serializableCourses));
  }, [courses]);

  // Force autoplay when file changes
  useEffect(() => {
    if (currentFile && videoRef.current) {
      videoRef.current.play().catch(e => console.log("Autoplay prevented:", e));
    }
  }, [currentFile]);

  // Handle folder selection
  const handleFolderSelect = async (isRestore = false) => {
    if ('showDirectoryPicker' in window) {
      try {
        const dirHandle = await window.showDirectoryPicker();
        const structure = await readDirectory(dirHandle, dirHandle.name);
        if (isRestore && activeCourseId) {
          updateCourse(activeCourseId, structure);
        } else {
          addCourse(structure);
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error("Error with File System Access API:", err);
          alert('Error reading folder: ' + err.message);
        }
      }
    } else {
      if (isRestore) {
        window.isRestoreMode = true;
      } else {
        window.isRestoreMode = false;
      }
      fileInputRef.current?.click();
    }
  };

  const handleFallbackFileSelect = (event) => {
    const files = Array.from(event.target.files);
    if (files.length === 0) return;

    const rootName = files[0].webkitRelativePath.split('/')[0];
    const structure = {
      name: rootName,
      type: 'folder',
      path: rootName,
      items: []
    };

    files.forEach(file => {
      const parts = file.webkitRelativePath.split('/');
      addToTree(structure, parts.slice(1), file, file.webkitRelativePath);
    });

    sortTree(structure);

    if (window.isRestoreMode && activeCourseId) {
      updateCourse(activeCourseId, structure);
      window.isRestoreMode = false;
    } else {
      addCourse(structure);
    }

    event.target.value = '';
  };

  const updateCourse = (id, structure) => {
    setCourses(prev => prev.map(c => {
      if (c.id === id) {
        return { ...c, items: structure.items, ...structure, id: c.id, addedAt: c.addedAt };
      }
      return c;
    }));
    setCurrentPath([]);
    setCurrentFile(null);
  };

  const addCourse = (structure) => {
    const newCourse = {
      ...structure,
      id: Date.now().toString(),
      addedAt: Date.now()
    };

    setCourses(prev => {
      const existing = prev.find(c => c.path === newCourse.path && c.name === newCourse.name);
      if (existing) {
        if (!existing.items || existing.items.length === 0) {
          return prev.map(c => c.id === existing.id ? { ...newCourse, id: c.id, addedAt: c.addedAt } : c);
        }
        setActiveCourseId(existing.id);
        return prev;
      }
      return [...prev, newCourse];
    });

    setActiveCourseId(newCourse.id);
    setCurrentPath([]);
    setCurrentFile(null);
  };

  const removeCourse = (e, courseId) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to remove this course from your library?")) {
      setCourses(prev => prev.filter(c => c.id !== courseId));
      if (activeCourseId === courseId) {
        setActiveCourseId(null);
        setCurrentFile(null);
        setCurrentPath([]);
      }
    }
  };

  const addToTree = (parent, pathParts, file, fullPath) => {
    if (pathParts.length === 0) return;
    if (pathParts.length === 1) {
      parent.items.push({
        name: file.name,
        type: 'file',
        file: file,
        path: fullPath,
        size: file.size,
        mimeType: file.type
      });
    } else {
      const folderName = pathParts[0];
      let folder = parent.items.find(item => item.type === 'folder' && item.name === folderName);
      if (!folder) {
        folder = {
          name: folderName,
          type: 'folder',
          path: parent.path + '/' + folderName,
          items: []
        };
        parent.items.push(folder);
      }
      addToTree(folder, pathParts.slice(1), file, fullPath);
    }
  };

  const sortTree = (folder) => {
    if (folder.items) {
      folder.items.sort((a, b) => {
        if (a.type === b.type) return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });
        return a.type === 'folder' ? -1 : 1;
      });
      folder.items.forEach(item => {
        if (item.type === 'folder') {
          sortTree(item);
        }
      });
    }
  };

  const readDirectory = async (dirHandle, name, path = '') => {
    const items = [];
    const fullPath = path ? `${path}/${name}` : name;
    for await (const entry of dirHandle.values()) {
      if (entry.kind === 'file') {
        const file = await entry.getFile();
        items.push({
          name: entry.name,
          type: 'file',
          file: file,
          path: `${fullPath}/${entry.name}`,
          size: file.size,
          mimeType: file.type
        });
      } else if (entry.kind === 'directory') {
        const subDir = await readDirectory(entry, entry.name, fullPath);
        items.push(subDir);
      }
    }
    return {
      name: name,
      type: 'folder',
      path: fullPath,
      items: items.sort((a, b) => {
        if (a.type === b.type) return a.name.localeCompare(b.name);
        return a.type === 'folder' ? -1 : 1;
      })
    };
  };

  const navigateToFolder = (folder, pathIndex = null) => {
    if (pathIndex !== null) {
      setCurrentPath(currentPath.slice(0, pathIndex + 1));
    } else {
      setCurrentPath([...currentPath, folder]);
    }
    setCurrentFile(null);
  };

  const getActiveCourse = () => {
    return courses.find(c => c.id === activeCourseId);
  };

  const getCurrentFolder = () => {
    const activeCourse = getActiveCourse();
    if (!activeCourse) return null;
    let current = activeCourse;
    for (const folder of currentPath) {
      current = folder;
    }
    return current;
  };

  const openFile = (file) => {
    setCurrentFile(file);
    setProgress(prev => {
      const newProgress = { ...prev };
      newProgress[file.path] = {
        ...newProgress[file.path],
        status: newProgress[file.path]?.status || 'in-progress',
        lastViewed: Date.now()
      };
      return newProgress;
    });
  };

  const toggleFileCompletion = (file, forceComplete = false) => {
    setProgress(prev => {
      const newProgress = { ...prev };
      const currentStatus = newProgress[file.path]?.status;

      if (forceComplete || currentStatus !== 'completed') {
        newProgress[file.path] = {
          status: 'completed',
          completedAt: Date.now(),
          lastViewed: Date.now()
        };
      } else {
        newProgress[file.path] = {
          status: 'in-progress',
          lastViewed: Date.now()
        };
      }
      return newProgress;
    });
  };

  const toggleTopic = (topicPath) => {
    setExpandedTopics(prev => ({ ...prev, [topicPath]: !prev[topicPath] }));
  };

  // Autoplay Logic helpers
  const flattenCourseItems = (item, list = []) => {
    if (item.type === 'file') {
      list.push(item);
    } else if (item.items) {
      item.items.forEach(child => flattenCourseItems(child, list));
    }
    return list;
  };

  const syncPathToFile = (file, course) => {
    const parts = file.path.split('/');
    parts.pop();
    parts.shift();

    let current = course;
    const newPath = [];

    for (const part of parts) {
      const folder = current.items?.find(i => i.name === part && i.type === 'folder');
      if (folder) {
        newPath.push(folder);
        current = folder;
        setExpandedTopics(prev => ({ ...prev, [folder.path]: true }));
      }
    }

    setCurrentPath(newPath);
  };

  const isVideoFile = (file) => {
    if (file.mimeType && file.mimeType.startsWith('video/')) return true;
    const name = file.name.toLowerCase();
    return name.endsWith('.mp4') || name.endsWith('.webm') || name.endsWith('.mkv') || name.endsWith('.mov') || name.endsWith('.avi');
  };

  const playNextVideo = () => {
    const activeCourse = getActiveCourse();
    if (!activeCourse || !currentFile) return;

    const allFiles = flattenCourseItems(activeCourse);
    const currentIndex = allFiles.findIndex(f => f.path === currentFile.path);

    if (currentIndex !== -1) {
      for (let i = currentIndex + 1; i < allFiles.length; i++) {
        const nextFile = allFiles[i];
        if (isVideoFile(nextFile)) {
          openFile(nextFile);
          syncPathToFile(nextFile, activeCourse);
          return;
        }
      }
    }
  };

  const handleVideoEnd = () => {
    if (currentFile) {
      toggleFileCompletion(currentFile, true); // Force complete
      playNextVideo();
    }
  };

  const handlePlaybackRate = (rate) => {
    setPlaybackSpeed(rate);
    localStorage.setItem('course-player-speed', rate.toString());
    if (videoRef.current) videoRef.current.playbackRate = rate;
  };

  const handleVideoLoad = (e) => {
    e.target.playbackRate = playbackSpeed;
  };

  const handleNextVideo = () => {
    if (currentFile) {
      toggleFileCompletion(currentFile, true);
      playNextVideo();
    }
  };

  const currentFolder = getCurrentFolder();
  const activeCourse = getActiveCourse();

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex overflow-hidden">
      <input type="file" ref={fileInputRef} onChange={handleFallbackFileSelect} webkitdirectory="" directory="" multiple className="hidden" />

      {/* Course Library Sidebar */}
      <CourseLibrarySidebar
        courses={courses}
        activeCourseId={activeCourseId}
        setActiveCourseId={setActiveCourseId}
        setCurrentPath={setCurrentPath}
        setCurrentFile={setCurrentFile}
        removeCourse={removeCourse}
        handleAddCourse={handleFolderSelect}
        isCollapsed={isLibraryCollapsed}
      />

      {/* Main Content */}
      <div className="flex-1 h-screen overflow-hidden flex flex-col">
        {!activeCourse ? (
          // Empty State
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-gray-900">
            <div className="mb-8 relative">
              <Library size={86} className="text-gray-800" />
              <Folder size={48} className="text-blue-500 absolute -bottom-2 -right-2 bg-gray-900 rounded-full p-1" />
            </div>
            <h2 className="text-3xl font-bold mb-4">Welcome to Course Player</h2>
            <p className="text-gray-400 max-w-md text-lg leading-relaxed mb-8">
              Organize your local video courses in one place. <br />
              Select "Add Course" to get started.
            </p>
            <button onClick={() => handleFolderSelect(false)} className="bg-blue-600 hover:bg-blue-700 px-8 py-4 rounded-xl font-bold text-lg flex items-center gap-3 transition shadow-lg shadow-blue-900/20">
              <Folder size={24} /> Select Course Folder
            </button>
          </div>
        ) : (
          <div className="flex-1 overflow-hidden flex flex-col">
            <MainHeader
              isLibraryCollapsed={isLibraryCollapsed}
              setIsLibraryCollapsed={setIsLibraryCollapsed}
              isTopicsCollapsed={isTopicsCollapsed}
              setIsTopicsCollapsed={setIsTopicsCollapsed}
              activeCourse={activeCourse}
              currentPath={currentPath}
              currentFolder={currentFolder}
            />

            <div className="flex-1 overflow-hidden flex relative">
              <TopicListSidebar
                currentPath={currentPath}
                setCurrentPath={setCurrentPath}
                navigateToFolder={navigateToFolder}
                currentFolder={currentFolder}
                toggleTopic={toggleTopic}
                openFile={openFile}
                currentFile={currentFile}
                progress={progress}
                isCollapsed={isTopicsCollapsed}
                handleReconnect={handleFolderSelect}
                toggleFileCompletion={toggleFileCompletion}
              />

              <VideoPlayerArea
                currentFile={currentFile}
                videoRef={videoRef}
                handleVideoEnd={handleVideoEnd}
                handleVideoLoad={handleVideoLoad}
                handlePlaybackRate={handlePlaybackRate}
                playbackSpeed={playbackSpeed}
                toggleFileCompletion={toggleFileCompletion}
                progress={progress}
                onNextVideo={handleNextVideo}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LocalCoursePlayer;